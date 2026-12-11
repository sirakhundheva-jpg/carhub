import type { VehicleTypeKey } from "../types/vehicle";

export interface VehicleTypeOption {
    key: VehicleTypeKey;
    label: string;
    icon: string;
}

// แท็บประเภทรถในหน้า Items (key ตรงกับชื่อที่ API รับ)
export const VEHICLE_TYPES: VehicleTypeOption[] = [
    { key: "car", label: "Passenger Car", icon: "🚗" },
    { key: "mpv", label: "SUV / MPV", icon: "🚙" },
    { key: "truck", label: "Truck", icon: "🛻" },
    { key: "bus", label: "Bus", icon: "🚌" },
    { key: "motorcycle", label: "Motorcycle", icon: "🏍️" },
];

// เช็กว่าค่าจาก URL เป็นประเภทรถที่เรารองรับไหม
export function isVehicleTypeKey(value: string | null): value is VehicleTypeKey {
    return VEHICLE_TYPES.some((t) => t.key === value);
}

// เลือกไอคอนตามชื่อประเภทรถที่ API ส่งมา
export function iconForTypeName(name: string): string {
    const n = name.toLowerCase();
    if (n.includes("motorcycle")) return "🏍️";
    if (n.includes("mpv")) return "🚙";
    if (n.includes("truck")) return "🛻";
    if (n.includes("bus")) return "🚌";
    if (n.includes("trailer")) return "🚛";
    if (n.includes("low speed")) return "🛺";
    if (n.includes("off road")) return "🏁";
    if (n.includes("incomplete")) return "🔧";
    return "🚗";
}

// แปลงชื่อยี่ห้อเป็นเลขสี (0-359) → ยี่ห้อเดิมได้สีเดิมเสมอ
export function brandHue(name: string): number {
    let hash = 0;
    for (const ch of name) {
        hash = (hash * 31 + ch.charCodeAt(0)) % 360;
    }
    return hash;
}
