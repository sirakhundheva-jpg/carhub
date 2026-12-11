import { isSameCar, useCollectionStore } from "../store/collectionStore";

interface SaveButtonProps {
    makeId: number;
    modelId: number;
    label: string; // ชื่อรถ เช่น "Toyota Camry" (ใช้ในข้อความปุ่ม)
    variant?: "icon" | "full";
    className?: string;
}

function Heart({ filled }: { filled: boolean }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill={filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
    );
}

// ปุ่มหัวใจ: บันทึก/นำออก รุ่นรถในคอลเลกชัน (Zustand)
export default function SaveButton({ makeId, modelId, label, variant = "icon", className = "" }: SaveButtonProps) {
    const car = { makeId, modelId };
    const saved = useCollectionStore((s) => s.cars.some((c) => isSameCar(c, car)));
    const toggle = useCollectionStore((s) => s.toggle);

    const text = saved ? `นำ ${label} ออกจากคอลเลกชัน` : `บันทึก ${label} ลงคอลเลกชัน`;

    if (variant === "full") {
        return (
            <button
                type="button"
                onClick={() => toggle(car)}
                aria-pressed={saved}
                className={`btn ${saved ? "btn-secondary" : "btn-outline btn-secondary"} ${className}`}
            >
                <Heart filled={saved} />
                {saved ? "บันทึกแล้ว" : "บันทึกรถคันนี้"}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={() => toggle(car)}
            aria-pressed={saved}
            aria-label={text}
            title={text}
            className={`btn btn-circle btn-sm border-0 shadow-sm z-10 ${
                saved ? "bg-secondary text-secondary-content" : "bg-base-100/90 text-base-content hover:bg-base-100"
            } ${className}`}
        >
            <Heart filled={saved} />
        </button>
    );
}
