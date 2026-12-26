# ============================================
# ÉTAPE 1: BUILD
# ============================================
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# 1. Copie des fichiers .csproj (Respecte bien les MAJUSCULES des noms de dossiers)
# Si ton dossier s'appelle SecuHR.API sur Windows, écris SecuHR.API ici
COPY ["SecuHR.API/SecuHR.API.csproj", "SecuHR.API/"]
COPY ["SecuHR.Core/SecuHR.Core.csproj", "SecuHR.Core/"]
COPY ["SecuHR.Data/SecuHR.Data.csproj", "SecuHR.Data/"]
COPY ["SecuHR.Services/SecuHR.Services.csproj", "SecuHR.Services/"]

# 2. Restauration des packages
RUN dotnet restore "SecuHR.API/SecuHR.API.csproj"

# 3. Copie de tout le reste du code source
COPY . .

# 4. Compilation (L'étape qui plantait)
WORKDIR "/src/SecuHR.API"
RUN dotnet build "SecuHR.API.csproj" -c Release -o /app/build

# ============================================
# ÉTAPE 2: PUBLISH
# ============================================
FROM build AS publish
RUN dotnet publish "SecuHR.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ============================================
# ÉTAPE 2 bis: BUNDLE DE MIGRATIONS
# ============================================
# Produit un exécutable autonome qui applique les migrations EF. Il part dans
# l'image finale : au déploiement, la base se met à jour sans SDK .NET sur le
# serveur et sans que l'API ne migre toute seule au démarrage (ce qui ferait
# migrer plusieurs instances en même temps).
FROM build AS migrations
RUN dotnet tool install --global dotnet-ef --version 8.* \
 && echo 'export PATH="$PATH:/root/.dotnet/tools"' >> /etc/profile
ENV PATH="/root/.dotnet/tools:${PATH}"
WORKDIR /src
RUN dotnet ef migrations bundle \
      --project SecuHR.Data --startup-project SecuHR.API \
      --configuration Release --force -o /app/migrer

# ============================================
# ÉTAPE 3: RUNTIME
# ============================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
# Optionnel : install curl pour les tests de santé
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY --from=publish /app/publish .
COPY --from=migrations /app/migrer ./migrer

# Vérifie bien que le nom de la DLL est aussi en majuscules
# MIGRER_AU_DEMARRAGE=true met la base à jour avant de lancer l'API : c'est le
# cas sur Render et en local, où une seule instance tourne et où personne n'est
# là pour lancer "migrer" à la main. Sans cette variable, rien ne change :
# ./scripts/deployer.sh applique les migrations lui-même.
ENTRYPOINT ["sh", "-c", "if [ \"$MIGRER_AU_DEMARRAGE\" = \"true\" ]; then ./migrer || exit 1; fi; exec dotnet SecuHR.API.dll"]
