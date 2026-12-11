import { Link, useSearchParams } from "react-router";
import { useItems } from "../hooks/useItems";
import BrandLogo from "../components/BrandLogo";
import { VEHICLE_TYPES, isVehicleTypeKey } from "../lib/vehicleTypes";
import type { Make, VehicleTypeKey } from "../types/vehicle";

const PAGE_SIZE = 24; // แสดงหน้าละ 24 ยี่ห้อ
const LETTERS: string[] = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];
// ปุ่มลัดยี่ห้อดัง กดแล้วใส่ชื่อในช่องค้นหาให้
const POPULAR_BRANDS: string[] = [
  "TOYOTA",
  "HONDA",
  "FORD",
  "BMW",
  "MERCEDES-BENZ",
  "TESLA",
  "HYUNDAI",
  "NISSAN",
];

type SortOrder = "az" | "za";

// หาตัวอักษรแรกของชื่อ (ถ้าขึ้นต้นด้วยตัวเลข/สัญลักษณ์ → "#")
function firstLetter(name: string): string {
  const ch = name.charAt(0).toUpperCase();
  return ch >= "A" && ch <= "Z" ? ch : "#";
}

function ItemsPage() {
  // ตัวกรองทั้งหมดเก็บใน URL (?type=truck&letter=T) → กด Back กลับมาแล้วตัวกรองยังอยู่
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get("type");
  const type: VehicleTypeKey = isVehicleTypeKey(typeParam) ? typeParam : "car";
  const search = searchParams.get("q") ?? "";
  const letter = searchParams.get("letter") ?? "ALL";
  const sort: SortOrder = searchParams.get("sort") === "za" ? "za" : "az";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // ดึงยี่ห้อตามประเภทรถที่เลือก (เปลี่ยนแท็บ = เปลี่ยน queryKey = ใช้ cache ของแท็บนั้น)
  const { data, isPending, isError, error, refetch, isFetching } = useItems(type);
  const activeType = VEHICLE_TYPES.find((t) => t.key === type) ?? VEHICLE_TYPES[0];

  // แก้ค่าใน URL (ใส่ null = ลบค่านั้นออก) และกลับไปหน้า 1 ทุกครั้งที่เปลี่ยนตัวกรอง
  function updateParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    if (!("page" in changes)) {
      next.delete("page");
    }
    setSearchParams(next, { replace: true });
  }

  function goToPage(p: number) {
    updateParams({ page: p > 1 ? String(p) : null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const makes: Make[] = data ?? [];
  // ตัวอักษรที่มียี่ห้ออยู่จริง (ตัวที่ไม่มีจะกดไม่ได้)
  const availableLetters = new Set(makes.map((m) => firstLetter(m.MakeName)));

  // กรองในเครื่อง: ค้นหาชื่อ → กรองตัวอักษร → เรียงลำดับ
  const filtered: Make[] = makes
    .filter((m) => m.MakeName.toLowerCase().includes(search.toLowerCase()))
    .filter((m) => letter === "ALL" || firstLetter(m.MakeName) === letter)
    .sort((a, b) =>
      sort === "az"
        ? a.MakeName.localeCompare(b.MakeName)
        : b.MakeName.localeCompare(a.MakeName)
    );

  // แบ่งหน้า: ตัดเฉพาะรายการของหน้าปัจจุบันมาแสดง
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = search !== "" || letter !== "ALL" || sort !== "az";

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-linear-to-br from-primary/15 via-base-100 to-secondary/15 border border-base-300 p-6 md:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="badge badge-primary badge-outline font-semibold mb-3">
              NHTSA Vehicle Directory
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Explore Vehicle Manufacturers
            </h1>
            <p className="text-base-content/70 mt-2 max-w-xl">
              Browse every manufacturer registered with NHTSA, grouped by the
              official vehicle type.
            </p>
          </div>

          <label className="input w-full lg:w-96 bg-base-100 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 opacity-60">
              <path
                fillRule="evenodd"
                d="M9.965 11.026a5 5 0 1 1 1.06-1.06l2.755 2.754a.75.75 0 1 1-1.06 1.06l-2.755-2.754ZM10.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"
                clipRule="evenodd"
              />
            </svg>
            <input
              type="search"
              className="grow"
              placeholder="Search manufacturer..."
              value={search}
              onChange={(e) => updateParams({ q: e.target.value })}
            />
          </label>
        </div>

        {/* แท็บประเภทรถ (ข้อมูลจริงจาก API) */}
        <div role="tablist" className="tabs tabs-box bg-base-100 w-full overflow-x-auto flex-nowrap">
          {VEHICLE_TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              className={`tab flex-nowrap whitespace-nowrap h-auto py-2 gap-2 ${t.key === type ? "tab-active font-semibold" : ""}`}
              onClick={() => updateParams({ type: t.key === "car" ? null : t.key, letter: null })}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-base-content/60 mr-1">
            Popular:
          </span>
          {POPULAR_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => updateParams({ q: search === brand ? null : brand, letter: null })}
              className={`btn btn-xs rounded-full ${search === brand ? "btn-primary" : "btn-ghost bg-base-100 border border-base-300"}`}
            >
              {brand}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => updateParams({ letter: null })}
            className={`btn btn-xs ${letter === "ALL" ? "btn-neutral" : "btn-ghost"}`}
          >
            All
          </button>
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              disabled={!availableLetters.has(l)}
              onClick={() => updateParams({ letter: l })}
              className={`btn btn-xs btn-square ${letter === l ? "btn-neutral" : "btn-ghost"}`}
            >
              {l}
            </button>
          ))}
        </div>

        <select
          className="select select-sm w-full md:w-40"
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value === "za" ? "za" : null })}
          aria-label="Sort order"
        >
          <option value="az">Name A → Z</option>
          <option value="za">Name Z → A</option>
        </select>
      </div>

      {/* กำลังโหลด → แสดง Skeleton */}
      {isPending && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="card bg-base-100 border border-base-300 overflow-hidden">
              <div className="skeleton h-32 w-full rounded-none"></div>
              <div className="p-4 space-y-3">
                <div className="skeleton h-5 w-3/4"></div>
                <div className="skeleton h-5 w-full"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* โหลดพลาด → แสดง error + ปุ่ม Retry */}
      {isError && (
        <div role="alert" className="alert alert-error shadow-lg">
          <span>Failed to load manufacturers: {error.message}</span>
          <button type="button" onClick={() => refetch()} className="btn btn-sm" disabled={isFetching}>
            {isFetching ? <span className="loading loading-spinner loading-xs"></span> : "Retry"}
          </button>
        </div>
      )}

      {/* โหลดสำเร็จ → แสดงรายการ */}
      {data && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-base-content/70">
            <span className="flex items-center gap-2">
              Showing <strong className="text-base-content">{filtered.length}</strong> of {makes.length}{" "}
              {activeType.label.toLowerCase()} manufacturers
              {isFetching && <span className="loading loading-spinner loading-xs text-primary"></span>}
            </span>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-xs text-primary"
                onClick={() => updateParams({ q: null, letter: null, sort: null })}
              >
                Reset filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-base-100 border border-base-300 rounded-2xl">
              <div className="text-4xl mb-3">{activeType.icon}</div>
              <p className="text-lg font-bold">No manufacturers found</p>
              <p className="text-sm text-base-content/60 mt-1">Try another keyword, letter or vehicle type.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {pageItems.map((make) => (
                // กดการ์ด → ไปหน้า Detail พร้อมส่งประเภทรถไปกรองให้ (?vt=...)
                <Link
                  key={make.MakeId}
                  to={`/makes/${make.MakeId}?${new URLSearchParams({ vt: make.VehicleTypeName })}`}
                  className="card bg-base-100 border border-base-300 shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/50 transition-all group overflow-hidden"
                >
                  {/* รูปประกอบตามประเภทรถ + โลโก้ยี่ห้อ (ถ้าไม่มีโลโก้ใช้ตัวอักษรย่อ) */}
                  <figure className="relative h-32 bg-base-300">
                    <img
                      src={activeType.photo}
                      alt={activeType.label}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent"></div>
                    <span className="badge badge-neutral badge-sm font-mono absolute top-3 right-3">#{make.MakeId}</span>
                    <div className="absolute bottom-3 left-4">
                      <BrandLogo makeId={make.MakeId} name={make.MakeName} />
                    </div>
                  </figure>
                  <div className="card-body p-4 gap-3">
                    <h2 className="font-bold leading-tight line-clamp-2 min-h-10" title={make.MakeName}>
                      {make.MakeName}
                    </h2>
                    <div className="flex items-center justify-between gap-2">
                      <span className="badge badge-soft badge-secondary badge-sm whitespace-nowrap">
                        {activeType.icon} {activeType.label}
                      </span>
                      <span className="text-sm font-semibold text-primary whitespace-nowrap group-hover:translate-x-1 transition-transform">
                        Models →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center">
              <div className="join">
                <button type="button" className="join-item btn btn-sm" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>
                  « Prev
                </button>
                <span className="join-item btn btn-sm btn-disabled text-base-content!">
                  Page {currentPage} / {totalPages}
                </span>
                <button type="button" className="join-item btn btn-sm" disabled={currentPage === totalPages} onClick={() => goToPage(currentPage + 1)}>
                  Next »
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ItemsPage;
