import { useQuery } from "@tanstack/react-query";
import { NotFoundError, fetchMake } from "../api/vehicles";

// hook ดึงข้อมูลยี่ห้อเดียวตาม id (ใช้ในหน้า Detail และ Collection)
export function useItem(id: number) {
    return useQuery({
        queryKey: ["makes", "detail", id],
        queryFn: () => fetchMake(id),
        // ยิง API เฉพาะตอน id เป็นเลขที่ถูกต้อง
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 1000 * 60 * 60,
        // ไม่พบยี่ห้อ → ไม่ต้องลองใหม่, error เน็ต → ลองใหม่ 1 ครั้ง
        retry: (count, error) => !(error instanceof NotFoundError) && count < 1,
    });
}
