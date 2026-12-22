<#
  Rebuilds clases/biblioteca.js, the class library shown on the start page (index.html).
  Reads the <meta> tags of every clases/*/index.html (folders starting with "_" are skipped).
  Run it after creating or changing a class:
    powershell -ExecutionPolicy Bypass -File scripts/actualizar-biblioteca.ps1
#>
$raiz = Split-Path -Parent $PSScriptRoot
$dirClases = Join-Path $raiz 'clases'
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Leer-Meta($html, $nombre) {
  $m = [regex]::Match($html, '<meta name="' + $nombre + '" content="([^"]*)"')
  if ($m.Success) { return [System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value) } else { return '' }
}

$lista = @()
Get-ChildItem $dirClases -Directory | Where-Object { $_.Name -notlike '_*' } | Sort-Object Name | ForEach-Object {
  $archivo = Join-Path $_.FullName 'index.html'
  if (-not (Test-Path $archivo)) { return }
  $html = [IO.File]::ReadAllText($archivo, [Text.Encoding]::UTF8)

  $titulo = ''
  $mt = [regex]::Match($html, '(?s)data-tipo="portada".*?<h1[^>]*>(.*?)</h1>')
  if ($mt.Success) { $titulo = ([regex]::Replace($mt.Groups[1].Value, '<[^>]+>', '')).Trim() }
  if (-not $titulo) { $titulo = ([regex]::Match($html, '<title>(.*?)</title>')).Groups[1].Value }
  $titulo = [System.Net.WebUtility]::HtmlDecode($titulo)

  $temas = @((Leer-Meta $html 'temas') -split ';' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $primera = (Leer-Meta $html 'primera') -match '^(si|s.)$'
  $orden = 0; [void][int]::TryParse((Leer-Meta $html 'orden'), [ref]$orden)
  $dur = 0; [void][int]::TryParse((Leer-Meta $html 'duracion'), [ref]$dur)

  $lista += [pscustomobject]@{
    carpeta    = $_.Name
    titulo     = $titulo
    curso      = Leer-Meta $html 'curso'
    sesion     = Leer-Meta $html 'sesion'
    macrotema  = Leer-Meta $html 'macrotema'
    temas      = $temas
    primera    = [bool]$primera
    orden      = $orden
    duracion   = $dur
    nivel      = Leer-Meta $html 'nivel'
    rubrica    = Leer-Meta $html 'rubrica'
    idioma     = $(if ($html -match '<html[^>]*\blang="en') { 'en' } else { 'es' })
    fecha      = Leer-Meta $html 'fecha'
    folios     = ([regex]::Matches($html, '<section class="dia"')).Count
    pendientes = ([regex]::Matches($html, 'class="[^"]*\b(por-verificar|foto-vacia)\b')).Count
  }
}

$json = if ($lista.Count -eq 0) { '[]' } else { ConvertTo-Json -InputObject @($lista) -Depth 4 }
$salida = "/* Generado por scripts/actualizar-biblioteca.ps1. No editar a mano. */`nwindow.BIBLIOTECA = $json;`n"
[IO.File]::WriteAllText((Join-Path $dirClases 'biblioteca.js'), $salida, $utf8)
Write-Host "Biblioteca actualizada: $($lista.Count) clase(s)."
