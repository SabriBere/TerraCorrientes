import type {
    AnalysisReasonType,
    FloodHistoryType,
    InfrastructureType,
    LandUseType,
    ParcelAccessType,
    WaterSourceType,
} from "@/services/parcel.service";

const landUseLabels: Record<Exclude<LandUseType, "Unknown">, string> = {
    None: "Sin explotación actual",
    Livestock: "Ganadería",
    Agriculture: "Agricultura",
    Forestry: "Forestación",
    Mixed: "Mixto",
    Conservation: "Conservación",
};
const analysisReasonLabels: Record<
    Exclude<AnalysisReasonType, "Unknown">,
    string
> = {
    KnowLandCharacteristics: "Conocer las características del terreno",
    EvaluatePurchase: "Evaluar una posible compra",
    EvaluateProductiveUse: "Evaluar un uso productivo",
    OrganizeClientInformation: "Organizar información de un cliente",
    Other: "Otro",
};
const accessTypeLabels: Record<Exclude<ParcelAccessType, "Unknown">, string> = {
    PavedRoad: "Ruta asfaltada",
    GravelRoad: "Camino de ripio",
    DirtRoad: "Camino de tierra",
    NoKnownVehicleAccess: "Sin acceso vehicular conocido",
};
const floodHistoryLabels: Record<FloodHistoryType, string> = {
    Unknown: "Se desconoce si hubo inundaciones",
    Observed: "Sí, se observaron inundaciones",
    NotObserved: "No se observaron inundaciones",
};
const waterSourceLabels: Record<WaterSourceType, string> = {
    RiverOrStream: "Arroyo o río",
    LagoonOrWetland: "Laguna o estero",
    WellOrBorehole: "Pozo o perforación",
    Reservoir: "Tajamar o reservorio",
};
const infrastructureLabels: Record<InfrastructureType, string> = {
    Fencing: "Alambrado",
    Electricity: "Electricidad",
    Shed: "Galpón",
    Housing: "Vivienda",
    Corrals: "Corrales",
    InternalRoads: "Caminos internos",
};

const findKeyByLabel = <T extends string>(
    labels: Record<T, string>,
    label: string
) =>
    Object.entries(labels).find(([, value]) => value === label)?.[0] as
        T | undefined;

export const agroActivities = [
    landUseLabels.Livestock,
    landUseLabels.Agriculture,
    landUseLabels.Forestry,
    landUseLabels.Mixed,
    landUseLabels.None,
];
export const analysisReasons = Object.values(analysisReasonLabels);
export const accessTypes = Object.values(accessTypeLabels);
export const floodHistoryOptions = [
    floodHistoryLabels.Observed,
    floodHistoryLabels.NotObserved,
    floodHistoryLabels.Unknown,
];
export const waterSourceOptions = Object.values(waterSourceLabels);
export const infrastructureOptions = Object.values(infrastructureLabels);

export const landUseToApi = (label: string): LandUseType =>
    findKeyByLabel(landUseLabels, label) ?? "Unknown";
export const analysisReasonToApi = (label: string): AnalysisReasonType =>
    findKeyByLabel(analysisReasonLabels, label) ?? "Unknown";
export const accessTypeToApi = (label: string): ParcelAccessType =>
    findKeyByLabel(accessTypeLabels, label) ?? "Unknown";
export const floodHistoryToApi = (label: string): FloodHistoryType =>
    findKeyByLabel(floodHistoryLabels, label) ?? "Unknown";
export const waterSourcesToApi = (labels: string[]): WaterSourceType[] =>
    labels.flatMap((label) => {
        const value = findKeyByLabel(waterSourceLabels, label);
        return value ? [value] : [];
    });
export const infrastructureToApi = (labels: string[]): InfrastructureType[] =>
    labels.flatMap((label) => {
        const value = findKeyByLabel(infrastructureLabels, label);
        return value ? [value] : [];
    });

export const landUseFromApi = (value?: LandUseType | null) =>
    value && value !== "Unknown" ? landUseLabels[value] : "";
export const analysisReasonFromApi = (value?: AnalysisReasonType | null) =>
    value && value !== "Unknown" ? analysisReasonLabels[value] : "";
export const accessTypeFromApi = (value?: ParcelAccessType | null) =>
    value && value !== "Unknown" ? accessTypeLabels[value] : "";
export const floodHistoryFromApi = (value?: FloodHistoryType | null) =>
    value && value !== "Unknown" ? floodHistoryLabels[value] : "";
export const waterSourcesFromApi = (values?: WaterSourceType[]) =>
    values?.map((value) => waterSourceLabels[value]) ?? [];
export const infrastructureFromApi = (values?: InfrastructureType[]) =>
    values?.map((value) => infrastructureLabels[value]) ?? [];
