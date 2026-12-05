using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QuestPDF.Infrastructure;
using TerraCorrientes.BusinessLayer.Options;
using TerraCorrientes.BusinessLayer.Services.Auth;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.BusinessLayer.Services.Parcels;
using TerraCorrientes.BusinessLayer.Services.Reports;
using TerraCorrientes.BusinessLayer.Services.SoilAnalysis;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;
using TerraCorrientes.DataAccessLayer.Seeding;
using TerraCorrientes.PresentationLayer;
using TerraCorrientes.PresentationLayer.Middleware;
using TerraCorrientes.PresentationLayer.OpenApi;

// Configurar QuestPDF una sola vez al iniciar la aplicación
QuestPDF.Settings.License = LicenseType.Community;
QuestPDF.Settings.ThrowOnMissingFontFamilies = false;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuración de Base de Datos (Supabase PostgreSQL / InMemory fallback solo en desarrollo)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var useInMemoryDatabase =
    builder.Environment.IsDevelopment()
    && builder.Configuration.GetValue<bool>("Database:UseInMemory");

if (useInMemoryDatabase)
{
    builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
        options.UseInMemoryDatabase("TerraCorrientesDb")
    );
}
else if (!string.IsNullOrWhiteSpace(connectionString))
{
    builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
        options.UseNpgsql(connectionString)
    );
}
else if (builder.Environment.IsDevelopment())
{
    builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
        options.UseInMemoryDatabase("TerraCorrientesDb")
    );
}
else
{
    throw new InvalidOperationException(
        "ConnectionStrings:DefaultConnection es obligatoria fuera del entorno Development."
    );
}

// 2. Configuración de Identity (política de contraseñas segura)
builder
    .Services.AddIdentityCore<ApplicationUser>(options =>
    {
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequiredLength = 8;
        options.User.RequireUniqueEmail = true;
    })
    .AddEntityFrameworkStores<TerraCorrientesDbContext>()
    .AddDefaultTokenProviders();

// 3. Configuración unificada de JWT (IOptions<JwtSettings>)
var jwtSettings =
    builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()
    ?? new JwtSettings();

var usedDevFallbackSecret = false;
if (string.IsNullOrWhiteSpace(jwtSettings.SecretKey))
{
    if (builder.Environment.IsDevelopment())
    {
        jwtSettings.SecretKey = "DevOnly_TerraCorrientes_ConfigureUserSecrets_2026!";
        usedDevFallbackSecret = true;
    }
    else
    {
        throw new InvalidOperationException(
            "JwtSettings:SecretKey debe configurarse mediante variables de entorno o secretos en producción (mínimo 32 caracteres)."
        );
    }
}

if (jwtSettings.SecretKey.Length < 32)
{
    throw new InvalidOperationException(
        "JwtSettings:SecretKey debe tener al menos 32 caracteres para HMAC-SHA256."
    );
}

builder.Services.Configure<JwtSettings>(options =>
{
    options.SecretKey = jwtSettings.SecretKey;
    options.Issuer = jwtSettings.Issuer;
    options.Audience = jwtSettings.Audience;
    options.AccessTokenDurationInMinutes = jwtSettings.AccessTokenDurationInMinutes;
    options.RefreshTokenDurationInMinutes = jwtSettings.RefreshTokenDurationInMinutes;
    options.AbsoluteSessionDurationInMinutes = jwtSettings.AbsoluteSessionDurationInMinutes;
});

builder
    .Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings.SecretKey)
            ),
            ClockSkew = TimeSpan.Zero,
        };
    });

builder.Services.AddAuthorization();

// 4. Registro de Repositorios y Servicios de Negocio
builder.Services.AddScoped<ISoilUnitRepository, SoilUnitRepository>();
builder.Services.AddScoped<IParcelRepository, ParcelRepository>();

builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ISoilAnalysisService, SoilAnalysisService>();
builder.Services.AddScoped<IParcelService, ParcelService>();
builder.Services.AddScoped<IPdfReportService, PdfReportService>();

// 5. Configuración de Controladores
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// 6. Configuración de OpenAPI + Esquema Bearer JWT para Swagger UI
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer(
        (document, _, _) =>
        {
            document.Info.Title = "TerraCorrientes API";
            document.Info.Description =
                "API RESTful para evaluación y diagnóstico agrológico de suelos en Corrientes (Datos INTA)";
            document.Info.Version = ApiVersion.Current;
            return Task.CompletedTask;
        }
    );
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>();
});

// 7. Configuración de CORS por entorno
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowFrontendApp",
        policy =>
        {
            if (allowedOrigins.Length > 0)
            {
                policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
            }
            else if (builder.Environment.IsDevelopment())
            {
                policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
            }
        }
    );
});

// Configurar el puerto dinámico solo cuando lo provee el entorno de despliegue.
// En desarrollo local, launchSettings.json conserva el puerto configurado.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

var app = builder.Build();

if (usedDevFallbackSecret)
{
    app.Logger.LogWarning(
        "JwtSettings:SecretKey no está configurada. Se está utilizando una clave temporal solo para Development. Configurala con: dotnet user-secrets set \"JwtSettings:SecretKey\" \"<tu-clave-de-32+-caracteres>\""
    );
}

// 8. Migraciones (PostgreSQL/Supabase) o EnsureCreated (InMemory) + Seeding INTA
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<TerraCorrientesDbContext>();
    if (dbContext.Database.IsRelational())
    {
        await dbContext.Database.MigrateAsync();
    }
    else
    {
        await dbContext.Database.EnsureCreatedAsync();
    }

    await SoilDataSeeder.SeedAsync(dbContext);
}

// 9. Configuración del Pipeline HTTP
app.UseMiddleware<ExceptionHandler>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", $"TerraCorrientes API {ApiVersion.Current}");
    });
}
// En producción detrás de reverse proxy (ej. Vercel), SSL se termina fuera del contenedor.
// Mantener UseHttpsRedirection() activo con tráfico HTTP interno provoca bucles de redirección.

app.UseCors("AllowFrontendApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
