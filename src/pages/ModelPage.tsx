import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { useItem } from "../hooks/useItem";
import { useWikiSummary } from "../hooks/useWikiSummary";
import {
  useAvailableYears,
  useDimensions,
  useEpaOptions,
  useEpaTrims,
  useEpaVehicle,
  useRecalls,
  useSafetyRating,
  useSafetyVariants,
} from "../hooks/useBuyerInfo";
import BrandLogo from "../components/BrandLogo";
import SaveButton from "../components/SaveButton";

// ปีรุ่นที่จะเช็ก (ใหม่ → เก่า)
const LAST_YEAR = new Date().getFullYear() + 1;
const YEARS: number[] = Array.from({ length: LAST_YEAR - 1995 + 1 }, (_, i) => LAST_YEAR - i);
const FALLBACK_YEAR = LAST_YEAR - 3; // ปีที่ข้อมูลมักครบทุกส่วน (รุ่นปีใหม่ล่าสุดยังไม่มีผลทดสอบการชน)

// แปลงหน่วยอเมริกา → หน่วยที่คนไทยใช้
const toKmPerLiter = (mpg: number): string => (mpg * 0.425144).toFixed(1);
const toKm = (miles: number): string => Math.round(miles * 1.60934).toLocaleString();

// ===== ชิ้นส่วนเล็กที่ใช้ซ้ำในหน้านี้ =====

function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-base-300 bg-base-100 p-5 space-y-4">
      <h2 className="text-lg font-bold flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-base-200 p-3">
      <p className="text-xs text-base-content/60">{label}</p>
      <p className="font-bold text-lg leading-tight">{value}</p>
      {hint && <p className="text-xs text-base-content/50">{hint}</p>}
    </div>
  );
}

// ดาวความปลอดภัย: "5" → ★★★★★, "Not Rated" → ข้อความ
function Stars({ value }: { value: string }) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    return <span className="text-sm text-base-content/50">Not rated</span>;
  }
  return (
    <span className="text-warning text-lg tracking-wider" aria-label={`${n} out of 5 stars`}>
      {"★".repeat(n)}
      <span className="text-base-content/20">{"★".repeat(5 - n)}</span>
    </span>
  );
}

function Loading() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton h-16 w-full"></div>
      ))}
    </div>
  );
}

function ErrorBox({ message, onRetry, busy }: { message: string; onRetry: () => void; busy: boolean }) {
  return (
    <div role="alert" className="alert alert-error">
      <span>{message}</span>
      <button type="button" className="btn btn-sm" onClick={onRetry} disabled={busy}>
        {busy ? <span className="loading loading-spinner loading-xs"></span> : "Retry"}
      </button>
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-base-content/60 bg-base-200 rounded-xl p-4">{children}</p>;
}

// ===== หน้ารุ่นรถ: ข้อมูลที่คนจะซื้อรถต้องรู้ =====

function ModelPage() {
  // อ่าน :id และ :model จาก URL เช่น /makes/448/models/Camry
  const { id, model: modelParam } = useParams<{ id: string; model: string }>();
  const makeId = Number(id);
  const model = modelParam ?? "";
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const yearParam = Number(searchParams.get("year"));

  // ชื่อยี่ห้อ (ใช้ cache เดียวกับหน้า Detail)
  const make = useItem(makeId);
  const makeName = make.data?.name ?? null;
  const title = makeName ? `${makeName} ${model}` : model;
  // URL มีแค่ชื่อรุ่น → หา Model_ID จากรายชื่อรุ่นของยี่ห้อ (ใช้ตอนบันทึกลงคอลเลกชัน)
  const modelId = make.data?.models.find((m) => m.Model_Name.toLowerCase() === model.toLowerCase())?.Model_ID ?? null;

  // ปีที่รุ่นนี้มีข้อมูล → ช่องเลือกปีแสดงเฉพาะปีเหล่านี้
  // ค่าเริ่มต้น = ปีล่าสุดที่ไม่ใหม่เกินไป (ข้อมูลครบ) ถ้าไม่มี → ปีล่าสุดที่มีข้อมูล
  const available = useAvailableYears(YEARS, makeName, model);
  const yearChoices = available.years.length > 0 ? available.years : YEARS;
  const year = yearChoices.includes(yearParam) ? yearParam : (available.years.find((y) => y <= FALLBACK_YEAR) ??
        available.years[0] ??
        (YEARS.includes(yearParam) ? yearParam : FALLBACK_YEAR));

  // ตัวเลือกที่ผู้ใช้กดเลือก (สถานะ UI ของหน้านี้เท่านั้น)
  const [chosenTrim, setChosenTrim] = useState<string | null>(null);
  const [chosenOption, setChosenOption] = useState<string | null>(null);
  const [chosenSafety, setChosenSafety] = useState<number | null>(null);

  // EPA: รุ่นย่อย → เครื่องยนต์ → ข้อมูลรถ (ต่อกันเป็นทอด)
  const trims = useEpaTrims(year, makeName, model);
  const trimList = trims.data ?? [];
  const trim =
    chosenTrim && trimList.includes(chosenTrim)
      ? chosenTrim
      : (trimList.find((t) => t.toLowerCase() === model.toLowerCase()) ?? trimList[0] ?? null);
  const options = useEpaOptions(year, makeName, trim);
  const optionList = options.data ?? [];
  const optionId =
    chosenOption && optionList.some((o) => o.value === chosenOption) ? chosenOption : (optionList[0]?.value ?? null);
  const epa = useEpaVehicle(optionId);

  // NHTSA: รุ่นย่อยที่ทดสอบการชน → ผลทดสอบ
  const safetyVariants = useSafetyVariants(year, makeName, model);
  const variantList = safetyVariants.data ?? [];
  const safetyId =
    chosenSafety && variantList.some((v) => v.VehicleId === chosenSafety)
      ? chosenSafety
      : (variantList[0]?.VehicleId ?? null);
  const safety = useSafetyRating(safetyId);

  const recalls = useRecalls(year, makeName, model);
  const dims = useDimensions(year, makeName, model);
  const wiki = useWikiSummary(makeName ? title : null);

  // เปลี่ยนปี → เก็บใน URL และล้างตัวเลือกเดิม
  function changeYear(y: string) {
    setSearchParams({ year: y }, { replace: true });
    setChosenTrim(null);
    setChosenOption(null);
    setChosenSafety(null);
  }

  function goBack() {
    if (location.key !== "default") {
      navigate(-1);
    } else {
      navigate(`/makes/${makeId}`);
    }
  }

  if (!Number.isInteger(makeId) || makeId <= 0 || model === "") {
    return (
      <div role="alert" className="alert alert-warning">
        <span>Invalid model link</span>
        <Link to="/" className="btn btn-sm">
          Back
        </Link>
      </div>
    );
  }

  const v = epa.data;
  const isEv = v?.atvType === "EV";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={goBack} className="btn btn-ghost btn-sm bg-base-100 border border-base-300">
          ← Back
        </button>
      </div>

      {/* ส่วนหัว: รูป + ชื่อรุ่น + เลือกปี */}
      <section className="rounded-3xl border border-base-300 bg-base-100 overflow-hidden grid md:grid-cols-2">
        <figure className="h-56 md:h-full min-h-56 bg-base-200">
          {wiki.isLoading || make.isPending ? (
            <div className="skeleton w-full h-full rounded-none"></div>
          ) : wiki.data?.image ? (
            <img src={wiki.data.image} alt={title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-7xl opacity-30">🚗</span>
          )}
        </figure>
        <div className="p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <BrandLogo makeId={makeId} name={makeName ?? model} className="w-12 h-12 text-base" />
            {makeName && (
              <>
                <Link to={`/makes/${makeId}`} className="link link-hover text-base-content/70">
                  {makeName}
                </Link>
              </>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold">
            {year} {title}
          </h1>
          {wiki.data?.description && <p className="text-base-content/60">{wiki.data.description}</p>}
          {/* บันทึกรถรุ่นนี้ลงคอลเลกชัน */}
          {modelId !== null && (
            <div>
              <SaveButton makeId={makeId} modelId={modelId} label={title} variant="full" className="btn-sm" />
            </div>
          )}
          {/* เลือกปีรุ่น: ป้าย / ช่องเลือก / ข้อความสถานะ เรียงลงมาเป็นแนวตั้ง */}
          <label className="flex flex-col gap-1.5 w-full max-w-xs pt-2">
            <span className="text-sm font-medium">Model year</span>
            <select className="select" value={year} onChange={(e) => changeYear(e.target.value)} disabled={available.isLoading}>
              {yearChoices.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {/* บอกสถานะ: กำลังเช็กปี / มีข้อมูลกี่ปี / ไม่พบข้อมูล EPA เลย */}
            <span className="text-xs text-base-content/60 flex items-center gap-1">
              {available.isLoading ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span> Checking which years have data...
                </>
              ) : available.years.length > 0 ? (
                `Sold in ${available.years.length} model years (${available.years[available.years.length - 1]}–${available.years[0]})`
              ) : (
                "No EPA data found for this model — showing all years"
              )}
            </span>
          </label>
          {make.isError && (
            <ErrorBox message={make.error.message} onRetry={() => make.refetch()} busy={make.isFetching} />
          )}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* อัตราสิ้นเปลือง + เครื่องยนต์ (EPA) */}
        <Section title="Fuel economy & engine" icon="⛽">
          {trims.isPending || options.isLoading || epa.isLoading ? (
            <Loading />
          ) : trims.isError || options.isError || epa.isError ? (
            <ErrorBox
              message="Couldn't load fuel economy data."
              onRetry={() => {
                trims.refetch();
                options.refetch();
                epa.refetch();
              }}
              busy={trims.isFetching || options.isFetching || epa.isFetching}
            />
          ) : trimList.length === 0 ? (
            <Empty>No EPA fuel economy data for the {year} {title}. Try another model year.</Empty>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-2">
                <select className="select select-sm" value={trim ?? ""} onChange={(e) => { setChosenTrim(e.target.value); setChosenOption(null); }} aria-label="Trim">
                  {trimList.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {optionList.length > 0 && (
                  <select className="select select-sm" value={optionId ?? ""} onChange={(e) => setChosenOption(e.target.value)} aria-label="Engine">
                    {optionList.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.text}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {v && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <Stat label="City" value={`${toKmPerLiter(Number(v.city08))} km/L`} hint={`${v.city08} mpg`} />
                    <Stat label="Highway" value={`${toKmPerLiter(Number(v.highway08))} km/L`} hint={`${v.highway08} mpg`} />
                    <Stat label="Combined" value={`${toKmPerLiter(Number(v.comb08))} km/L`} hint={`${v.comb08} mpg`} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Stat
                      label="Engine"
                      value={isEv ? "Electric motor" : `${v.cylinders} cyl, ${v.displ} L`}
                      hint={[v.tCharger ? "Turbo" : "", v.sCharger === "S" ? "Supercharged" : "", v.atvType, v.evMotor].filter(Boolean).join(" · ") || undefined}
                    />
                    <Stat label="Transmission" value={v.trany} />
                    <Stat label="Drive" value={v.drive} />
                    <Stat label="Fuel" value={v.fuelType1 || v.fuelType} />
                    <Stat label="Vehicle class" value={v.VClass} />
                    <Stat label="Fuel cost / year" value={`$${Number(v.fuelCost08).toLocaleString()}`} hint="EPA estimate (US)" />
                    {isEv || Number(v.range) > 0 ? (
                      <Stat label="Electric range" value={`${toKm(Number(v.range))} km`} hint={`${v.range} miles`} />
                    ) : (
                      <Stat label="CO₂ emissions" value={`${Math.round(Number(v.co2TailpipeGpm) / 1.60934)} g/km`} />
                    )}
                    <Stat label="Fuel economy score" value={`${v.feScore} / 10`} hint="Higher is better" />
                  </div>
                </>
              )}
            </>
          )}
        </Section>

        <div className="space-y-6">
          {/* ความปลอดภัย (NHTSA ทดสอบการชน) */}
          <Section title="Safety ratings (NHTSA crash tests)" icon="🛡️">
            {safetyVariants.isPending || safety.isLoading ? (
              <Loading />
            ) : safetyVariants.isError || safety.isError ? (
              <ErrorBox
                message="Couldn't load safety ratings."
                onRetry={() => {
                  safetyVariants.refetch();
                  safety.refetch();
                }}
                busy={safetyVariants.isFetching || safety.isFetching}
              />
            ) : variantList.length === 0 || !safety.data ? (
              <Empty>No NHTSA crash test results for the {year} {title}.</Empty>
            ) : (
              <>
                {variantList.length > 1 && (
                  <select className="select select-sm" value={safetyId ?? ""} onChange={(e) => setChosenSafety(Number(e.target.value))} aria-label="Body style">
                    {variantList.map((s) => (
                      <option key={s.VehicleId} value={s.VehicleId}>
                        {s.VehicleDescription}
                      </option>
                    ))}
                  </select>
                )}
                <div className="space-y-2">
                  {[
                    ["Overall", safety.data.OverallRating],
                    ["Frontal crash", safety.data.OverallFrontCrashRating],
                    ["Side crash", safety.data.OverallSideCrashRating],
                    ["Rollover", safety.data.RolloverRating],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between border-b border-base-200 pb-1">
                      <span className={label === "Overall" ? "font-bold" : ""}>{label}</span>
                      <Stars value={value} />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="badge badge-outline">Stability control: {safety.data.NHTSAElectronicStabilityControl || "-"}</span>
                  <span className="badge badge-outline">Forward collision warning: {safety.data.NHTSAForwardCollisionWarning || "-"}</span>
                  <span className="badge badge-outline">Lane departure warning: {safety.data.NHTSALaneDepartureWarning || "-"}</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Stat label="Recalls" value={String(safety.data.RecallsCount)} />
                  <Stat label="Complaints" value={String(safety.data.ComplaintsCount)} hint="from owners" />
                  <Stat label="Investigations" value={String(safety.data.InvestigationCount)} />
                </div>
              </>
            )}
          </Section>

          {/* ขนาดตัวรถ */}
          <Section title="Dimensions" icon="📏">
            {dims.isPending ? (
              <Loading />
            ) : dims.isError ? (
              <ErrorBox message="Couldn't load dimensions." onRetry={() => dims.refetch()} busy={dims.isFetching} />
            ) : !dims.data ? (
              <Empty>No dimension data for the {year} {title}.</Empty>
            ) : (
              <>
                <p className="text-xs text-base-content/60">Measured trim: {dims.data.trim}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Stat label="Length" value={dims.data.lengthCm ? `${dims.data.lengthCm} cm` : "-"} />
                  <Stat label="Width" value={dims.data.widthCm ? `${dims.data.widthCm} cm` : "-"} />
                  <Stat label="Height" value={dims.data.heightCm ? `${dims.data.heightCm} cm` : "-"} />
                  <Stat label="Wheelbase" value={dims.data.wheelbaseCm ? `${dims.data.wheelbaseCm} cm` : "-"} />
                  <Stat label="Curb weight" value={dims.data.weightKg ? `${dims.data.weightKg.toLocaleString()} kg` : "-"} />
                </div>
              </>
            )}
          </Section>
        </div>
      </div>

      {/* ประวัติการเรียกคืนรถ */}
      <Section title={`Recalls for the ${year} ${title}`} icon="⚠️">
        {recalls.isPending ? (
          <Loading />
        ) : recalls.isError ? (
          <ErrorBox message="Couldn't load recalls." onRetry={() => recalls.refetch()} busy={recalls.isFetching} />
        ) : !recalls.data || recalls.data.length === 0 ? (
          <Empty>✅ No recalls reported for this model year.</Empty>
        ) : (
          <div className="space-y-2">
            {recalls.data.map((r) => (
              <details key={r.NHTSACampaignNumber} className="collapse collapse-arrow bg-base-200">
                <summary className="collapse-title">
                  <span className="font-semibold">{r.Component}</span>
                  <span className="block text-xs text-base-content/60">
                    {r.ReportReceivedDate} · Campaign {r.NHTSACampaignNumber}
                    {r.parkIt && <span className="badge badge-error badge-xs ml-2">Do not drive</span>}
                    {r.parkOutSide && <span className="badge badge-warning badge-xs ml-2">Park outside</span>}
                  </span>
                </summary>
                <div className="collapse-content space-y-2 text-sm">
                  <p>
                    <strong>Problem:</strong> {r.Summary}
                  </p>
                  <p>
                    <strong>Risk:</strong> {r.Consequence}
                  </p>
                  <p>
                    <strong>Fix:</strong> {r.Remedy}
                  </p>
                </div>
              </details>
            ))}
          </div>
        )}
      </Section>

      {/* ภาพรวมจาก Wikipedia */}
      {wiki.data && (
        <Section title="Overview" icon="📖">
          <p className="leading-relaxed text-base-content/80">{wiki.data.extract}</p>
          <a href={wiki.data.url} target="_blank" rel="noreferrer" className="link link-primary text-sm">
            Read more on Wikipedia →
          </a>
        </Section>
      )}
    </div>
  );
}

export default ModelPage;
