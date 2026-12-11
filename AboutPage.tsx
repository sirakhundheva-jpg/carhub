import { useState } from "react";
import thawatchaiPhoto from "../../Team-photo/thawatchai.jpg";
import ameraPhoto from "../../Team-photo/amera.webp";
import sirakhunPhoto from "../../Team-photo/sirakhun.png";

interface Member {
    name: string;
    studentId: string;
    photo: string;
    /** ตำแหน่งครอปรูปในวงกลม (object-position) เพื่อให้เห็นใบหน้า */
    focus: string;
    roles: string[];
}

const MEMBERS: Member[] = [
    {
        name: "ธวัชชัย กองทุ่งมน",
        studentId: "1680701412",
        photo: thawatchaiPhoto,
        focus: "50% 10%",
        roles: ["Zustand + persist (เก็บแค่ ID + UI state)", "Collection Page", "About Page", "ตัดคลิป"],
    },
    {
        name: "อมีร่า หรีมหนก",
        studentId: "1680701503",
        photo: ameraPhoto,
        focus: "50% 30%",
        roles: ["Items Page", "Detail Page (:id)", "Loading/Error + Retry", "Responsive", "รวมสไลด์ + ไฟล์ .json"],
    },
    {
        name: "ศิรคุณย์ ฐิตติรัตนวงศ์",
        studentId: "1680702048",
        photo: sirakhunPhoto,
        focus: "50% 10%",
        roles: ["Setup โปรเจกต์", "Types", "API + TanStack Query", "Router / Layout / Navbar", "Extended Page", "Deploy"],
    },
];

function Avatar({ name, photo, focus }: { name: string; photo: string; focus: string }) {
    const [failed, setFailed] = useState(false);

    if (failed) {
        return (
            <div
                className="h-28 w-28 rounded-full bg-primary text-primary-content text-4xl font-black flex items-center justify-center shrink-0"
                role="img"
                aria-label={name}
            >
                {name.charAt(0)}
            </div>
        );
    }

    return (
        <div className="avatar shrink-0">
            <div className="w-28 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                <img
                    src={photo} alt={`รูปของ ${name}`} loading="lazy" onError={() => setFailed(true)}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: focus }}
                />
            </div>
        </div>
    );
}

export default function AboutPage() {
    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold">About</h1>
                <p className="text-base-content/70">
                    CarHub เว็บแอปสำรวจยี่ห้อรถและรุ่นรถ พร้อมถอดรหัส VIN และบันทึกยี่ห้อที่สนใจลงคอลเลกชันส่วนตัว
                </p>
            </div>

            <section aria-labelledby="team-heading" className="space-y-4">
                <h2 id="team-heading" className="text-2xl font-bold">
                    ผู้พัฒนา
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {MEMBERS.map((m) => (
                        <article key={m.studentId} className="card bg-base-100 border border-base-300 shadow-sm">
                            <div className="card-body items-center text-center gap-4">
                                <Avatar name={m.name} photo={m.photo} focus={m.focus} />
                                <div>
                                    <h3 className="text-lg font-bold">{m.name}</h3>
                                    <p className="font-mono text-sm text-base-content/60">รหัสนักศึกษา {m.studentId}</p>
                                </div>
                                <div className="w-full text-left border-t border-base-200 pt-3">
                                    <p className="text-sm font-semibold mb-2">หน้าที่ความรับผิดชอบ</p>
                                    <ul className="flex flex-wrap gap-1.5">
                                        {m.roles.map((r) => (
                                            <li key={r} className="badge badge-primary badge-soft h-auto py-1 whitespace-normal">
                                                {r}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section aria-labelledby="source-heading" className="space-y-4">
                <h2 id="source-heading" className="text-2xl font-bold">
                    ที่มาของข้อมูล (API Attribution)
                </h2>
                <div className="card bg-base-100 border border-base-300">
                    <div className="card-body gap-4">
                        <div>
                            <p className="font-semibold">NHTSA vPIC API</p>
                            <p className="text-sm text-base-content/70">
                                ข้อมูลยี่ห้อรถ รุ่นรถ ประเภทรถ และการถอดรหัส VIN ทั้งหมดมาจาก vPIC (Vehicle Product Information
                                Catalog) ของ National Highway Traffic Safety Administration (NHTSA) สหรัฐอเมริกา
                            </p>
                            <ul className="mt-2 space-y-1 text-sm">
                                <li>
                                    <a className="link link-primary" href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noreferrer">
                                        เอกสาร API: vpic.nhtsa.dot.gov/api
                                    </a>
                                </li>
                                <li>
                                    <a className="link link-primary" href="https://vpic.nhtsa.dot.gov/api/Home/Index/LanguageExamples" target="_blank" rel="noreferrer">
                                        ตัวอย่างการเรียกใช้ API
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div className="border-t border-base-200 pt-4">
                            <p className="font-semibold">Unsplash</p>
                            <p className="text-sm text-base-content/70">
                                รูปประกอบรถบนการ์ดและหน้ารายละเอียดมาจาก Unsplash (ไม่ใช่ข้อมูลจาก NHTSA)
                            </p>
                            <a className="link link-primary text-sm" href="https://unsplash.com" target="_blank" rel="noreferrer">
                                unsplash.com
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
