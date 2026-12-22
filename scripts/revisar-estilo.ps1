<#
  Revisa las reglas de escritura de una clase: sin raya, sin comillas rectas en el texto,
  "&" en citas, notas en cada folio y minutos que sumen la duración.
  Uso: powershell -ExecutionPolicy Bypass -File scripts/revisar-estilo.ps1 clases/2026-12-mitosis-s1
#>
param([Parameter(Mandatory = $true)][string]$Clase)

$ruta = Resolve-Path $Clase -ErrorAction Stop
if ((Get-Item $ruta).PSIsContainer) { $html = Join-Path $ruta 'index.html' } else { $html = $ruta.Path }
$texto = [IO.File]::ReadAllText($html, [Text.Encoding]::UTF8)
# quita bloques de script/style y etiquetas (aunque ocupen varias líneas), conservando los saltos de línea
$soloNL = { param($m) ($m.Value -replace '[^\n]', '') }
$limpio = [regex]::Replace($texto, '(?s)<(script|style)\b.*?</\1>', $soloNL)
$limpio = [regex]::Replace($limpio, '(?s)<[^>]*>', $soloNL)
$lineas = $limpio -split "`n"
$raya = [char]0x2014
$ingles = $texto -match '<html[^>]*\blang="en'
$hallazgos = New-Object System.Collections.Generic.List[string]
for ($i = 0; $i -lt $lineas.Length; $i++) {
  $soloTexto = $lineas[$i]
  if ($true) {
    if ($soloTexto.Contains($raya)) { $hallazgos.Add("Línea $($i+1): raya: $($soloTexto.Trim())") }
    if ($soloTexto -match '"') { $hallazgos.Add("Línea $($i+1): comillas rectas: $($soloTexto.Trim())") }
    if (-not $ingles -and $soloTexto -match '\w &amp; \w|\w & \w') { $hallazgos.Add("Línea $($i+1): use 'y' en lugar de '&': $($soloTexto.Trim())") }
    if ($soloTexto -cmatch ':\s+[a-záéíóúñü]' -and $soloTexto -notmatch 'https?:') { $hallazgos.Add("Línea $($i+1): minúscula después de dos puntos: $($soloTexto.Trim())") }
  }
}

$folios = [regex]::Matches($texto, '<section class="dia"[^>]*>([\s\S]*?)</section>')
$n = 0; $suma = 0.0
foreach ($f in $folios) {
  $n++
  if ($f.Value -match 'data-min="([\d.]+)"') { $suma += [double]$Matches[1] } else { $hallazgos.Add("Folio ${n}: falta data-min") }
  if ($f.Value -notmatch 'data-tipo="portada"' -and $f.Value -notmatch 'class="notas"') { $hallazgos.Add("Folio ${n}: sin notas del docente") }
  if ($f.Value -match 'data-tipo="(dato|explicacion|video)"') {
    if ($f.Value -notmatch 'class="cita"') { $hallazgos.Add("Folio ${n}: explicación sin referencia en la esquina") }
    if ($f.Value -notmatch 'class="nota-clave"') { $hallazgos.Add("Folio ${n}: explicación sin 'Nota:'") }
  }
  if ($f.Value -match 'data-tipo="orientadora"' -and ([regex]::Matches($f.Value, 'class="opcion"')).Count -lt 5) { $hallazgos.Add("Folio ${n}: pregunta orientadora con menos de 5 opciones") }
  if ($f.Value -match 'por-verificar') { $hallazgos.Add("Folio ${n}: tiene citas por verificar") }
  if ($f.Value -cmatch 'class="nota-clave">\s*[a-záéíóúñü]') { $hallazgos.Add("Folio ${n}: la 'Nota:' debe empezar con mayúscula") }
  if ($f.Value -match 'class="foto-vacia"') { $hallazgos.Add("Folio ${n}: pendiente del docente (imagen o video que no se puede dibujar)") }
  if ($f.Value -match 'data-tipo="video"' -and $f.Value -notmatch 'class="video"[^>]*data-src="[^"]+"' -and $f.Value -notmatch 'class="foto-vacia"') { $hallazgos.Add("Folio ${n}: video sin enlace (data-src)") }
  if ($f.Value -match 'data-tipo="rubrica"' -and $texto -notmatch 'rubricas/banco\.js') { $hallazgos.Add("Folio ${n}: folio de rúbrica sin cargar ../../rubricas/banco.js") }
}
if ($texto -notmatch 'data-sim="') { $hallazgos.Add("Clase sin gráfico interactivo (data-sim): toda clase lleva al menos uno") }
if ($texto -match '<meta name="duracion" content="([\d.]+)"') {
  $dur = [double]$Matches[1]
  if ([math]::Abs($dur - $suma) -gt 0.01) { $hallazgos.Add("Tiempo: los folios suman $suma min y la clase dura $dur min") }
}

Write-Host "$n folios · $suma min"
if ($hallazgos.Count -eq 0) { Write-Host 'Sin hallazgos de estilo.' ; exit 0 }
$hallazgos | ForEach-Object { Write-Host " - $_" }
exit 1
