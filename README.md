# SecuHR

Système de gestion des ressources humaines pour agences de sécurité — gestion des employés, de la paie, de l'inventaire (armes, véhicules, équipements) et des branches.

Le projet est composé de deux applications séparées :

| Dossier | Stack | Rôle |
|---|---|---|
| `Poject-backend/` | ASP.NET Core 8, EF Core, SQL Server | API REST |
| `securehr-front-end/` (ou équivalent) | React + Vite + TypeScript, Tailwind | Interface web |

--- 

## Architecture backend

```
Poject-backend/
├── SecuHR.API/         # Controllers, configuration, point d'entrée
├── SecuHR.Core/        # Modèles, DTOs, interfaces de services
├── SecuHR.Data/        # DbContext, migrations EF Core
├── SecuHR.Services/    # Implémentation de la logique métier
└── docker-compose.yml  # SQL Server + API en conteneurs
```

Authentification par JWT. Réponses API au format standard :
```json
{ "success": true, "message": "...", "data": { ... }, "errors": null }
```

> ⚠️ Le backend sérialise le JSON en **PascalCase** (`PropertyNamingPolicy = null` dans `Program.cs`). Le frontend convertit automatiquement en camelCase via un intercepteur Axios — voir `src/api/axiosInstance.ts`.

---

## Prérequis

- [.NET SDK 8.0+](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) et npm
- [Docker](https://docs.docker.com/get-docker/) (recommandé pour SQL Server) **ou** une instance SQL Server locale
- Extension VS Code **SQL Server (mssql)** (facultatif, pour explorer la base)

Sous **Windows**, lisez d'abord la section suivante : ces trois outils
s'installent dans WSL, pas côté Windows.

---

## Sous Windows : tout se passe dans WSL

Docker tourne sous Linux. Sous Windows il passe toujours par **WSL 2**, et le
plus simple est de travailler **à l'intérieur de WSL** : le projet se comporte
alors exactement comme sur une machine Linux, et `lancer-projet.sh` fonctionne
tel quel.

> `docker: command not found` dans **Git Bash** est normal si Docker est
> installé dans WSL : la commande n'existe que du côté Linux. Ouvrez le
> terminal **Ubuntu**, pas Git Bash.

### 1. Installer WSL

Dans **PowerShell en administrateur** :

```powershell
wsl --install -d Ubuntu
```

Redémarrez, puis ouvrez **Ubuntu** depuis le menu Démarrer et créez votre
utilisateur Linux. Tout le reste se fait dans ce terminal.

### 2. Installer Docker

**Option A — Docker Desktop** (si vous l'avez déjà) : *Settings > General >
Use the WSL 2 based engine*, puis *Settings > Resources > WSL integration* et
cochez **Ubuntu**. Docker Desktop doit être démarré (icône baleine verte).
Vérifiez dans Ubuntu : `docker info`.

**Option B — Docker directement dans WSL**, sans Docker Desktop :

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
```

Fermez et rouvrez le terminal Ubuntu (le changement de groupe n'est lu qu'à la
connexion), puis démarrez le service :

```bash
sudo service docker start
```

Pour qu'il démarre tout seul, activez systemd — `sudo nano /etc/wsl.conf` :

```ini
[boot]
systemd=true
```

Puis, depuis PowerShell : `wsl --shutdown`, et rouvrez Ubuntu. `docker info`
doit répondre sans erreur.

### 3. Installer .NET et Node dans Ubuntu

Installés côté Windows, ils ne sont **pas** visibles depuis WSL : il faut les
réinstaller dans Ubuntu.

```bash
sudo apt update
sudo apt install -y dotnet-sdk-8.0 git

curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

> Si `dotnet-sdk-8.0` est introuvable (Ubuntu 22.04), ajoutez d'abord le dépôt
> Microsoft : voir [la page d'installation .NET](https://learn.microsoft.com/dotnet/core/install/linux-ubuntu).

Vérifiez : `docker info`, `dotnet --version`, `node -v`.

### 4. Cloner dans le système de fichiers Linux

```bash
cd ~
git clone <url-du-depot> secuhr
cd secuhr
```

**Pas dans `/mnt/c/Users/...`** : à travers `/mnt/c`, les accès disque sont
plusieurs fois plus lents, et Vite ne voit pas les modifications de fichiers —
le rechargement à chaud ne marche plus.

Si vous aviez déjà cloné côté Windows, récupérez l'adresse du dépôt depuis ce
clone plutôt que de la chercher :

```bash
cd ~
git clone "$(git -C /mnt/c/Users/VOTRE_NOM/desktop/secuHr remote get-url origin)" secuhr
cd secuhr && git checkout staging_v01
```

L'ancien clone peut ensuite être supprimé — mais vérifiez d'abord qu'il ne
contient pas de travail non poussé (`git status`, `git log origin/staging_v01..`).

Pour éditer : installez l'extension VS Code **WSL**, puis depuis Ubuntu, dans le
dossier du projet, tapez `code .`.

### 5. Démarrer

Suivez le « Démarrage rapide » ci-dessous. Les adresses `http://localhost:5173`
et `http://localhost:5000` s'ouvrent directement dans le navigateur Windows :
WSL 2 redirige `localhost` tout seul.

### Et sans WSL ?

`lancer-projet.sh` fonctionne aussi sous **Git Bash** (il détecte Windows et
utilise `netstat` et `taskkill` au lieu de `ss` et `kill`), à condition d'avoir
**Docker Desktop installé côté Windows** — pas seulement dans WSL. Après
l'installation, fermez et rouvrez Git Bash : le `PATH` n'est lu qu'au démarrage
du terminal.

---

## Démarrage rapide (tout en une commande)

```bash
cp Poject-backend/.env.example Poject-backend/.env
#   -> renseigner SECUHR_SA_PASSWORD (8 caractères min., majuscule,
#      minuscule, chiffre et symbole)

cd Poject-backend/SecuHR.API
cp appsettings.Development.example.json appsettings.Development.json
#   -> y remettre le même mot de passe, et générer un secret JWT :
#      openssl rand -base64 48

cd ../..
./lancer-projet.sh
```

Le script vérifie les outils installés, démarre SQL Server, attend que la base
réponde vraiment, compile l'API, applique les migrations, puis lance l'API et le
front. Il s'arrête avec un message clair si Docker, .NET ou Node manquent.

```bash
./lancer-projet.sh --etat        # ce qui tourne
./lancer-projet.sh --arret       # tout arrêter (la base est conservée)
./lancer-projet.sh --sans-build  # redémarrer sans recompiler
```

Front sur `http://localhost:5173`, API sur `http://localhost:5000`. Sur une base
neuve, le script crée le compte `admin` / `Admin123!` au premier démarrage.

Les journaux sont dans `logs/` (`api.log`, `front.log`, `build.log`,
`migrations.log`). En cas d'échec, c'est là qu'il faut regarder en premier.

---

## Installation — Backend, étape par étape

À ne faire que pour comprendre ce que fait le script, ou pour déboguer.

### 1. Secrets

Deux fichiers, tous les deux **ignorés par git** :

| Fichier | Lu par | Contient |
|---|---|---|
| `Poject-backend/.env` | Docker Compose et `lancer-projet.sh` | `SECUHR_SA_PASSWORD` |
| `Poject-backend/SecuHR.API/appsettings.Development.json` | l'API | chaîne de connexion, secret JWT |

Chacun a son modèle versionné (`.env.example`,
`appsettings.Development.example.json`). Le mot de passe `sa` doit être **le
même dans les deux**.

> `SA_PASSWORD` n'est lu qu'à la toute première création du volume SQL Server.
> Le changer ensuite ne change pas le mot de passe d'une base déjà créée.

### 2. SQL Server

```bash
cd Poject-backend
docker compose up -d sqlserver
docker ps        # le conteneur securhr_sql doit être "healthy"
```

### 3. Migrations EF Core

```bash
dotnet tool install --global dotnet-ef --version "8.*"   # si pas déjà installé
cd Poject-backend
dotnet ef database update --project SecuHR.Data --startup-project SecuHR.API
```

### 4. Premier compte administrateur

Plus rien à faire à la main. Si la base n'a **aucun** compte, l'API en crée un
au démarrage à partir de la configuration `Bootstrap` :

```bash
Bootstrap__AdminUsername=admin Bootstrap__AdminPassword='UnMotDePasse!' \
  dotnet run --project SecuHR.API
```

Le compte créé est `super_admin`. Dès qu'un compte existe, ce mécanisme ne fait
plus rien : il n'écrase jamais un compte en place.

### 5. Lancer l'API

```bash
dotnet run --project SecuHR.API
```

API sur `http://localhost:5000`, Swagger sur `http://localhost:5000/swagger`
(développement uniquement), sonde de vie sur `/health`.

L'API **refuse de démarrer** si la chaîne de connexion ou `Jwt:Secret`
manquent, ou si le secret fait moins de 32 caractères. C'est voulu : une clé par
défaut permettrait à n'importe qui de fabriquer un jeton `super_admin`.

---

## Installation — Frontend

```bash
cd securehr-front-end
npm install
```

Le fichier `.env` versionné pointe déjà sur l'API locale :
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Pour une mise en ligne, voir `.env.production.example` et
[DEPLOIEMENT.md](DEPLOIEMENT.md).

Lance le serveur de développement :
```bash
npm run dev
```

Accessible sur `http://localhost:5173`.

---

## Connexion

| Champ | Valeur par défaut |
|---|---|
| Utilisateur | `admin` |
| Mot de passe | `Admin123!` |
| Rôle | `super_admin` |

---

## Statut des modules

Le backend expose **28 Controllers**. Aucun écran du frontend ne lit de données
simulées : les seules clés `localStorage` utilisées sont le jeton
d'authentification et `securehr_language` (français par défaut).

| Module | Backend | Frontend |
|---|---|---|
| Authentification | ✅ `Auth` | ✅ Connecté (sauf récupération de mot de passe, voir plus bas) |
| Branches / Siège social | ✅ `Branch` | ✅ Connecté |
| Départements | ✅ `Department` | ✅ Connecté |
| Fonctions | ✅ `Function` | ✅ Connecté |
| Employés | ✅ `Employee` + 6 Controllers `Employee*` | ✅ Connecté |
| Médecins de famille | ✅ sous `Employee` (`/Employee/doctors`) | ✅ Connecté |
| Aspirants (RH) | ✅ `Applicant` | ✅ Connecté |
| Tierce Référence | ✅ `Reference` | ✅ Connecté |
| Paie | ✅ `Payroll` | ✅ Connecté (sauf *worktimes*, voir plus bas) |
| Inventaire | ✅ `Inventory` | ✅ Connecté |
| Postes de travail | ✅ `Station` | ✅ Connecté |
| Horaires | ✅ `Schedule` | ✅ Connecté |
| Bénéfices et avantages | ✅ `Benefit` | ✅ Connecté |
| Prêts et avances | ✅ `Loan` | ✅ Connecté |
| Congés | ✅ `Leave` | ✅ Connecté |
| Sanctions | ✅ `Sanction` | ✅ Connecté |
| Communication | ✅ `Communication` | ✅ Connecté |
| Utilisateurs | ✅ `User` | ✅ Connecté |
| Paramètres système | ✅ `SystemSettings` | ✅ Connecté |
| Adresses | ✅ `Address` | ✅ Connecté |
| Déductibles | ✅ `Deductible` | ❌ Aucun service frontend |
| Heures supplémentaires | ✅ `Overtime` | ❌ Aucun service frontend |

### Manques connus

| Sujet | Référence cadre | État |
|---|---|---|
| Droits d'accès (11 rôles) | §IX, p.231 | ❌ Le backend ne connaît que `super_admin` et `admin`. La colonne `UserRole` est en `StringLength(13)`, trop courte pour `dispatch_clerk` et `logistic_clerk` (14 car.). Aucun contrôle d'accès côté frontend. |
| Documentation | §VII, p.215 | ❌ Aucun endpoint. Le cadre impose un stockage **serveur** (`host\...\Documents`). |
| Import de données en vrac | §VIII | ❌ Aucun endpoint. |
| Bénéfices / Déductibles **par employé** | §IV.5, p.113 | ❌ Les modèles `EmployeeBenefit` et `EmployeeDeductible` existent, mais aucun Controller ne les expose (`BenefitService` et `DeductibleService` gèrent le *catalogue*, pas les affectations). |
| *Worktimes* de la page d'activation de la paie | §V | ❌ Aucun endpoint (voir la note dans `payroll-service.ts`). |
| Récupération de mot de passe | §I | ❌ `/auth/recovery` et `/auth/verify-code` sont injoignables et il n'existe pas d'écran de nouveau mot de passe. L'API vérifie le code via `POST /Auth/reset-password`, qui exige aussi le nouveau mot de passe — il n'y a pas d'endpoint de vérification seule. |

---

## Notes techniques importantes

- **Rôles requis** : la plupart des endpoints acceptent `admin` et `super_admin`, mais la création/modification/suppression de **branches** exige spécifiquement `super_admin`.
- **Formats stricts** : le VIN d'un véhicule doit faire exactement 17 caractères ; le code de paie suit le format `YYYY.MM.NN`.
- **API Inventaire** : les cinq catégories (Armes, Munitions, Équipements, Véhicules, Matériels) ont `GET`, `POST` et `PUT`. Seules les **Armes** ont un `DELETE`.

---

## Sécurité

- Ne jamais commiter `Poject-backend/.env` ni `appsettings.Development.json` : ils contiennent de vraies valeurs et sont ignorés par git. Seuls leurs modèles (`.example`) sont versionnés.
- Plus aucun mot de passe ni clé n'est écrit dans un fichier suivi. L'API **refuse de démarrer** sans chaîne de connexion ni `Jwt:Secret`, et `docker compose` refuse de démarrer sans `SECUHR_SA_PASSWORD`.
- Le secret JWT signe les jetons : qui le détient peut forger un jeton `super_admin`. Il doit être différent sur chaque environnement.
- L'ancien secret JWT reste lisible dans l'historique git (commit du 7 août). Il ne donne accès à rien tant que chaque environnement a le sien.
- **Les mots de passe sont stockés en SHA-256 sans sel** (`AuthenticationService`). À remplacer par BCrypt ou PBKDF2 avant de vrais utilisateurs.
- Pour la mise en ligne : [DEPLOIEMENT.md](DEPLOIEMENT.md).