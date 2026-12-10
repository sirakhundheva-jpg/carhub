export interface VpicResponse<T> {
    Count: number;
    Message: string;
    SearchCriteria: string | null;
    Results: T[];
}

export interface Make {
    MakeId: number;
    MakeName: string;
    VehicleTypeId: number;
    VehicleTypeName: string;
}

export interface Model {
    Make_ID: number;
    Make_Name: string;
    Model_ID: number;
    Model_Name: string;
}

export interface VehicleType {
    VehicleTypeId: number;
    VehicleTypeName: string;
}

export interface MakeDetail {
    id: number;
    name: string;
    models: Model[];
    vehicleTypes: VehicleType[];
}

export interface VinDecodeResult {
    VIN: string;
    Make: string;
    MakeID: string;
    Model: string;
    ModelID: string;
    ModelYear: string;
    Trim: string;
    Series: string;
    BodyClass: string;
    VehicleType: string;
    Doors: string;
    Seats: string;
    DriveType: string;
    EngineCylinders: string;
    DisplacementL: string;
    EngineHP: string;
    FuelTypePrimary: string;
    TransmissionStyle: string;
    Manufacturer: string;
    PlantCountry: string;
    PlantCity: string;
    ErrorCode: string;
    ErrorText: string;
}
