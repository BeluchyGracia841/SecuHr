# Mettre SecuHR en ligne

Guide pour un petit serveur (VPS) : SQL Server et l'API dans Docker, le front en
fichiers statiques, le tout derrière un reverse proxy qui gère le HTTPS.

## Pourquoi un VPS

SQL Server est la contrainte : Render, Railway et Fly ne proposent que
PostgreSQL. Les options sont donc un VPS (~5 €/mois, 4 Go de RAM minimum pour
SQL Server), Azure SQL (payant, quelques différences de comportement), ou migrer
vers PostgreSQL (gros chantier). Pour tester en ligne, le VPS est le plus court.

## 1. Préparer le serveur

```bash
# Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker "$USER"   # puis se reconnecter

git clone <le dépôt> securehr && cd securehr
```

## 2. Renseigner les secrets

```bash
cd Poject-backend
cp .env.example .env
openssl rand -base64 24   # -> SECUHR_SA_PASSWORD
openssl rand -base64 48   # -> SECUHR_JWT_SECRET
$EDITOR .env              # remplir aussi SECUHR_CORS_ORIGINS
```

`.env` n'est jamais versionné. Trois valeurs sont obligatoires, et l'API refuse
de démarrer si l'une manque — c'est voulu : une clé JWT par défaut laisserait
n'importe qui se fabriquer un jeton `super_admin`.

| Clé | Rôle |
|---|---|
| `SECUHR_SA_PASSWORD` | mot de passe `sa` de SQL Server |
| `SECUHR_JWT_SECRET` | signature des jetons, 32 caractères minimum |
| `SECUHR_CORS_ORIGINS` | adresse du front autorisée à appeler l'API |

Et le premier compte, sinon personne ne peut se connecter sur une base neuve :
l'inscription réclame une invitation, qu'un administrateur connecté doit
émettre. `SECUHR_ADMIN_USER` (8 caractères maximum) et `SECUHR_ADMIN_PASSWORD`
créent un `super_admin` **uniquement si la base n'a aucun compte**. Une fois le
mot de passe changé depuis l'application, ces deux valeurs peuvent être vidées.

## 3. Démarrer le backend

```bash
./scripts/deployer.sh
```

Le script vérifie les secrets, construit l'image, attend que la base réponde
vraiment, **applique les migrations** puis démarre l'API sur `127.0.0.1:5000`.
Les migrations passent par le bundle EF embarqué dans l'image : le serveur n'a
pas besoin du SDK .NET, et l'API ne migre pas d'elle-même au démarrage.

Rien n'est exposé au public à ce stade : ni la base (aucun port publié), ni
l'API (uniquement sur la boucle locale).

## 4. Construire le front

```bash
cd ../securehr-front-end
cp .env.production.example .env.production
$EDITOR .env.production      # l'adresse HTTPS de l'API
npm ci && npm run build      # résultat dans dist/
```

## 5. HTTPS avec Caddy

`/etc/caddy/Caddyfile` :

```
api.securehr.exemple.com {
    reverse_proxy 127.0.0.1:5000
}

securehr.exemple.com {
    root * /srv/securehr/dist
    try_files {path} /index.html      # routage côté client
    file_server
}
```

Caddy obtient et renouvelle les certificats tout seul. L'API lit
`X-Forwarded-Proto` (réglage `BehindProxy=true`) : sans cela elle se croirait en
clair et boucherait sur sa propre redirection HTTPS.

`SECUHR_CORS_ORIGINS` doit valoir exactement `https://securehr.exemple.com`.

## Au quotidien

```bash
cd Poject-backend
./scripts/deployer.sh            # redéployer après un git pull
./scripts/deployer.sh --etat
./scripts/deployer.sh --arret    # les volumes sont conservés
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f secuhr.api
```

En développement, rien ne change : `./lancer-projet.sh` à la racine.

## Avant d'ouvrir à de vrais utilisateurs

- **L'ancien secret JWT reste lisible dans l'historique git** (commit du 7 août).
  Le nouveau secret du serveur est différent, donc l'historique ne donne accès à
  rien en ligne — mais si une base de développement a déjà tourné avec, il faut
  réécrire l'historique ou considérer le dépôt comme public.
- Changer le mot de passe du premier compte, puis vider `SECUHR_ADMIN_PASSWORD`.
- **Les mots de passe sont stockés en SHA-256 sans sel** (`AuthenticationService`).
  Une fuite de la table `user_db` rendrait les mots de passe courants
  retrouvables par simple table arc-en-ciel. Passer à BCrypt ou PBKDF2 demande de
  re-hacher à la volée à la connexion : à faire avant de vrais utilisateurs.
- Prévoir une sauvegarde du volume `sqlserver_data` (l'API sait déjà produire des
  `.bak`, encore faut-il les sortir de la machine).
- Swagger n'est servi qu'en développement : en ligne, l'API n'expose pas sa
  documentation.
