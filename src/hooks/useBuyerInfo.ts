import { useQuery } from "@tanstack/react-query";
import {
    fetchDimensions,
    fetchEpaOptions,
    fetchEpaTrims,
    fetchEpaVehicle,
    fetchRecalls,
    fetchSafetyRating,
    fetchSafetyVariants,
} from "../api/buyer";

// ข้อมูลสเปกรถแทบไม่เปลี่ยน → cache 1 วัน
const DAY = 1000 * 60 * 60 * 24;

// hook ชุดนี้ใช้ในหน้ารุ่นรถ (ModelPage) — ทุกตัวจะยิง API เมื่อได้ข้อมูลที่ต้องใช้ครบแล้ว (enabled)

// รุ่นย่อยของ EPA เช่น "Camry LE/SE", "Camry Hybrid LE"
export function useEpaTrims(year: number, make: string | null, model: string) {
    return useQuery({
        queryKey: ["epa", "trims", year, make, model],
        queryFn: () => fetchEpaTrims(year, make ?? "", model),
        enabled: make !== null,
        staleTime: DAY,
    });
}

// เครื่องยนต์/เกียร์ของรุ่นย่อยที่เลือก
export function useEpaOptions(year: number, make: string | null, trim: string | null) {
    return useQuery({
        queryKey: ["epa", "options", year, make, trim],
        queryFn: () => fetchEpaOptions(year, make ?? "", trim ?? ""),
        enabled: make !== null && trim !== null,
        staleTime: DAY,
    });
}

// ข้อมูลอัตราสิ้นเปลือง + เครื่องยนต์ของตัวเลือกที่เลือก
export function useEpaVehicle(id: string | null) {
    return useQuery({
        queryKey: ["epa", "vehicle", id],
        queryFn: () => fetchEpaVehicle(id ?? ""),
        enabled: id !== null,
        staleTime: DAY,
    });
}

// รุ่นย่อยที่มีผลทดสอบการชน
export function useSafetyVariants(year: number, make: string | null, model: string) {
    return useQuery({
        queryKey: ["safety", "variants", year, make, model],
        queryFn: () => fetchSafetyVariants(year, make ?? "", model),
        enabled: make !== null,
        staleTime: DAY,
    });
}

// ผลทดสอบการชนของรุ่นย่อยที่เลือก
export function useSafetyRating(vehicleId: number | null) {
    return useQuery({
        queryKey: ["safety", "rating", vehicleId],
        queryFn: () => fetchSafetyRating(vehicleId ?? 0),
        enabled: vehicleId !== null,
        staleTime: DAY,
    });
}

// ประวัติการเรียกคืนรถ
export function useRecalls(year: number, make: string | null, model: string) {
    return useQuery({
        queryKey: ["recalls", year, make, model],
        queryFn: () => fetchRecalls(year, make ?? "", model),
        enabled: make !== null,
        staleTime: DAY,
    });
}

// ขนาดตัวรถ
export function useDimensions(year: number, make: string | null, model: string) {
    return useQuery({
        queryKey: ["dimensions", year, make, model],
        queryFn: () => fetchDimensions(year, make ?? "", model),
        enabled: make !== null,
        staleTime: DAY,
    });
}
