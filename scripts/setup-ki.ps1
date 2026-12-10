# Norsk for Deg: Einrichtung eines kostenlosen lokalen Sprachmodells (Windows)
# 1) Install Ollama (winget, if not yet present)
# 2) Download Gemma 3 (12B + 4B; free, good German and Norwegian)
#    Note: the Norwegian Borealis models only answer in Norwegian, even when
#    German is requested - unsuitable for German explanations. They are removed.
# 3) Switch .env to AI_PROVIDER=ollama
# 4) Quick test of the model and rebuild the app
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Info($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Ok($t) { Write-Host "   $t" -ForegroundColor Green }
function Warn($t) { Write-Host "   $t" -ForegroundColor Yellow }

$big = 'gemma3:12b'
$small = 'gemma3:4b'
$old = @('hf.co/NbAiLab/borealis-12b-gguf', 'hf.co/NbAiLab/borealis-4b-gguf')
$api = 'http://127.0.0.1:11434'

# ---------- 1) Ollama ----------
Info 'Ollama pruefen'
$ollama = $null
$cmd = Get-Command ollama -ErrorAction SilentlyContinue
if ($cmd) { $ollama = $cmd.Source }
$default = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
if (-not $ollama -and (Test-Path $default)) { $ollama = $default }
$installedNow = $false
if (-not $ollama) {
  Info 'Ollama wird installiert (offizielles Paket ueber winget, ca. 1 GB)'
  winget install --id Ollama.Ollama -e --accept-source-agreements --accept-package-agreements
  if (Test-Path $default) { $ollama = $default; $installedNow = $true }
  else { throw 'Ollama wurde nach der Installation nicht gefunden. Bitte von https://ollama.com/download installieren und dieses Skript erneut starten.' }
}
Ok "Ollama: $ollama"

# Larger context window so that learning context + answer fit (applies after restarting Ollama)
[Environment]::SetEnvironmentVariable('OLLAMA_CONTEXT_LENGTH', '8192', 'User')
$env:OLLAMA_CONTEXT_LENGTH = '8192'

function Test-Ollama { try { Invoke-RestMethod "$api/api/version" -TimeoutSec 3 | Out-Null; return $true } catch { return $false } }
if ($installedNow -and (Test-Ollama)) {
  # Restart right after installation so that the larger context window applies
  Get-Process -Name 'ollama*' -ErrorAction SilentlyContinue | Stop-Process -Force
  Start-Sleep 2
}
if (-not (Test-Ollama)) {
  Info 'Ollama wird gestartet'
  Start-Process -FilePath $ollama -ArgumentList 'serve' -WindowStyle Hidden
  for ($i = 0; $i -lt 40 -and -not (Test-Ollama); $i++) { Start-Sleep 1 }
  if (-not (Test-Ollama)) { throw 'Ollama antwortet nicht. Bitte Ollama aus dem Startmenue starten und das Skript erneut ausfuehren.' }
}
Ok 'Ollama laeuft.'

# ---------- 2) Video memory and models ----------
Info 'Grafikkarte pruefen'
$vram = 0
try {
  $out = & nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits 2>$null
  if ($out) { $vram = [int](($out | Select-Object -First 1).Trim()) }
} catch { }
if ($vram -gt 0) { Ok "NVIDIA-Grafikspeicher: $vram MB" } else { Warn 'Keine NVIDIA-Grafikkarte erkannt - das Modell laeuft dann auf dem Prozessor (langsamer).' }

$pulled = @()
foreach ($m in @($big, $small)) {
  Info "Modell laden: $m  (kann je nach Leitung einige Minuten dauern)"
  & $ollama pull $m
  if ($LASTEXITCODE -eq 0) { $pulled += $m; Ok "geladen: $m" } else { Warn "konnte nicht geladen werden: $m" }
}
if ($pulled.Count -eq 0) { throw 'Kein Modell konnte geladen werden. Bitte die Meldungen oben an Claude schicken.' }

$light = if ($pulled -contains $small) { $small } else { $pulled[0] }
$main = $light
if ($pulled -contains $big -and $vram -ge 8000) { $main = $big }
elseif ($pulled -contains $big) { Warn 'Weniger als 8 GB Grafikspeicher erkannt: Fuer den Tutor wird das schnellere 4B-Modell eingestellt. Das 12B-Modell ist geladen und kann in .env (AI_MODEL) gewaehlt werden.' }

# ---------- 3) Adjust .env ----------
Info '.env anpassen'
$envPath = Join-Path $root '.env'
if (-not (Test-Path $envPath)) { Copy-Item (Join-Path $root '.env.example') $envPath }
# Keep a self-chosen main model (e.g. gemma4:12b) if it is installed
$chosen = ''
foreach ($l in [IO.File]::ReadAllLines($envPath)) { if ($l -match '^\s*AI_MODEL\s*=\s*(\S+)\s*$') { $chosen = $Matches[1] } }
if ($chosen -and $chosen -ne $main) {
  & $ollama show $chosen *> $null
  if ($LASTEXITCODE -eq 0) { $main = $chosen; Ok "Eigenes Modell bleibt eingestellt: $chosen" }
}
$lines = [System.Collections.Generic.List[string]]::new()
foreach ($l in [IO.File]::ReadAllLines($envPath)) {
  if ($l -match '^\s*(AI_PROVIDER|AI_MODEL|AI_MODEL_LIGHT|AI_BASE_URL)\s*=') { continue }
  # Clear old Claude prices/timeout: otherwise Ollama counts as paid and 30 s is too short for 12B
  if ($l -match '^\s*(AI_TIMEOUT_MS|AI_PRICE_[A-Z_]+)\s*=\s*\S') { $lines.Add($Matches[1] + '='); continue }
  $lines.Add($l)
}
$lines.Add('')
$lines.Add('# Eingerichtet von scripts/setup-ki.ps1')
$lines.Add('AI_PROVIDER=ollama')
$lines.Add("AI_MODEL=$main")
$lines.Add("AI_MODEL_LIGHT=$light")
[IO.File]::WriteAllLines($envPath, $lines, (New-Object System.Text.UTF8Encoding $false))
Ok "AI_PROVIDER=ollama, AI_MODEL=$main, AI_MODEL_LIGHT=$light"

# ---------- 4) Quick test ----------
Info 'Kurztest des Modells (erster Aufruf laedt das Modell in den Speicher)'
try {
  $body = @{ model = $light; stream = $false; response_format = @{ type = 'json_object' }; messages = @(@{ role = 'user'; content = 'Antworte nur mit JSON: {"hilsen": "<kurzer Gruss auf Norwegisch>", "erklaerung": "<ein Satz auf Deutsch, was der Gruss bedeutet>"}' }) } | ConvertTo-Json -Depth 5
  $r = Invoke-RestMethod "$api/v1/chat/completions" -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 300
  Ok ("Antwort: " + $r.choices[0].message.content)
} catch { Warn "Kurztest fehlgeschlagen: $($_.Exception.Message)" }

# ---------- 5) Remove old Borealis models (disk space) ----------
$installed = @()
try { $installed = (Invoke-RestMethod "$api/api/tags" -TimeoutSec 10).models | ForEach-Object { $_.name } } catch { }
foreach ($m in $old) {
  if ($installed | Where-Object { $_ -like "$m*" }) {
    & $ollama rm $m
    if ($LASTEXITCODE -eq 0) { Ok "entfernt: $m" } else { Warn "konnte nicht entfernt werden: $m" }
  }
}

# ---------- 6) Build the app ----------
Info 'App neu bauen'
if (-not (Test-Path (Join-Path $root 'node_modules'))) { & npm.cmd install }
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build fehlgeschlagen.' }

Write-Host "`nFertig! Falls die App noch laeuft: Fenster schliessen bzw. im Terminal Strg+C druecken und start.bat doppelklicken." -ForegroundColor Green
Write-Host 'Unter Einstellungen sollte dann stehen: Ollama - kostenlos - lokal.' -ForegroundColor Green
