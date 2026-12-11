import { useQuery } from "@tanstack/react-query";
import { fetchModels } from "../api/vehicles";

// hook ดึงรุ่นรถแบบกรองปี/ประเภท (ใช้ในหน้า Detail)
export function useMakeModels(id: number, year: number | null, typeName: string | null) {
    return useQuery({
        // ปีหรือประเภทเปลี่ยน → key เปลี่ยน → ดึงข้อมูลใหม่อัตโนมัติ
        queryKey: ["makes", "models", id, year, typeName],
        queryFn: () => fetchModels(id, year, typeName),
        // ยิงเฉพาะตอนมีการเลือกกรองอย่างน้อย 1 อย่าง (ถ้าไม่กรองใช้ข้อมูลจาก useItem แทน)
        enabled: Number.isInteger(id) && id > 0 && (year !== null || typeName !== null),
        staleTime: 1000 * 60 * 60,
    });
}
