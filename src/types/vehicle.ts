// รูปแบบข้อมูลที่ทุก endpoint ของ NHTSA ส่งกลับมา (T = ชนิดของแต่ละรายการ)
export interface VpicResponse<T> {
    Count: number;
    Message: string;
    SearchCriteria: string | null;
    Results: T[];
}

// ยี่ห้อรถ 1 ยี่ห้อ (จากหน้า Items)
export interface Make {
    MakeId: number;
    MakeName: string;
    VehicleTypeId: number;
    VehicleTypeName: string;
}

// รุ่นรถ 1 รุ่น
export interface Model {
    Make_ID: number;
    Make_Name: string;
    Model_ID: number;
    Model_Name: string;
    VehicleTypeId?: number; // ? = มีเฉพาะตอนกรองตามประเภทรถ
    VehicleTypeName?: string;
}

// ประเภทรถที่ใช้ในแท็บหน้า Items
export type VehicleTypeKey = "car" | "truck" | "mpv" | "bus" | "motorcycle";

export interface VehicleType {
    VehicleTypeId: number;
    VehicleTypeName: string;
}

// ข้อมูลยี่ห้อที่รวมจาก 2 API แล้ว (ใช้ในหน้า Detail)
export interface MakeDetail {
    id: number;
    name: string;
    models: Model[];
    vehicleTypes: VehicleType[];
}

// ผลถอดรหัส VIN (API ส่งมา 150+ ช่อง เลือกเก็บเฉพาะที่ใช้, ทุกค่าเป็น string)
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
