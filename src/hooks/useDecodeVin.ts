import { useQuery } from "@tanstack/react-query";
import { decodeVin } from "../api/vehicles";

// เช็ก VIN: ต้อง 17 ตัว, ใช้ได้แค่ A-Z กับ 0-9 และห้ามมี I, O, Q
export function isValidVin(vin: string): boolean {
    return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
}

// hook ถอดรหัส VIN (ใช้ในหน้า VIN Decoder)
export function useDecodeVin(vin: string) {
    return useQuery({
        queryKey: ["vin", vin],
        queryFn: () => decodeVin(vin),
        // VIN ไม่ถูกต้อง → ไม่ยิง API
        enabled: isValidVin(vin),
        // VIN เดิมได้ผลเดิมเสมอ → เก็บ cache ไว้ตลอด
        staleTime: Infinity,
    });
}
