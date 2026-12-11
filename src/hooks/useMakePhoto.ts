import { useMakeModels } from "./useMakeModels";
import { useModelPhotos } from "./useModelPhotos";

const MAX_TRY = 20; // ลองหารูปจากรุ่นแรกๆ ไม่เกิน 20 รุ่น

// "MERCEDES-BENZ" → "Mercedes-Benz" (ชื่อหน้า Wikipedia สนใจตัวพิมพ์เล็ก/ใหญ่)
function toTitleCase(name: string): string {
    return name.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

// hook หารูปรถจริง 1 รูปของยี่ห้อ: เอารุ่นของประเภทรถนั้นจาก NHTSA → หารุ่นแรกที่ Wikipedia มีรูป
export function useMakePhoto(makeId: number, makeName: string, typeName: string) {
    // ใช้ key เดียวกับหน้า Detail ตอนกรองประเภท → กดเข้าไปแล้วรายการรุ่นขึ้นทันที
    const models = useMakeModels(makeId, null, typeName);

    // ลองทั้งชื่อเดิม (BMW) และแบบตัวแรกพิมพ์ใหญ่ (Honda) เพราะไม่รู้ว่า Wikipedia ใช้แบบไหน
    const names = [...new Set([toTitleCase(makeName), makeName])];
    const titles = (models.data ?? [])
        .slice(0, MAX_TRY)
        .flatMap((m) => names.map((n) => `${n} ${m.Model_Name}`));
    const { photos, isLoading } = useModelPhotos(titles);

    const caption = titles.find((t) => photos[t]) ?? null;
    return {
        photo: caption ? photos[caption] : null,
        caption, // ชื่อรุ่นของรูป เช่น "Toyota Camry"
        isLoading: models.isPending || isLoading,
    };
}
