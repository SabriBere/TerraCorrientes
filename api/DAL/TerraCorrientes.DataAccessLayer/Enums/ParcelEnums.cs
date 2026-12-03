namespace TerraCorrientes.DataAccessLayer.Enums;

/// <summary>
/// Disponibilidad de recursos o infraestructura reportada por el usuario.
/// Distingue explícitamente "No sé" (Unknown) de "No hay" (None).
/// </summary>
public enum AvailabilityStatus
{
    Unknown = 0,
    None = 1,
    Partial = 2,
    Available = 3
}

/// <summary>
/// Frecuencia de anegamiento o inundación reportada por el usuario.
/// Distingue explícitamente "No sé" (Unknown) de "No hay" (None).
/// </summary>
public enum UserFloodingStatus
{
    Unknown = 0,
    None = 1,
    Occasional = 2,
    Frequent = 3
}

/// <summary>
/// Uso actual o propósito previsto del terreno.
/// </summary>
public enum LandUseType
{
    Unknown = 0,
    None = 1,
    Livestock = 2,
    Agriculture = 3,
    Forestry = 4,
    Mixed = 5,
    Conservation = 6
}
