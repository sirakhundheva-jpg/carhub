import { useQueries } from "@tanstack/react-query";
import { WIKI_BATCH_SIZE, fetchWikiImages } from "../api/wikipedia";
import { WIKI_QUERY_OPTIONS } from "../lib/wikiRetry";
import type { WikiImageMap } from "../types/wikipedia";

// hook หารูปรถหลายรุ่นจาก Wikipedia (แบ่งยิงครั้งละ 50 ชื่อ)
export function useModelPhotos(titles: string[]) {
    const chunks: string[][] = [];
    for (let i = 0; i < titles.length; i += WIKI_BATCH_SIZE) {
        chunks.push(titles.slice(i, i + WIKI_BATCH_SIZE));
    }

    // useQueries = useQuery หลายตัวพร้อมกัน (1 ตัวต่อ 1 กลุ่มชื่อ)
    const results = useQueries({
        queries: chunks.map((chunk) => ({
            queryKey: ["wiki", "images", chunk],
            queryFn: () => fetchWikiImages(chunk),
            ...WIKI_QUERY_OPTIONS,
        })),
    });

    // รวมผลทุกกลุ่มเป็นก้อนเดียว
    const photos: WikiImageMap = {};
    for (const r of results) {
        Object.assign(photos, r.data ?? {});
    }

    return {
        photos,
        isLoading: results.some((r) => r.isPending),
    };
}
