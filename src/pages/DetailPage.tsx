import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { NotFoundError } from "../api/vehicles";
import { useItem } from "../hooks/useItem";
import { useMakeModels } from "../hooks/useMakeModels";
import { useModelPhotos } from "../hooks/useModelPhotos";
import BrandInfoCard from "../components/BrandInfoCard";
import BrandLogo from "../components/BrandLogo";
import SaveButton from "../components/SaveButton";
import { iconForTypeName, typeFromName } from "../lib/vehicleTypes";
import type { Model } from "../types/vehicle";

// ตัวเลือกปีรุ่น: ตั้งแต่ 1995 ถึงปีหน้า (เรียงใหม่ → เก่า)
const FIRST_YEAR = 1995;
const LAST_YEAR = new Date().getFullYear() + 1;
const YEARS: number[] = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => LAST_YEAR - i);

function ModelsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="skeleton h-52 w-full rounded-xl"></div>
      ))}
    </div>
  );
}

function DetailPage() {
  // อ่าน :id จาก URL เช่น /makes/474 → id = "474"
  const { id } = useParams<{ id: string }>();
  const makeId = Number(id);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // ตัวกรองเก็บใน URL: ?vt=ประเภทรถ&year=ปี&q=คำค้น
  const vehicleType = searchParams.get("vt");
  const yearParam = Number(searchParams.get("year"));
  const year = YEARS.includes(yearParam) ? yearParam : null;
  const modelSearch = searchParams.get("q") ?? "";
  const isFiltered = vehicleType !== null || year !== null;

  // make = ข้อมูลยี่ห้อ + รุ่นทั้งหมด, filteredQuery = รุ่นที่กรองปี/ประเภทแล้ว (ยิง API ใหม่)
  const make = useItem(makeId);
  const filteredQuery = useMakeModels(makeId, year, vehicleType);

  // ถ้ามีการกรองปี/ประเภท ใช้ผลจาก API กรอง, ถ้าไม่กรอง ใช้รุ่นทั้งหมด → แล้วค่อยกรองชื่อในเครื่อง
  const sourceModels: Model[] = (isFiltered ? filteredQuery.data : make.data?.models) ?? [];
  const models: Model[] = sourceModels.filter((m) =>
    m.Model_Name.toLowerCase().includes(modelSearch.toLowerCase())
  );
  const modelsLoading = isFiltered ? filteredQuery.isPending : make.isPending;

  // รูปรถจริงจาก Wikipedia: ชื่อ "Toyota Camry" → รูปของรุ่นนั้น
  const titleOf = (m: Model): string => `${make.data?.name} ${m.Model_Name}`;
  const modelPhotos = useModelPhotos(make.data ? models.map(titleOf) : []);

  // รูปแบนเนอร์ = รุ่นแรกในรายการ (ที่กรองแล้ว) ที่มีรูป → ตรงกับประเภทรถ/ปีที่ดูอยู่
  const bannerTitle = models.map(titleOf).find((t) => modelPhotos.photos[t]) ?? null;
  const makePhoto = {
    photo: bannerTitle ? modelPhotos.photos[bannerTitle] : null,
    caption: bannerTitle,
    isLoading: modelsLoading || modelPhotos.isLoading,
  };

  function updateParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    setSearchParams(next, { replace: true });
  }

  // ย้อนกลับหน้าก่อน (ตัวกรองหน้า Items ยังอยู่) ถ้าเปิดลิงก์ตรงๆ ไม่มีหน้าก่อน → ไปหน้าแรก
  function goBack() {
    if (location.key !== "default") {
      navigate(-1);
    } else {
      navigate("/");
    }
  }

  // id ไม่ใช่ตัวเลข เช่น /makes/abc → แจ้งเตือนแทนการโหลดค้าง
  if (!Number.isInteger(makeId) || makeId <= 0) {
    return (
      <div role="alert" className="alert alert-warning shadow-lg">
        <span>Invalid manufacturer ID: "{id}"</span>
        <Link to="/" className="btn btn-sm btn-outline">
          ← Back to Manufacturers
        </Link>
      </div>
    );
  }


  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={goBack} className="btn btn-ghost btn-sm bg-base-100 border border-base-300">
          ← Back
        </button>
        <Link to="/vin" className="btn btn-ghost btn-sm">
          🔎 Decode a VIN
        </Link>
      </div>

      {/* โหลดข้อมูลยี่ห้อ → Skeleton */}
      {make.isPending && <div className="skeleton h-48 w-full rounded-3xl"></div>}

      {/* โหลดยี่ห้อพลาด → error + Retry */}
      {/* ไม่พบยี่ห้อ → แจ้งเตือน + ปุ่มกลับ (ไม่ต้องมี Retry) */}
      {make.error instanceof NotFoundError && (
        <div role="alert" className="alert alert-warning shadow-lg">
          <span>{make.error.message}</span>
          <Link to="/" className="btn btn-sm">
            ← Back to Manufacturers
          </Link>
        </div>
      )}

      {make.isError && !(make.error instanceof NotFoundError) && (
        <div role="alert" className="alert alert-error shadow-lg">
          <span>Failed to load manufacturer: {make.error.message}</span>
          <button type="button" onClick={() => make.refetch()} className="btn btn-sm" disabled={make.isFetching}>
            {make.isFetching ? <span className="loading loading-spinner loading-xs"></span> : "Retry"}
          </button>
        </div>
      )}

      {make.data && (
        <>
          {/* ส่วนหัว: ชื่อยี่ห้อ + สถิติ */}
          <section className="rounded-3xl border border-base-300 bg-base-100 overflow-hidden shadow-sm">
            {/* รูปแบนเนอร์: รูปรถจริงของยี่ห้อ (ถ้าหาไม่เจอใช้รูปประจำประเภทรถ) */}
            <figure className="relative h-40 md:h-56">
              {makePhoto.isLoading ? (
                <div className="skeleton w-full h-full rounded-none"></div>
              ) : (
                // แบนเนอร์กว้าง → ขอรูปขนาด 1280px, ถ้าโหลดไม่ได้กลับไปใช้รูป 500px เดิม
                <img
                  src={
                    makePhoto.photo?.replace("/500px-", "/1280px-") ??
                    typeFromName(vehicleType ?? make.data.vehicleTypes[0]?.VehicleTypeName ?? null).photo
                  }
                  alt={makePhoto.caption ?? make.data.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    if (makePhoto.photo && e.currentTarget.src !== makePhoto.photo) {
                      e.currentTarget.src = makePhoto.photo;
                    }
                  }}
                />
              )}
              {makePhoto.caption && (
                <span className="badge badge-neutral badge-sm absolute top-3 right-3 z-10">📷 {makePhoto.caption}</span>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-base-100 via-black/30 to-transparent"></div>
            </figure>
            <div className="px-6 pb-6 -mt-12 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex items-end gap-4">
                <BrandLogo makeId={make.data.id} name={make.data.name} className="w-20 h-20 text-3xl border-4 border-base-100" />
                <div>
                  <span className="badge badge-neutral badge-sm font-mono mb-1">Make ID {make.data.id}</span>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold">{make.data.name}</h1>
                </div>
              </div>

              <div className="stats stats-horizontal bg-base-200 border border-base-300 w-full md:w-auto">
                <div className="stat py-3 px-5">
                  <div className="stat-title text-xs">All models</div>
                  <div className="stat-value text-2xl text-primary">{make.data.models.length}</div>
                </div>
                <div className="stat py-3 px-5">
                  <div className="stat-title text-xs">Vehicle types</div>
                  <div className="stat-value text-2xl">{make.data.vehicleTypes.length}</div>
                </div>
              </div>
            </div>
          </section>

          {/* ข้อมูลยี่ห้อ: ประเทศ, ปีก่อตั้ง, คำอธิบายจาก Wikipedia */}
          <BrandInfoCard makeId={make.data.id} makeName={make.data.name} />

          {/* ส่วนตัวกรอง: ประเภทรถ, ปี, ชื่อรุ่น */}
          <section className="rounded-2xl border border-base-300 bg-base-100 p-4 md:p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateParams({ vt: null })}
                className={`btn btn-sm rounded-full ${vehicleType === null ? "btn-primary" : "btn-ghost border border-base-300"}`}
              >
                All types
              </button>
              {make.data.vehicleTypes.map((t) => (
                <button
                  key={t.VehicleTypeId}
                  type="button"
                  onClick={() => updateParams({ vt: t.VehicleTypeName })}
                  className={`btn btn-sm rounded-full ${vehicleType === t.VehicleTypeName ? "btn-primary" : "btn-ghost border border-base-300"}`}
                >
                  {iconForTypeName(t.VehicleTypeName)} {t.VehicleTypeName}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                className="select select-sm sm:w-44"
                value={year ?? ""}
                onChange={(e) => updateParams({ year: e.target.value || null })}
                aria-label="Model year"
              >
                <option value="">All years</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    Model year {y}
                  </option>
                ))}
              </select>
              <input
                type="search"
                placeholder="Filter model name..."
                className="input input-sm w-full sm:w-64"
                value={modelSearch}
                onChange={(e) => updateParams({ q: e.target.value })}
              />
              {(isFiltered || modelSearch !== "") && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm text-primary"
                  onClick={() => updateParams({ vt: null, year: null, q: null })}
                >
                  Reset filters
                </button>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">Model lineup</h2>
              {!modelsLoading && <span className="badge badge-primary">{models.length}</span>}
              {filteredQuery.isFetching && !filteredQuery.isPending && (
                <span className="loading loading-spinner loading-xs text-primary"></span>
              )}
            </div>
            <p className="text-sm text-base-content/60 -mt-3">
              {vehicleType ?? "All vehicle types"} · {year !== null ? `Model year ${year}` : "All years"}
            </p>

            {/* ลำดับการแสดง: error → กำลังโหลด → ไม่พบ → รายการรุ่น */}
            {isFiltered && filteredQuery.isError ? (
              <div role="alert" className="alert alert-error">
                <span>Failed to load models: {filteredQuery.error.message}</span>
                <button
                  type="button"
                  onClick={() => filteredQuery.refetch()}
                  className="btn btn-sm"
                  disabled={filteredQuery.isFetching}
                >
                  {filteredQuery.isFetching ? <span className="loading loading-spinner loading-xs"></span> : "Retry"}
                </button>
              </div>
            ) : modelsLoading ? (
              <ModelsSkeleton />
            ) : models.length === 0 ? (
              <div className="text-center py-12 bg-base-100 border border-base-300 rounded-2xl">
                <div className="text-3xl mb-2">🔍</div>
                <p className="font-semibold">No models match these filters</p>
                <p className="text-sm text-base-content/60">Try another year or vehicle type.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {models.map((model) => (
                  // กล่องนอกเป็น relative เพื่อวางปุ่มหัวใจทับการ์ด (ปุ่มอยู่นอก Link → กดแล้วไม่เปลี่ยนหน้า)
                  <div key={`${model.Model_ID}-${model.VehicleTypeId ?? 0}`} className="relative">
                  {/* กดการ์ด → ไปหน้ารุ่นรถ (สเปก, ความปลอดภัย, recall) พร้อมส่งปีที่กรองไว้ */}
                  <Link
                    to={`/makes/${makeId}/models/${encodeURIComponent(model.Model_Name)}${year !== null ? `?year=${year}` : ""}`}
                    className="card h-full text-left bg-base-100 border border-base-300 hover:border-primary/50 hover:shadow-md transition-all overflow-hidden cursor-pointer"
                  >
                    {/* รูปรุ่นจาก Wikipedia: กำลังโหลด → Skeleton, ไม่มีรูป → ไอคอนแทน */}
                    <figure className="h-36 bg-base-200">
                      {modelPhotos.isLoading ? (
                        <div className="skeleton w-full h-full rounded-none"></div>
                      ) : modelPhotos.photos[titleOf(model)] ? (
                        <img
                          src={modelPhotos.photos[titleOf(model)]}
                          alt={titleOf(model)}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl opacity-30">{iconForTypeName(model.VehicleTypeName ?? vehicleType ?? "")}</span>
                      )}
                    </figure>
                    <div className="card-body p-4 gap-2">
                      <h3 className="font-bold leading-tight">{model.Model_Name}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-ghost badge-xs font-mono">ID {model.Model_ID}</span>
                        {model.VehicleTypeName && (
                          <span className="badge badge-soft badge-secondary badge-xs">
                            {iconForTypeName(model.VehicleTypeName)} {model.VehicleTypeName}
                          </span>
                        )}
                        {year !== null && <span className="badge badge-soft badge-accent badge-xs">{year}</span>}
                      </div>
                      <span className="text-xs text-primary font-semibold mt-1">Specs, safety & recalls →</span>
                    </div>
                  </Link>
                  {/* ปุ่มบันทึกรุ่นนี้ลงคอลเลกชัน (Zustand เก็บแค่ makeId + modelId) */}
                  <SaveButton
                    makeId={makeId}
                    modelId={model.Model_ID}
                    label={titleOf(model)}
                    className="absolute top-2 right-2"
                  />
                  </div>
                ))}
              </div>
            )}
          </section>

        </>
      )}
    </div>
  );
}

export default DetailPage;
