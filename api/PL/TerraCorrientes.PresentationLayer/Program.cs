using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.PresentationLayer.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<TerraCorrientesDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
);

builder.Services.AddControllers();

builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowFrontendApp",
        policy =>
        {
            policy
                .AllowAnyOrigin()
                //policy.WithOrigins("http://localhost:3000")
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
    );
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
        options.SwaggerEndpoint("/openapi/v1.json", "Terra Corrientes API v1")
    );
}

app.UseHttpsRedirection();

app.UseCors("AllowFrontendApp");

app.UseAuthorization();

// app.UseAuthorization();

app.UseMiddleware<ExceptionHandler>();

app.MapControllers();

app.Run();
