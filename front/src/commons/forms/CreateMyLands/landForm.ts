export type LandFormValues = {
    landName: string;
    department: string;
    areaHectares: string;
    latitude: string;
    longitude: string;
    locationReference: string;
    currentUse: string;
    analysisReason: string;
    accessType: string;
    floodHistory: string;
    waterSources: string[];
    infrastructure: string[];
    observations: string;
};

export const landFormDefaultValues: LandFormValues = {
    landName: "",
    department: "",
    areaHectares: "",
    latitude: "",
    longitude: "",
    locationReference: "",
    currentUse: "",
    analysisReason: "",
    accessType: "",
    floodHistory: "",
    waterSources: [],
    infrastructure: [],
    observations: "",
};
