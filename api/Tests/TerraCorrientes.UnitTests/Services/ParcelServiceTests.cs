using Microsoft.EntityFrameworkCore;
using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.Services.Parcels;
using TerraCorrientes.BusinessLayer.Services.SoilAnalysis;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;
using TerraCorrientes.DataAccessLayer.Seeding;

namespace TerraCorrientes.UnitTests.Services;

public class ParcelServiceTests
{
    private static async Task<(
        TerraCorrientesDbContext Context,
        ParcelService Service
    )> CreateServiceAsync()
    {
        var options = new DbContextOptionsBuilder<TerraCorrientesDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        var context = new TerraCorrientesDbContext(options);
        await SoilDataSeeder.SeedAsync(context);

        var soilRepo = new SoilUnitRepository(context);
        var parcelRepo = new ParcelRepository(context);
        var soilService = new SoilAnalysisService(soilRepo);
        var parcelService = new ParcelService(parcelRepo, soilService);

        return (context, parcelService);
    }

    [Fact]
    public async Task CreateParcel_WithPoint_PersistsParcelAndCompleteSoilAssessment()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var user = new ApplicationUser
        {
            Id = "user-a",
            Email = "usera@corrientes.com",
            FullName = "Productor A",
        };
        context.Users.Add(user);
        await context.SaveChangesAsync();

        var created = await service.CreateParcelAsync(
            user.Id,
            new CreateParcelDto
            {
                Name = "Lote Santa Ana",
                CadastralId = "CTES-01",
                Latitude = -27.45,
                Longitude = -58.65,
                AreaHectares = 12.5,
            }
        );

        var fetched = await service.GetParcelByIdAsync(created.Id, user.Id);

        Assert.NotNull(fetched);
        Assert.Equal("EG", fetched!.LatestAssessment!.DominantSoilUnit.Symbol);
        Assert.False(
            string.IsNullOrWhiteSpace(
                fetched.LatestAssessment.DominantSoilUnit.BoundaryCoordinatesGeoJson
            )
        );
        Assert.False(
            string.IsNullOrWhiteSpace(fetched.LatestAssessment.DominantSoilUnit.Permeability)
        );
        Assert.Equal("usera@corrientes.com", fetched.OwnerEmail);
    }

    [Fact]
    public async Task CreateParcel_WithValidBoundaryGeoJson_ComputesAreaAndCentroidFromPolygon()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var geoJson =
            "{\"type\":\"Polygon\",\"coordinates\":[[[-58.65,-27.45],[-58.64,-27.45],[-58.64,-27.46],[-58.65,-27.46],[-58.65,-27.45]]]}";

        var created = await service.CreateParcelAsync(
            "user-geo",
            new CreateParcelDto
            {
                Name = "Lote Poligonal",
                Latitude = -27.45,
                Longitude = -58.65,
                AreaHectares = 1.0,
                BoundaryGeoJson = geoJson,
            }
        );

        Assert.Equal("EG", created.LatestAssessment!.DominantSoilUnit.Symbol);
        Assert.True(
            created.AreaHectares > 100,
            "El área debe calcularse desde el polígono GeoJSON."
        );
        Assert.Equal(-27.455, created.Latitude, precision: 3);
        Assert.Equal(-58.645, created.Longitude, precision: 3);
    }

    [Fact]
    public async Task CreateParcel_WithMalformedBoundaryGeoJson_ThrowsArgumentException()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CreateParcelAsync(
                "user-bad",
                new CreateParcelDto
                {
                    Name = "Lote Malo",
                    Latitude = -27.45,
                    Longitude = -58.65,
                    AreaHectares = 5.0,
                    BoundaryGeoJson = "{not-valid-json",
                }
            )
        );
    }

    [Fact]
    public async Task UserIsolation_UserBCannotReadOrDeleteUserAParcel()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var created = await service.CreateParcelAsync(
            "user-a",
            new CreateParcelDto
            {
                Name = "Campo Privado A",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 10.0,
            }
        );

        var otherUserRead = await service.GetParcelByIdAsync(created.Id, "user-b");
        var otherUserDelete = await service.DeleteParcelAsync(created.Id, "user-b");
        var ownerRead = await service.GetParcelByIdAsync(created.Id, "user-a");

        Assert.Null(otherUserRead);
        Assert.False(otherUserDelete);
        Assert.NotNull(ownerRead);
    }
}
