import { useQueries } from "@tanstack/react-query";
import { fetchModels } from "../api/vehicles";
import { useModelPhotos } from "./useModelPhotos";
import type { Make } from "../types/vehicle";

const MODELS_PER_MAKE = 3; // ลองหารูปจาก 3 รุ่นแรกของแต่ละยี่ห้อ

export interface MakePhoto {
    photo: string | null;
    caption: string | null; // ชื่อรุ่นของรูป เช่น "Toyota Camry"
}

// "MERCEDES-BENZ" → "Mercedes-Benz" (ชื่อหน้า Wikipedia สนใจตัวพิมพ์เล็ก/ใหญ่)
function toTitleCase(name: string): string {
    return name.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

// hook หารูปรถจริงให้ทุกยี่ห้อในหน้าเดียวกัน
// 1) ดึงรุ่นของแต่ละยี่ห้อจาก NHTSA (ตามประเภทรถ)  2) รวมชื่อทั้งหน้าไปขอรูปจาก Wikipedia ทีเดียว
export function useMakesPhotos(makes: Make[]) {
    // ใช้ key เดียวกับหน้า Detail ตอนกรองประเภท → กดเข้าไปแล้วรายการรุ่นขึ้นทันที
    const modelResults = useQueries({
        queries: makes.map((m) => ({
            queryKey: ["makes", "models", m.MakeId, null, m.VehicleTypeName],
            queryFn: () => fetchModels(m.MakeId, null, m.VehicleTypeName),
            staleTime: 1000 * 60 * 60,
        })),
    });
    const modelsReady = modelResults.every((r) => !r.isPending);

    // ชื่อที่จะลองของแต่ละยี่ห้อ: ทั้งชื่อเดิม (BMW) และแบบตัวแรกพิมพ์ใหญ่ (Honda)
    const titlesByMake = makes.map((make, i) => {
        const names = [...new Set([toTitleCase(make.MakeName), make.MakeName])];
        return (modelResults[i]?.data ?? [])
            .slice(0, MODELS_PER_MAKE)
            .flatMap((model) => names.map((n) => `${n} ${model.Model_Name}`));
    });

    // รอให้ทุกยี่ห้อได้รายชื่อรุ่นก่อน แล้วค่อยยิง Wikipedia รวดเดียว (ลดจำนวนครั้งที่เรียก API)
    const { photos, isLoading } = useModelPhotos(modelsReady ? titlesByMake.flat() : []);

    const result: Record<number, MakePhoto> = {};
    makes.forEach((make, i) => {
        const caption = titlesByMake[i].find((t) => photos[t]) ?? null;
        result[make.MakeId] = { photo: caption ? photos[caption] : null, caption };
    });

    return { photos: result, isLoading: !modelsReady || isLoading };
}
