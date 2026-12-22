"""Libreta de clases: la aplicación local.

Sirve la página de inicio en 127.0.0.1, abre una ventana propia y, cuando el docente
pulsa “Generar la clase”, ejecuta Claude Code en esta carpeta con la skill clase-nico.
Solo usa la biblioteca estándar de Python.

    pythonw app/libreta.pyw                 abre la aplicación (lo que hace el acceso directo)
    python  app/libreta.pyw --sin-ventana   solo el servidor
"""
import datetime
import glob
import html as codigo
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
VERSION = int(os.path.getmtime(os.path.abspath(__file__)))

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


def en_ingles(html):
    return bool(re.search(r'<html[^>]*\blang="en', html, re.I))


def carpeta_nueva(macrotema, ingles=False):
    """AAAA-MM-macrotema-sN (o -sN-en), con N = la sesión que sigue de ese macrotema en ese idioma."""
    n = 0
    for ruta in glob.glob(os.path.join(CLASES, '*', 'index.html')):
        if os.path.basename(os.path.dirname(ruta)).startswith('_'):
            continue
        with open(ruta, encoding='utf-8') as f:
            html = f.read()
        if slug(codigo.unescape(leer_meta(html, 'macrotema'))) == slug(macrotema) and en_ingles(html) == ingles:
            orden = leer_meta(html, 'orden')
            n = max(n, int(orden) if orden.isdigit() else 0)
    n += 1
    while True:
        nombre = f'{datetime.date.today():%Y-%m}-{slug(macrotema)}-s{n}{"-en" if ingles else ""}'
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


# ---------------------------------------------------------------- Editar datos y eliminar (sin Claude)

# Folios cuyo tiempo depende del método, no de la duración: no se estiran ni se encogen
TIEMPO_FIJO = {'portada', 'justo-a-tiempo', 'orientadora', 'pares', 'dato', 'rubrica', 'respuesta', 'video',
               'pregunta-abierta', 'referencias'}
ACTIVIDADES = {'laboratorio', 'parejas', 'datos', 'quiz'}
MIN_RUBRICA = 2
FOLIO = re.compile(r'(?:[ \t]*<!--[^\n]*-->\n)?[ \t]*<section class="dia"[^>]*>.*?</section>[ \t]*\n?', re.S)
FOLIO_RUBRICA = """  <!-- 00 · RÚBRICA · 2 min -->
  <section class="dia" data-tipo="rubrica" data-min="2" data-rubrica="%s">
    <h2>Así se evaluará la sesión</h2>
    <aside class="notas">
      <p>Mostrar los criterios antes de empezar la actividad y preguntar si alguno no está claro.</p>
    </aside>
  </section>

"""
FOLIO_RUBRICA_EN = """  <!-- 00 · RÚBRICA · 2 min -->
  <section class="dia" data-tipo="rubrica" data-min="2" data-rubrica="%s">
    <h2>How this session will be assessed</h2>
    <aside class="notas">
      <p>Show the criteria before starting the activity and ask whether any of them is unclear.</p>
    </aside>
  </section>

"""
candado_clases = threading.Lock()


class NoSePuede(Exception):
    """Lleva el mensaje para el docente."""


def atributo(folio, nombre):
    m = re.search(r'<section[^>]*\b%s="([^"]*)"' % nombre, folio)
    return m.group(1) if m else ''


def poner_meta(html, nombre, valor):
    nueva = f'<meta name="{nombre}" content="{codigo.escape(valor)}"'
    html, n = re.subn(r'<meta name="%s" content="[^"]*"' % nombre, lambda _: nueva, html, count=1)
    if not n:
        raise NoSePuede(f'La clase no tiene el dato “{nombre}”. Usa “Pedir cambio”.')
    return html


def repartir(folios, duracion, escalar_relojes):
    """Ajusta data-min para que la suma sea la duración, en proporción a lo que duraba cada folio."""
    minutos = [int(atributo(f, 'data-min') or 0) for f in folios]
    libres = [i for i, f in enumerate(folios) if atributo(f, 'data-tipo') not in TIEMPO_FIJO]
    fijos = sum(minutos) - sum(minutos[i] for i in libres)
    piso = {i: min(2, max(1, minutos[i])) for i in libres}
    if not libres or duracion < fijos + sum(piso.values()):
        raise NoSePuede(f'Esta clase necesita al menos {fijos + sum(piso.values())} min con los folios que tiene. '
                        'Para acortarla más, usa “Pedir cambio”.')
    sobra = duracion - fijos - sum(piso.values())
    peso = {i: max(0, minutos[i] - piso[i]) for i in libres}
    if not sum(peso.values()):
        peso = dict.fromkeys(libres, 1)
    exacto = {i: sobra * peso[i] / sum(peso.values()) for i in libres}
    nuevos = {i: piso[i] + int(exacto[i]) for i in libres}
    for i in sorted(libres, key=lambda i: int(exacto[i]) - exacto[i])[:duracion - fijos - sum(nuevos.values())]:
        nuevos[i] += 1
    cambiados = set()
    for i in libres:
        antes, ahora = minutos[i], nuevos[i]
        if antes == ahora:
            continue
        cambiados.add(i)
        f = re.sub(r'(<section[^>]*\bdata-min=")\d+', lambda m: m.group(1) + str(ahora), folios[i], count=1)
        f = re.sub(r'\A([ \t]*<!--[^\n]* · )\d+( min -->)', lambda m: m.group(1) + str(ahora) + m.group(2), f)

        def reloj(m):
            seg = int(m.group(2))
            if escalar_relojes and antes:
                seg = max(60, round(seg * ahora / antes / 60) * 60)
            return m.group(1) + str(min(seg, ahora * 60))
        folios[i] = re.sub(r'(class="temporizador"[^>]*data-seg=")(\d+)', reloj, f)
    return cambiados


def editar_html(html, curso, sesion, duracion, rubrica):
    """Devuelve (html nuevo, avisos para el docente)."""
    antes = {k: codigo.unescape(leer_meta(html, k)) for k in ('curso', 'duracion', 'rubrica')}
    html = poner_meta(html, 'curso', curso)
    html = poner_meta(html, 'sesion', f'{"Session" if en_ingles(html) else "Sesión"} {sesion}')
    html = poner_meta(html, 'duracion', str(duracion))
    html = poner_meta(html, 'rubrica', rubrica)
    html = re.sub(r'(<title>[^<]*?)%s(</title>)' % re.escape(codigo.escape(antes['curso'])),
                  lambda m: m.group(1) + codigo.escape(curso) + m.group(2), html, count=1)

    cambia_tiempo, cambia_rubrica = str(duracion) != antes['duracion'], rubrica != antes['rubrica']
    if not cambia_tiempo and not cambia_rubrica:
        return html, []
    hallados = list(FOLIO.finditer(html))
    if len(hallados) != html.count('<section class="dia"'):
        raise NoSePuede('No reconozco la estructura de esta clase. Usa “Pedir cambio”.')
    inicio, fin = hallados[0].start(), hallados[-1].end()
    folios = [html[m.start():(hallados[k + 1].start() if k + 1 < len(hallados) else fin)]
              for k, m in enumerate(hallados)]
    avisos, movido = [], None
    if cambia_rubrica:
        tipos = [atributo(f, 'data-tipo') for f in folios]
        lugar = tipos.index('rubrica') if 'rubrica' in tipos else None
        if lugar is not None:
            del folios[lugar]
        if rubrica:
            nuevo = lugar
            if nuevo is None:
                nuevo = next((i for i, x in enumerate(tipos) if x in ACTIVIDADES),
                             next((i for i, x in enumerate(tipos) if x in ('pregunta-abierta', 'referencias')), len(tipos)))
            folios.insert(nuevo, (FOLIO_RUBRICA_EN if en_ingles(html) else FOLIO_RUBRICA) % rubrica)
            if 'rubricas/banco.js' not in html:
                script = '<script src="../../rubricas/banco.js" defer></script>\n  '
                corte = re.search(r'<script[^>]*motor/libreta\.js', html).start()
                html = html[:corte] + script + html[corte:]
                inicio, fin = inicio + len(script), fin + len(script)
        if (lugar is None) == bool(rubrica):  # apareció o desapareció un folio
            movido = (nuevo if rubrica else lugar) + 1
    cambiados = repartir(folios, duracion, cambia_tiempo)

    for i, f in enumerate(folios):
        folios[i] = re.sub(r'\A([ \t]*<!-- )\d+( · )', lambda m: f'{m.group(1)}{i + 1:02d}{m.group(2)}', f)
    texto = [re.sub(r'<!--.*?-->|<[^>]+>', ' ', f, flags=re.S) for f in folios]
    hablan = [i + 1 for i in sorted(cambiados) if re.search(r'\b\d+\s*min', texto[i])]
    if hablan:
        avisos.append('Revisa los minutos escritos en el texto o las notas de estos folios: '
                      + ', '.join(map(str, hablan)) + '.')
    if movido:
        citan = [i + 1 for i, x in enumerate(texto) for n in re.findall(r'\bfolios? (\d+)', x) if int(n) >= movido]
        if citan:
            avisos.append('Cambió la numeración: Revisa las menciones a otros folios en: '
                          + ', '.join(map(str, sorted(set(citan)))) + '.')
    return html[:inicio] + ''.join(folios) + html[fin:], avisos


BANCO = os.path.join(RAIZ, 'rubricas', 'banco.js')
COPIAS_BANCO = os.path.join(REGISTRO, 'respaldos-rubricas')
ES_RUBRICAS = re.compile(r'(window\.RUBRICAS\s*=\s*)(\[.*?\])(;\s*(?:/\*|window\.|\Z))', re.S)
ES_FUENTES = re.compile(r'window\.RUBRICAS_FUENTES\s*=\s*(\{.*?\});\s*\Z', re.S)


def leer_banco():
    """(texto, rúbricas, claves de las fuentes)."""
    with open(BANCO, encoding='utf-8') as f:
        texto = f.read()
    try:
        return texto, json.loads(ES_RUBRICAS.search(texto).group(2)), set(json.loads(ES_FUENTES.search(texto).group(1)))
    except (AttributeError, ValueError):
        raise NoSePuede('No pude leer rubricas/banco.js: Quedó mal escrito. Pídele a Claude que lo repare.')


def rubricas_del_banco():
    return {r['id'] for r in leer_banco()[1]}


def guardar_banco(texto, rubricas):
    """Escribe el banco y devuelve la copia del anterior, para poder deshacer."""
    os.makedirs(COPIAS_BANCO, exist_ok=True)
    copia = f'{datetime.datetime.now():%Y%m%d-%H%M%S}-{secrets.token_hex(2)}.js'
    shutil.copyfile(BANCO, os.path.join(COPIAS_BANCO, copia))
    datos = json.dumps(rubricas, ensure_ascii=False, indent=2)
    with open(BANCO + '.tmp', 'w', encoding='utf-8', newline='\n') as f:
        f.write(ES_RUBRICAS.sub(lambda m: m.group(1) + datos + m.group(3), texto, count=1))
    os.replace(BANCO + '.tmp', BANCO)
    return copia


def limpiar_rubrica(d, forma=None):
    """Deja solo los campos conocidos, como texto. `forma` es la versión en español que debe imitar la inglesa."""
    def texto(v, que, obligatorio=True, tope=900):
        v = ' '.join(str(v if v is not None else '').split())
        v = re.sub(r'"([^"]*)"', '“\\1”', v)  # regla de escritura: comillas tipográficas
        if obligatorio and not v:
            raise NoSePuede(f'Falta completar: {que}.')
        if len(v) > tope:
            raise NoSePuede(f'El texto es muy largo: {que}.')
        return v

    def lista(v, que, minimo=1, maximo=30):
        if not isinstance(v, list) or not minimo <= len(v) <= maximo:
            raise NoSePuede(f'Revisa {que}: Debe haber entre {minimo} y {maximo}.')
        return v
    donde = ' (versión en inglés)' if forma else ''
    r = {k: texto(d.get(k), n + donde) for k, n in
         (('nombre', 'El nombre'), ('instrumento', 'El instrumento'), ('momento', 'El momento'), ('uso', 'Cuándo usarla'))}
    r['agente'] = [texto(x, 'Quién evalúa' + donde) for x in lista(d.get('agente'), 'quién evalúa' + donde, 1, 5)]
    r['escala'] = [texto(x, 'Un nivel de la escala' + donde) for x in lista(d.get('escala'), 'los niveles de la escala' + donde, 2, 6)]
    if d.get('criterios') is not None:
        r['criterios'] = [{'nombre': texto(c.get('nombre'), 'El nombre de un criterio' + donde),
                           'competencia': texto(c.get('competencia'), 'La competencia de un criterio' + donde),
                           'niveles': [texto(n, 'Una descripción de los criterios' + donde) for n in
                                       lista(c.get('niveles'), 'los niveles de cada criterio' + donde, len(r['escala']), len(r['escala']))]}
                          for c in lista(d['criterios'], 'los criterios' + donde, 1, 12)]
        r['competencias'] = list(dict.fromkeys(c['competencia'] for c in r['criterios']))
    else:
        r['items'] = [texto(x, 'Un ítem' + donde) for x in lista(d.get('items'), 'los ítems' + donde, 1, 20)]
        r['competencias'] = [texto(x, 'Una competencia' + donde) for x in lista(d.get('competencias'), 'las competencias' + donde, 1, 8)]
    if d.get('reflexion'):
        r['reflexion'] = [texto(x, 'Una pregunta de reflexión' + donde) for x in lista(d['reflexion'], 'las preguntas de reflexión' + donde, 0, 10)]
    if forma:
        iguales = all(len(r.get(k, [])) == len(forma.get(k, [])) for k in ('criterios', 'items', 'escala'))
        if not iguales:
            raise NoSePuede('La versión en inglés debe tener los mismos criterios, ítems y niveles que la versión en español.')
    else:
        r['origen'] = texto(d.get('origen'), 'El origen', False)
    return r


def clases_con(rubrica):
    usan = []
    for ruta in glob.glob(os.path.join(CLASES, '*', 'index.html')):
        with open(ruta, encoding='utf-8') as f:
            html = f.read()
        if f'data-rubrica="{rubrica}"' in html and not os.path.basename(os.path.dirname(ruta)).startswith('_'):
            usan.append(f'{codigo.unescape(leer_meta(html, "macrotema"))} ({codigo.unescape(leer_meta(html, "sesion"))})')
    return usan


def guardar_rubrica(d):
    """Crea la rúbrica (sin id) o reemplaza la que tiene ese id."""
    texto, banco, fuentes = leer_banco()
    ident = str(d.get('id') or '')
    try:
        nueva = limpiar_rubrica(d)
        if d.get('en'):
            nueva['en'] = limpiar_rubrica(d['en'], nueva)
        nueva['fuentes'] = [k for k in d.get('fuentes') or [] if k in fuentes]
    except (AttributeError, TypeError):
        raise NoSePuede('No entendí los datos de la rúbrica. Recarga la página.')
    ids = [r['id'] for r in banco]
    if ident:
        if ident not in ids:
            raise NoSePuede('Esa rúbrica ya no está en el banco. Recarga la página.')
        banco[ids.index(ident)] = {'id': ident, **nueva}
    else:
        base = ident = slug(nueva['nombre'])
        n = 2
        while ident in ids:
            ident, n = f'{base}-{n}', n + 1
        banco.append({'id': ident, **nueva})
    return {'ok': True, 'rubrica': ident, 'copia': guardar_banco(texto, banco)}


def eliminar_rubrica(ident):
    texto, banco, _ = leer_banco()
    if ident not in [r['id'] for r in banco]:
        raise NoSePuede('Esa rúbrica ya no está en el banco. Recarga la página.')
    usan = clases_con(ident)
    if usan:
        raise NoSePuede('No la eliminé porque la usan estas clases: ' + ', '.join(usan)
                        + '. Cámbiales la rúbrica con “Editar datos” y vuelve a intentarlo.')
    return {'ok': True, 'copia': guardar_banco(texto, [r for r in banco if r['id'] != ident])}


def restaurar_banco(copia):
    ruta = os.path.join(COPIAS_BANCO, copia)
    if not re.fullmatch(r'\d{8}-\d{6}-[0-9a-f]{4}\.js', copia) or not os.path.isfile(ruta):
        raise NoSePuede('Ya no encuentro esa copia.')
    shutil.copyfile(ruta, BANCO + '.tmp')
    os.replace(BANCO + '.tmp', BANCO)
    return {'ok': True}


def copia_de(tipo, carpeta):
    """Ruta con sello único dentro de registro/, para poder deshacer."""
    base = os.path.join(REGISTRO, tipo)
    os.makedirs(base, exist_ok=True)
    return os.path.join(base, f'{datetime.datetime.now():%Y%m%d-%H%M%S}-{secrets.token_hex(2)}-{carpeta}')


def registrar():
    if guion('actualizar-biblioteca.ps1').returncode:
        raise NoSePuede('El cambio se hizo, pero no se pudo actualizar la biblioteca. Vuelve a abrir la aplicación.')


def comprobar_libre(carpeta):
    if trabajo['estado'] == 'corriendo' and trabajo['carpeta'] == carpeta:
        raise NoSePuede('Claude está trabajando en esa clase. Espera a que termine.')


def editar_datos(carpeta, d):
    curso = ' '.join(str(d.get('curso', '')).split())
    rubrica = str(d.get('rubrica', ''))
    try:
        sesion, duracion = int(d.get('sesion')), int(d.get('duracion'))
    except (TypeError, ValueError):
        raise NoSePuede('La sesión y el tiempo deben ser números.')
    if not curso or len(curso) > 80 or not 1 <= sesion <= 200 or not 1 <= duracion <= 480:
        raise NoSePuede('Revisa los datos: Falta la asignatura, o la sesión o el tiempo no son válidos.')
    if rubrica and rubrica not in rubricas_del_banco():
        raise NoSePuede('Esa rúbrica no está en el banco.')
    ruta = os.path.join(CLASES, carpeta, 'index.html')
    with open(ruta, encoding='utf-8', newline='') as f:
        original = f.read()
    nuevo, avisos = editar_html(original.replace('\r\n', '\n'), curso, sesion, duracion, rubrica)
    copia = copia_de('respaldos', carpeta)
    shutil.copytree(os.path.join(CLASES, carpeta), copia)
    with open(ruta + '.tmp', 'w', encoding='utf-8', newline='\r\n' if '\r\n' in original else '\n') as f:
        f.write(nuevo)
    os.replace(ruta + '.tmp', ruta)
    registrar()
    return {'ok': True, 'copia': 'respaldos/' + os.path.basename(copia), 'avisos': avisos}


def eliminar(carpeta):
    """No borra: mueve la clase a app/registro/eliminadas."""
    copia = copia_de('eliminadas', carpeta)
    try:
        os.rename(os.path.join(CLASES, carpeta), copia)
    except OSError:
        raise NoSePuede('No pude eliminarla: Otro programa tiene abierta esa carpeta.')
    registrar()
    return {'ok': True, 'copia': 'eliminadas/' + os.path.basename(copia)}


def restaurar(copia):
    m = re.fullmatch(r'(eliminadas|respaldos)/(\d{8}-\d{6}-[0-9a-f]{4}-([\w-]+))', copia)
    origen = os.path.join(REGISTRO, m.group(1), m.group(2)) if m else ''
    if not os.path.isdir(origen):
        raise NoSePuede('Ya no encuentro esa copia.')
    destino = os.path.join(CLASES, m.group(3))
    comprobar_libre(m.group(3))
    if os.path.isdir(destino):
        if m.group(1) == 'eliminadas':
            raise NoSePuede('Ya hay otra clase con ese nombre de carpeta.')
        os.rename(destino, copia_de('respaldos', m.group(3)))
    shutil.copytree(origen, destino)
    registrar()
    return {'ok': True}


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

    def tramo(self):
        """Responde un pedido parcial (Range): sin esto no se puede adelantar un video propio. False si no aplica."""
        m = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        ruta = self.translate_path(self.path)
        if not m or not os.path.isfile(ruta):
            return False
        total = os.path.getsize(ruta)
        ini, fin = int(m.group(1)), min(int(m.group(2) or total - 1), total - 1)
        if ini > fin:
            self.send_error(416)
            return True
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(ruta))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {ini}-{fin}/{total}')
        self.send_header('Content-Length', str(fin - ini + 1))
        self.end_headers()
        with open(ruta, 'rb') as f:
            f.seek(ini)
            falta = fin - ini + 1
            try:
                while falta:
                    trozo = f.read(min(falta, 1 << 18))
                    if not trozo:
                        break
                    self.wfile.write(trozo)
                    falta -= len(trozo)
            except ConnectionError:  # el reproductor corta cuando ya tiene lo que necesita
                pass
        return True

    def do_HEAD(self):
        if self.local():
            self.send_error(404) if self.reservada() else super().do_HEAD()

    def do_GET(self):
        if not self.local():
            return
        ruta = self.path.split('?')[0]
        if ruta == '/api/estado':
            self.json({'app': 'libreta-de-clases', 'token': TOKEN, 'claude': None if 'rapido' in self.path else estado_claude('forzar' in self.path)})
        elif ruta == '/api/hola':
            self.json({'app': 'libreta-de-clases', 'version': VERSION})
        elif ruta == '/api/trabajo':
            self.json(vista_trabajo())
        elif self.reservada():
            self.send_error(404)
        elif not self.tramo():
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
            carpeta, orden = carpeta_nueva(macrotema, d.get('idioma') == 'en')
            pedido += f'\nCarpeta: clases/{carpeta} (meta orden: {orden})'
            self.lanzar('nueva', carpeta, macrotema, pedido)
        elif self.path == '/api/cambiar':
            carpeta, cambio = str(d.get('carpeta', '')), str(d.get('cambio', '')).strip()
            if not re.fullmatch(r'[\w-]+', carpeta) or not clase_valida(carpeta) or not cambio:
                return self.json({'error': 'Escribe qué quieres cambiar.'}, 400)
            self.lanzar('cambio', carpeta, str(d.get('titulo') or carpeta),
                        f'/clase-nico Actualiza la clase clases/{carpeta}: {cambio}')
        elif self.path in ('/api/editar', '/api/eliminar', '/api/restaurar'):
            try:
                with candado_clases:
                    if self.path == '/api/restaurar':
                        return self.json(restaurar(str(d.get('copia', ''))))
                    carpeta = str(d.get('carpeta', ''))
                    if not re.fullmatch(r'[^\W_][\w-]*', carpeta) or not os.path.isfile(os.path.join(CLASES, carpeta, 'index.html')):
                        raise NoSePuede('No encuentro esa clase. Recarga la página.')
                    comprobar_libre(carpeta)
                    self.json(eliminar(carpeta) if self.path == '/api/eliminar' else editar_datos(carpeta, d))
            except NoSePuede as e:
                self.json({'error': str(e)}, 409)
            except (OSError, UnicodeDecodeError, subprocess.SubprocessError) as e:
                self.json({'error': f'No se pudo completar: {e}'}, 500)
        elif self.path in ('/api/rubrica', '/api/rubrica/eliminar', '/api/rubrica/restaurar'):
            try:
                with candado_clases:
                    if trabajo['estado'] == 'corriendo':
                        raise NoSePuede('Claude está trabajando en una clase y puede estar usando el banco. Espera a que termine.')
                    self.json(guardar_rubrica(d) if self.path == '/api/rubrica'
                              else eliminar_rubrica(str(d.get('id', ''))) if self.path.endswith('eliminar')
                              else restaurar_banco(str(d.get('copia', ''))))
            except NoSePuede as e:
                self.json({'error': str(e)}, 409)
            except (OSError, UnicodeDecodeError) as e:
                self.json({'error': f'No se pudo completar: {e}'}, 500)
        elif self.path == '/api/cerrar':  # una versión más nueva de la aplicación toma el relevo
            if trabajo['estado'] == 'corriendo':
                return self.json({'error': 'Hay una clase en camino.'}, 409)
            self.json({'ok': True})
            threading.Thread(target=self.server.shutdown, daemon=True).start()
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
    """Versión de la libreta que atiende en ese puerto, o None."""
    try:
        with urllib.request.urlopen(f'http://127.0.0.1:{puerto}/api/hola', timeout=1) as r:
            d = json.load(r)
            return d.get('version', 0) if d.get('app') == 'libreta-de-clases' else None
    except (OSError, ValueError, AttributeError):
        return None


def abierta_en():
    """Puerto de una libreta ya abierta. Consulta todos a la vez: un puerto cerrado tarda en Windows."""
    with ThreadPoolExecutor(len(PUERTOS)) as grupo:
        for puerto, version in zip(PUERTOS, grupo.map(responde, PUERTOS)):
            if version is not None and (version == VERSION or not relevar(puerto)):
                return puerto
    return None


def relevar(puerto):
    """Cierra una libreta de otra versión para que esta ocupe su lugar. False si está generando una clase."""
    base = f'http://127.0.0.1:{puerto}/api/'
    try:
        with urllib.request.urlopen(base + 'estado', timeout=40) as r:
            token = json.load(r)['token']
        urllib.request.urlopen(urllib.request.Request(base + 'cerrar', b'{}', {'X-Libreta': token}), timeout=5).close()
    except (OSError, ValueError, KeyError):
        return False
    for _ in range(20):
        if responde(puerto) is None:
            return True
        time.sleep(.2)
    return False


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
    servidor.server_close()


if __name__ == '__main__':
    main()
