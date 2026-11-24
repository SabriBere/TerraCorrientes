using System.Text;
using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.Reports;

namespace TerraCorrientes.UnitTests.Services
{
    public class PdfReportServiceTests
    {
        [Fact]
        public void GenerateParcelReport_ValidParcel_ReturnsValidPdfBytes()
        {
            var service = new PdfReportService();

            var parcel = new ParcelDetailDto
            {
                Id = Guid.NewGuid(),
                Name = "Estancia La Cautiva - Lote 1",
                CadastralId = "CTES-CAP-10492",
                Latitude = -27.4698,
                Longitude = -58.8306,
                AreaHectares = 45.5,
                CreatedAt = DateTime.UtcNow,
                LatestAssessment = new SoilAnalysisResultDto
                {
                    AgriculturalScore = 80,
                    LivestockScore = 75,
                    ForestryScore = 90,
                    CarryingCapacity = "0.9 a 1.2 EV/ha/año",
                    DominantSoilUnit = new SoilUnitDto
                    {
                        Symbol = "EG",
                        Name = "Complejo Ensenada Grande",
                        Taxonomy = "Paleudalf",
                        UsdaClass = "IIIe",
                        SubclassLimitation = "e / s",
                        SurfaceTexture = "Franco-arenosa",
                        PhRange = "5.2 - 5.8",
                        DrainageClass = "Bueno",
                        OrganicMatter = "1.5%",
                        FloodRisk = "Nulo",
                        RecommendedCrops = "Cítricos, Mandioca, Batata, Horticultura",
                        RecommendedPastures = "Brachiaria brizantha, Panicum maximum",
                        ForestryAptitude = "Muy Alta (Eucalyptus grandis, Pinus elliottii)",
                        MainLimitations = "Acidez superficial, susceptibilidad a erosión hídrica",
                        AgronomicManagementTips = "Encalado con dolomita, curvas de nivel",
                    },
                },
            };

            var pdfBytes = service.GenerateParcelReport(
                parcel,
                "Martín Fierro",
                "martin@produccioncorrientes.com.ar"
            );

            Assert.NotNull(pdfBytes);
            Assert.True(
                pdfBytes.Length > 1000,
                "El PDF generado debe contener contenido binario estructurado."
            );

            // Verificar encabezado estándar de documento PDF (%PDF)
            var header = Encoding.ASCII.GetString(pdfBytes[..4]);
            Assert.Equal("%PDF", header);
        }
    }
}
