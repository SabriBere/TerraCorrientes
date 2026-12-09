using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Enums;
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
                Department = "Bella Vista",
                NearbyReference = "Ruta Provincial 27",
                CurrentUse = LandUseType.Livestock,
                AnalysisReason = AnalysisReasonType.KnowLandCharacteristics,
                AccessType = ParcelAccessType.GravelRoad,
                FloodHistory = FloodHistoryType.NotObserved,
                WaterSources =
                [
                    WaterSourceType.RiverOrStream,
                    WaterSourceType.WellOrBorehole,
                ],
                ExistingInfrastructure =
                [
                    InfrastructureType.Fencing,
                    InfrastructureType.InternalRoads,
                ],
                Notes = "El acceso se complica con lluvias intensas",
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
        Assert.Equal("Bella Vista", fetched.Department);
        Assert.Equal("Ruta Provincial 27", fetched.NearbyReference);
        Assert.Equal(LandUseType.Livestock, fetched.CurrentUse);
        Assert.Equal(AnalysisReasonType.KnowLandCharacteristics, fetched.AnalysisReason);
        Assert.Equal(ParcelAccessType.GravelRoad, fetched.AccessType);
        Assert.Equal(FloodHistoryType.NotObserved, fetched.FloodHistory);
        Assert.Equal(
            [WaterSourceType.RiverOrStream, WaterSourceType.WellOrBorehole],
            fetched.WaterSources
        );
        Assert.Equal(
            [InfrastructureType.Fencing, InfrastructureType.InternalRoads],
            fetched.ExistingInfrastructure
        );
        Assert.Equal("El acceso se complica con lluvias intensas", fetched.Notes);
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

    [Fact]
    public async Task PatchParcel_UpdatesFieldsEnumsAndUpdatedAt_AndMarksAssessmentOutdated()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var created = await service.CreateParcelAsync(
            "user-edit",
            new CreateParcelDto
            {
                Name = "Campo Original",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 15.0,
            }
        );

        var updated = await service.PatchParcelAsync(
            created.Id,
            "user-edit",
            new PatchParcelDto
            {
                Name = "Campo Editado",
                CadastralId = "CAD-999",
                Latitude = -27.4700,
                Longitude = -58.8310,
                AreaHectares = 20.0,
                Department = "Capital",
                NearbyReference = "Ruta Nacional 12",
                CurrentUse = LandUseType.Livestock,
                AnalysisReason = AnalysisReasonType.EvaluateProductiveUse,
                AccessType = ParcelAccessType.PavedRoad,
                FloodHistory = FloodHistoryType.Observed,
                WaterSources = [WaterSourceType.LagoonOrWetland],
                ExistingInfrastructure =
                [
                    InfrastructureType.Electricity,
                    InfrastructureType.Corrals,
                ],
                Notes = "Acceso por ruta 12",
            }
        );

        Assert.NotNull(updated);
        Assert.Equal("Campo Editado", updated!.Name);
        Assert.Equal("Capital", updated.Department);
        Assert.Equal("Ruta Nacional 12", updated.NearbyReference);
        Assert.Equal(AnalysisReasonType.EvaluateProductiveUse, updated.AnalysisReason);
        Assert.Equal(ParcelAccessType.PavedRoad, updated.AccessType);
        Assert.Equal(FloodHistoryType.Observed, updated.FloodHistory);
        Assert.Equal([WaterSourceType.LagoonOrWetland], updated.WaterSources);
        Assert.Equal(
            [InfrastructureType.Electricity, InfrastructureType.Corrals],
            updated.ExistingInfrastructure
        );
        Assert.NotNull(updated.UpdatedAt);

        var list = await service.GetUserParcelsAsync("user-edit", new ParcelQueryDto());
        Assert.Single(list.Items);
        Assert.Equal("Desactualizada", list.Items[0].AssessmentStatus);
    }

    [Fact]
    public async Task PatchParcel_ByAnotherUser_ReturnsNull()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var created = await service.CreateParcelAsync(
            "user-owner",
            new CreateParcelDto
            {
                Name = "Campo Propio",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 10.0,
            }
        );

        var result = await service.PatchParcelAsync(
            created.Id,
            "user-intruder",
            new PatchParcelDto
            {
                Name = "Intento Ajeno",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 10.0,
            }
        );

        Assert.Null(result);
    }

    [Fact]
    public async Task PatchParcel_WithPartialPayload_PreservesOmittedFields()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        var created = await service.CreateParcelAsync(
            "user-partial-edit",
            new CreateParcelDto
            {
                Name = "Campo Original",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 25.0,
                Department = "Capital",
                AccessType = ParcelAccessType.DirtRoad,
                WaterSources = [WaterSourceType.WellOrBorehole],
            }
        );

        var updated = await service.PatchParcelAsync(
            created.Id,
            "user-partial-edit",
            new PatchParcelDto { Name = "Campo Renombrado" }
        );

        Assert.NotNull(updated);
        Assert.Equal("Campo Renombrado", updated!.Name);
        Assert.Equal(-27.4698, updated.Latitude);
        Assert.Equal(-58.8306, updated.Longitude);
        Assert.Equal(25.0, updated.AreaHectares);
        Assert.Equal("Capital", updated.Department);
        Assert.Equal(ParcelAccessType.DirtRoad, updated.AccessType);
        Assert.Equal([WaterSourceType.WellOrBorehole], updated.WaterSources);
    }

    [Fact]
    public async Task CreateParcel_OutsideCoverage_SavesParcelWithoutAssessment()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        // Coordenadas fuera de Corrientes Capital (ej. Goya)
        var created = await service.CreateParcelAsync(
            "user-goya",
            new CreateParcelDto
            {
                Name = "Campo Goya",
                Latitude = -29.14,
                Longitude = -59.26,
                AreaHectares = 50.0,
            }
        );

        Assert.NotEqual(Guid.Empty, created.Id);
        Assert.Null(created.LatestAssessment);

        var list = await service.GetUserParcelsAsync("user-goya", new ParcelQueryDto());
        Assert.Single(list.Items);
        Assert.Equal("Sin evaluar", list.Items[0].AssessmentStatus);
        Assert.Equal("N/D", list.Items[0].DominantSoilSymbol);
    }

    [Fact]
    public async Task GetUserParcels_PaginatesSearchesAndKeepsUserIsolation()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;

        context.Parcels.AddRange(
            new Parcel
            {
                UserId = "user-list",
                Name = "Estancia Santa Lucía",
                Department = "Bella Vista",
                CreatedAt = new DateTime(2026, 1, 3, 0, 0, 0, DateTimeKind.Utc),
            },
            new Parcel
            {
                UserId = "user-list",
                Name = "Campo Norte",
                CadastralId = "SANTA-002",
                CreatedAt = new DateTime(2026, 1, 2, 0, 0, 0, DateTimeKind.Utc),
            },
            new Parcel
            {
                UserId = "user-list",
                Name = "Lote Sur",
                NearbyReference = "Acceso por Santa Ana",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            },
            new Parcel
            {
                UserId = "other-user",
                Name = "Santa Lucía ajena",
                CreatedAt = new DateTime(2026, 1, 4, 0, 0, 0, DateTimeKind.Utc),
            }
        );
        await context.SaveChangesAsync();

        var secondPage = await service.GetUserParcelsAsync(
            "user-list",
            new ParcelQueryDto { Page = 2, PageSize = 2 }
        );

        Assert.Single(secondPage.Items);
        Assert.Equal("Lote Sur", secondPage.Items[0].Name);
        Assert.Equal(3, secondPage.TotalCount);
        Assert.Equal(2, secondPage.TotalPages);

        var searchResult = await service.GetUserParcelsAsync(
            "user-list",
            new ParcelQueryDto { Search = "santa" }
        );

        Assert.Equal(3, searchResult.Items.Count);
        Assert.Equal(3, searchResult.TotalCount);
        Assert.DoesNotContain(searchResult.Items, parcel => parcel.Name == "Santa Lucía ajena");
    }

    [Fact]
    public async Task CA_1_AssessParcel_WithPoint_PersistsAndReturnsPreliminaryAssessment()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;
        var parcel = new Parcel
        {
            UserId = "user-assess-point",
            Name = "Lote para evaluar",
            Latitude = -27.45,
            Longitude = -58.65,
            AreaHectares = 12,
        };
        context.Parcels.Add(parcel);
        await context.SaveChangesAsync();

        var result = await service.AssessParcelAsync(parcel.Id, parcel.UserId);

        Assert.NotNull(result?.LatestAssessment);
        Assert.Contains(
            "preliminar",
            result!.LatestAssessment!.Disclaimer,
            StringComparison.OrdinalIgnoreCase
        );
        Assert.Single(context.ParcelAssessments.Where(item => item.ParcelId == parcel.Id));
    }

    [Fact]
    public async Task CA_2_AssessParcel_WithBoundary_UsesPolygonGeometry()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;
        var parcel = new Parcel
        {
            UserId = "user-assess-polygon",
            Name = "Lote poligonal para evaluar",
            Latitude = -27.45,
            Longitude = -58.65,
            AreaHectares = 1,
            BoundaryGeoJson =
                "{\"type\":\"Polygon\",\"coordinates\":[[[-58.65,-27.45],[-58.64,-27.45],[-58.64,-27.46],[-58.65,-27.46],[-58.65,-27.45]]]}",
        };
        context.Parcels.Add(parcel);
        await context.SaveChangesAsync();

        var result = await service.AssessParcelAsync(parcel.Id, parcel.UserId);

        Assert.NotNull(result?.LatestAssessment);
        Assert.True(result!.LatestAssessment!.AreaHectares > 100);
        Assert.Equal(-27.455, result.LatestAssessment.Latitude, precision: 3);
        Assert.Equal(-58.645, result.LatestAssessment.Longitude, precision: 3);
    }

    [Fact]
    public async Task CA_3_AssessParcel_PreservesPreviousAssessments()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;
        var created = await service.CreateParcelAsync(
            "user-assess-history",
            new CreateParcelDto
            {
                Name = "Lote con historial",
                Latitude = -27.45,
                Longitude = -58.65,
                AreaHectares = 10,
            }
        );
        var previousAssessmentId = await context.ParcelAssessments
            .Where(item => item.ParcelId == created.Id)
            .Select(item => item.Id)
            .SingleAsync();

        await service.AssessParcelAsync(created.Id, "user-assess-history");

        var assessmentIds = await context.ParcelAssessments
            .Where(item => item.ParcelId == created.Id)
            .Select(item => item.Id)
            .ToListAsync();
        Assert.Equal(2, assessmentIds.Count);
        Assert.Contains(previousAssessmentId, assessmentIds);
    }

    [Fact]
    public async Task CA_4_AssessParcel_ForAnotherUser_ReturnsNullWithoutAnalysis()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;
        var parcel = new Parcel
        {
            UserId = "user-owner-assess",
            Name = "Lote ajeno fuera de cobertura",
            Latitude = -29.14,
            Longitude = -59.26,
            AreaHectares = 20,
        };
        context.Parcels.Add(parcel);
        await context.SaveChangesAsync();

        var result = await service.AssessParcelAsync(parcel.Id, "user-intruder-assess");

        Assert.Null(result);
        Assert.Empty(context.ParcelAssessments.Where(item => item.ParcelId == parcel.Id));
    }

    [Fact]
    public async Task CA_5_AssessParcel_OutsideCoverage_DoesNotPersistAssessment()
    {
        var (context, service) = await CreateServiceAsync();
        await using var _ = context;
        var parcel = new Parcel
        {
            UserId = "user-assess-outside",
            Name = "Lote fuera de cobertura",
            Latitude = -29.14,
            Longitude = -59.26,
            AreaHectares = 20,
        };
        context.Parcels.Add(parcel);
        await context.SaveChangesAsync();

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() =>
            service.AssessParcelAsync(parcel.Id, parcel.UserId)
        );
        Assert.Empty(context.ParcelAssessments.Where(item => item.ParcelId == parcel.Id));
    }
}
