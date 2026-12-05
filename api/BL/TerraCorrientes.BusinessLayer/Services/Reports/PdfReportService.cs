using System.Reflection;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.Services.Interfaces;

namespace TerraCorrientes.BusinessLayer.Services.Reports;

public class PdfReportService : IPdfReportService
{
    private static readonly TimeZoneInfo ArgentinaTimeZone = ResolveArgentinaTimeZone();

    static PdfReportService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        QuestPDF.Settings.ThrowOnMissingFontFamilies = false;
    }

    public byte[] GenerateParcelReport(
        ParcelDetailDto parcel,
        string clientName,
        string clientEmail
    )
    {
        var assessment = parcel.LatestAssessment;
        var soil = assessment?.DominantSoilUnit;
        var logo = LoadResourceBytes("terracorrientes-logo.png");
        var soilLayers = LoadResourceText("terracorrientes-suelo-capas.svg");
        var emittedAtArgentina = TimeZoneInfo.ConvertTimeFromUtc(
            DateTime.UtcNow,
            ArgentinaTimeZone
        );
        var createdAtArgentina = TimeZoneInfo.ConvertTimeFromUtc(
            DateTime.SpecifyKind(parcel.CreatedAt, DateTimeKind.Utc),
            ArgentinaTimeZone
        );

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(25, Unit.Point);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontFamily("Lato").FontSize(10).FontColor("#142016"));
                page.Background().Svg(soilLayers).FitArea();

                // Encabezado
                page.Header()
                    .Column(col =>
                    {
                        col.Item()
                            .Row(row =>
                            {
                                row.ConstantItem(42).Height(42).Image(logo).FitArea();
                                row.ConstantItem(10);
                                row.RelativeItem()
                                    .Column(headerCol =>
                                    {
                                        headerCol
                                            .Item()
                                            .Text("TERRACORRIENTES")
                                            .FontSize(20)
                                            .Bold()
                                            .FontColor("#2c4231");
                                        headerCol
                                            .Item()
                                            .Text("SISTEMA DE INTELIGENCIA Y EVALUACIÓN AGROLÓGICA")
                                            .FontSize(9)
                                            .Bold()
                                            .FontColor("#5b9d76");
                                        headerCol
                                            .Item()
                                            .Text("Provincia de Corrientes · República Argentina")
                                            .FontSize(8)
                                            .FontColor(Colors.Grey.Medium);
                                    });

                                row.ConstantItem(150)
                                    .Column(stampCol =>
                                    {
                                        stampCol
                                            .Item()
                                            .Border(1)
                                            .BorderColor("#a8ca80")
                                            .Background("#f4f9ef")
                                            .Padding(5)
                                            .Column(inner =>
                                            {
                                                inner
                                                    .Item()
                                                    .Text("DATOS DE REFERENCIA")
                                                    .FontSize(7)
                                                    .Bold()
                                                    .FontColor("#2c4231");
                                                inner
                                                    .Item()
                                                    .Text("Fuente: I.N.T.A. Corrientes")
                                                    .FontSize(8)
                                                    .Bold();
                                                inner
                                                    .Item()
                                                    .Text(
                                                        $"Emisión: {emittedAtArgentina:dd/MM/yyyy HH:mm} (ART)"
                                                    )
                                                    .FontSize(7)
                                                    .FontColor(Colors.Grey.Darken1);
                                            });
                                    });
                            });

                        col.Item().PaddingTop(8).LineHorizontal(1).LineColor("#2c4231");
                    });

                // Contenido
                page.Content()
                    .PaddingTop(14)
                    .Column(col =>
                    {
                        // Título del informe
                        col.Item()
                            .Background("#0c100f")
                            .Padding(10)
                            .Row(row =>
                            {
                                row.RelativeItem()
                                    .Column(titleCol =>
                                    {
                                        titleCol
                                            .Item()
                                            .Text("INFORME TÉCNICO DE APTITUD AGROLÓGICA")
                                            .FontSize(13)
                                            .Bold()
                                            .FontColor("#c8f06a");
                                        titleCol
                                            .Item()
                                            .Text($"Parcela: {parcel.Name}")
                                            .FontSize(11)
                                            .Bold()
                                            .FontColor(Colors.White);
                                    });

                                row.ConstantItem(120)
                                    .AlignRight()
                                    .Text($"Cód: {parcel.Id.ToString()[..8].ToUpper()}")
                                    .FontSize(9)
                                    .FontColor("#cfe6a8");
                            });

                        col.Item().PaddingTop(12);

                        // Tabla de Datos de la Parcela y Productor
                        col.Item()
                            .Row(row =>
                            {
                                row.RelativeItem()
                                    .Border(1)
                                    .BorderColor(Colors.Grey.Lighten1)
                                    .Padding(8)
                                    .Column(c =>
                                    {
                                        c.Item()
                                            .Text("DATOS DEL TITULAR / CLIENTE")
                                            .FontSize(8)
                                            .Bold()
                                            .FontColor("#5b9d76");
                                        c.Item().Text($"Nombre: {clientName}").Bold();
                                        c.Item().Text($"Correo: {clientEmail}");
                                        c.Item()
                                            .Text(
                                                $"Fecha de alta: {createdAtArgentina:dd/MM/yyyy}"
                                            );
                                    });

                                row.ConstantItem(15);

                                row.RelativeItem()
                                    .Border(1)
                                    .BorderColor(Colors.Grey.Lighten1)
                                    .Padding(8)
                                    .Column(c =>
                                    {
                                        c.Item()
                                            .Text("UBICACIÓN Y SUPERFICIE")
                                            .FontSize(8)
                                            .Bold()
                                            .FontColor("#5b9d76");
                                        c.Item()
                                            .Text(
                                                $"Coordenadas: {parcel.Latitude:F4}, {parcel.Longitude:F4}"
                                            )
                                            .Bold();
                                        c.Item()
                                            .Text(
                                                $"Superficie: {parcel.AreaHectares:N2} hectáreas"
                                            );
                                        c.Item()
                                            .Text(
                                                $"Padrón/Partida: {parcel.CadastralId ?? "No informado"}"
                                            );
                                    });
                            });

                        col.Item().PaddingTop(12);

                        if (soil != null && assessment != null)
                        {
                            // Resumen ejecutivo
                            if (!string.IsNullOrWhiteSpace(assessment.ExecutiveSummary))
                            {
                                col.Item()
                                    .BorderLeft(3)
                                    .BorderColor("#5b9d76")
                                    .Background("#f4f9ef")
                                    .Padding(8)
                                    .Column(c =>
                                    {
                                        c.Item()
                                            .Text("RESUMEN EJECUTIVO")
                                            .FontSize(8)
                                            .Bold()
                                            .FontColor("#2c4231");
                                        c.Item()
                                            .PaddingTop(2)
                                            .Text(assessment.ExecutiveSummary)
                                            .FontSize(9);
                                    });

                                col.Item().PaddingTop(12);
                            }

                            // Ficha del Suelo Detectado (INTA)
                            col.Item()
                                .Text("1. DIAGNÓSTICO EDAFOLÓGICO (I.N.T.A.)")
                                .FontSize(11)
                                .Bold()
                                .FontColor("#2c4231");
                            col.Item().PaddingTop(4);

                            col.Item()
                                .Border(1)
                                .BorderColor("#a8ca80")
                                .Background("#fcfdfa")
                                .Padding(8)
                                .Column(c =>
                                {
                                    c.Item()
                                        .Row(r =>
                                        {
                                            r.RelativeItem()
                                                .Text(
                                                    $"Unidad Cartográfica: {soil.Name} ({soil.Symbol})"
                                                )
                                                .Bold()
                                                .FontSize(10);
                                            r.ConstantItem(185)
                                                .AlignRight()
                                                .Text(
                                                    $"Clase USDA: {soil.UsdaClass} ({soil.SubclassLimitation})"
                                                )
                                                .Bold()
                                                .FontColor("#5b9d76");
                                        });

                                    c.Item()
                                        .PaddingTop(6)
                                        .Row(r =>
                                        {
                                            r.RelativeItem().Text($"Taxonomía: {soil.Taxonomy}");
                                            r.RelativeItem()
                                                .Text($"Textura: {soil.SurfaceTexture}");
                                            r.RelativeItem().Text($"Drenaje: {soil.DrainageClass}");
                                        });

                                    c.Item()
                                        .PaddingTop(4)
                                        .Row(r =>
                                        {
                                            r.RelativeItem().Text($"pH: {soil.PhRange}");
                                            r.RelativeItem()
                                                .Text($"Materia Orgánica: {soil.OrganicMatter}");
                                            r.RelativeItem()
                                                .Text(
                                                    $"Permeabilidad: {(string.IsNullOrWhiteSpace(soil.Permeability) ? "No informada" : soil.Permeability)}"
                                                );
                                        });

                                    c.Item()
                                        .PaddingTop(4)
                                        .Text($"Riesgo de Inundación: {soil.FloodRisk}");
                                });

                            col.Item().PaddingTop(12);

                            // Matriz de Aptitud
                            col.Item()
                                .Text("2. MATRIZ DE APTITUD PRODUCTIVA")
                                .FontSize(11)
                                .Bold()
                                .FontColor("#2c4231");
                            col.Item().PaddingTop(4);

                            col.Item()
                                .Table(table =>
                                {
                                    table.ColumnsDefinition(cols =>
                                    {
                                        cols.RelativeColumn(2);
                                        cols.RelativeColumn(1);
                                        cols.RelativeColumn(4);
                                    });

                                    table.Header(h =>
                                    {
                                        h.Cell()
                                            .Background("#2c4231")
                                            .Padding(5)
                                            .Text("Actividad")
                                            .Bold()
                                            .FontColor(Colors.White);
                                        h.Cell()
                                            .Background("#2c4231")
                                            .Padding(5)
                                            .Text("Score (0-100)")
                                            .Bold()
                                            .FontColor(Colors.White);
                                        h.Cell()
                                            .Background("#2c4231")
                                            .Padding(5)
                                            .Text("Especies y Recomendaciones")
                                            .Bold()
                                            .FontColor(Colors.White);
                                    });

                                    // Agrícola
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text("Agrícola / Cultivos")
                                        .Bold();
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text($"{assessment.AgriculturalScore} / 100")
                                        .Bold()
                                        .FontColor(
                                            assessment.AgriculturalScore > 70
                                                ? "#2c4231"
                                                : "#a8946a"
                                        );
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text(soil.RecommendedCrops);

                                    // Ganadera
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text("Ganadería / Pasturas")
                                        .Bold();
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text($"{assessment.LivestockScore} / 100")
                                        .Bold()
                                        .FontColor(
                                            assessment.LivestockScore > 70 ? "#2c4231" : "#a8946a"
                                        );
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text(
                                            $"{soil.RecommendedPastures}\nReceptividad: {assessment.CarryingCapacity}"
                                        );

                                    // Forestal
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text("Forestación")
                                        .Bold();
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text($"{assessment.ForestryScore} / 100")
                                        .Bold();
                                    table
                                        .Cell()
                                        .BorderBottom(1)
                                        .BorderColor(Colors.Grey.Lighten2)
                                        .Padding(5)
                                        .Text(soil.ForestryAptitude);
                                });

                            col.Item().PaddingTop(12);

                            // Limitaciones y Manejo Agronómico
                            col.Item()
                                .Text("3. LIMITACIONES Y PLAN DE MANEJO SUGERIDO")
                                .FontSize(11)
                                .Bold()
                                .FontColor("#2c4231");
                            col.Item().PaddingTop(4);

                            col.Item()
                                .Border(1)
                                .BorderColor(Colors.Grey.Lighten1)
                                .Padding(8)
                                .Column(c =>
                                {
                                    c.Item()
                                        .Text("Factores Limitantes:")
                                        .Bold()
                                        .FontColor("#a95138");
                                    c.Item().Text(soil.MainLimitations).FontSize(9);

                                    c.Item().PaddingTop(6);
                                    c.Item()
                                        .Text("Pautas de Manejo y Enmiendas Agronómicas:")
                                        .Bold()
                                        .FontColor("#5b9d76");
                                    c.Item().Text(soil.AgronomicManagementTips).FontSize(9);
                                });
                        }
                        else
                        {
                            col.Item()
                                .Text(
                                    "Esta parcela no cuenta con una evaluación agrológica asociada."
                                );
                        }
                    });

                // Pie de página
                page.Footer()
                    .Column(f =>
                    {
                        f.Item().LineHorizontal(1).LineColor(Colors.Grey.Lighten1);
                        f.Item()
                            .PaddingTop(4)
                            .Row(row =>
                            {
                                row.RelativeItem()
                                    .Text(
                                        "TerraCorrientes · Referencia Carta de Suelos INTA · Informe orientativo para evaluación agrológica."
                                    )
                                    .FontSize(7)
                                    .FontColor(Colors.Grey.Medium);
                                row.ConstantItem(80)
                                    .AlignRight()
                                    .Text(x =>
                                    {
                                        x.Span("Página ");
                                        x.CurrentPageNumber();
                                        x.Span(" de ");
                                        x.TotalPages();
                                    });
                            });
                    });
            });
        });

        return document.GeneratePdf();
    }

    private static byte[] LoadResourceBytes(string fileName)
    {
        using var stream = OpenResource(fileName);
        using var buffer = new MemoryStream();
        stream.CopyTo(buffer);
        return buffer.ToArray();
    }

    private static string LoadResourceText(string fileName)
    {
        using var stream = OpenResource(fileName);
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private static Stream OpenResource(string fileName)
    {
        var assembly = typeof(PdfReportService).Assembly;
        var resourceName = assembly
            .GetManifestResourceNames()
            .Single(name => name.EndsWith(fileName, StringComparison.Ordinal));

        return assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"No se encontró el recurso {fileName}.");
    }

    private static TimeZoneInfo ResolveArgentinaTimeZone()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("America/Argentina/Buenos_Aires");
        }
        catch (TimeZoneNotFoundException)
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById("Argentina Standard Time");
            }
            catch (TimeZoneNotFoundException)
            {
                return TimeZoneInfo.CreateCustomTimeZone(
                    "ART",
                    TimeSpan.FromHours(-3),
                    "Hora de Argentina",
                    "Hora de Argentina"
                );
            }
        }
    }
}
