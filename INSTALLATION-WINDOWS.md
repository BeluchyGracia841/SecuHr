# Installer SecuHR sous Windows

Guide complet, de zéro jusqu'à l'application qui tourne. Comptez 30 à 45 minutes
la première fois, dont beaucoup d'attente pendant les téléchargements.

---

## Le principe, en deux phrases

SecuHR a besoin de **SQL Server**, qui tourne dans **Docker**. Docker est une
technologie Linux : sous Windows il passe toujours par **WSL** (une vraie
machine Linux intégrée à Windows).

Le plus simple est donc de **travailler à l'intérieur de WSL**. Le projet s'y
comporte exactement comme sur une machine Linux, et le script de démarrage
fonctionne sans rien adapter.

> ### Si vous voyez `docker: command not found` dans Git Bash
>
> C'est normal, et ce n'est pas un bug à réparer. Si Docker est installé dans
> WSL, **Git Bash ne le verra jamais** : Git Bash n'exécute que des programmes
> Windows, et ce Docker-là vit du côté Linux.
>
> **Ouvrez le terminal Ubuntu.** C'est tout.

---

## Étape 0 — Ouvrir le bon terminal

Menu Démarrer → tapez **Ubuntu** → Entrée.

Vous devez voir une invite de ce genre :

```
votrenom@DESKTOP-XXXXX:~$
```

C'est **ce terminal** qui sert pour tout ce qui suit. Pas PowerShell, pas Git
Bash, pas l'invite de commandes.

Si Ubuntu n'existe pas dans le menu Démarrer, passez à l'étape 1. Sinon, sautez
directement à l'étape 2.

---

## Étape 1 — Installer WSL

Seulement si vous n'avez pas encore Ubuntu.

Ouvrez **PowerShell en administrateur** (clic droit sur le menu Démarrer →
*Terminal (administrateur)*) :

```powershell
wsl --install -d Ubuntu
```

Redémarrez l'ordinateur. Au premier lancement d'Ubuntu, il vous demande de
créer un nom d'utilisateur et un mot de passe Linux — ils n'ont rien à voir avec
votre compte Windows. **Retenez le mot de passe** : il sert pour `sudo`.

---

## Étape 2 — Docker

Dans le terminal Ubuntu :

```bash
docker info
```

- **Ça répond une longue liste d'informations** → Docker est prêt, passez à
  l'étape 3.
- **`command not found`** → option A ci-dessous.
- **`Cannot connect to the Docker daemon`** → Docker est installé mais éteint :
  `sudo service docker start`, puis refaites `docker info`.

### Option A — Installer Docker dans WSL

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
```

**Fermez et rouvrez le terminal Ubuntu** — l'ajout au groupe `docker` n'est pris
en compte qu'à la connexion suivante. Puis :

```bash
sudo service docker start
docker info
```

Pour que Docker démarre tout seul à chaque fois, activez systemd :

```bash
sudo nano /etc/wsl.conf
```

Ajoutez ces deux lignes, enregistrez avec `Ctrl+O` `Entrée`, quittez avec
`Ctrl+X` :

```ini
[boot]
systemd=true
```

Puis, depuis **PowerShell** : `wsl --shutdown`, et rouvrez Ubuntu.

### Option B — Docker Desktop

Si vous préférez Docker Desktop : installez-le côté Windows, puis dans ses
réglages cochez *General > Use the WSL 2 based engine*, et
*Resources > WSL integration > Ubuntu*. Docker Desktop doit être **démarré**
(icône baleine verte) pour que `docker` réponde dans Ubuntu.

---

## Étape 3 — .NET et Node, dans Ubuntu

> Même si .NET et Node sont déjà installés sous Windows, Ubuntu ne les voit
> pas. Il faut les installer de ce côté-ci.

```bash
dotnet --version
node -v
```

Pour chacun qui répond `command not found` :

```bash
sudo apt update
sudo apt install -y git dotnet-sdk-8.0

curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

Si `dotnet-sdk-8.0` est introuvable (cas d'Ubuntu 22.04) :

```bash
curl -fsSL https://dot.net/v1/dotnet-install.sh | bash -s -- --channel 8.0
echo 'export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"' >> ~/.bashrc
source ~/.bashrc
dotnet --version
```

> ### `Couldn't find a valid ICU package installed on the system`
>
> .NET s'appuie sur la bibliothèque **ICU** pour les langues et les formats de
> date ou de nombre, et ce script d'installation ne tire aucune dépendance
> système — contrairement au paquet `apt`. Installez-la :
>
> ```bash
> sudo apt update && sudo apt install -y libicu-dev
> dotnet --version
> ```
>
> Vous verrez peut-être conseillé ailleurs de contourner avec
> `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1`. Ne le faites pas : ça fait
> démarrer .NET, mais les comparaisons de texte et les formats de date
> changent de comportement, et l'application affiche des dates fausses.

**Point de contrôle.** Ces trois commandes doivent toutes répondre :

```bash
docker info > /dev/null && echo "docker ok"
dotnet --version
node -v
```

---

## Étape 4 — S'authentifier auprès de GitHub

Sous Windows, le **Git Credential Manager** s'en chargeait sans rien demander.
Dans WSL il n'existe pas : il faut s'identifier une fois.

> ### `Password authentication is no longer supported for Git operations`
>
> GitHub n'accepte plus votre mot de passe de compte pour `git` depuis 2021.
> Ce n'est pas une erreur de frappe : il faut un **jeton** ou passer par
> l'outil `gh`.

### Option A — L'outil GitHub (recommandé)

Il règle l'authentification de `git` tout seul, et il n'y a aucun jeton à
conserver quelque part.

```bash
sudo apt install -y gh
gh auth login
```

Répondez : **GitHub.com** → **HTTPS** → **Yes** (authentifier git) → **Login
with a web browser**. Il affiche un code à huit caractères, ouvre votre
navigateur Windows, vous collez le code, et c'est fini.

Si `gh` est introuvable dans les paquets de votre Ubuntu :

```bash
sudo mkdir -p -m 755 /etc/apt/keyrings
wget -qO- https://cli.github.com/packages/githubcli-archive-keyring.gpg \
  | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null
sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
  | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update && sudo apt install -y gh
```

### Option B — Un jeton personnel

Sur github.com : votre photo → *Settings* → *Developer settings* →
*Personal access tokens* → *Tokens (classic)* → *Generate new token (classic)*.
Cochez la case **`repo`**, choisissez une expiration, générez, **copiez le
jeton** — il ne sera plus jamais affiché.

```bash
git config --global credential.helper store
```

Au premier `git clone`, à l'invite `Username` mettez votre nom d'utilisateur
GitHub, et à l'invite `Password` **collez le jeton** (rien ne s'affiche pendant
que vous collez, c'est normal).

> `credential.helper store` écrit le jeton **en clair** dans
> `~/.git-credentials`. C'est acceptable sur votre machine personnelle ; sur un
> poste partagé, préférez l'option A.

### Et si l'accès est refusé après ça ?

Une erreur `Repository not found` ou `403` avec une authentification qui
fonctionne veut dire que votre compte GitHub n'a pas encore accès au dépôt.
Demandez au propriétaire de vous ajouter comme collaborateur
(*Settings > Collaborators* sur le dépôt), et acceptez l'invitation reçue par
courriel.

---

## Étape 5 — Cloner le projet dans `~`

```bash
cd ~
git clone <adresse-du-depot> secuhr
cd secuhr
git checkout staging_v01
```

Avec `gh` (option A de l'étape 4), le nom du dépôt suffit :

```bash
cd ~
gh repo clone <proprietaire>/<depot> secuhr
cd secuhr && git checkout staging_v01
```

Si vous aviez déjà cloné côté Windows, récupérez l'adresse depuis ce clone au
lieu de la chercher (remplacez `User` par votre nom de dossier Windows) :

```bash
cd ~
git clone "$(git -C /mnt/c/Users/User/desktop/secuHr remote get-url origin)" secuhr
cd secuhr && git checkout staging_v01
```

> ### Pourquoi pas dans `/mnt/c/Users/...` ?
>
> On peut y accéder depuis WSL, mais c'est une mauvaise idée :
>
> - les accès disque y sont **plusieurs fois plus lents** (`npm install` devient
>   interminable) ;
> - surtout, **Vite ne voit pas les modifications de fichiers** à travers
>   `/mnt/c` : le rechargement à chaud ne marche plus, il faut redémarrer le
>   serveur à chaque changement.
>
> Avant de supprimer l'ancien clone Windows, vérifiez qu'il ne contient pas de
> travail non poussé : `git status` et `git log origin/staging_v01..`

---

## Étape 6 — Les deux fichiers de secrets

Ils ne sont **pas** dans le dépôt : ils contiennent de vrais mots de passe.
Chacun a un modèle versionné à copier.

### 6a. Le mot de passe de la base

```bash
cd ~/secuhr
cp Poject-backend/.env.example Poject-backend/.env
nano Poject-backend/.env
```

Renseignez `SECUHR_SA_PASSWORD`. SQL Server exige au moins **8 caractères avec
une majuscule, une minuscule, un chiffre et un symbole** — sinon le conteneur
démarre puis s'arrête aussitôt. Par exemple `SecuHR!Local2026`.

Enregistrez (`Ctrl+O`, `Entrée`), quittez (`Ctrl+X`).

### 6b. La configuration de l'API

```bash
cd ~/secuhr/Poject-backend/SecuHR.API
cp appsettings.Development.example.json appsettings.Development.json
openssl rand -base64 48      # copiez le résultat
nano appsettings.Development.json
```

Deux valeurs à remplacer :

| Dans le fichier | À mettre |
|---|---|
| `Password=REMPLACEZ_MOI` | **exactement** le même mot de passe qu'à l'étape 6a |
| `REMPLACEZ_MOI_PAR_UN_SECRET_LONG_ET_ALEATOIRE` | le résultat de `openssl rand` |

> Le mot de passe doit être **identique dans les deux fichiers**. S'ils
> diffèrent, la base démarre, l'API démarre, et la connexion échoue sans que
> rien n'indique pourquoi.

L'API refuse de démarrer si le secret JWT fait moins de 32 caractères. C'est
voulu : une clé courte ou connue permettrait à n'importe qui de se fabriquer un
jeton administrateur.

---

## Étape 7 — Démarrer

```bash
cd ~/secuhr
./lancer-projet.sh
```

Le script vérifie les outils, démarre SQL Server, attend que la base réponde
vraiment, compile l'API, applique les migrations, puis lance l'API et le front.
La première fois, comptez plusieurs minutes : il télécharge l'image SQL Server
(environ 1,5 Go) et les dépendances npm.

À la fin, il affiche :

```
=== Etat ===
  SQL Server : Up (healthy)
  API        : http://localhost:5000/swagger
  Front      : http://localhost:5173

  Connexion : admin / Admin123!
```

Ouvrez **`http://localhost:5173`** dans votre navigateur Windows habituel — WSL
redirige `localhost` tout seul, il n'y a rien à configurer.

Connectez-vous avec **`admin`** / **`Admin123!`**. Sur une base neuve, le script
crée ce compte au premier démarrage.

---

## Au quotidien

```bash
cd ~/secuhr

./lancer-projet.sh              # tout démarrer
./lancer-projet.sh --etat       # qu'est-ce qui tourne ?
./lancer-projet.sh --arret      # tout arrêter (la base est conservée)
./lancer-projet.sh --sans-build # redémarrer sans recompiler l'API
```

`--arret` ne supprime jamais le conteneur : vos données restent d'une fois sur
l'autre.

Les journaux sont dans `logs/` : `api.log`, `front.log`, `build.log`,
`migrations.log`. En cas d'échec, c'est le premier endroit à regarder.

### Éditer le code

Installez l'extension VS Code **WSL**, puis depuis le terminal Ubuntu :

```bash
cd ~/secuhr
code .
```

VS Code s'ouvre côté Windows mais travaille dans WSL. Son terminal intégré est
alors un terminal Ubuntu : les commandes ci-dessus y fonctionnent.

---

## Problèmes courants

| Message | Ce qui se passe |
|---|---|
| `docker: command not found` dans Git Bash | Vous n'êtes pas dans le bon terminal. Ouvrez Ubuntu. |
| `Cannot connect to the Docker daemon` | `sudo service docker start` |
| `permission denied ... docker.sock` | Vous n'avez pas rouvert le terminal après `usermod -aG docker`. Fermez-le et rouvrez-le. |
| `Couldn't find a valid ICU package` | `sudo apt install -y libicu-dev` — voir l'étape 3. |
| `You must install .NET to run this application` pendant les migrations | `dotnet-ef` ne trouve pas le runtime. Le script règle `DOTNET_ROOT` tout seul ; s'il subsiste : `export DOTNET_ROOT="$(dirname "$(readlink -f "$(command -v dotnet)")")"` |
| `Password authentication is no longer supported` | Étape 4 : `gh auth login`, ou un jeton personnel. |
| `Repository not found` alors que vous êtes connecté | Votre compte n'a pas accès au dépôt. Demandez une invitation de collaborateur. |
| `Il manque le fichier Poject-backend/.env` | Étape 6a. |
| `Jwt:Secret est trop court` | Le secret fait moins de 32 caractères. Reprenez `openssl rand -base64 48`. |
| Le conteneur démarre puis s'arrête | Mot de passe `sa` trop faible. Voir `logs/docker.log` et l'étape 6a. |
| L'API démarre mais la connexion échoue | Les mots de passe des étapes 6a et 6b diffèrent. |
| `bash: ./lancer-projet.sh: Permission denied` | `chmod +x lancer-projet.sh` |
| Le navigateur n'affiche rien sur `:5173` | `./lancer-projet.sh --etat`, puis `logs/front.log` |
| Les modifications de code ne se rechargent pas | Le projet est dans `/mnt/c`. Reclonez dans `~` (étape 5). |

---

## Pour aller plus loin

- [README.md](README.md) — architecture, modules, conventions de l'API
- [DEPLOIEMENT.md](DEPLOIEMENT.md) — mise en ligne sur un serveur
