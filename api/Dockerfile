# Stage 1: Build & Publish (.NET 10 SDK)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copiar los archivos de proyecto de cada capa antes de restaurar (excluyendo Tests)
COPY PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj PL/TerraCorrientes.PresentationLayer/
COPY BL/TerraCorrientes.BusinessLayer/TerraCorrientes.BusinessLayer.csproj BL/TerraCorrientes.BusinessLayer/
COPY DAL/TerraCorrientes.DataAccessLayer/TerraCorrientes.DataAccessLayer.csproj DAL/TerraCorrientes.DataAccessLayer/

RUN dotnet restore PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj

# Copiar el código fuente de las capas de la API
COPY PL/ PL/
COPY BL/ BL/
COPY DAL/ DAL/

RUN dotnet publish PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# Stage 2: Runtime (.NET 10 ASP.NET Core)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

EXPOSE 80

ENTRYPOINT ["dotnet", "TerraCorrientes.PresentationLayer.dll"]
