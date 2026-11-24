using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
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

var builder = WebApplication.CreateBuilder(args);

// 1. Configuración de Base de Datos (Supabase PostgreSQL / InMemory fallback para desarrollo)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

if (!string.IsNullOrWhiteSpace(connectionString))
{
    builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
        options.UseNpgsql(connectionString)
    );
}
else
{
    builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
        options.UseInMemoryDatabase("TerraCorrientesDb")
    );
}

// 2. Configuración de Identity
builder
    .Services.AddIdentityCore<ApplicationUser>(options =>
    {
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequireUppercase = false;
        options.Password.RequiredLength = 6;
        options.User.RequireUniqueEmail = true;
    })
    .AddEntityFrameworkStores<TerraCorrientesDbContext>()
    .AddDefaultTokenProviders();

// 3. Configuración de Autenticación JWT Bearer
var jwtSecret =
    builder.Configuration["JwtSettings:SecretKey"]
    ?? "TerraCorrientesAgroIntelAuthKey2026SuperSecretProductionKey!";
var jwtIssuer = builder.Configuration["JwtSettings:Issuer"] ?? "TerraCorrientesApi";
var jwtAudience = builder.Configuration["JwtSettings:Audience"] ?? "TerraCorrientesClient";

builder
    .Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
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
builder.Services.AddControllers();

// 6. Configuración de OpenAPI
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
});

// 7. Configuración de CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowFrontendApp",
        policy =>
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
        }
    );
});

var app = builder.Build();

// 8. Seeding automático de datos de suelos de Corrientes (INTA)
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<TerraCorrientesDbContext>();
    await dbContext.Database.EnsureCreatedAsync();
    await SoilDataSeeder.SeedAsync(dbContext);
}

// 9. Configuración del Pipeline HTTP
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", $"TerraCorrientes API {ApiVersion.Current}");
    });
}

app.UseHttpsRedirection();

app.UseCors("AllowFrontendApp");

app.UseMiddleware<ExceptionHandler>();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
