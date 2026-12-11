import { useState } from "react";
import { Link } from "react-router";
import { useQueries } from "@tanstack/react-query";
import { NotFoundError, fetchMake } from "../api/vehicles";
import { useModelPhotos } from "../hooks/useModelPhotos";
import BrandLogo from "../components/BrandLogo";
import SaveButton from "../components/SaveButton";
import {
    useCollectionStore,
    type CollectionSort,
    type CollectionView,
    type SavedCar,
} from "../store/collectionStore";

type EntryStatus = "ready" | "loading" | "error" | "missing";

// รถ 1 คันที่พร้อมแสดง (รวม ID จาก Zustand + ชื่อจาก API)
interface Entry {
    car: SavedCar;
    status: EntryStatus;
    makeName: string | null;
    modelName: string | null;
    retry?: () => void;
}

const SORT_OPTIONS: { value: CollectionSort; label: string }[] = [
    { value: "recent", label: "เพิ่มล่าสุด" },
    { value: "name-asc", label: "ชื่อ A → Z" },
    { value: "name-desc", label: "ชื่อ Z → A" },
];

const VIEW_OPTIONS: { value: CollectionView; label: string }[] = [
    { value: "grid", label: "การ์ด" },
    { value: "list", label: "รายการ" },
];

const carKey = (c: SavedCar): string => `${c.makeId}-${c.modelId}`;
const titleOf = (e: Entry): string => `${e.makeName ?? ""} ${e.modelName ?? ""}`.trim();
const modelLink = (e: Entry): string => `/makes/${e.car.makeId}/models/${encodeURIComponent(e.modelName ?? "")}`;

function EntryCard({ entry, view, photo, photoLoading }: { entry: Entry; view: CollectionView; photo: string | null; photoLoading: boolean }) {
    const remove = useCollectionStore((s) => s.remove);

    // กำลังโหลด → Skeleton
    if (entry.status === "loading") {
        return view === "grid" ? (
            <div className="card bg-base-100 border border-base-300 overflow-hidden">
                <div className="skeleton h-40 w-full rounded-none" />
                <div className="p-4 space-y-3">
                    <div className="skeleton h-5 w-2/3" />
                    <div className="skeleton h-8 w-full" />
                </div>
            </div>
        ) : (
            <div className="skeleton h-20 w-full" />
        );
    }

    // โหลดไม่สำเร็จ หรือหารุ่นนี้ไม่เจอแล้ว → แจ้ง + Retry / นำออก
    if (entry.status !== "ready") {
        return (
            <div className="card bg-base-100 border border-error/40">
                <div className="card-body p-4 gap-3">
                    <div>
                        <p className="font-semibold">
                            {entry.makeName ?? `Make #${entry.car.makeId}`} · Model #{entry.car.modelId}
                        </p>
                        <p className="text-sm text-error">
                            {entry.status === "missing" ? "ไม่พบรุ่นนี้ในฐานข้อมูลแล้ว" : "โหลดข้อมูลรถคันนี้ไม่สำเร็จ"}
                        </p>
                    </div>
                    <div className="card-actions">
                        {entry.retry && (
                            <button type="button" className="btn btn-sm btn-outline" onClick={entry.retry}>
                                Retry
                            </button>
                        )}
                        <button type="button" className="btn btn-sm btn-ghost text-error" onClick={() => remove(entry.car)}>
                            นำออก
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const title = titleOf(entry);

    if (view === "list") {
        return (
            <div className="flex items-center gap-4 bg-base-100 border border-base-300 rounded-box p-3 hover:border-primary/50 transition-colors">
                {photo ? (
                    <img src={photo} alt={title} loading="lazy" className="h-14 w-20 rounded-lg object-cover shrink-0 bg-base-300" />
                ) : (
                    <BrandLogo makeId={entry.car.makeId} name={entry.makeName ?? ""} className="w-14 h-14 text-base" />
                )}
                <div className="min-w-0 grow">
                    <p className="font-bold truncate" title={title}>
                        {entry.modelName}
                    </p>
                    <p className="text-xs text-base-content/60 truncate">{entry.makeName}</p>
                </div>
                <Link to={modelLink(entry)} className="btn btn-primary btn-sm hidden sm:inline-flex">
                    ดูสเปก
                </Link>
                <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => remove(entry.car)} aria-label={`นำ ${title} ออกจากคอลเลกชัน`}>
                    นำออก
                </button>
            </div>
        );
    }

    return (
        <div className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-lg transition-shadow overflow-hidden group">
            <figure className="relative h-40 w-full bg-base-300 overflow-hidden">
                {/* รูปรุ่นจาก Wikipedia: กำลังโหลด → Skeleton, ไม่มีรูป → ไอคอน */}
                {photoLoading ? (
                    <div className="skeleton w-full h-full rounded-none" />
                ) : photo ? (
                    <img src={photo} alt={title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                    <span className="text-5xl opacity-30">🚗</span>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
                <SaveButton makeId={entry.car.makeId} modelId={entry.car.modelId} label={title} className="absolute top-3 left-3" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3">
                    <BrandLogo makeId={entry.car.makeId} name={entry.makeName ?? ""} className="w-10 h-10 text-sm" />
                    <div className="min-w-0 text-white">
                        <p className="text-xs opacity-80 truncate">{entry.makeName}</p>
                        <h2 className="font-bold line-clamp-1" title={title}>
                            {entry.modelName}
                        </h2>
                    </div>
                </div>
            </figure>
            <div className="card-body p-4">
                <Link to={modelLink(entry)} className="btn btn-primary btn-sm w-full">
                    ดูสเปก ความปลอดภัย และ recall →
                </Link>
            </div>
        </div>
    );
}

export default function CollectionPage() {
    const cars = useCollectionStore((s) => s.cars);
    const sort = useCollectionStore((s) => s.sort);
    const view = useCollectionStore((s) => s.view);
    const setSort = useCollectionStore((s) => s.setSort);
    const setView = useCollectionStore((s) => s.setView);
    const clear = useCollectionStore((s) => s.clear);

    const [search, setSearch] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);

    // Zustand เก็บแค่ ID → ดึงข้อมูลยี่ห้อ (มีรายชื่อรุ่น) ผ่าน TanStack Query ทีละยี่ห้อ (ยี่ห้อซ้ำดึงครั้งเดียว)
    // ใช้ key เดียวกับ useItem → ยี่ห้อที่เคยเปิดในหน้า Detail ขึ้นทันทีจาก cache
    const makeIds = [...new Set(cars.map((c) => c.makeId))];
    const makeQueries = useQueries({
        queries: makeIds.map((id) => ({
            queryKey: ["makes", "detail", id],
            queryFn: () => fetchMake(id),
            staleTime: 1000 * 60 * 60,
            retry: (count: number, error: Error) => !(error instanceof NotFoundError) && count < 1,
        })),
    });

    // จับคู่ modelId → ชื่อรุ่น จากข้อมูลยี่ห้อ
    const entries: Entry[] = cars.map((car) => {
        const q = makeQueries[makeIds.indexOf(car.makeId)];
        if (q?.data) {
            const model = q.data.models.find((m) => m.Model_ID === car.modelId);
            return model
                ? { car, status: "ready", makeName: q.data.name, modelName: model.Model_Name }
                : { car, status: "missing", makeName: q.data.name, modelName: null };
        }
        if (q?.isError) {
            return { car, status: "error", makeName: null, modelName: null, retry: () => void q.refetch() };
        }
        return { car, status: "loading", makeName: null, modelName: null };
    });

    // รูปรถจริงของทุกคัน (รวมเป็นคำขอ Wikipedia ครั้งเดียว)
    const readyTitles = entries.filter((e) => e.status === "ready").map(titleOf);
    const photos = useModelPhotos(readyTitles);

    const keyword = search.trim().toLowerCase();
    const visible = entries
        .filter((e) => keyword === "" || titleOf(e).toLowerCase().includes(keyword))
        .sort((a, b) => {
            if (sort === "recent") {
                return 0; // cars เรียงจากเพิ่มล่าสุดอยู่แล้ว
            }
            const cmp = titleOf(a).localeCompare(titleOf(b));
            return sort === "name-asc" ? cmp : -cmp;
        });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">My Collection</h1>
                    <p className="text-base-content/70">
                        รถที่คุณบันทึกไว้ ข้อมูลถูกเก็บในเบราว์เซอร์ จึงยังอยู่เมื่อรีเฟรชหรือกลับมาเปิดใหม่
                    </p>
                </div>
                {cars.length > 0 && <span className="badge badge-secondary badge-soft badge-lg">บันทึกไว้ {cars.length} คัน</span>}
            </div>

            {cars.length === 0 ? (
                <div className="text-center py-16 bg-base-100 border border-base-300 rounded-2xl">
                    <div className="text-4xl mb-3">🤍</div>
                    <p className="text-lg font-bold">ยังไม่มีรถในคอลเลกชัน</p>
                    <p className="text-sm text-base-content/60 mt-1 mb-5">
                        เลือกยี่ห้อ แล้วกดไอคอนหัวใจบนการ์ดรุ่นรถ หรือปุ่ม "บันทึกรถคันนี้" ในหน้ารุ่นรถ
                    </p>
                    <Link to="/" className="btn btn-primary btn-sm">
                        ไปเลือกรถ
                    </Link>
                </div>
            ) : (
                <>
                    <div className="flex flex-wrap items-center gap-3">
                        <input
                            type="search"
                            className="input input-bordered input-sm w-full sm:w-64 bg-base-100"
                            placeholder="ค้นหาในคอลเลกชัน..."
                            aria-label="ค้นหาในคอลเลกชัน"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            className="select select-bordered select-sm bg-base-100"
                            aria-label="เรียงลำดับ"
                            value={sort}
                            onChange={(e) => setSort(e.target.value as CollectionSort)}
                        >
                            {SORT_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                        <div className="join" role="group" aria-label="รูปแบบการแสดงผล">
                            {VIEW_OPTIONS.map((o) => (
                                <button
                                    key={o.value}
                                    type="button"
                                    aria-pressed={view === o.value}
                                    onClick={() => setView(o.value)}
                                    className={`btn btn-sm join-item ${view === o.value ? "btn-primary" : "btn-ghost border border-base-300 bg-base-100"}`}
                                >
                                    {o.label}
                                </button>
                            ))}
                        </div>

                        <div className="ml-auto">
                            {confirmClear ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm">ล้างทั้งหมด {cars.length} คัน?</span>
                                    <button
                                        type="button"
                                        className="btn btn-error btn-sm"
                                        onClick={() => {
                                            clear();
                                            setConfirmClear(false);
                                        }}
                                    >
                                        ยืนยัน
                                    </button>
                                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>
                                        ยกเลิก
                                    </button>
                                </div>
                            ) : (
                                <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => setConfirmClear(true)}>
                                    ล้างคอลเลกชัน
                                </button>
                            )}
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <div className="text-center py-12 bg-base-100 border border-base-300 rounded-2xl">
                            <p className="font-semibold text-base-content/70">ไม่พบรถที่ตรงกับ "{search}"</p>
                        </div>
                    ) : (
                        <div className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5" : "flex flex-col gap-3"}>
                            {visible.map((e) => (
                                <EntryCard
                                    key={carKey(e.car)}
                                    entry={e}
                                    view={view}
                                    photo={photos.photos[titleOf(e)] ?? null}
                                    photoLoading={photos.isLoading}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
