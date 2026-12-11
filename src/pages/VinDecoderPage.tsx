import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { isValidVin, useDecodeVin } from "../hooks/useDecodeVin";
import type { VinDecodeResult } from "../types/vehicle";

// VIN ตัวอย่างไว้กดตอน demo
const sampleVins = [
    { vin: "1HGCM82633A004352", label: "Honda Accord 2003" },
    { vin: "1N4AL3AP8JC231503", label: "Nissan Altima 2018" },
    { vin: "5YJSA1E26HF000337", label: "Tesla Model S 2017" },
];

// ช่องข้อมูลที่จะแสดง (key = ชื่อช่องจาก API, label = ชื่อภาษาไทย)
const fields: { key: keyof VinDecodeResult; label: string }[] = [
    { key: "ModelYear", label: "ปีรุ่น" },
    { key: "Trim", label: "รุ่นย่อย" },
    { key: "BodyClass", label: "ประเภทตัวถัง" },
    { key: "VehicleType", label: "ประเภทรถ" },
    { key: "Doors", label: "จำนวนประตู" },
    { key: "DriveType", label: "ระบบขับเคลื่อน" },
    { key: "EngineCylinders", label: "จำนวนสูบ" },
    { key: "DisplacementL", label: "ความจุเครื่องยนต์ (ลิตร)" },
    { key: "EngineHP", label: "แรงม้า" },
    { key: "FuelTypePrimary", label: "เชื้อเพลิง" },
    { key: "TransmissionStyle", label: "ระบบเกียร์" },
    { key: "Manufacturer", label: "ผู้ผลิต" },
    { key: "PlantCountry", label: "ประเทศที่ผลิต" },
    { key: "PlantCity", label: "เมืองที่ผลิต" },
];

// ค่าว่าง → "-", ความจุเครื่องยนต์ → ทศนิยม 1 ตำแหน่ง
function formatValue(key: keyof VinDecodeResult, value: string): string {
    if (value === "") {
        return "-";
    }
    if (key === "DisplacementL") {
        return Number(value).toFixed(1);
    }
    return value;
}

// "PASSENGER CAR" → "Passenger Car" ให้ตรงกับชื่อประเภทรถในหน้า Detail
function toTypeName(vehicleType: string): string {
    return vehicleType
        .toLowerCase()
        .replace(/\b[a-z]/g, (ch) => ch.toUpperCase())
        .replace("(Mpv)", "(MPV)");
}

export default function VinDecoderPage() {
    // VIN ที่ค้นอยู่เก็บใน URL (?vin=...) ส่วน text คือสิ่งที่กำลังพิมพ์ในช่อง
    const [searchParams, setSearchParams] = useSearchParams();
    const vin = (searchParams.get("vin") ?? "").toUpperCase();
    const [text, setText] = useState(vin);
    // ยิง API เฉพาะตอน VIN ใน URL ถูกต้อง (ดู enabled ใน useDecodeVin)
    const { data, isLoading, isError, error, refetch, isFetching } = useDecodeVin(vin);

    const typed = text.trim().toUpperCase();
    const showInvalid = typed.length > 0 && !isValidVin(typed);

    // กดค้นหา → ใส่ VIN ลง URL → useDecodeVin ทำงานต่อเอง
    function runDecode(value: string) {
        const v = value.trim().toUpperCase();
        setText(v);
        setSearchParams(v ? { vin: v } : {});
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (isValidVin(typed)) {
            runDecode(typed);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">VIN Decoder</h1>
                <p className="text-base-content/70">
                    ถอดรหัสเลขตัวถังรถ (VIN 17 หลัก) เพื่อดูยี่ห้อ รุ่น ปี และสเปกเครื่องยนต์จากฐานข้อมูล NHTSA
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2 max-w-xl">
                <div className="join w-full">
                    <input
                        type="text"
                        className={`input join-item w-full font-mono uppercase ${showInvalid ? "input-error" : ""}`}
                        placeholder="เช่น 1HGCM82633A004352"
                        maxLength={17}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary join-item" disabled={!isValidVin(typed)}>
                        Decode
                    </button>
                </div>
                <p className={`text-sm ${showInvalid ? "text-error" : "text-base-content/60"}`}>
                    {typed.length}/17 ตัวอักษร · ใช้ได้เฉพาะ A-Z และ 0-9 (ไม่มีตัว I, O, Q)
                </p>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-base-content/70">ลองใช้ VIN ตัวอย่าง:</span>
                {sampleVins.map((s) => (
                    <button key={s.vin} type="button" className="badge badge-outline badge-lg cursor-pointer" onClick={() => runDecode(s.vin)}>
                        {s.label}
                    </button>
                ))}
            </div>

            {vin === "" && <p className="text-base-content/60">กรอกเลข VIN หรือกดตัวอย่างด้านบนเพื่อเริ่มถอดรหัส</p>}

            {vin !== "" && !isValidVin(vin) && (
                <div role="alert" className="alert alert-warning">
                    <span>VIN "{vin}" ไม่ถูกต้อง ต้องมี 17 ตัวอักษร</span>
                </div>
            )}

            {/* กำลังโหลด → Skeleton */}
            {isLoading && (
                <div className="card bg-base-100 shadow">
                    <div className="card-body gap-4">
                        <div className="skeleton h-8 w-64" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {Array.from({ length: 9 }).map((_, i) => (
                                <div key={i} className="skeleton h-14 w-full" />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* เน็ตหรือ API พัง → error + Retry */}
            {isError && (
                <div role="alert" className="alert alert-error">
                    <span>ถอดรหัสไม่สำเร็จ: {error.message}</span>
                    <button type="button" className="btn btn-sm" onClick={() => refetch()} disabled={isFetching}>
                        {isFetching ? <span className="loading loading-spinner loading-xs" /> : "Retry"}
                    </button>
                </div>
            )}

            {/* API ตอบมาแต่หารถไม่เจอ (VIN ไม่มีในระบบ) */}
            {data && data.Make === "" && (
                <div role="alert" className="alert alert-error">
                    <span>ไม่พบข้อมูลรถจาก VIN นี้: {data.ErrorText}</span>
                </div>
            )}

            {/* ถอดรหัสสำเร็จ → แสดงข้อมูลรถ */}
            {data && data.Make !== "" && (
                <div className="card bg-base-100 shadow">
                    <div className="card-body gap-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <p className="font-mono text-sm text-base-content/60">{data.VIN}</p>
                                <h2 className="card-title text-2xl">
                                    {data.ModelYear} {data.Make} {data.Model}
                                </h2>
                            </div>
                            {data.MakeID !== "" && (
                                <Link
                                    to={`/makes/${data.MakeID}${data.VehicleType ? `?${new URLSearchParams({ vt: toTypeName(data.VehicleType) })}` : ""}`}
                                    className="btn btn-outline btn-sm"
                                >
                                    ดูรุ่นทั้งหมดของ {data.Make}
                                </Link>
                            )}
                        </div>

                        {/* ErrorCode ไม่ใช่ "0" = ถอดได้แต่มีคำเตือน */}
                        {data.ErrorCode !== "0" && (
                            <div role="alert" className="alert alert-warning text-sm">
                                <span>{data.ErrorText}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {fields.map((f) => (
                                <div key={f.key} className="rounded-box bg-base-200 p-3">
                                    <p className="text-xs text-base-content/60">{f.label}</p>
                                    <p className="font-medium">{formatValue(f.key, data[f.key])}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
