import { useQuery } from "@tanstack/react-query";
import { fetchMakes } from "../api/vehicles";
import type { VehicleTypeKey } from "../types/vehicle";

// hook ดึงรายชื่อยี่ห้อ (ใช้ในหน้า Items)
export function useItems(type: VehicleTypeKey = "car") {
    return useQuery({
        // queryKey = ชื่อ cache, แต่ละประเภทรถมี cache แยกกัน
        queryKey: ["makes", "list", type],
        queryFn: () => fetchMakes(type),
        // ข้อมูลยี่ห้อแทบไม่เปลี่ยน → ใช้ cache ได้ 1 ชั่วโมงก่อนโหลดใหม่
        staleTime: 1000 * 60 * 60,
    });
}
