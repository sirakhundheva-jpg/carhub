import type { Make, MakeDetail, Model, VehicleType, VehicleTypeKey, VinDecodeResult, VpicResponse } from "../types/vehicle";

// ที่อยู่หลักของ NHTSA vPIC API
const BASE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles";

// error แบบ "ไม่พบข้อมูล" → แยกจาก error เน็ต เพื่อไม่ต้องลองใหม่ (ลองกี่ครั้งก็ไม่เจอ)
export class NotFoundError extends Error {}

// ตัวช่วยกลาง: ยิง API แล้วคืนเฉพาะ Results (ทุก endpoint ตอบรูปแบบ { Count, Message, Results })
async function getResults<T>(path: string): Promise<T[]> {
    const res = await fetch(`${BASE_URL}${path}?format=json`);
    if (!res.ok) {
        // โยน error ออกไป → TanStack Query จะเปลี่ยน isError เป็น true ให้เอง
        throw new Error(`Request failed: ${res.status}`);
    }
    const data = (await res.json()) as VpicResponse<T>;
    return data.Results;
}

// เรียงรุ่นรถตามชื่อ A → Z
function sortModels(models: Model[]): Model[] {
    return models.sort((a, b) => a.Model_Name.localeCompare(b.Model_Name));
}

// ดึงรายชื่อยี่ห้อตามประเภทรถ (car, truck, mpv, bus, motorcycle)
export async function fetchMakes(type: VehicleTypeKey): Promise<Make[]> {
    const makes = await getResults<Make>(`/GetMakesForVehicleType/${type}`);
    return makes.sort((a, b) => a.MakeName.localeCompare(b.MakeName));
}

// ดึงข้อมูลยี่ห้อเดียว: ยิง 2 API พร้อมกัน (รุ่นทั้งหมด + ประเภทรถ) แล้วรวมเป็นก้อนเดียว
export async function fetchMake(id: number): Promise<MakeDetail> {
    const [models, vehicleTypes] = await Promise.all([
        getResults<Model>(`/GetModelsForMakeId/${id}`),
        getResults<VehicleType>(`/GetVehicleTypesForMakeId/${id}`),
    ]);
    if (models.length === 0 && vehicleTypes.length === 0) {
        throw new NotFoundError(`Manufacturer #${id} was not found in the NHTSA database.`);
    }
    return {
        id,
        name: models[0]?.Make_Name ?? `Make #${id}`,
        models: sortModels(models),
        vehicleTypes,
    };
}

// ดึงรุ่นรถแบบกรองตามปี และ/หรือ ประเภทรถ (ใส่ null = ไม่กรองส่วนนั้น)
export async function fetchModels(id: number, year: number | null, typeName: string | null): Promise<Model[]> {
    let path = `/GetModelsForMakeIdYear/makeId/${id}`;
    if (year !== null) {
        path += `/modelyear/${year}`;
    }
    if (typeName !== null) {
        path += `/vehicletype/${encodeURIComponent(typeName)}`;
    }
    return sortModels(await getResults<Model>(path));
}

// ถอดรหัสเลข VIN 17 หลัก → ได้ยี่ห้อ รุ่น ปี สเปก
export async function decodeVin(vin: string): Promise<VinDecodeResult> {
    const results = await getResults<VinDecodeResult>(`/DecodeVinValues/${encodeURIComponent(vin)}`);
    const result = results[0];
    if (!result) {
        throw new Error("No result from VIN decoder");
    }
    return result;
}
