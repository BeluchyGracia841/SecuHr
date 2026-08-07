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
# ÉTAPE 3: RUNTIME
# ============================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
# Optionnel : install curl pour les tests de santé
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY --from=publish /app/publish .

# Vérifie bien que le nom de la DLL est aussi en majuscules
ENTRYPOINT ["dotnet", "SecuHR.API.dll"]