# Vennskap: Zugriff aus dem lokalen Netz (WLAN/Handy-Hotspot) freigeben oder aufheben.
# Share:   HOST=0.0.0.0 in .env + firewall rule "local subnet only" for the ports, only in networks marked as private (1.10.0).
#          A network that Windows calls public is only changed to private after a question (default answer: no).
# Unshare: HOST=127.0.0.1 + remove the rule.
# Sharing also asks whether new people may create an account themselves (ALLOW_REGISTRATION in .env, default answer: no).
# Unsharing leaves that setting as it is.
# Nothing is opened to the internet: the rule only allows devices in the same network.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Info($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Ok($t) { Write-Host "   $t" -ForegroundColor Green }
function Warn($t) { Write-Host "   $t" -ForegroundColor Yellow }

# name kept from „Norsk for Deg“: an existing rule is found and reused
$ruleName = 'Norsk Sprakcoach (lokales Netz)'
$envPath = Join-Path $root '.env'
if (-not (Test-Path $envPath)) { Copy-Item (Join-Path $root '.env.example') $envPath }

# Read the port from .env (default 3000)
$port = 3000
$httpsPort = 3443
foreach ($l in [IO.File]::ReadAllLines($envPath)) {
  if ($l -match '^\s*PORT\s*=\s*(\d+)') { $port = [int]$Matches[1] }
  if ($l -match '^\s*HTTPS_PORT\s*=\s*(\d+)') { $httpsPort = [int]$Matches[1] }
}

# Sets one value in .env (replaces the line, or adds it). Nothing else in the file is touched or shown.
function Set-EnvValue($name, $value) {
  $pattern = '^\s*' + [regex]::Escape($name) + '\s*='
  $lines = [System.Collections.Generic.List[string]]::new()
  $done = $false
  foreach ($l in [IO.File]::ReadAllLines($envPath)) {
    if ($l -match $pattern) {
      if (-not $done) { $lines.Add("$name=$value"); $done = $true }
      continue
    }
    $lines.Add($l)
  }
  if (-not $done) { $lines.Add("$name=$value") }
  [IO.File]::WriteAllLines($envPath, $lines, (New-Object System.Text.UTF8Encoding $false))
}

function Set-Host($value) { Set-EnvValue 'HOST' $value }

# May new people create an account themselves? Not set in .env = yes (default of the app).
function Get-RegistrationOpen {
  # as the server reads it (src/server/config.ts): the first line counts, quotes around the value are ignored
  foreach ($l in [IO.File]::ReadAllLines($envPath)) {
    if ($l -match '^\s*ALLOW_REGISTRATION\s*=\s*(.*)$') {
      $v = $Matches[1].Trim()
      if ($v.Length -ge 2 -and (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'")))) { $v = $v.Substring(1, $v.Length - 2) }
      return ($v -eq '') -or ($v -match '^(1|true|yes|ja)$')
    }
  }
  return $true
}

function Show-Registration {
  if (Get-RegistrationOpen) { Warn 'Neue Konten: erlaubt - wer die Adresse oeffnen kann, kann sich selbst ein Konto anlegen.' }
  else { Ok 'Neue Konten: gesperrt - nur wer schon ein Konto hat, kann sich anmelden.' }
}

function Get-LanAddresses {
  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' -and $_.AddressState -eq 'Preferred' } |
    ForEach-Object {
      $alias = $_.InterfaceAlias
      $cat = (Get-NetConnectionProfile -InterfaceAlias $alias -ErrorAction SilentlyContinue).NetworkCategory
      [pscustomobject]@{ Ip = $_.IPAddress; Adapter = $alias; Profil = $cat }
    }
}

# Networks this PC is connected to right now and that Windows treats as public: there the firewall rule does not apply.
function Get-PublicNetworks {
  @(Get-NetConnectionProfile -ErrorAction SilentlyContinue |
    Where-Object { $_.NetworkCategory -eq 'Public' -and $_.IPv4Connectivity -notin @('Disconnected', 'NoTraffic') })
}

Write-Host ''
Write-Host '  Vennskap im lokalen Netz (WLAN oder Handy-Hotspot)' -ForegroundColor Cyan
Write-Host ''
Write-Host "  [1] Freigeben: Andere Geraete im selben Netz koennen Vennskap unter https://<PC-Adresse>:$httpsPort oeffnen."
Write-Host '      Sie muessen sich trotzdem mit einem eigenen Konto anmelden. Du wirst gefragt, ob sich neue Personen'
Write-Host '      selbst ein Konto anlegen duerfen (Vorgabe: Nein).'
Write-Host '      Die Freigabe gilt nur in Netzen, die Windows als "Privat" fuehrt (dein Zuhause, dein Hotspot) - nicht in'
Write-Host '      oeffentlichen WLANs (Hotel, Schule, Cafe). Sie bleibt, bis du [2] waehlst.'
Write-Host '  [2] Freigabe aufheben: Vennskap ist nur noch an diesem PC erreichbar. (Ob neue Konten erlaubt sind, bleibt wie es ist.)'
Write-Host '  [3] Nur Status anzeigen'
Write-Host ''
$choice = Read-Host '  Auswahl (1/2/3)'

if ($choice -eq '1') {
  # the question comes first: if the window is closed at the question, nothing is shared yet
  Info 'Neue Konten'
  Write-Host '   Duerfen sich neue Personen selbst ein Konto anlegen, solange Vennskap im Netz freigegeben ist?'
  Write-Host '   N = Nein (empfohlen): Nur wer schon ein Konto hat, kann sich anmelden.'
  Write-Host '   J = Ja: Jede Person im selben Netz, die die Adresse oeffnet, kann sich ein Konto anlegen'
  Write-Host '       und damit auch den KI-Tutor nutzen, falls einer eingerichtet ist.'
  $reg = Read-Host '   Neue Konten erlauben? (J/N, Eingabetaste = Nein)'
  if ($reg -match '^[jJyY]') {
    Set-EnvValue 'ALLOW_REGISTRATION' 'true'
    Warn 'Neue Konten sind erlaubt (.env: ALLOW_REGISTRATION=true).'
    Warn 'Wenn alle ihr Konto haben: netzwerk.bat noch einmal starten, [1] waehlen und hier mit N antworten.'
  } else {
    Set-EnvValue 'ALLOW_REGISTRATION' 'false'
    Ok 'Neue Konten sind gesperrt (.env: ALLOW_REGISTRATION=false). Bestehende Konten koennen sich weiter anmelden.'
    Ok 'So kommt spaeter eine weitere Person dazu: In Vennskap unter Einstellungen -> Benutzerverwaltung legst du als Admin'
    Ok 'ein Konto fuer sie an. Die Sperre kann dabei bestehen bleiben.'
    Ok 'Bestehende Konten verwaltest du dort oder mit benutzer.bat (Passwort neu setzen, Admin-Rechte, Konto loeschen).'
    Warn 'Gibt es noch gar kein Konto, laesst sich das erste trotzdem anlegen und wird Admin - lege deins an, bevor du freigibst.'
  }

  Info ".env: HOST=0.0.0.0"
  Set-Host '0.0.0.0'
  Ok 'Server nimmt nach dem naechsten Start Verbindungen aus dem Netz an.'

  Info "Firewall: Port $httpsPort (verschluesselt) und $port (Zertifikat, Hinweisseite) fuer das lokale Subnetz erlauben"
  Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort @($port, $httpsPort) `
    -RemoteAddress LocalSubnet -Action Allow -Profile Private `
    -Description 'Von Vennskap / Norsk for Deg (netzwerk.bat) angelegt. Erlaubt nur Geraete im selben Netz, nur in privaten Netzen.' | Out-Null
  Ok 'Regel angelegt: nur in privaten Netzen, nur fuer Geraete im selben Netz.'
  Warn "Die Regel gilt fuer die Ports $port und $httpsPort und fuer jedes Programm, das dort lauscht - nicht nur fuer Vennskap."

  # In a public network the rule has no effect. Private is right for one's own Wi-Fi or hotspot only - so ask, one by one.
  foreach ($net in (Get-PublicNetworks)) {
    Warn ('Das Netz "' + $net.Name + '" (' + $net.InterfaceAlias + ') fuehrt Windows als OEFFENTLICH. Dort kommen andere Geraete nicht durch.')
    Warn 'Als "Privat" einstufen nur, wenn es dein eigenes Netz ist (Zuhause, eigener Hotspot). In privaten Netzen ist der PC'
    Warn 'auch fuer andere Windows-Funktionen sichtbar, z. B. Datei- und Druckerfreigabe, falls eingeschaltet.'
    $own = Read-Host '   Ist das dein eigenes Netz und soll es privat werden? (J/N, Eingabetaste = Nein)'
    if ($own -match '^[jJyY]') {
      try {
        Set-NetConnectionProfile -InterfaceIndex $net.InterfaceIndex -NetworkCategory Private -ErrorAction Stop
        Ok 'Das Netz ist jetzt privat. Zurueck: Windows-Einstellungen -> Netzwerk und Internet -> Eigenschaften des Netzes.'
      } catch {
        Warn ('Das hat nicht geklappt: ' + $_.Exception.Message)
        Warn 'Von Hand: Windows-Einstellungen -> Netzwerk und Internet -> Eigenschaften des Netzes -> Privates Netzwerk.'
      }
    } else {
      Ok 'Nicht geaendert. In diesem Netz ist Vennskap nur an diesem PC erreichbar.'
    }
  }

  # Block rules for node.exe take precedence over any allow rule. They are created
  # when the Windows Firewall prompt was cancelled on the first start.
  $blocks = @(Get-NetFirewallApplicationFilter -ErrorAction SilentlyContinue |
    Where-Object { $_.Program -like '*node.exe' } |
    Get-NetFirewallRule -ErrorAction SilentlyContinue |
    Where-Object { $_.Direction -eq 'Inbound' -and $_.Action -eq 'Block' -and $_.Enabled -eq 'True' })
  if ($blocks.Count -gt 0) {
    Warn 'Gefunden: Windows blockiert Node.js fuer eingehende Verbindungen:'
    $blocks | ForEach-Object { Warn ("   - " + $_.DisplayName + " (Profil: " + $_.Profile + ")") }
    Warn 'Solange diese Regeln aktiv sind, kommen andere Geraete NICHT durch.'
    Warn 'Achtung: Das Deaktivieren betrifft ALLE Node.js-Programme auf diesem PC, nicht nur Vennskap.'
    $ans = Read-Host '   Diese Blockierregeln deaktivieren? (J/N)'
    if ($ans -match '^[jJyY]') {
      $blocks | Disable-NetFirewallRule
      Ok 'Blockierregeln deaktiviert (nicht geloescht - in der Windows-Firewall wieder einschaltbar).'
    } else {
      Warn 'Nicht geaendert.'
    }
  }

  Info 'So erreichen andere Geraete Vennskap'
  $addrs = @(Get-LanAddresses)
  if ($addrs.Count -eq 0) { Warn 'Keine Netzwerkadresse gefunden. Ist der PC mit dem Hotspot verbunden?' }
  foreach ($a in $addrs) { Ok ("https://" + $a.Ip + ":$httpsPort   (" + $a.Adapter + ", Profil: " + $a.Profil + ")") }
  Write-Host ''
  Warn 'Jetzt Vennskap neu starten: das Fenster mit "npm start" schliessen und start.bat doppelklicken.'
  Write-Host ''
  Info 'Zertifikat auf jedem anderen Geraet installieren (einmalig, noetig fuer die Anmeldung und das Mikrofon)'
  Ok 'Vennskap erstellt beim Start ein eigenes Zertifikat nur fuer dein Heimnetz (data\certs).'
  if ($addrs.Count -gt 0) { Ok ("1. Am iPhone in Safari oeffnen: http://" + $addrs[0].Ip + ":$port/zertifikat.crt  -> Erlauben") }
  Ok '2. Einstellungen -> Profil geladen -> Installieren'
  Ok '   Vorher vergleichen: Der Fingerabdruck (SHA-256) im Profil muss der sein, den Vennskap beim Start im Fenster zeigt.'
  Ok '3. Einstellungen -> Allgemein -> Info -> Zertifikatsvertrauenseinstellungen ->'
  Ok '   "Norsk for Deg lokal" einschalten'
  if ($addrs.Count -gt 0) { Ok ("4. Vennskap immer ueber https://" + $addrs[0].Ip + ":$httpsPort oeffnen.") }
  Ok "Die Adresse mit http und :$port zeigt anderen Geraeten nur noch diese Anleitung. An diesem PC bleibt http://localhost:$port."
  Ok 'Handys und Tablets mit Android: in den Einstellungen nach "CA-Zertifikat" suchen und die geladene Datei installieren.'
}
elseif ($choice -eq '2') {
  Info ".env: HOST=127.0.0.1"
  Set-Host '127.0.0.1'
  Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  Ok 'Freigabe aufgehoben, Firewall-Regel entfernt.'
  Info 'Neue Konten (unveraendert)'
  Show-Registration
  Ok 'Das Aufheben der Freigabe aendert diese Einstellung nicht. Aendern: netzwerk.bat -> [1] oder ALLOW_REGISTRATION in .env.'
  Ok 'Netze, die du als privat eingestuft hast, bleiben privat (Windows-Einstellungen -> Netzwerk und Internet).'
  Warn 'Zuvor deaktivierte Blockierregeln fuer Node.js bleiben deaktiviert (in der Windows-Firewall wieder einschaltbar).'
  Warn 'Vennskap neu starten (start.bat), damit es gilt.'
}
else {
  Info 'Status'
  $h = '127.0.0.1'
  foreach ($l in [IO.File]::ReadAllLines($envPath)) { if ($l -match '^\s*HOST\s*=\s*(\S+)') { $h = $Matches[1] } }
  if ($h -eq '0.0.0.0') { Ok "HOST=$h (aus dem Netz erreichbar, soweit die Firewall es erlaubt)" } else { Warn "HOST=$h (nur an diesem PC erreichbar)" }
  $rules = @(Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue)
  if ($rules.Count -eq 0) { Warn 'Keine Firewall-Regel von Vennskap.' }
  elseif (@($rules | Where-Object { "$($_.Profile)" -ne 'Private' }).Count -gt 0) {
    Warn 'Die Firewall-Regel stammt aus einer aelteren Version und gilt auch in oeffentlichen WLANs.'
    Warn 'Auf private Netze begrenzen: netzwerk.bat noch einmal starten und [1] waehlen.'
  } else { Ok 'Firewall-Regel vorhanden (nur private Netze).' }
  foreach ($net in (Get-PublicNetworks)) { Warn ('Netz "' + $net.Name + '" ist oeffentlich: Dort ist Vennskap nur an diesem PC erreichbar.') }
  Show-Registration
  foreach ($a in @(Get-LanAddresses)) { Ok ("PC-Adresse: " + $a.Ip + " (" + $a.Adapter + ", Profil: " + $a.Profil + ")") }
}
