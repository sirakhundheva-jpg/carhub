import { useQuery } from "@tanstack/react-query";
import { fetchWikiSummary } from "../api/wikipedia";
import { WIKI_QUERY_OPTIONS } from "../lib/wikiRetry";

// hook ดึงสรุปบทความ Wikipedia (title = null → ยังไม่ยิง API เช่นตอนยังไม่ได้กดเลือกรุ่น)
export function useWikiSummary(title: string | null) {
    return useQuery({
        queryKey: ["wiki", "summary", title],
        queryFn: () => fetchWikiSummary(title ?? ""),
        enabled: title !== null,
        ...WIKI_QUERY_OPTIONS,
    });
}
