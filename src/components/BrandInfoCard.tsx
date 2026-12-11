import { useWikiSummary } from "../hooks/useWikiSummary";
import { getBrandInfo } from "../lib/brandLogos";

interface BrandInfoCardProps {
    makeId: number;
    makeName: string;
}

// แปลงรหัสประเทศเป็นชื่อ เช่น "JP" → "Japan"
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

// ข้อมูลยี่ห้อ: ประเทศ + ปีก่อตั้ง (จากไฟล์แบรนด์) และคำอธิบายจาก Wikipedia
export default function BrandInfoCard({ makeId, makeName }: BrandInfoCardProps) {
    const brand = getBrandInfo(makeId);
    // ใช้ชื่อบทความที่จับคู่ไว้แล้ว → ได้บทความที่ถูกต้องแน่นอน (ยี่ห้อรายย่อยไม่มี → ไม่ยิง API)
    const summary = useWikiSummary(brand?.wiki ?? null);

    if (!brand) {
        return null;
    }

    return (
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 md:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold mr-2">About {makeName}</h2>
                {brand.country && <span className="badge badge-outline">🌍 {regionNames.of(brand.country) ?? brand.country}</span>}
                {brand.founded && <span className="badge badge-outline">📅 Founded {brand.founded}</span>}
                {summary.data?.description && <span className="badge badge-soft badge-primary">{summary.data.description}</span>}
            </div>

            {/* กำลังโหลด → Skeleton */}
            {summary.isLoading && (
                <div className="space-y-2">
                    <div className="skeleton h-4 w-full"></div>
                    <div className="skeleton h-4 w-11/12"></div>
                    <div className="skeleton h-4 w-3/4"></div>
                </div>
            )}

            {/* โหลดพลาด → error + Retry */}
            {summary.isError && (
                <div role="alert" className="alert alert-warning">
                    <span>Couldn't load the Wikipedia description.</span>
                    <button type="button" className="btn btn-sm" onClick={() => summary.refetch()} disabled={summary.isFetching}>
                        {summary.isFetching ? <span className="loading loading-spinner loading-xs"></span> : "Retry"}
                    </button>
                </div>
            )}

            {summary.data && (
                <>
                    <p className="leading-relaxed text-base-content/80">{summary.data.extract}</p>
                    <a href={summary.data.url} target="_blank" rel="noreferrer" className="link link-primary text-sm">
                        Read more on Wikipedia →
                    </a>
                </>
            )}
        </section>
    );
}
