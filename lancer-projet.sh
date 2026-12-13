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

# Seul le SDK .NET 10 est installe pour un projet net8.0.
export DOTNET_ROLL_FORWARD=Major

mkdir -p "$LOGS"

bleu()  { printf "\033[1;34m%s\033[0m\n" "$*"; }
vert()  { printf "\033[1;32m%s\033[0m\n" "$*"; }
rouge() { printf "\033[1;31m%s\033[0m\n" "$*" >&2; }

port_occupe() { ss -ltn 2>/dev/null | grep -q ":$1 "; }

pid_sur_port() { ss -ltnp 2>/dev/null | grep ":$1 " | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2; }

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
      kill "$pid" 2>/dev/null || true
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
       -S localhost -U sa -P "${SECUHR_SA_PASSWORD:-YourStrong!Passw0rd123}" \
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
  # --no-build : le DLL vient d'etre compile, et relancer un build ici fait
  # parfois rester 'dotnet ef' bloque sur un demon MSBuild deja en place.
  if (cd "$BACKEND" && dotnet ef database update \
        --project SecuHR.Data --startup-project SecuHR.API --no-build \
        > "$LOGS/migrations.log" 2>&1); then
    vert "  base a jour"
  else
    rouge "  echec des migrations - voir $LOGS/migrations.log"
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
  (cd "$BACKEND/SecuHR.API" && \
     ASPNETCORE_ENVIRONMENT=Development \
     ASPNETCORE_URLS="http://localhost:$PORT_API" \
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
