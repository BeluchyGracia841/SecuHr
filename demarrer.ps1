# Demarre SecuHR sur un poste Windows : SQL Server et l'API dans Docker, le front
# avec Node. Ni SDK .NET ni terminal Ubuntu a ouvrir.
#
#   demarrer.cmd          demarre tout et ouvre le navigateur
#   demarrer.cmd arret    arrete tout (la base est conservee)
#
param([string]$Action = "")

$Racine   = $PSScriptRoot
$Backend  = Join-Path $Racine "Poject-backend"
$Frontend = Join-Path $Racine "securehr-front-end"
$Logs     = Join-Path $Racine "logs"
$Env_     = Join-Path $Backend ".env"
$PidWsl   = Join-Path $Logs "wsl.pid"
$PortFront = 5173
New-Item -ItemType Directory -Force $Logs | Out-Null

function Write-Etape($t) { Write-Host "`n=== $t ===" -ForegroundColor Cyan }
function Stop-Script($t) { Write-Host $t -ForegroundColor Red; exit 1 }

# --- Docker : Docker Desktop, ou Docker installe dans WSL ---------------------
$DansWsl = $false
function Invoke-Docker { if ($script:DansWsl) { & wsl.exe -- docker @args } else { & docker @args } }
function Test-Docker { Invoke-Docker info *> $null; return ($LASTEXITCODE -eq 0) }

function Find-Docker {
  if ((Get-Command docker -ErrorAction SilentlyContinue) -and (Test-Docker)) { return $true }
  if (-not (Get-Command wsl.exe -ErrorAction SilentlyContinue)) { return $false }
  $script:DansWsl = $true
  if (Test-Docker) { return $true }
  & wsl.exe -u root -- service docker start *> $null
  foreach ($i in 1..10) { if (Test-Docker) { return $true }; Start-Sleep 1 }
  return $false
}

function Get-PidSurPort($port) {
  (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess
}

if (-not (Find-Docker)) {
  Stop-Script "Docker ne repond pas. Demarrez Docker Desktop, ou installez Docker dans Ubuntu (voir INSTALLATION-WINDOWS.md)."
}
Set-Location $Backend

if ($Action -eq "arret") {
  Write-Etape "Arret"
  $p = Get-PidSurPort $PortFront
  if ($p -and (Get-Process -Id $p).ProcessName -eq "node") { Stop-Process -Id $p -Force }
  Invoke-Docker compose stop
  if (Test-Path $PidWsl) {
    $w = Get-Process -Id (Get-Content $PidWsl) -ErrorAction SilentlyContinue
    if ($w -and $w.ProcessName -eq "wsl") { Stop-Process -Id $w.Id -Force }
    Remove-Item $PidWsl
  }
  Write-Host "Arrete. La base est conservee." -ForegroundColor Green
  exit 0
}

# WSL s'eteint quand plus aucune commande n'y tourne, et arrete Docker avec lui.
# Cette commande, sans fenetre, le garde ouvert jusqu'a "demarrer.cmd arret".
if ($DansWsl) {
  $vivant = (Test-Path $PidWsl) -and (Get-Process -Id (Get-Content $PidWsl) -ErrorAction SilentlyContinue)
  if (-not $vivant) {
    (Start-Process wsl.exe -ArgumentList "-- sleep infinity" -WindowStyle Hidden -PassThru).Id | Set-Content $PidWsl
  }
}

# --- Secrets locaux ------------------------------------------------------------
function New-Secret($octets) {
  $b = New-Object byte[] $octets
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  return ([BitConverter]::ToString($b) -replace "-", "").ToLower()
}
function Get-Cle($nom) {
  if (-not (Test-Path $Env_)) { return "" }
  $l = Get-Content $Env_ | Where-Object { $_ -match "^$nom=" } | Select-Object -Last 1
  if ($l) { return ($l -replace "^$nom=", "").Trim("'", '"', " ") } else { return "" }
}
function Add-Cle($nom, $valeur) {
  [IO.File]::AppendAllText($Env_, "`n$nom='$valeur'`n")
}

Write-Etape "1/3  Reglages"
if (-not (Get-Cle "SECUHR_SA_PASSWORD")) {
  # Une base deja creee garde le mot de passe de sa creation : on le reprend de
  # son conteneur, sinon elle deviendrait inaccessible.
  $sa = Invoke-Docker inspect securhr_sql --format "{{range .Config.Env}}{{println .}}{{end}}" 2>$null |
    Where-Object { $_ -match "^SA_PASSWORD=" } | Select-Object -First 1
  if ($sa) { $sa = ($sa -replace "^SA_PASSWORD=", "").Trim() }
  elseif (Invoke-Docker volume ls -q | Where-Object { $_.Trim() -eq "poject-backend_sqlserver_data" }) {
    Stop-Script "Une base existe deja, mais son mot de passe est inconnu. Ecrivez-le dans Poject-backend\.env : SECUHR_SA_PASSWORD=..."
  }
  else { $sa = "Aa1!" + (New-Secret 12) }
  Add-Cle "SECUHR_SA_PASSWORD" $sa
}
if ((Get-Cle "SECUHR_JWT_SECRET").Length -lt 32) { Add-Cle "SECUHR_JWT_SECRET" (New-Secret 32) }
Write-Host "Poject-backend\.env est pret."

# --- Base et API -----------------------------------------------------------------
Write-Etape "2/3  Base et API dans Docker (plusieurs minutes la premiere fois)"
Invoke-Docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Stop-Script "Docker n'a pas pu demarrer la base ou l'API : lisez le message ci-dessus." }

$pret = $false
foreach ($i in 1..90) {
  try {
    if ((Invoke-WebRequest "http://127.0.0.1:5000/health" -UseBasicParsing -TimeoutSec 3).StatusCode -eq 200) { $pret = $true; break }
  } catch { Start-Sleep 2 }
}
if (-not $pret) {
  Invoke-Docker compose logs --tail 25 secuhr.api
  Stop-Script "L'API n'a pas demarre : la raison est dans les lignes ci-dessus."
}
Write-Host "API prete." -ForegroundColor Green

# --- Front -------------------------------------------------------------------------
Write-Etape "3/3  Front"
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { Stop-Script "Node.js manque : https://nodejs.org (version LTS)." }
Set-Location $Frontend
if (-not (Test-Path "node_modules")) { & npm.cmd ci; if ($LASTEXITCODE -ne 0) { Stop-Script "L'installation des paquets du front a echoue." } }
if (-not (Get-PidSurPort $PortFront)) {
  Start-Process cmd.exe -ArgumentList "/c npm run dev -- --port $PortFront --strictPort > `"$Logs\front.log`" 2>&1" -WindowStyle Hidden
  foreach ($i in 1..45) { if (Get-PidSurPort $PortFront) { break }; Start-Sleep 1 }
}
if (-not (Get-PidSurPort $PortFront)) { Stop-Script "Le front n'a pas demarre : voir logs\front.log" }

Write-Host "`nSecuHR tourne : http://localhost:$PortFront" -ForegroundColor Green
Write-Host "Premiere connexion, sur une base neuve : admin / Admin123!"
Write-Host "Pour arreter : demarrer.cmd arret"
Start-Process "http://localhost:$PortFront"
