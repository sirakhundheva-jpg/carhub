import { Link } from "react-router";
import BrandLogo from "./BrandLogo";
import SaveButton from "./SaveButton";
import type { MakePhoto } from "../hooks/useMakePhoto";
import type { VehicleTypeOption } from "../lib/vehicleTypes";
import type { Make } from "../types/vehicle";

interface MakeCardProps {
    make: Make;
    type: VehicleTypeOption;
    photo: MakePhoto | undefined; // รูปที่หน้า Items หามาให้ (รวมทั้งหน้าในคำขอเดียว)
    isLoading: boolean;
}

// การ์ดยี่ห้อ 1 ใบ: รูปรถจริงจาก Wikipedia (ถ้าหาไม่เจอใช้รูปประจำประเภทรถ) + โลโก้ + ชื่อ
export default function MakeCard({ make, type, photo: makePhoto, isLoading }: MakeCardProps) {
    const photo = makePhoto?.photo ?? null;
    const caption = makePhoto?.caption ?? null;

    return (
        // กล่องนอกเป็น relative เพื่อวางปุ่มหัวใจทับการ์ด (ปุ่มอยู่นอก Link → กดแล้วไม่เปลี่ยนหน้า)
        <div className="relative">
        {/* กดการ์ด → ไปหน้า Detail พร้อมส่งประเภทรถไปกรองให้ (?vt=...) */}
        <Link
            to={`/makes/${make.MakeId}?${new URLSearchParams({ vt: make.VehicleTypeName })}`}
            className="card h-full bg-base-100 border border-base-300 shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/50 transition-all group overflow-hidden"
        >
            <figure className="relative h-36 bg-base-300">
                {/* กำลังหารูป → Skeleton */}
                {isLoading ? (
                    <div className="skeleton w-full h-full rounded-none"></div>
                ) : (
                    <img
                        src={photo ?? type.photo}
                        alt={caption ?? type.label}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent"></div>
                <span className="badge badge-neutral badge-sm font-mono absolute top-3 right-3">#{make.MakeId}</span>
                <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
                    <BrandLogo makeId={make.MakeId} name={make.MakeName} />
                    {/* บอกว่ารูปนี้คือรุ่นอะไร */}
                    {caption && <span className="text-[11px] text-white/80 line-clamp-1 pb-0.5">📷 {caption}</span>}
                </div>
            </figure>
            <div className="card-body p-4 gap-3">
                <h2 className="font-bold leading-tight line-clamp-2 min-h-10" title={make.MakeName}>
                    {make.MakeName}
                </h2>
                <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-soft badge-secondary badge-sm whitespace-nowrap">
                        {type.icon} {type.label}
                    </span>
                    <span className="text-sm font-semibold text-primary whitespace-nowrap group-hover:translate-x-1 transition-transform">
                        Models →
                    </span>
                </div>
            </div>
        </Link>
        {/* ปุ่มบันทึกลงคอลเลกชัน (Zustand) */}
        <SaveButton makeId={make.MakeId} makeName={make.MakeName} className="absolute top-3 left-3" />
        </div>
    );
}
