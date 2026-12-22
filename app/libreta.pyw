"""Libreta de clases: la aplicación local.

Sirve la página de inicio en 127.0.0.1, abre una ventana propia y, cuando el docente
pulsa “Generar la clase”, ejecuta Claude Code en esta carpeta con la skill clase-nico.
Solo usa la biblioteca estándar de Python.

    pythonw app/libreta.pyw                 abre la aplicación (lo que hace el acceso directo)
    python  app/libreta.pyw --sin-ventana   solo el servidor
"""
import datetime
import glob
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import time
import unicodedata
import urllib.request
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLASES = os.path.join(RAIZ, 'clases')
REGISTRO = os.path.join(RAIZ, 'app', 'registro')
PUERTOS = range(8731, 8736)
MINUTOS_INACTIVA = 30
SIN_CONSOLA = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
CONSOLA_NUEVA = getattr(subprocess, 'CREATE_NEW_CONSOLE', 0)
TOKEN = secrets.token_urlsafe(24)

# Lo único que Claude puede hacer sin preguntar mientras genera una clase
REVISAR = 'powershell -ExecutionPolicy Bypass -File scripts/revisar-estilo.ps1:*'
HERRAMIENTAS = 'Read,Glob,Grep,Write,Edit,WebSearch,WebFetch,Skill,Bash,PowerShell'
PERMITIDAS = ['Read', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'Skill',
              f'Bash({REVISAR})', f'PowerShell({REVISAR})']

INSTRUCCIONES = """Te ejecuta la aplicación Libreta de clases, sin nadie que responda preguntas.
No preguntes nada: Decide con las reglas del proyecto y cuenta tus supuestos en el resumen final.
Escribe la clase exactamente en la carpeta que indica el pedido. No toques otras clases.
Si agregas una simulación al motor, no cambies las que ya existen. No edites .claude/.
No ejecutes actualizar-biblioteca.ps1, ni exportes a PDF, ni uses git: La aplicación registra la clase.
Termina con un resumen corto en español para el docente: Supuestos, citas por verificar y pendientes."""


# ---------------------------------------------------------------- Claude Code

def entorno_limpio():
    """Sin variables de otra sesión de Claude: siempre usa el inicio de sesión guardado en este PC."""
    return {k: v for k, v in os.environ.items()
            if not k.upper().startswith(('CLAUDE', 'ANTHROPIC'))}


def buscar_claude():
    propio = os.environ.get('LIBRETA_CLAUDE')
    if propio:
        return json.loads(propio)
    for ruta in (shutil.which('claude.exe'), os.path.expanduser(r'~\.local\bin\claude.exe')):
        if ruta and os.path.isfile(ruta):
            return [ruta]
    # el que trae la aplicación de escritorio de Claude (la carpeta cambia con cada versión)
    base = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Claude-Data')
    halladas = glob.glob(os.path.join(base, '*', 'claude-code', '*', '*', 'claude.exe'))
    return [max(halladas, key=os.path.getmtime)] if halladas else None


_sesion = {'hasta': 0, 'valor': None}


def estado_claude(forzar=False):
    if not forzar and time.time() < _sesion['hasta']:
        return _sesion['valor']
    claude = buscar_claude()
    valor = 'falta'
    if claude:
        valor = 'sin-sesion'
        try:
            r = subprocess.run(claude + ['auth', 'status'], capture_output=True, timeout=30, cwd=RAIZ,
                               env=entorno_limpio(), stdin=subprocess.DEVNULL, creationflags=SIN_CONSOLA)
            d = json.loads(r.stdout.decode('utf-8', 'replace'))
            vence = d.get('loginExpiresAt')
            vigente = not vence or datetime.datetime.fromisoformat(vence.replace('Z', '+00:00')) \
                > datetime.datetime.now(datetime.timezone.utc)
            if d.get('loggedIn') and vigente:
                valor = 'lista'
        except (OSError, ValueError, subprocess.SubprocessError):
            pass
    _sesion.update(hasta=time.time() + (60 if valor == 'lista' else 3), valor=valor)
    return valor


# ---------------------------------------------------------------- Trabajo de generación (uno a la vez)

candado = threading.Lock()
trabajo = {'estado': 'ninguno'}
proceso = None


def slug(texto):
    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:40].strip('-') or 'clase'


def leer_meta(html, nombre):
    m = re.search(r'<meta name="%s" content="([^"]*)"' % nombre, html)
    return m.group(1) if m else ''


def carpeta_nueva(macrotema):
    """AAAA-MM-macrotema-sN, con N = la sesión que sigue de ese macrotema."""
    n = 0
    for ruta in glob.glob(os.path.join(CLASES, '*', 'index.html')):
        if os.path.basename(os.path.dirname(ruta)).startswith('_'):
            continue
        with open(ruta, encoding='utf-8') as f:
            html = f.read()
        if slug(leer_meta(html, 'macrotema')) == slug(macrotema):
            orden = leer_meta(html, 'orden')
            n = max(n, int(orden) if orden.isdigit() else 0)
    n += 1
    while True:
        nombre = f'{datetime.date.today():%Y-%m}-{slug(macrotema)}-s{n}'
        if not os.path.exists(os.path.join(CLASES, nombre)):
            return nombre, n
        n += 1


def clase_valida(carpeta):
    try:
        with open(os.path.join(CLASES, carpeta, 'index.html'), encoding='utf-8') as f:
            html = f.read()
    except (OSError, UnicodeDecodeError):
        return False
    return '</html>' in html and html.count('<section class="dia"') >= 3


def guion(nombre, *args):
    return subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
                           os.path.join(RAIZ, 'scripts', nombre), *args],
                          cwd=RAIZ, capture_output=True, timeout=120, stdin=subprocess.DEVNULL,
                          creationflags=SIN_CONSOLA)


def paso_legible(herramienta, datos):
    ruta = str(datos.get('file_path', '')).replace('\\', '/')
    archivo = ruta.rsplit('/', 1)[-1]
    if herramienta == 'WebSearch':
        return 'Buscando fuentes: ' + str(datos.get('query', ''))[:90]
    if herramienta == 'WebFetch':
        return 'Leyendo una fuente: ' + str(datos.get('url', ''))[:90]
    if herramienta == 'Write':
        return 'Escribiendo la clase' if archivo == 'index.html' else 'Escribiendo ' + archivo
    if herramienta == 'Edit':
        return 'Ajustando ' + ('la clase' if archivo == 'index.html' else archivo)
    if herramienta in ('Bash', 'PowerShell'):
        return 'Revisando el estilo'
    if herramienta in ('Read', 'Glob', 'Grep', 'Skill'):
        return 'Leyendo las reglas y el material'
    return None


def anotar(paso):
    if paso and (not trabajo['pasos'] or trabajo['pasos'][-1] != paso):
        trabajo['pasos'].append(paso)


def iniciar(tipo, carpeta, titulo, pedido):
    global trabajo
    with candado:
        if trabajo['estado'] == 'corriendo':
            return False
        trabajo = {'id': secrets.token_hex(4), 'estado': 'corriendo', 'tipo': tipo, 'carpeta': carpeta,
                   'titulo': titulo, 'inicio': time.time(), 'pasos': ['Preparando el pedido'],
                   'mensaje': '', 'resumen': '', 'cancelar': False}
    threading.Thread(target=ejecutar, args=(pedido,), daemon=True).start()
    return True


def ejecutar(pedido):
    t = trabajo
    destino = os.path.join(CLASES, t['carpeta'])
    sello = f'{datetime.datetime.now():%Y%m%d-%H%M%S}-{t["carpeta"]}'
    respaldo = os.path.join(REGISTRO, 'respaldos', sello)
    error = ''
    try:
        os.makedirs(REGISTRO, exist_ok=True)
        if t['tipo'] == 'cambio':
            shutil.copytree(destino, respaldo)
        error = correr_claude(t, pedido, os.path.join(REGISTRO, sello + '.jsonl'))
        if not error and not clase_valida(t['carpeta']):
            error = 'Claude terminó, pero la clase quedó incompleta.'
    except Exception as e:  # la página siempre debe enterarse de cómo terminó
        error = f'Algo falló en la aplicación: {e}'

    if t['cancelar']:
        error = 'Cancelaste la generación.'
    try:
        if error:
            deshacer(t, destino, respaldo, sello)
        else:
            anotar('Guardando en la biblioteca')
            revision = guion('revisar-estilo.ps1', destino).stdout.decode('utf-8', 'replace')
            t['avisos'] = len(re.findall(r'^ - ', revision, re.M))
        if guion('actualizar-biblioteca.ps1').returncode and not error:
            error = 'La clase se creó, pero no se pudo actualizar la biblioteca.'
    except Exception as e:
        error = error or f'La clase se creó, pero falló el registro: {e}'
    t['mensaje'] = error
    t['fin'] = time.time()
    t['estado'] = ('cancelado' if t['cancelar'] else 'error') if error else 'listo'


def deshacer(t, destino, respaldo, sello):
    """Una clase a medias no llega a la biblioteca; un cambio fallido deja la clase como estaba."""
    if t['tipo'] == 'cambio' and not os.path.isdir(respaldo):
        return
    if os.path.isdir(destino):
        incompletas = os.path.join(REGISTRO, 'incompletas')
        os.makedirs(incompletas, exist_ok=True)
        shutil.move(destino, os.path.join(incompletas, sello))
    if t['tipo'] == 'cambio':
        shutil.copytree(respaldo, destino)


def correr_claude(t, pedido, bitacora):
    """Devuelve '' si todo salió bien o el mensaje de error para el docente."""
    global proceso
    claude = buscar_claude()
    if not claude:
        return 'No encontré Claude Code en este PC.'
    orden = claude + ['-p', '--output-format', 'stream-json', '--verbose',
                      '--permission-mode', 'acceptEdits',
                      '--setting-sources', 'project', '--strict-mcp-config',
                      '--tools', HERRAMIENTAS, '--allowedTools', *PERMITIDAS,
                      '--append-system-prompt', INSTRUCCIONES]
    final = None
    with open(bitacora, 'w', encoding='utf-8') as log:
        proceso = subprocess.Popen(orden, cwd=RAIZ, env=entorno_limpio(), stdin=subprocess.PIPE,
                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT, creationflags=SIN_CONSOLA)
        if t['cancelar']:
            matar()
        try:
            proceso.stdin.write(pedido.encode('utf-8'))
            proceso.stdin.close()
        except OSError:
            pass
        for linea in proceso.stdout:
            linea = linea.decode('utf-8', 'replace')
            log.write(linea)
            try:
                ev = json.loads(linea)
            except ValueError:
                continue
            if not isinstance(ev, dict):
                continue
            if ev.get('type') == 'assistant':
                for b in ev.get('message', {}).get('content', []):
                    if isinstance(b, dict) and b.get('type') == 'tool_use':
                        anotar(paso_legible(b.get('name'), b.get('input') or {}))
            elif ev.get('type') == 'result':
                final = ev
        codigo = proceso.wait()
    proceso = None
    if final is None:
        return f'Claude se cerró antes de terminar (código {codigo}).'
    texto = str(final.get('result') or '')
    if final.get('is_error') or final.get('subtype') != 'success':
        _sesion['hasta'] = 0
        if re.search(r'log ?in|authenticat|oauth|401|expired', texto, re.I):
            return 'Tu sesión de Claude venció. Pulsa “Conectar con Claude” y vuelve a generar.'
        if re.search(r'limit', texto, re.I):
            return 'Llegaste al límite de uso de tu plan de Claude: ' + texto[:200]
        return 'Claude no pudo terminar: ' + (texto[:300] or str(final.get('subtype')))
    t['resumen'] = texto
    return ''


def matar():
    p = proceso
    if p and p.poll() is None:
        subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], capture_output=True, creationflags=SIN_CONSOLA)


def vista_trabajo():
    v = {k: x for k, x in trabajo.items() if k not in ('cancelar', 'pasos')}
    v['pasos'] = trabajo.get('pasos', [])[-6:]
    if 'inicio' in v:
        v['segundos'] = int(v.get('fin', time.time()) - v['inicio'])
    return v


# ---------------------------------------------------------------- Servidor local

inactiva = 0


class Pagina(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.css': 'text/css'}

    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def local(self):
        """Solo esta máquina, con su propia dirección: otra página web no puede hacerse pasar por la libreta."""
        global inactiva
        inactiva = 0
        puerto = self.server.server_port
        if self.headers.get('Host') in (f'127.0.0.1:{puerto}', f'localhost:{puerto}'):
            return True
        self.send_error(403)
        return False

    def reservada(self):
        """Archivos ocultos y la carpeta app no se sirven. Mira la ruta real, ya decodificada."""
        partes = os.path.relpath(self.translate_path(self.path), RAIZ).lower().split(os.sep)
        return any(p.startswith('.') and p != '.' for p in partes) or \
            (partes[0] == 'app' and partes != ['app', 'libreta.ico'])

    def json(self, datos, codigo=200):
        cuerpo = json.dumps(datos, ensure_ascii=False).encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_HEAD(self):
        if self.local():
            self.send_error(404) if self.reservada() else super().do_HEAD()

    def do_GET(self):
        if not self.local():
            return
        ruta = self.path.split('?')[0]
        if ruta == '/api/estado':
            self.json({'app': 'libreta-de-clases', 'token': TOKEN, 'claude': estado_claude('forzar' in self.path)})
        elif ruta == '/api/hola':
            self.json({'app': 'libreta-de-clases'})
        elif ruta == '/api/trabajo':
            self.json(vista_trabajo())
        elif self.reservada():
            self.send_error(404)
        else:
            super().do_GET()

    def do_POST(self):
        if not self.local():
            return
        if not secrets.compare_digest(self.headers.get('X-Libreta', ''), TOKEN):
            return self.json({'error': 'Recarga la página e inténtalo de nuevo.'}, 403)
        try:
            largo = int(self.headers.get('Content-Length', 0))
            if largo > 100_000:
                raise ValueError
            d = json.loads(self.rfile.read(largo) or b'{}')
            if not isinstance(d, dict):
                raise ValueError
        except ValueError:
            return self.json({'error': 'No entendí el pedido.'}, 400)

        if self.path == '/api/generar':
            macrotema, pedido = str(d.get('macrotema', '')).strip(), str(d.get('pedido', '')).strip()
            if not macrotema or not pedido.startswith('/clase-nico'):
                return self.json({'error': 'Falta el macrotema.'}, 400)
            carpeta, orden = carpeta_nueva(macrotema)
            pedido += f'\nCarpeta: clases/{carpeta} (meta orden: {orden})'
            self.lanzar('nueva', carpeta, macrotema, pedido)
        elif self.path == '/api/cambiar':
            carpeta, cambio = str(d.get('carpeta', '')), str(d.get('cambio', '')).strip()
            if not re.fullmatch(r'[\w-]+', carpeta) or not clase_valida(carpeta) or not cambio:
                return self.json({'error': 'Escribe qué quieres cambiar.'}, 400)
            self.lanzar('cambio', carpeta, str(d.get('titulo') or carpeta),
                        f'/clase-nico Actualiza la clase clases/{carpeta}: {cambio}')
        elif self.path == '/api/cancelar':
            if trabajo['estado'] == 'corriendo':
                trabajo['cancelar'] = True
                matar()
            self.json({'ok': True})
        elif self.path == '/api/conectar':
            claude = buscar_claude()
            if not claude:
                return self.json({'error': 'No encontré Claude Code en este PC.'}, 400)
            subprocess.Popen(claude + ['auth', 'login'], cwd=RAIZ, env=entorno_limpio(), creationflags=CONSOLA_NUEVA)
            self.json({'ok': True})
        else:
            self.json({'error': 'No existe.'}, 404)

    def lanzar(self, tipo, carpeta, titulo, pedido):
        if estado_claude() != 'lista':
            return self.json({'error': 'Primero conecta la aplicación con Claude.', 'conectar': True}, 409)
        if not iniciar(tipo, carpeta, titulo, pedido):
            return self.json({'error': 'Ya hay una clase en camino. Espera a que termine o cancélala.'}, 409)
        self.json(vista_trabajo())


class Servidor(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False  # en Windows permitiría dos servidores en el mismo puerto


def responde(puerto):
    try:
        with urllib.request.urlopen(f'http://127.0.0.1:{puerto}/api/hola', timeout=1) as r:
            return json.load(r).get('app') == 'libreta-de-clases'
    except (OSError, ValueError, AttributeError):
        return False


def abierta_en():
    """Puerto de una libreta ya abierta. Consulta todos a la vez: un puerto cerrado tarda en Windows."""
    with ThreadPoolExecutor(len(PUERTOS)) as grupo:
        return next((p for p, si in zip(PUERTOS, grupo.map(responde, PUERTOS)) if si), None)


def abrir_ventana(puerto):
    url = f'http://127.0.0.1:{puerto}/'
    for base in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'):
        for nav in (r'BraveSoftware\Brave-Browser\Application\brave.exe', r'Google\Chrome\Application\chrome.exe',
                    r'Microsoft\Edge\Application\msedge.exe'):
            exe = os.path.join(os.environ.get(base, ''), nav)
            if os.path.isfile(exe):
                subprocess.Popen([exe, f'--app={url}', '--window-size=1280,860'])
                return
    webbrowser.open(url)


def vigilar(servidor):
    """Se cierra sola tras media hora sin ventanas abiertas (la página de inicio avisa cada minuto)."""
    global inactiva
    while inactiva < MINUTOS_INACTIVA:
        time.sleep(60)
        inactiva = 0 if trabajo['estado'] == 'corriendo' else inactiva + 1
    servidor.shutdown()


def main():
    ventana = '--sin-ventana' not in sys.argv
    puerto = abierta_en()
    if puerto:
        if ventana:
            abrir_ventana(puerto)
        return
    servidor = None
    for puerto in PUERTOS:
        try:
            servidor = Servidor(('127.0.0.1', puerto), Pagina)
            break
        except OSError:
            continue
    if servidor is None:
        import ctypes
        ctypes.windll.user32.MessageBoxW(0, 'No pude abrir la Libreta de clases: Los puertos 8731 a 8735 están ocupados.',
                                         'Libreta de clases', 0x10)
        return
    if ventana:
        abrir_ventana(puerto)
        threading.Thread(target=vigilar, args=(servidor,), daemon=True).start()
    servidor.serve_forever()


if __name__ == '__main__':
    main()
