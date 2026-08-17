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
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommandé pour SQL Server) **ou** une instance SQL Server locale
- Extension VS Code **SQL Server (mssql)** (facultatif, pour explorer la base)

---

## Installation — Backend

### 1. Lancer SQL Server (Docker)

```bash
cd Poject-backend
docker-compose up -d
```

Vérifie que le conteneur tourne : `docker ps`

### 2. Configurer la chaîne de connexion

Dans `SecuHR.API/appsettings.Development.json` :
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=SecuHR;User Id=sa;Password=VOTRE_MOT_DE_PASSE;TrustServerCertificate=True;Encrypt=False"
  }
}
```

> Ce fichier ne doit **jamais** être commité avec un vrai mot de passe — voir `.gitignore`.

### 3. Créer les tables (migrations EF Core)

```bash
dotnet tool install --global dotnet-ef   # si pas déjà installé
cd SecuHR.API
dotnet ef database update --project ../SecuHR.Data --startup-project .
```

### 4. Créer le premier compte administrateur

Il n'y a **pas de seed automatique**. Le endpoint `/Auth/invite` exige déjà d'être connecté en admin (problème "œuf ou poule" au premier lancement) — il faut donc insérer le tout premier compte directement en base.

Le mot de passe est haché en SHA256 simple côté backend. Exécute `bootstrap-admin.sql` (fourni séparément) via l'extension mssql de VS Code, ou adapte-le avec tes propres identifiants.

### 5. Lancer l'API

```bash
dotnet run --project SecuHR.API
```

L'API est accessible sur `http://localhost:5000`, la documentation interactive sur `http://localhost:5000/swagger`.

---

## Installation — Frontend

```bash
cd securehr-front-end
npm install
```

Crée un fichier `.env` à la racine :
```
VITE_API_BASE_URL=http://localhost:5000/api
```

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

Certains modules du cadre conceptuel n'ont pas encore de Controller backend exposé — leurs services `.NET` existent (`SecuHR.Services`) mais aucune route HTTP ne les relie encore au frontend.

| Module | Backend | Frontend |
|---|---|---|
| Authentification | ✅ | ✅ Connecté |
| Branches | ✅ | ✅ Connecté |
| Départements | ✅ | ✅ Connecté |
| Fonctions | ✅ | ✅ Connecté |
| Employés | ✅ | ✅ Connecté |
| Paie | ✅ | ✅ Connecté |
| Inventaire (armes, munitions, équipements, véhicules) | ✅ | ✅ Connecté (modif/suppression limitées à certains types — voir contraintes API) |
| Aspirants (RH) | ✅ | ✅ Connecté |
| Tierce Référence | ✅ | ✅ Connecté |
| Médecins de famille | ❌ (sous-entité de l'Employé, pas de module autonome) | ⏳ À revoir |
| Utilisateurs / Paramètres | ❌ | ⏳ Mock |
| Postes de travail, Horaires, Bénéfices, Prêts, Déductibles, Sanctions, Congés | ❌ | ⏳ Mock |
| Paramètres système | ❌ | ⏳ Mock |

---

## Notes techniques importantes

- **Rôles requis** : la plupart des endpoints acceptent `admin` et `super_admin`, mais la création/modification/suppression de **branches** exige spécifiquement `super_admin`.
- **Formats stricts** : le VIN d'un véhicule doit faire exactement 17 caractères ; le code de paie suit le format `YYYY.MM.NN`.
- **Limitations connues de l'API Inventaire** : pas d'endpoint de modification/suppression pour Équipements, Véhicules, Munitions, Entrées/Sorties de stock (seules les Armes ont un CRUD complet).

---

## Sécurité

- Ne jamais commiter `appsettings.Development.json` ni `.env` avec de vraies valeurs (voir `.gitignore` de chaque projet).
- Le mot de passe SQL Server par défaut du `docker-compose.yml` doit être changé avant tout déploiement réel.