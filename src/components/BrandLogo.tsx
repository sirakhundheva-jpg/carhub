import { useState } from "react";
import { getLogoUrl } from "../lib/brandLogos";
import { brandHue } from "../lib/vehicleTypes";

interface BrandLogoProps {
    makeId: number;
    name: string;
    className?: string;
}

// แสดงโลโก้ยี่ห้อ ถ้าไม่มีโลโก้หรือโหลดรูปไม่ได้ → แสดงตัวอักษรย่อ 2 ตัวแทน
export default function BrandLogo({ makeId, name, className = "w-14 h-14 text-lg" }: BrandLogoProps) {
    const [failed, setFailed] = useState(false);
    const logoUrl = getLogoUrl(makeId);

    if (logoUrl && !failed) {
        return (
            <div className={`${className} rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center shrink-0`}>
                <img src={logoUrl} alt={`${name} logo`} className="max-w-full max-h-full object-contain" loading="lazy" onError={() => setFailed(true)} />
            </div>
        );
    }

    return (
        <div
            className={`${className} rounded-2xl text-white font-black shadow-md flex items-center justify-center shrink-0`}
            style={{ backgroundColor: `hsl(${brandHue(name)} 65% 45%)` }}
        >
            {name.slice(0, 2).toUpperCase()}
        </div>
    );
}
