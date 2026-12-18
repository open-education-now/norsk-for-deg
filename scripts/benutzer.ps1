# Vennskap: Benutzer verwalten (auch ohne Anmeldung, z. B. bei vergessenem Passwort) - jeder Kurs hat eigene Konten
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
if (-not (Test-Path (Join-Path $root 'node_modules\.bin\tsx.cmd'))) { & npm.cmd install }
$tsx = Join-Path $root 'node_modules\.bin\tsx.cmd'
$env:NODE_OPTIONS = '--disable-warning=ExperimentalWarning'
# Note: do not name it "Cli" - that is a built-in PowerShell alias for Clear-Item
function Invoke-Norsk { & $tsx 'src\server\db\cli.ts' @args $script:kurs }

Write-Host "`n== Welcher Kurs?" -ForegroundColor Cyan
Write-Host '  1  Norsk for Deg (Norwegisch lernen)'
Write-Host '  2  Deutsch fuer Dich (Deutsch lernen)'
$script:kurs = if ((Read-Host "`nAuswahl") -eq '2') { '--kurs=de' } else { '--kurs=no' }

while ($true) {
  Write-Host "`n== Benutzer" -ForegroundColor Cyan
  Invoke-Norsk users
  Write-Host "`n  1  Passwort neu setzen"
  Write-Host '  2  Admin-Rechte geben'
  Write-Host '  3  Admin-Rechte entziehen'
  Write-Host '  4  Konto loeschen (endgueltig, mit allen Lerndaten)'
  Write-Host '  0  Beenden'
  $choice = Read-Host "`nAuswahl"
  if ($choice -eq '0' -or $choice -eq '') { break }
  if ($choice -notin @('1', '2', '3', '4')) { Write-Host 'Bitte 0 bis 4 eingeben.' -ForegroundColor Yellow; continue }
  $name = Read-Host 'Benutzername'
  if (-not $name) { continue }
  switch ($choice) {
    '1' {
      $p1 = Read-Host 'Neues Passwort (mind. 8 Zeichen)' -AsSecureString
      $p2 = Read-Host 'Passwort wiederholen' -AsSecureString
      $plain1 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p1))
      $plain2 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p2))
      if ($plain1 -ne $plain2) { Write-Host 'Die Passwoerter stimmen nicht ueberein.' -ForegroundColor Yellow }
      else {
        $env:NORSK_NEW_PASSWORD = $plain1
        try { Invoke-Norsk user-password $name } finally { Remove-Item Env:NORSK_NEW_PASSWORD -ErrorAction SilentlyContinue }
      }
      $plain1 = $null; $plain2 = $null
    }
    '2' { Invoke-Norsk user-admin $name }
    '3' { Invoke-Norsk user-admin $name --off }
    '4' {
      $confirm = Read-Host "Konto '$name' wirklich endgueltig loeschen? Zum Bestaetigen LOESCHEN eingeben"
      if ($confirm -eq 'LOESCHEN') { Invoke-Norsk user-delete $name --yes } else { Write-Host 'Abgebrochen.' -ForegroundColor Yellow }
    }
  }
}
