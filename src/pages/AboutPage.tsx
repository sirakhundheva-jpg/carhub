import { useState } from "react";

interface Member {
    name: string;
    nickname: string;
    studentId: string;
    photo: string;
    focus: string; // ตำแหน่งที่จะโชว์ในรูปวงกลม (object-position) เช่น "50% 10%" = เน้นด้านบน
    roles: string[];
}

const MEMBERS: Member[] = [
    {
        name: "ธวัชชัย กองทุ่งมน",
        nickname: "โช",
        studentId: "1680701412",
        photo: "/team/thawatchai.jpg",
        focus: "50% 10%",
        roles: ["Zustand + persist (เก็บแค่ ID + UI state)", "Collection Page", "About Page", "ตัดคลิป", "Screenshots"],
    },
    {
        name: "อมีร่า หรีมหนก",
        nickname: "เนีย",
        studentId: "1680701503",
        photo: "/team/amera.webp",
        focus: "50% 30%",
        roles: ["Items Page", "Detail Page (:id)", "Loading/Error + Retry", "Responsive", "รวมสไลด์ + ไฟล์ .json"],
    },
    {
        name: "ศิรคุณย์ ฐิตติรัตนวงศ์",
        nickname: "เดวา",
        studentId: "1680702048",
        photo: "/team/sirakhun.png",
        focus: "50% 10%",
        roles: ["Setup โปรเจกต์", "Types", "API + TanStack Query", "Router / Layout / Navbar", "Extended Page", "Deploy"],
    },
];

interface Source {
    name: string;
    usedFor: string;
    url: string;
}

// แหล่งข้อมูลทั้งหมดที่เว็บใช้ (API Attribution)
const SOURCES: Source[] = [
    {
        name: "NHTSA vPIC API",
        usedFor: "รายชื่อยี่ห้อ รุ่นรถ ประเภทรถ ขนาดตัวรถ และการถอดรหัส VIN (หน่วยงานความปลอดภัยการจราจรทางหลวง สหรัฐอเมริกา)",
        url: "https://vpic.nhtsa.dot.gov/api/",
    },
    {
        name: "NHTSA Safety Ratings, Recalls & Complaints API",
        usedFor: "ดาวความปลอดภัยจากการชนทดสอบ ประวัติการเรียกคืนรถ (recall) และจำนวนเรื่องร้องเรียน ในหน้ารุ่นรถ",
        url: "https://www.nhtsa.gov/nhtsa-datasets-and-apis",
    },
    {
        name: "EPA fueleconomy.gov Web Services",
        usedFor: "อัตราสิ้นเปลืองน้ำมัน เครื่องยนต์ เกียร์ ค่าน้ำมันต่อปี และ CO₂ ในหน้ารุ่นรถ",
        url: "https://www.fueleconomy.gov/feg/ws/",
    },
    {
        name: "Wikipedia API (MediaWiki) + Wikidata",
        usedFor: "รูปรถของแต่ละรุ่น และคำอธิบายยี่ห้อ/รุ่นรถ พร้อมลิงก์ไปบทความ",
        url: "https://www.mediawiki.org/wiki/API:Main_page",
    },
    {
        name: "car-logos-dataset",
        usedFor: "โลโก้ยี่ห้อรถ ประเทศ และปีที่ก่อตั้ง (จับคู่ด้วย Make ID ของ NHTSA)",
        url: "https://github.com/filippofilip95/car-logos-dataset",
    },
    {
        name: "Unsplash",
        usedFor: "รูปประกอบประจำประเภทรถ ใช้เมื่อหารูปรุ่นจริงจาก Wikipedia ไม่เจอ",
        url: "https://unsplash.com",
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
                    src={photo}
                    alt={`รูปของ ${name}`}
                    loading="lazy"
                    onError={() => setFailed(true)}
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
                                    <p className="text-base-content/70">ชื่อเล่น: {m.nickname}</p>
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
                    <div className="card-body gap-0 divide-y divide-base-200">
                        {SOURCES.map((src) => (
                            <div key={src.name} className="py-4 first:pt-0 last:pb-0">
                                <p className="font-semibold">{src.name}</p>
                                <p className="text-sm text-base-content/70">{src.usedFor}</p>
                                <a className="link link-primary text-sm" href={src.url} target="_blank" rel="noreferrer">
                                    {src.url.replace("https://", "")}
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
