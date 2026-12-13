#!/usr/bin/env bash
#
# Demarre SecuHR en local : SQL Server dans Docker, l'API .NET et le front Vite
# sur la machine (c'est le mode de developpement : le rechargement a chaud
# marche, et les migrations EF se lancent depuis l'hote).
#
#   ./lancer-projet.sh              -> demarre tout
#   ./lancer-projet.sh --arret      -> arrete tout
#   ./lancer-projet.sh --etat       -> dit ce qui tourne
#   ./lancer-projet.sh --sans-build -> demarre sans recompiler l'API
#
# Tout en Docker (API comprise) : cd Poject-backend && docker compose up -d
#
set -euo pipefail

RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$RACINE/Poject-backend"
FRONTEND="$RACINE/securehr-front-end"
LOGS="$RACINE/logs"
CONTENEUR="securhr_sql"
PORT_API=5000
PORT_FRONT=5173

# Si le SDK installe est plus recent que net8.0 (cas d'un poste en .NET 9/10).
export DOTNET_ROLL_FORWARD=Major

# Les outils .NET installes en global ne sont pas toujours dans le PATH,
# notamment sous Git Bash : dotnet-ef sert aux migrations.
export PATH="$PATH:$HOME/.dotnet/tools"

bleu()  { printf "\033[1;34m%s\033[0m\n" "$*"; }
vert()  { printf "\033[1;32m%s\033[0m\n" "$*"; }
rouge() { printf "\033[1;31m%s\033[0m\n" "$*" >&2; }

# Git Bash / MSYS sous Windows : pas de "ss", pas de "kill" sur les PID Windows.
WINDOWS=0
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) WINDOWS=1 ;; esac

# WSL est un Linux normal pour ce script, mais ses services ne se demarrent pas
# comme ailleurs : le message d'erreur de Docker n'est pas le meme.
WSL=0
grep -qi microsoft /proc/version 2>/dev/null && WSL=1

port_occupe() {
  if [ "$WINDOWS" = "1" ]; then
    netstat -ano 2>/dev/null | grep -qE "TCP[[:space:]]+[^[:space:]]*:$1[[:space:]]+.*LISTENING"
  else
    ss -ltn 2>/dev/null | grep -q ":$1 "
  fi
}

pid_sur_port() {
  if [ "$WINDOWS" = "1" ]; then
    # Sous Windows le PID est la derniere colonne de netstat -ano.
    netstat -ano 2>/dev/null \
      | grep -E "TCP[[:space:]]+[^[:space:]]*:$1[[:space:]]+.*LISTENING" \
      | awk '{print $NF}' | tr -d '\r' | head -1
  else
    ss -ltnp 2>/dev/null | grep ":$1 " | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2
  fi
}

# Un outil .NET global (dotnet-ef) est un petit executable qui cherche le
# runtime tout seul. Installe par apt, dotnet vit dans /usr/lib/dotnet, que
# l'outil ne devine pas : il echoue sur "You must install .NET to run this
# application" alors que "dotnet --version" repond. DOTNET_ROOT le lui dit.
# Sous Windows, le chemin de style MSYS embrouillerait dotnet.exe : on laisse.
if [ "$WINDOWS" = "0" ] && [ -z "${DOTNET_ROOT:-}" ] && command -v dotnet >/dev/null 2>&1; then
  racine_dotnet="$(dirname "$(readlink -f "$(command -v dotnet)")")"
  [ -d "$racine_dotnet/host/fxr" ] && export DOTNET_ROOT="$racine_dotnet"
fi

arreter_pid() {
  if [ "$WINDOWS" = "1" ]; then
    # Les // evitent que MSYS prenne /F et /PID pour des chemins. //T tue aussi
    # les processus enfants : npm et dotnet en lancent.
    taskkill //F //T //PID "$1" >/dev/null 2>&1 || true
  else
    kill "$1" 2>/dev/null || true
  fi
}

# --- Outils necessaires -----------------------------------------------------
# Mieux vaut une liste claire de ce qui manque qu'un "command not found" au
# milieu du script.
verifier_prerequis() {
  manquant=0

  if ! command -v docker >/dev/null 2>&1; then
    rouge "Docker est introuvable."
    if [ "$WINDOWS" = "1" ]; then
      echo "  Vous etes dans Git Bash. Deux possibilites :" >&2
      echo >&2
      echo "  A. Docker est deja installe dans WSL (Ubuntu) ?" >&2
      echo "     Git Bash ne le verra jamais : il n'execute que des programmes" >&2
      echo "     Windows, et ce Docker-la vit du cote Linux. Ouvrez le terminal" >&2
      echo "     Ubuntu et relancez ce script depuis la-bas." >&2
      echo "     Voir INSTALLATION-WINDOWS.md (cloner dans ~, pas dans /mnt/c)." >&2
      echo >&2
      echo "  B. Rester sous Git Bash : installer Docker Desktop" >&2
      echo "     1. https://www.docker.com/products/docker-desktop/" >&2
      echo "     2. Reglages : General > Use the WSL 2 based engine" >&2
      echo "     3. Le demarrer, attendre que l'icone baleine soit verte" >&2
      echo "     4. Fermer et rouvrir Git Bash (le PATH n'est lu qu'au demarrage)" >&2
      echo "     Il faudra aussi .NET SDK 8 et Node installes cote Windows." >&2
    elif [ "$WSL" = "1" ]; then
      echo "  curl -fsSL https://get.docker.com | sudo sh" >&2
      # Entre apostrophes : la commande doit s'afficher telle quelle, a copier.
      echo '  sudo usermod -aG docker "$USER"   # puis rouvrir le terminal' >&2
      echo "  sudo service docker start" >&2
    else
      echo "  curl -fsSL https://get.docker.com | sh" >&2
    fi
    manquant=1
  elif ! docker info >/dev/null 2>&1; then
    rouge "Docker est installe mais ne repond pas."
    if [ "$WINDOWS" = "1" ]; then
      echo "  Demarrer Docker Desktop et attendre que l'icone baleine soit verte." >&2
    elif [ "$WSL" = "1" ]; then
      echo "  sudo service docker start" >&2
      echo "  (ou, si vous utilisez Docker Desktop : le demarrer cote Windows," >&2
      echo "   Settings > Resources > WSL integration, et cocher cette distribution)" >&2
    else
      echo "  sudo systemctl start docker" >&2
    fi
    manquant=1
  fi

  if ! command -v dotnet >/dev/null 2>&1; then
    rouge "Le SDK .NET est introuvable."
    echo "  https://dotnet.microsoft.com/download/dotnet/8.0 (SDK, pas Runtime)" >&2
    manquant=1
  elif ! dotnet --version >/dev/null 2>&1; then
    # La commande existe mais refuse de s'executer. Le cas le plus frequent
    # sous Linux est l'absence d'ICU, que .NET utilise pour les langues et les
    # formats : le script dotnet-install.sh n'installe aucune dependance
    # systeme, contrairement au paquet apt.
    sortie="$(dotnet --version 2>&1 || true)"
    rouge ".NET est installe mais ne demarre pas."
    case "$sortie" in
      *ICU*|*icu*)
        echo "  Il manque la bibliotheque ICU :" >&2
        echo "    sudo apt update && sudo apt install -y libicu-dev" >&2
        ;;
      *)
        echo "$sortie" | head -5 >&2
        ;;
    esac
    manquant=1
  fi

  if ! command -v npm >/dev/null 2>&1; then
    rouge "Node.js est introuvable."
    echo "  https://nodejs.org (version LTS)" >&2
    manquant=1
  fi

  [ "$manquant" = "0" ] || exit 1
}

verifier_prerequis

# Les secrets locaux (mot de passe sa) vivent dans Poject-backend/.env, hors du
# depot. Compose le lit tout seul ; ce script en a besoin aussi, pour sqlcmd.
if [ -f "$BACKEND/.env" ]; then
  set -a; . "$BACKEND/.env"; set +a
fi
if [ -z "${SECUHR_SA_PASSWORD:-}" ]; then
  rouge "Il manque le fichier Poject-backend/.env (il n'est pas dans le depot)."
  echo "  cp Poject-backend/.env.example Poject-backend/.env" >&2
  echo "  puis renseigner SECUHR_SA_PASSWORD (8 caracteres minimum, avec" >&2
  echo "  majuscule, minuscule, chiffre et symbole)." >&2
  exit 1
fi

mkdir -p "$LOGS"

etat() {
  echo
  bleu "=== Etat ==="
  if docker ps --format '{{.Names}}' | grep -q "^${CONTENEUR}$"; then
    echo "  SQL Server : $(docker ps --filter "name=^${CONTENEUR}$" --format '{{.Status}}')"
  else
    echo "  SQL Server : arrete"
  fi
  port_occupe "$PORT_API"   && echo "  API        : http://localhost:$PORT_API/swagger" || echo "  API        : arretee"
  port_occupe "$PORT_FRONT" && echo "  Front      : http://localhost:$PORT_FRONT"       || echo "  Front      : arrete"
  echo
}

arreter() {
  bleu "=== Arret ==="

  for port in "$PORT_FRONT" "$PORT_API"; do
    pid="$(pid_sur_port "$port" || true)"
    if [ -n "${pid:-}" ]; then
      echo "  port $port : arret du processus $pid"
      arreter_pid "$pid"
    fi
  done

  # Le conteneur est juste stoppe, jamais supprime : le volume garde la base.
  if docker ps --format '{{.Names}}' | grep -q "^${CONTENEUR}$"; then
    echo "  SQL Server : arret du conteneur"
    docker stop "$CONTENEUR" >/dev/null
  fi

  vert "Arrete. La base est conservee."
}

case "${1:-}" in
  --arret|--stop) arreter; exit 0 ;;
  --etat|--status) etat; exit 0 ;;
esac

SANS_BUILD=0
[ "${1:-}" = "--sans-build" ] && SANS_BUILD=1

# --- 1. SQL Server ----------------------------------------------------------
bleu "=== 1/4  SQL Server ==="
if docker ps --format '{{.Names}}' | grep -q "^${CONTENEUR}$"; then
  echo "  deja demarre"
else
  # compose ecrit sa progression sur stderr : elle va dans le journal, le
  # script annonce lui-meme ce qu'il fait.
  echo "  demarrage du conteneur..."
  (cd "$BACKEND" && docker compose up -d sqlserver) >"$LOGS/docker.log" 2>&1
fi

# Le healthcheck du compose interroge vraiment la base ; on l'attend plutot que
# de supposer qu'un conteneur "up" accepte deja les connexions.
printf "  attente de la base"
for _ in $(seq 1 60); do
  if docker exec "$CONTENEUR" /opt/mssql-tools18/bin/sqlcmd \
       -S localhost -U sa -P "$SECUHR_SA_PASSWORD" \
       -C -Q "SELECT 1" >/dev/null 2>&1; then
    echo
    vert "  base prete"
    break
  fi
  printf "."
  sleep 2
done

# --- 2. Compilation + migrations -------------------------------------------
if [ "$SANS_BUILD" = "0" ]; then
  bleu "=== 2/4  Compilation de l'API ==="
  if (cd "$BACKEND" && dotnet build SecuHR.API/SecuHR.API.csproj > "$LOGS/build.log" 2>&1); then
    vert "  compilation ok"
  else
    rouge "  echec de compilation - voir $LOGS/build.log"
    tail -20 "$LOGS/build.log" >&2
    exit 1
  fi

  bleu "=== 3/4  Migrations ==="
  # L'outil n'est pas livre avec le SDK : sur un poste neuf il faut l'installer.
  if ! dotnet ef --version >/dev/null 2>&1; then
    echo "  installation de l'outil dotnet-ef..."
    dotnet tool install --global dotnet-ef --version "8.*" >/dev/null 2>&1 \
      || dotnet tool update --global dotnet-ef --version "8.*" >/dev/null 2>&1 || true
  fi

  # --no-build : le DLL vient d'etre compile, et relancer un build ici fait
  # parfois rester 'dotnet ef' bloque sur un demon MSBuild deja en place.
  if (cd "$BACKEND" && dotnet ef database update \
        --project SecuHR.Data --startup-project SecuHR.API --no-build \
        > "$LOGS/migrations.log" 2>&1); then
    vert "  base a jour"
  else
    rouge "  echec des migrations - voir $LOGS/migrations.log"
    if grep -q "You must install .NET" "$LOGS/migrations.log" 2>/dev/null; then
      echo "  L'outil dotnet-ef ne trouve pas le runtime. Indiquez-lui ou il est :" >&2
      echo "    echo 'export DOTNET_ROOT=\"$(dirname "$(readlink -f "$(command -v dotnet)")")\"' >> ~/.bashrc" >&2
      echo "    source ~/.bashrc" >&2
    fi
    tail -20 "$LOGS/migrations.log" >&2
    exit 1
  fi
else
  bleu "=== 2-3/4  Compilation et migrations ignorees (--sans-build) ==="
fi

# --- 3. API -----------------------------------------------------------------
bleu "=== 4/4  API et front ==="
if port_occupe "$PORT_API"; then
  echo "  API : deja sur le port $PORT_API"
else
  # exec + redirection de tout le sous-shell : sans ca il reste un bash parent
  # qui garde la sortie du script ouverte, et "./lancer-projet.sh | tee" ne
  # rend jamais la main meme une fois tout demarre.
  # Bootstrap__* ne sert que si la base n'a aucun compte : sur un poste neuf,
  # le volume SQL Server est vide et personne ne pourrait se connecter
  # (l'inscription reclame une invitation, qu'un admin connecte doit emettre).
  # Des qu'un compte existe, ces deux lignes ne font plus rien.
  (cd "$BACKEND/SecuHR.API" && \
     ASPNETCORE_ENVIRONMENT=Development \
     ASPNETCORE_URLS="http://localhost:$PORT_API" \
     Bootstrap__AdminUsername=admin \
     Bootstrap__AdminPassword='Admin123!' \
     exec dotnet run --no-launch-profile --no-build) \
     > "$LOGS/api.log" 2>&1 < /dev/null &
  disown
  printf "  API : demarrage"
  for _ in $(seq 1 60); do
    if curl -sf -o /dev/null "http://localhost:$PORT_API/swagger/v1/swagger.json"; then
      echo; vert "  API prete"
      break
    fi
    printf "."
    sleep 2
  done
  if ! port_occupe "$PORT_API"; then
    echo
    rouge "  l'API n'a pas demarre - voir $LOGS/api.log"
    tail -20 "$LOGS/api.log" >&2
    exit 1
  fi
fi

# --- 4. Front ---------------------------------------------------------------
if port_occupe "$PORT_FRONT"; then
  echo "  Front : deja sur le port $PORT_FRONT"
else
  [ -d "$FRONTEND/node_modules" ] || (cd "$FRONTEND" && npm install)
  (cd "$FRONTEND" && exec npm run dev) > "$LOGS/front.log" 2>&1 < /dev/null &
  disown
  printf "  Front : demarrage"
  for _ in $(seq 1 45); do
    port_occupe "$PORT_FRONT" && { echo; vert "  front pret"; break; }
    printf "."
    sleep 1
  done
fi

etat
echo "  Connexion : admin / Admin123!"
echo "  Journaux  : $LOGS"
echo "  Arreter   : ./lancer-projet.sh --arret"
echo
