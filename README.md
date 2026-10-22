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

`appsettings.Development.json` est **ignoré par git** (il contient la chaîne de
connexion et le secret JWT). Partez du modèle versionné :

```bash
cd SecuHR.API
cp appsettings.Development.example.json appsettings.Development.json
```

Puis remplacez-y `REMPLACEZ_MOI` par le mot de passe `sa` de votre instance, et
`REMPLACEZ_MOI_PAR_UN_SECRET_LONG_ET_ALEATOIRE` par un secret JWT que vous
générez (par exemple `openssl rand -base64 48`).

> Ce fichier ne doit **jamais** être commité — voir `.gitignore`.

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

Le backend expose **28 Controllers**. Aucun écran du frontend ne lit de données
simulées : la seule clé `localStorage` encore utilisée est `sidebarCollapsed`
(préférence d'affichage).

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

- Ne jamais commiter `appsettings.Development.json` ni `.env` avec de vraies valeurs (voir `.gitignore` de chaque projet).
- Le mot de passe SQL Server par défaut du `docker-compose.yml` doit être changé avant tout déploiement réel.
- Le secret JWT d'`appsettings.Development.json` signe les jetons d'authentification : qui le détient peut forger un jeton `super_admin`. Il doit être différent en production et ne jamais être versionné.