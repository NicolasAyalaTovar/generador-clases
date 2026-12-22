<#
  Creates the "Libreta de clases" shortcut on the desktop and in the Start menu.
  Run it again if you move the project folder:
    powershell -ExecutionPolicy Bypass -File scripts/crear-acceso-directo.ps1
#>
$raiz = Split-Path -Parent $PSScriptRoot
$py = Get-Command pythonw.exe -All -ErrorAction SilentlyContinue |
  Where-Object { $_.Source -notlike '*WindowsApps*' } | Select-Object -First 1
if (-not $py) { Write-Host 'Falta Python 3: https://www.python.org/downloads/'; exit 1 }
$shell = New-Object -ComObject WScript.Shell
foreach ($carpeta in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
  $ruta = Join-Path $carpeta 'Libreta de clases.lnk'
  $a = $shell.CreateShortcut($ruta)
  $a.TargetPath = $py.Source
  $a.Arguments = '"' + (Join-Path $raiz 'app\libreta.pyw') + '"'
  $a.WorkingDirectory = $raiz
  $a.IconLocation = (Join-Path $raiz 'app\libreta.ico') + ',0'
  $a.Description = 'Generador y biblioteca de clases'
  $a.Save()
  Write-Host "Acceso directo: $ruta"
}
