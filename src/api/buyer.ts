import type {
    CanadianSpecResult,
    Dimensions,
    EpaMenuItem,
    EpaMenuResponse,
    EpaVehicle,
    NhtsaResponse,
    Recall,
    RecallsResponse,
    SafetyRating,
    SafetyVariant,
} from "../types/buyer";

const EPA_URL = "https://www.fueleconomy.gov/ws/rest/vehicle";
const NHTSA_URL = "https://api.nhtsa.gov";
const VPIC_URL = "https://vpic.nhtsa.dot.gov/api/vehicles";

// ตัวช่วยกลาง: ยิง API แล้วแปลงเป็น JSON (ขอ JSON เพราะ EPA ส่ง XML เป็นค่าเริ่มต้น)
async function getJson<T>(url: string): Promise<T> {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
    }
    return (await res.json()) as T;
}

// ===== EPA: อัตราสิ้นเปลือง =====

// EPA ส่ง null / object เดียว / array → แปลงให้เป็น array เสมอ
function toList(data: EpaMenuResponse | null): EpaMenuItem[] {
    if (!data) {
        return [];
    }
    return Array.isArray(data.menuItem) ? data.menuItem : [data.menuItem];
}

// รายชื่อรุ่นทั้งหมดของยี่ห้อนั้นในปีนั้น (ตามชื่อของ EPA เช่น "Civic 4Dr", "Camry Hybrid LE")
export async function fetchEpaModels(year: number, make: string): Promise<string[]> {
    const params = new URLSearchParams({ year: String(year), make });
    const all = toList(await getJson<EpaMenuResponse | null>(`${EPA_URL}/menu/model?${params}`));
    return all.map((m) => m.value);
}

// รุ่นย่อยของ EPA ที่ตรงกับรุ่นของ NHTSA: ขึ้นต้นด้วยชื่อรุ่น เช่น "Civic" → "Civic 4Dr", "Civic 5Dr"
export function matchTrims(epaModels: string[], model: string): string[] {
    const prefix = model.toLowerCase();
    return epaModels.filter((v) => v.toLowerCase().startsWith(prefix));
}

// เครื่องยนต์/เกียร์ของรุ่นย่อยนั้น เช่น "Auto (S8), 4 cyl, 2.5 L"
export async function fetchEpaOptions(year: number, make: string, trim: string): Promise<EpaMenuItem[]> {
    const params = new URLSearchParams({ year: String(year), make, model: trim });
    return toList(await getJson<EpaMenuResponse | null>(`${EPA_URL}/menu/options?${params}`));
}

// ข้อมูลเต็มของรถ 1 คัน (ตาม id จากตัวเลือกด้านบน)
export function fetchEpaVehicle(id: string): Promise<EpaVehicle> {
    return getJson<EpaVehicle>(`${EPA_URL}/${id}`);
}

// ===== NHTSA: ความปลอดภัย =====

// รุ่นย่อยที่มีผลทดสอบการชนในปีนั้น
export async function fetchSafetyVariants(year: number, make: string, model: string): Promise<SafetyVariant[]> {
    const path = `/SafetyRatings/modelyear/${year}/make/${encodeURIComponent(make)}/model/${encodeURIComponent(model)}`;
    const data = await getJson<NhtsaResponse<SafetyVariant>>(`${NHTSA_URL}${path}`);
    return data.Results;
}

// ผลทดสอบการชน + จำนวน recall / ร้องเรียน
export async function fetchSafetyRating(vehicleId: number): Promise<SafetyRating | null> {
    const data = await getJson<NhtsaResponse<SafetyRating>>(`${NHTSA_URL}/SafetyRatings/VehicleId/${vehicleId}`);
    return data.Results[0] ?? null;
}

// ประวัติการเรียกคืนรถ (ไม่มี recall → API ตอบ 400 แต่ body เป็นรายการว่าง)
export async function fetchRecalls(year: number, make: string, model: string): Promise<Recall[]> {
    const params = new URLSearchParams({ make, model, modelYear: String(year) });
    const res = await fetch(`${NHTSA_URL}/recalls/recallsByVehicle?${params}`);
    if (!res.ok && res.status !== 400) {
        throw new Error(`Request failed: ${res.status}`);
    }
    const data = (await res.json()) as RecallsResponse;
    return data.results ?? [];
}

// ===== NHTSA vPIC: ขนาดตัวรถ =====

// แปลงรหัสของ API: OL = ความยาว, OW = ความกว้าง, OH = ความสูง, WB = ฐานล้อ, CW = น้ำหนัก
export async function fetchDimensions(year: number, make: string, model: string): Promise<Dimensions | null> {
    const params = new URLSearchParams({ Year: String(year), Make: make, Model: model, units: "Metric", format: "json" });
    const data = await getJson<NhtsaResponse<CanadianSpecResult>>(`${VPIC_URL}/GetCanadianVehicleSpecifications/?${params}`);
    const specs = data.Results[0]?.Specs;
    if (!specs) {
        return null;
    }
    const get = (name: string): string | undefined => specs.find((s) => s.Name === name)?.Value;
    const num = (name: string): number | null => {
        const v = Number(get(name));
        return Number.isFinite(v) && v > 0 ? v : null;
    };
    return {
        trim: get("Model") ?? model,
        lengthCm: num("OL"),
        widthCm: num("OW"),
        heightCm: num("OH"),
        wheelbaseCm: num("WB"),
        weightKg: num("CW"),
    };
}
