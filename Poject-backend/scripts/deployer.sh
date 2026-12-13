#!/usr/bin/env bash
#
# Deploie SecuHR sur un serveur : SQL Server et l'API dans Docker, derriere un
# reverse proxy qui s'occupe du HTTPS (Caddy, nginx). A lancer depuis le
# dossier du depot, sur le serveur.
#
#   ./scripts/deployer.sh            -> construit, migre la base, demarre
#   ./scripts/deployer.sh --etat     -> dit ce qui tourne
#   ./scripts/deployer.sh --arret    -> arrete (la base est conservee)
#
# Prealable : un fichier Poject-backend/.env rempli (voir .env.example).
#
set -euo pipefail

BACKEND="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$BACKEND"

# -f explicites : sans ca Compose chargerait docker-compose.override.yml, qui
# est le fichier de developpement (il publie la base sur le reseau).
COMPOSE=(docker compose -f docker-compose.yml -f docker-compose.prod.yml)

bleu()  { printf "\033[1;34m%s\033[0m\n" "$*"; }
vert()  { printf "\033[1;32m%s\033[0m\n" "$*"; }
rouge() { printf "\033[1;31m%s\033[0m\n" "$*" >&2; }

case "${1:-}" in
  --etat|--status) "${COMPOSE[@]}" ps; exit 0 ;;
  --arret|--stop)  "${COMPOSE[@]}" stop; vert "Arrete. Les volumes sont conserves."; exit 0 ;;
esac

# --- 0. Verification des secrets -------------------------------------------
if [ ! -f .env ]; then
  rouge "Il manque $BACKEND/.env  -  cp .env.example .env puis remplir"
  exit 1
fi
set -a; . ./.env; set +a

manquant=0
for cle in SECUHR_SA_PASSWORD SECUHR_JWT_SECRET SECUHR_CORS_ORIGINS; do
  if [ -z "${!cle:-}" ]; then rouge "  $cle n'est pas renseigne dans .env"; manquant=1; fi
done
# L'API refuse un secret plus court : autant le dire ici que decouvrir
# l'erreur au demarrage du conteneur.
if [ -n "${SECUHR_JWT_SECRET:-}" ] && [ "${#SECUHR_JWT_SECRET}" -lt 32 ]; then
  rouge "  SECUHR_JWT_SECRET fait ${#SECUHR_JWT_SECRET} caracteres, il en faut 32 au minimum"
  manquant=1
fi
[ "$manquant" = "0" ] || exit 1

# --- 1. Construction des images --------------------------------------------
bleu "=== 1/4  Construction de l'image de l'API ==="
"${COMPOSE[@]}" build secuhr.api

# --- 2. Base de donnees -----------------------------------------------------
bleu "=== 2/4  SQL Server ==="
"${COMPOSE[@]}" up -d sqlserver

printf "  attente de la base"
pret=0
for _ in $(seq 1 60); do
  if "${COMPOSE[@]}" exec -T sqlserver /opt/mssql-tools18/bin/sqlcmd \
       -S localhost -U sa -P "$SECUHR_SA_PASSWORD" -C -Q "SELECT 1" >/dev/null 2>&1; then
    echo; vert "  base prete"; pret=1; break
  fi
  printf "."
  sleep 2
done
if [ "$pret" = "0" ]; then
  echo; rouge "  la base ne repond pas - ${COMPOSE[*]} logs sqlserver"
  exit 1
fi

# --- 3. Migrations ----------------------------------------------------------
bleu "=== 3/4  Migrations ==="
# 'migrer' est le bundle EF embarque dans l'image (voir le Dockerfile). On le
# lance dans un conteneur jetable, avant l'API : la base est donc a jour avant
# qu'une seule requete n'arrive, et l'API n'a pas a migrer elle-meme.
# Pas de --connection : le bundle relit Program.cs, donc il lit la meme
# configuration que l'API. 'compose run' lui donne l'environnement du service
# secuhr.api, chaine de connexion comprise - le mot de passe ne passe pas par
# la ligne de commande, ou il serait visible dans la liste des processus.
if "${COMPOSE[@]}" run --rm --entrypoint /app/migrer secuhr.api; then
  vert "  base a jour"
else
  rouge "  echec des migrations - rien n'a ete demarre"
  exit 1
fi

# --- 4. API -----------------------------------------------------------------
bleu "=== 4/4  API ==="
"${COMPOSE[@]}" up -d secuhr.api

printf "  attente de l'API"
for _ in $(seq 1 60); do
  if curl -sf -o /dev/null http://127.0.0.1:5000/health; then
    echo; vert "  API prete"; break
  fi
  printf "."
  sleep 2
done

echo
"${COMPOSE[@]}" ps
echo
echo "  API      : http://127.0.0.1:5000  (a exposer en HTTPS par le reverse proxy)"
echo "  Origines : $SECUHR_CORS_ORIGINS"
echo "  Journaux : ${COMPOSE[*]} logs -f secuhr.api"
echo
