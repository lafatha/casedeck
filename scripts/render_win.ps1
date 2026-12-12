# Renders every slide of a .pptx to PNG with Microsoft PowerPoint (Windows). Called by render.sh.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File render_win.ps1 <deck.pptx> <outdir>
param([string]$Deck, [string]$Out)
$Deck = (Resolve-Path $Deck).Path
New-Item -ItemType Directory -Force $Out | Out-Null
$Out = (Resolve-Path $Out).Path
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open($Deck, $true, $false, $false)  # read-only, no title, no window
  $i = 0
  foreach ($s in $p.Slides) {
    $i++
    $s.Export((Join-Path $Out ("slide-{0:D2}.png" -f $i)), "PNG", 1600, 900)
  }
  $p.Close()
} finally { $app.Quit() }
Get-ChildItem $Out -Filter *.png | ForEach-Object { $_.FullName }
