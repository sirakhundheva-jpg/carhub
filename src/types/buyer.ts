// ===== EPA fueleconomy.gov =====

// ตัวเลือกในเมนูของ EPA (รุ่นย่อย / เครื่องยนต์)
export interface EpaMenuItem {
    text: string;
    value: string;
}

// EPA ส่ง: null = ไม่มีข้อมูล, object = มี 1 ตัวเลือก, array = หลายตัวเลือก
export interface EpaMenuResponse {
    menuItem: EpaMenuItem | EpaMenuItem[];
}

// ข้อมูลอัตราสิ้นเปลืองและเครื่องยนต์ 1 รุ่นย่อย (EPA ส่งทุกค่าเป็น string)
export interface EpaVehicle {
    id: string;
    year: string;
    make: string;
    model: string;
    VClass: string; // ขนาดรถ เช่น "Midsize Cars"
    cylinders: string;
    displ: string; // ความจุเครื่องยนต์ (ลิตร)
    trany: string; // เกียร์
    drive: string; // ระบบขับเคลื่อน
    fuelType: string;
    fuelType1: string;
    city08: string; // ไมล์ต่อแกลลอน ในเมือง
    highway08: string; // ไมล์ต่อแกลลอน นอกเมือง
    comb08: string; // ไมล์ต่อแกลลอน เฉลี่ย
    fuelCost08: string; // ค่าน้ำมันต่อปี (USD)
    co2TailpipeGpm: string; // CO2 กรัมต่อไมล์
    feScore: string; // คะแนนประหยัดน้ำมัน 1-10
    atvType: string; // "EV", "Hybrid", "Plug-in Hybrid", ...
    evMotor: string;
    range: string; // ระยะทางวิ่ง (รถไฟฟ้า, ไมล์)
    tCharger: string | null; // เทอร์โบ
    sCharger: string; // ซูเปอร์ชาร์จ
    startStop: string;
}

// ===== NHTSA Safety Ratings / Recalls =====

export interface NhtsaResponse<T> {
    Count: number;
    Message: string;
    Results: T[];
}

// รุ่นย่อยที่มีผลทดสอบการชน เช่น "2020 Toyota CAMRY 4 DR FWD"
export interface SafetyVariant {
    VehicleDescription: string;
    VehicleId: number;
}

// ผลทดสอบการชน (ดาว 1-5 เป็น string, ไม่ได้ทดสอบ = "Not Rated")
export interface SafetyRating {
    VehicleId: number;
    VehicleDescription: string;
    OverallRating: string;
    OverallFrontCrashRating: string;
    OverallSideCrashRating: string;
    RolloverRating: string;
    RolloverPossibility: number; // โอกาสพลิกคว่ำ (0-1)
    NHTSAElectronicStabilityControl: string;
    NHTSAForwardCollisionWarning: string;
    NHTSALaneDepartureWarning: string;
    ComplaintsCount: number;
    RecallsCount: number;
    InvestigationCount: number;
}

// การเรียกคืนรถ 1 ครั้ง
export interface Recall {
    NHTSACampaignNumber: string;
    ReportReceivedDate: string; // "dd/mm/yyyy"
    Component: string;
    Summary: string;
    Consequence: string;
    Remedy: string;
    parkIt: boolean; // ห้ามขับจนกว่าจะซ่อม
    parkOutSide: boolean; // ให้จอดนอกอาคาร (เสี่ยงไฟไหม้)
}

export interface RecallsResponse {
    Count: number;
    results: Recall[];
}

// ===== NHTSA vPIC: ขนาดตัวรถ =====

export interface CanadianSpecResult {
    Specs: { Name: string; Value: string }[];
}

// ขนาดตัวรถ (ซม. / กก.)
export interface Dimensions {
    trim: string;
    lengthCm: number | null;
    widthCm: number | null;
    heightCm: number | null;
    wheelbaseCm: number | null;
    weightKg: number | null;
}
