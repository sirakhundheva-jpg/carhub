import type { VehicleTypeKey } from "../types/vehicle";

export interface VehicleTypeOption {
    key: VehicleTypeKey;
    label: string;
    icon: string;
    photo: string;
}

// รูปประกอบประจำประเภทรถ (Unsplash) ใช้ 1 รูปต่อประเภท ไม่ใช่รูปของยี่ห้อนั้นจริง
const photo = (id: string): string => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

// แท็บประเภทรถในหน้า Items (key ตรงกับชื่อที่ API รับ)
export const VEHICLE_TYPES: VehicleTypeOption[] = [
    { key: "car", label: "Passenger Car", icon: "🚗", photo: photo("1485291571150-772bcfc10da5") },
    { key: "mpv", label: "SUV / MPV", icon: "🚙", photo: photo("1533473359331-0135ef1b58bf") },
    { key: "truck", label: "Truck", icon: "🛻", photo: photo("1519003722824-194d4455a60c") },
    { key: "bus", label: "Bus", icon: "🚌", photo: photo("1544620347-c4fd4a3d5957") },
    { key: "motorcycle", label: "Motorcycle", icon: "🏍️", photo: photo("1558981806-ec527fa84c39") },
];

// เช็กว่าค่าจาก URL เป็นประเภทรถที่เรารองรับไหม
export function isVehicleTypeKey(value: string | null): value is VehicleTypeKey {
    return VEHICLE_TYPES.some((t) => t.key === value);
}

// หาประเภทรถจากชื่อเต็มที่ API ส่งมา เช่น "Multipurpose Passenger Vehicle (MPV)" → mpv
export function typeFromName(name: string | null): VehicleTypeOption {
    const n = (name ?? "").toLowerCase();
    const key: VehicleTypeKey = n.includes("motorcycle")
        ? "motorcycle"
        : n.includes("mpv")
          ? "mpv"
          : n.includes("truck")
            ? "truck"
            : n.includes("bus")
              ? "bus"
              : "car";
    return VEHICLE_TYPES.find((t) => t.key === key) ?? VEHICLE_TYPES[0];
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
