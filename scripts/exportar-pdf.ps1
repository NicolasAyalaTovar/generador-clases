<#
  Exporta una clase a PDF con Chrome o Edge sin abrir ventanas.
  Uso:
    powershell -ExecutionPolicy Bypass -File scripts/exportar-pdf.ps1 clases/2026-12-mitosis-s1
    powershell -ExecutionPolicy Bypass -File scripts/exportar-pdf.ps1 clases/2026-12-mitosis-s1 -Notas
#>
param(
  [Parameter(Mandatory = $true)][string]$Clase,
  [switch]$Notas
)

$ruta = Resolve-Path $Clase -ErrorAction Stop
if ((Get-Item $ruta).PSIsContainer) { $html = Join-Path $ruta 'index.html' } else { $html = $ruta.Path }
if (-not (Test-Path $html)) { Write-Error "No encuentro $html"; exit 1 }

$candidatos = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LocalAppData\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe",
  "$env:LocalAppData\BraveSoftware\Brave-Browser\Application\brave.exe"
)
$navegador = $candidatos | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $navegador) { Write-Error 'No encontré Chrome ni Edge. Abre la clase y usa Ctrl+P > Guardar como PDF.'; exit 1 }

$carpeta = Split-Path $html -Parent
$nombre = Split-Path $carpeta -Leaf
if ($Notas) { $sufijo = '-con-notas'; $query = '?imprimir&notas' } else { $sufijo = ''; $query = '?imprimir' }
$pdf = Join-Path $carpeta "$nombre$sufijo.pdf"
$url = ([Uri]$html).AbsoluteUri + $query

$perfil = Join-Path $env:TEMP "libreta-pdf-$PID"
Remove-Item $pdf -ErrorAction SilentlyContinue
$argumentos = @('--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=`"$perfil`"",
  '--no-pdf-header-footer', '--virtual-time-budget=8000', "--print-to-pdf=`"$pdf`"", "`"$url`"")
Write-Host "Exportando con $(Split-Path $navegador -Leaf)..."
$proc = Start-Process $navegador -ArgumentList $argumentos -PassThru -WindowStyle Hidden
if (-not $proc.WaitForExit(90000)) {
  Get-CimInstance Win32_Process -Filter "ProcessId=$($proc.Id) or ParentProcessId=$($proc.Id)" | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}
Remove-Item $perfil -Recurse -Force -ErrorAction SilentlyContinue

if (Test-Path $pdf) { Write-Host "PDF listo: $pdf" }
else {
  Write-Error "El navegador no generó el PDF. Alternativa: abre $url y usa Ctrl+P > Guardar como PDF (márgenes: ninguno, gráficos de fondo: activado)."
  exit 1
}
