# AI Layers Phase 1 Foundation

This repository contains the Phase 1 baseline for the AI-powered layered presentation editor.

## Structure

- `app/backend` - ASP.NET Core Web API (.NET 8), layered projects, EF Core + SQLite
- `app/frontend/ai-layers-web` - React + TypeScript + Vite frontend

## Prerequisites

- .NET SDK 8.x
- Node.js 18+ (for frontend)

## Backend Quick Start

```bash
dotnet restore app/backend/AiLayers.sln
dotnet build app/backend/AiLayers.sln
dotnet run --project app/backend/src/AiLayers.Api/AiLayers.Api.csproj
```

- Swagger (Development): `http://localhost:5166/swagger`
- Health endpoint: `http://localhost:5166/api/health`
- SQLite DB is auto-created/migrated on startup in Development.

## Frontend Quick Start

```bash
cd app/frontend/ai-layers-web
cp .env.example .env
npm install
npm run dev
```

- Frontend URL: `http://localhost:5173`
- Ensure `.env` contains:
  - `VITE_API_BASE_URL=http://localhost:5166`

## Migrations

The initial migration is already included.

Create additional migration:

```bash
cd app/backend
dotnet tool restore
dotnet tool run dotnet-ef migrations add <MigrationName> --project src/AiLayers.Infrastructure/AiLayers.Infrastructure.csproj --startup-project src/AiLayers.Api/AiLayers.Api.csproj --output-dir Persistence/Migrations
```

Apply migration manually:

```bash
cd app/backend
dotnet tool restore
dotnet tool run dotnet-ef database update --project src/AiLayers.Infrastructure/AiLayers.Infrastructure.csproj --startup-project src/AiLayers.Api/AiLayers.Api.csproj
```
