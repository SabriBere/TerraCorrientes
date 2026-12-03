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

/// <summary>
/// Motivo por el que el usuario registra o analiza el terreno.
/// </summary>
public enum AnalysisReasonType
{
    Unknown = 0,
    KnowLandCharacteristics = 1,
    EvaluatePurchase = 2,
    EvaluateProductiveUse = 3,
    OrganizeClientInformation = 4,
    Other = 5
}

/// <summary>
/// Tipo de acceso vehicular conocido al terreno.
/// </summary>
public enum ParcelAccessType
{
    Unknown = 0,
    PavedRoad = 1,
    GravelRoad = 2,
    DirtRoad = 3,
    NoKnownVehicleAccess = 4
}

/// <summary>
/// Antecedentes de inundaciones observados por el usuario.
/// </summary>
public enum FloodHistoryType
{
    Unknown = 0,
    Observed = 1,
    NotObserved = 2
}

public enum WaterSourceType
{
    RiverOrStream = 1,
    LagoonOrWetland = 2,
    WellOrBorehole = 3,
    Reservoir = 4
}

public enum InfrastructureType
{
    Fencing = 1,
    Electricity = 2,
    Shed = 3,
    Housing = 4,
    Corrals = 5,
    InternalRoads = 6
}
