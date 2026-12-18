# Vennskap: Norwegische Open-Source-Stimmen fuer die Sprachausgabe des Kurses „Norsk for Deg“ einrichten
# (der Kurs „Deutsch fuer Dich“ liest mit seinen Aufnahmen und den Stimmen des Geraets vor)
# 1) Download Piper (open source, runs locally; release 2023.11.14-2 for Windows)
# 2) Download two Bokmaal voices:
#    - no_NO-talesyntese-medium (rhasspy/piper-voices, MIT; data: NST/Spraakbanken)
#    - no_NO-nvcc-medium (rhasspy/piper-voices, CC0; NB Spraakbanken, 10 speakers - including female voices)
# 3) Generate and play a sample sentence
# Everything goes into the folder tools\piper of this project. To remove: delete the folder.
param([switch]$NoPlay)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # sonst ist Invoke-WebRequest sehr langsam
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Info($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Ok($t) { Write-Host "   $t" -ForegroundColor Green }
function Warn($t) { Write-Host "   $t" -ForegroundColor Yellow }

$tools = Join-Path $root 'tools'
$piperDir = Join-Path $tools 'piper'
$voices = Join-Path $piperDir 'voices'
$exe = Join-Path $piperDir 'piper.exe'

$piperUrl = 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip'
$voiceFiles = @(
  @{ Name = 'no_NO-talesyntese-medium'; Base = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/no/no_NO/talesyntese/medium/no_NO-talesyntese-medium' },
  @{ Name = 'no_NO-nvcc-medium'; Base = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/no/no_NO/nvcc/medium/no_NO-nvcc-medium' }
)

function Get-File($url, $target, $minBytes) {
  if ((Test-Path $target) -and ((Get-Item $target).Length -ge $minBytes)) { Ok ("vorhanden: " + (Split-Path -Leaf $target)); return }
  $tmp = "$target.download"
  Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing
  $len = (Get-Item $tmp).Length
  if ($len -lt $minBytes) { Remove-Item $tmp -Force; throw "Download zu klein ($len Bytes): $url" }
  Move-Item $tmp $target -Force
  Ok ("geladen: " + (Split-Path -Leaf $target) + " (" + [math]::Round($len / 1MB, 1) + " MB)")
}

# ---------- 1) Piper ----------
Info 'Piper (Sprachausgabe-Programm) einrichten'
New-Item -ItemType Directory -Force -Path $tools | Out-Null
if (-not (Test-Path $exe)) {
  $zip = Join-Path $tools 'piper_windows_amd64.zip'
  Get-File $piperUrl $zip 10MB
  Expand-Archive -Path $zip -DestinationPath $tools -Force   # enthaelt den Ordner "piper"
  Remove-Item $zip -Force
}
if (-not (Test-Path $exe)) { throw "piper.exe wurde nach dem Entpacken nicht gefunden ($exe)." }
Ok "Piper: $exe"

# ---------- 2) Voices ----------
Info 'Norwegische Stimmen laden (je ca. 63-77 MB)'
New-Item -ItemType Directory -Force -Path $voices | Out-Null
foreach ($v in $voiceFiles) {
  Get-File ($v.Base + '.onnx') (Join-Path $voices ($v.Name + '.onnx')) 30MB
  Get-File ($v.Base + '.onnx.json') (Join-Path $voices ($v.Name + '.onnx.json')) 1KB
}

# Piper 2023.11.14-2 aborts if the phoneme list of a voice contains entries of several characters
# (Talesyntese: diphthongs like "a" + "I" with IDs 161-165, error "is not a single codepoint").
# This version splits phonemes into single characters anyway and never uses these entries - they are removed.
# The original is kept as .orig.
# With Node.js instead of ConvertFrom-Json: PowerShell does not distinguish "x" and "X" (both are separate phonemes).
$repairJs = @'
const fs = require('fs');
const f = process.argv[1];
const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const multi = Object.keys(j.phoneme_id_map).filter((k) => [...k].length !== 1);
if (multi.length) {
  if (!fs.existsSync(f + '.orig')) fs.copyFileSync(f, f + '.orig');
  for (const k of multi) delete j.phoneme_id_map[k];
  fs.writeFileSync(f, JSON.stringify(j, null, 2));
}
console.log(multi.length);
'@
function Repair-PhonemeMap($jsonPath) {
  $n = & node -e $repairJs $jsonPath
  if ($LASTEXITCODE -ne 0) { throw "Lautliste konnte nicht angepasst werden: $jsonPath" }
  if ([int]$n -gt 0) { Ok ((Split-Path -Leaf $jsonPath) + ': ' + $n + ' Doppellaute fuer diese Piper-Version entfernt') }
}
foreach ($v in $voiceFiles) { Repair-PhonemeMap (Join-Path $voices ($v.Name + '.onnx.json')) }

# ---------- 3) Sample sentence ----------
Info 'Stimmen testen'
# Text as JSON with \u escapes for ae/oe/aa - independent of the code page
$json = '{"text": "Hei! Velkommen til Norsk. N\u00e5 kan du h\u00f8re norsk p\u00e5 alle enheter."}'
$first = $null
foreach ($v in $voiceFiles) {
  $model = Join-Path $voices ($v.Name + '.onnx')
  $test = Join-Path $tools ($v.Name + '-probe.wav')
  Push-Location $piperDir
  # Piper writes status messages to stderr - with "Stop" PowerShell 5 would abort on that as an error
  $eap = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { $json | & $exe --model $model --output_file $test --json-input 2>&1 | Out-Null } finally { $ErrorActionPreference = $eap; Pop-Location }
  if ((Test-Path $test) -and (Get-Item $test).Length -ge 10KB) {
    Ok ($v.Name + ': funktioniert')
    if (-not $first) { $first = $test } else { Remove-Item $test -Force }
  } else {
    Remove-Item $test -Force -ErrorAction SilentlyContinue
    if ($v.Name -eq 'no_NO-talesyntese-medium') { throw 'Piper hat keine Audiodatei erzeugt. Bitte die Meldungen oben an Claude schicken.' }
    Warn ($v.Name + ': funktioniert mit dieser Piper-Version nicht - wird entfernt, Dialoge nutzen dann eine Stimme.')
    Remove-Item (Join-Path $voices ($v.Name + '.onnx*')) -Force -ErrorAction SilentlyContinue
  }
}
if ($first -and -not $NoPlay) {
  Ok 'Probesatz wird abgespielt ...'
  try { (New-Object Media.SoundPlayer $first).PlaySync() } catch { Warn 'Abspielen hier nicht moeglich - in der App testen.' }
  Remove-Item $first -Force -ErrorAction SilentlyContinue
}

Write-Host ''
Ok 'Fertig! Jetzt Vennskap neu starten: das Fenster mit "npm start" schliessen und start.bat doppelklicken.'
Ok 'Im Startfenster steht dann "Sprachausgabe: Piper (lokal) - Talesyntese (Mann), Nvcc (Frau)".'
