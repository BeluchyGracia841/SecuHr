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

## Montrer le projet sans serveur : un tunnel ngrok

Pour faire voir l'application à un client, ou la tester depuis un téléphone,
sans rien héberger. **Ce n'est pas un déploiement** : ça expose votre machine de
développement sur Internet, le temps d'une démonstration.

### Côté API

L'application doit déjà tourner en local (`./lancer-projet.sh`). Puis, dans un
autre terminal :

```bash
ngrok http 5000
```

ngrok affiche une adresse du genre `https://xxxx-xx-xx.ngrok-free.app`. Sous
Windows, il s'installe avec `winget install ngrok.ngrok`, et il faut une fois
pour toutes `ngrok config add-authtoken <votre-jeton>`.

En développement, la politique CORS est ouverte : rien à régler. Si vous lancez
l'API en `Production`, il faut y déclarer l'adresse du front
(`Cors__AllowedOrigins__0`), sinon le navigateur bloquera les appels.

### Côté front

Le plus simple est de garder le front en local et de le faire parler au tunnel.
Dans `securehr-front-end/.env` :

```
VITE_API_BASE_URL=https://xxxx-xx-xx.ngrok-free.app/api
```

Redémarrez `npm run dev` : Vite ne relit ce fichier qu'au démarrage.

Pour exposer aussi le front, ouvrez un second tunnel et autorisez son nom
d'hôte — Vite refuse par défaut les `Host` qu'il ne connaît pas :

```bash
VITE_ALLOWED_HOSTS=".ngrok-free.app" npm run dev
ngrok http 5173      # dans un troisième terminal
```

> Sur l'offre gratuite, ngrok intercale une page d'avertissement devant les
> requêtes GET venant d'un navigateur. Nos appels d'API y échappent :
> `axiosInstance.ts` envoie l'en-tête `ngrok-skip-browser-warning`. Un visiteur
> qui ouvre l'adresse du front la verra une fois, puis plus pendant sept jours.

### Ce que ça expose, vraiment

Le temps du tunnel, **toute l'API est sur Internet**, à une adresse certes peu
devinable mais que rien ne protège :

- le compte `admin` / `Admin123!` est joignable par n'importe qui — **changez ce
  mot de passe avant d'ouvrir le tunnel** ;
- en `Development`, **Swagger est publié** : toute la surface de l'API est
  documentée pour qui trouve l'adresse ;
- fermez le tunnel (`Ctrl+C`) dès la démonstration terminée.

N'exposez jamais le port 1433 : la base n'a aucune raison de sortir.

---

## Avant d'ouvrir à de vrais utilisateurs

- **L'ancien secret JWT reste lisible dans l'historique git** (commit du 7 août).
  Le nouveau secret du serveur est différent, donc l'historique ne donne accès à
  rien en ligne — mais si une base de développement a déjà tourné avec, il faut
  réécrire l'historique ou considérer le dépôt comme public.
- Changer le mot de passe du premier compte, puis vider `SECUHR_ADMIN_PASSWORD`.
- Les comptes créés avant décembre 2026 gardent une empreinte SHA-256 tant que
  leur propriétaire ne s'est pas reconnecté une fois. La connexion les remplace
  automatiquement par du PBKDF2 ; aucun mot de passe n'est à changer, mais tant
  qu'un compte dort, son ancienne empreinte reste en base.
- Prévoir une sauvegarde du volume `sqlserver_data` (l'API sait déjà produire des
  `.bak`, encore faut-il les sortir de la machine).
- Swagger n'est servi qu'en développement : en ligne, l'API n'expose pas sa
  documentation.
