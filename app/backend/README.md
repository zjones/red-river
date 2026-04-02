# Backend (AiLayers)

## Projects

- `src/AiLayers.Api` - ASP.NET Core Web API (controllers)
- `src/AiLayers.Application` - DTOs, service interfaces, application exceptions
- `src/AiLayers.Domain` - entities and enums
- `src/AiLayers.Infrastructure` - EF Core DbContext, migrations, service implementations
- `tests/AiLayers.Api.Tests` - test project scaffold

## Run Locally

```bash
dotnet restore AiLayers.sln
dotnet build AiLayers.sln
dotnet run --project src/AiLayers.Api/AiLayers.Api.csproj
```

## API Surface

- `GET /api/health`
- `GET /api/projects`
- `GET /api/projects/{id}`
- `POST /api/projects`
- `PUT /api/projects/{id}`
- `DELETE /api/projects/{id}`
- `GET /api/projects/{projectId}/layers`
- `POST /api/projects/{projectId}/layers`
- `PUT /api/layers/{id}`
- `DELETE /api/layers/{id}`

## SQLite + Migrations

- Development connection string: `appsettings.Development.json`
- DB file defaults to project root (`ailayers.dev.db` in Development)
- Migrations are in `src/AiLayers.Infrastructure/Persistence/Migrations`
- Startup applies migrations automatically in Development

To add migration:

```bash
dotnet tool restore
dotnet tool run dotnet-ef migrations add <MigrationName> --project src/AiLayers.Infrastructure/AiLayers.Infrastructure.csproj --startup-project src/AiLayers.Api/AiLayers.Api.csproj --output-dir Persistence/Migrations
```
