import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQueries } from "@tanstack/react-query";
import { fetchMake } from "../api/vehicles";
import { useItems } from "../hooks/useItems";
import { useMakesPhotos, type MakePhoto } from "../hooks/useMakePhoto";
import { getBrandInfo } from "../lib/brandLogos";
import { VEHICLE_TYPES } from "../lib/vehicleTypes";
import type { Make } from "../types/vehicle";
import BrandLogo from "../components/BrandLogo";
import SaveButton from "../components/SaveButton";
import {
    useCollectionStore,
    type CollectionSort,
    type CollectionView,
} from "../store/collectionStore";

type EntryStatus = "ready" | "loading" | "error";

interface Entry {
    id: number;
    name: string | null;
    status: EntryStatus;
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

// แปลงรหัสประเทศเป็นชื่อ เช่น "JP" → "Japan"
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

// ข้อมูลประกอบของแบรนด์ (ประเทศ · ปีก่อตั้ง) ถ้าไม่ใช่แบรนด์ที่รู้จัก → แสดง Make ID
function brandLabel(id: number): string {
    const brand = getBrandInfo(id);
    if (!brand) {
        return `Make ID #${id}`;
    }
    const parts = [brand.country ? regionNames.of(brand.country) : null, brand.founded ? `Founded ${brand.founded}` : null];
    return parts.filter(Boolean).join(" · ") || `Make ID #${id}`;
}

function EntryCard({
    entry,
    view,
    photo,
    photoLoading,
}: {
    entry: Entry;
    view: CollectionView;
    photo: MakePhoto | undefined;
    photoLoading: boolean;
}) {
    const remove = useCollectionStore((s) => s.remove);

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

    if (entry.status === "error" || entry.name === null) {
        return (
            <div className="card bg-base-100 border border-error/40">
                <div className="card-body p-4 gap-3">
                    <div>
                        <p className="font-semibold">Make #{entry.id}</p>
                        <p className="text-sm text-error">โหลดข้อมูลยี่ห้อนี้ไม่สำเร็จ</p>
                    </div>
                    <div className="card-actions">
                        {entry.retry && (
                            <button type="button" className="btn btn-sm btn-outline" onClick={entry.retry}>
                                Retry
                            </button>
                        )}
                        <button type="button" className="btn btn-sm btn-ghost text-error" onClick={() => remove(entry.id)}>
                            นำออก
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const name = entry.name;
    // รูปรถจริงจาก Wikipedia (หาให้ทั้งหน้าในคำขอเดียว) ถ้าไม่เจอ → รูปประจำประเภทรถ
    const image = photo?.photo ?? VEHICLE_TYPES[0].photo;
    const info = brandLabel(entry.id);

    if (view === "list") {
        return (
            <div className="flex items-center gap-4 bg-base-100 border border-base-300 rounded-box p-3 hover:border-primary/50 transition-colors">
                <BrandLogo makeId={entry.id} name={name} className="w-14 h-14 text-base" />
                <div className="min-w-0 grow">
                    <p className="font-bold truncate" title={name}>{name}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-base-content/60">
                        <span className="font-mono">#{entry.id}</span>
                        <span className="badge badge-secondary badge-soft badge-sm">{info}</span>
                    </div>
                </div>
                <Link to={`/makes/${entry.id}`} className="btn btn-primary btn-sm hidden sm:inline-flex">
                    ดูรุ่นรถ
                </Link>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm text-error"
                    onClick={() => remove(entry.id)}
                    aria-label={`นำ ${name} ออกจากคอลเลกชัน`}
                >
                    นำออก
                </button>
            </div>
        );
    }

    return (
        <div className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-lg transition-shadow overflow-hidden group">
            <figure className="relative h-40 w-full bg-base-300 overflow-hidden">
                {photoLoading ? (
                    <div className="skeleton w-full h-full rounded-none" />
                ) : (
                    <img
                        src={image}
                        alt={photo?.caption ?? name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
                <SaveButton makeId={entry.id} makeName={name} className="absolute top-3 left-3" />
                <span className="badge badge-neutral badge-sm font-mono absolute top-3 right-3">#{entry.id}</span>
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3">
                    <BrandLogo makeId={entry.id} name={name} className="w-11 h-11 text-sm" />
                    <h2 className="font-bold text-white line-clamp-1" title={name}>
                        {name}
                    </h2>
                </div>
            </figure>
            <div className="card-body p-4 gap-3">
                <span className="badge badge-secondary badge-soft badge-sm font-medium">{info}</span>
                <Link to={`/makes/${entry.id}`} className="btn btn-primary btn-sm w-full">
                    ดูรุ่นรถ →
                </Link>
            </div>
        </div>
    );
}

export default function CollectionPage() {
    const ids = useCollectionStore((s) => s.ids);
    const sort = useCollectionStore((s) => s.sort);
    const view = useCollectionStore((s) => s.view);
    const setSort = useCollectionStore((s) => s.setSort);
    const setView = useCollectionStore((s) => s.setView);
    const clear = useCollectionStore((s) => s.clear);

    const [search, setSearch] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);

    // ใช้รายชื่อยี่ห้อที่ cache ไว้แล้ว (ไม่ยิง API เพิ่ม) แล้วจับคู่กับ ID ที่บันทึก
    const makes = useItems();
    const makeMap = useMemo(() => new Map((makes.data ?? []).map((m) => [m.MakeId, m.MakeName])), [makes.data]);

    // ID ที่ไม่อยู่ในรายชื่อ (เช่น บันทึกจากหน้า Detail ของยี่ห้อที่ไม่ใช่ "car") ให้ดึงเป็นรายตัว
    const missingIds = makes.data || makes.isError ? ids.filter((id) => !makeMap.has(id)) : [];
    const fallbacks = useQueries({
        queries: missingIds.map((id) => ({
            queryKey: ["makes", "detail", id], // key เดียวกับ useItem → ใช้ cache ร่วมกับหน้า Detail
            queryFn: () => fetchMake(id),
            staleTime: 1000 * 60 * 60,
        })),
    });

    const entries: Entry[] = ids.map((id) => {
        const name = makeMap.get(id);
        if (name !== undefined) {
            return { id, name, status: "ready" };
        }
        const idx = missingIds.indexOf(id);
        const q = idx >= 0 ? fallbacks[idx] : undefined;
        if (q?.data) {
            return { id, name: q.data.name, status: "ready" };
        }
        if (q?.isError) {
            return { id, name: null, status: "error", retry: () => void q.refetch() };
        }
        return { id, name: null, status: "loading" };
    });

    // หารูปรถจริงของทุกยี่ห้อที่บันทึกไว้ (รวมเป็นคำขอ Wikipedia ครั้งเดียว เหมือนหน้า Items)
    const photoMakes: Make[] = entries
        .filter((e) => e.status === "ready" && e.name !== null)
        .map((e) => ({ MakeId: e.id, MakeName: e.name ?? "", VehicleTypeId: 2, VehicleTypeName: "Passenger Car" }));
    const photos = useMakesPhotos(photoMakes);

    const keyword = search.trim().toLowerCase();
    const visible = entries
        .filter((e) => keyword === "" || (e.name ?? `make #${e.id}`).toLowerCase().includes(keyword))
        .sort((a, b) => {
            if (sort === "recent") {
                return 0; // ids เรียงจากเพิ่มล่าสุดอยู่แล้ว
            }
            if (a.name === null) return 1;
            if (b.name === null) return -1;
            const cmp = a.name.localeCompare(b.name);
            return sort === "name-asc" ? cmp : -cmp;
        });

    const hasListError = makes.isError && ids.length > 0;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">My Collection</h1>
                    <p className="text-base-content/70">
                        ยี่ห้อรถที่คุณบันทึกไว้ ข้อมูลถูกเก็บในเบราว์เซอร์ จึงยังอยู่เมื่อรีเฟรชหรือกลับมาเปิดใหม่
                    </p>
                </div>
                {ids.length > 0 && (
                    <span className="badge badge-secondary badge-soft badge-lg">บันทึกไว้ {ids.length} ยี่ห้อ</span>
                )}
            </div>

            {ids.length === 0 ? (
                <div className="text-center py-16 bg-base-100 border border-base-300 rounded-2xl">
                    <div className="text-4xl mb-3">🤍</div>
                    <p className="text-lg font-bold">ยังไม่มีรายการในคอลเลกชัน</p>
                    <p className="text-sm text-base-content/60 mt-1 mb-5">
                        กดไอคอนหัวใจบนการ์ดยี่ห้อรถ หรือปุ่ม "บันทึกลงคอลเลกชัน" ในหน้ารายละเอียด
                    </p>
                    <Link to="/" className="btn btn-primary btn-sm">
                        ไปเลือกยี่ห้อรถ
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
                                    <span className="text-sm">ล้างทั้งหมด {ids.length} รายการ?</span>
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

                    {hasListError && (
                        <div role="alert" className="alert alert-warning">
                            <span>โหลดรายชื่อยี่ห้อไม่สำเร็จ: {makes.error.message}</span>
                            <button type="button" className="btn btn-sm" onClick={() => void makes.refetch()} disabled={makes.isFetching}>
                                {makes.isFetching ? <span className="loading loading-spinner loading-xs" /> : "Retry"}
                            </button>
                        </div>
                    )}

                    {visible.length === 0 ? (
                        <div className="text-center py-12 bg-base-100 border border-base-300 rounded-2xl">
                            <p className="font-semibold text-base-content/70">ไม่พบรายการที่ตรงกับ "{search}"</p>
                        </div>
                    ) : (
                        <div
                            className={
                                view === "grid"
                                    ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
                                    : "flex flex-col gap-3"
                            }
                        >
                            {visible.map((e) => (
                                <EntryCard
                                    key={e.id}
                                    entry={e}
                                    view={view}
                                    photo={photos.photos[e.id]}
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
