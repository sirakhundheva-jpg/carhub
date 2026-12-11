import type { WikiImageMap, WikiQueryResponse, WikiSummary, WikiTitleChange } from "../types/wikipedia";

const WIKI_URL = "https://en.wikipedia.org/w/api.php";

// Wikipedia รับได้สูงสุด 50 ชื่อต่อครั้ง
export const WIKI_BATCH_SIZE = 50;

// ตามชื่อที่ Wikipedia เปลี่ยนให้ จนได้ชื่อหน้าจริง
function resolveTitle(title: string, changes: WikiTitleChange[]): string {
    let current = title;
    for (const change of changes) {
        if (change.from === current) {
            current = change.to;
        }
    }
    return current;
}

// ตัวช่วยกลาง: ยิง Wikipedia API แล้วคืนส่วน query
async function getWikiQuery(params: URLSearchParams): Promise<WikiQueryResponse["query"]> {
    const res = await fetch(`${WIKI_URL}?${params}`);
    if (!res.ok) {
        // 429 = เรียกถี่เกินไป → TanStack Query จะรอแล้วลองใหม่ (ตั้งไว้ใน hook)
        throw new Error(`Wikipedia request failed: ${res.status}`);
    }
    const data = (await res.json()) as WikiQueryResponse;
    return data.query;
}

// ขอรูปจาก Wikipedia ทีละหลายชื่อในครั้งเดียว เช่น ["Toyota Camry", "Toyota Corolla"]
export async function fetchWikiImages(titles: string[]): Promise<WikiImageMap> {
    const params = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        prop: "pageimages|pageprops",
        ppprop: "disambiguation",
        piprop: "thumbnail",
        pithumbsize: "500",
        redirects: "1",
        origin: "*", // อนุญาตให้เรียกจาก browser (CORS)
        titles: titles.join("|"),
    });
    const query = await getWikiQuery(params);
    if (!query) {
        return {};
    }

    // เก็บเฉพาะหน้าที่มีรูป, ไม่ใช่หน้ารวมความหมาย, และไม่ใช่ไฟล์ .svg (มักเป็นโลโก้)
    const imageByPage = new Map<string, string>();
    for (const page of query.pages) {
        const src = page.thumbnail?.source;
        if (src && !page.pageprops?.disambiguation && !src.includes(".svg")) {
            imageByPage.set(page.title, src);
        }
    }

    // จับคู่ชื่อที่เราขอ → รูป (ผ่านชื่อที่ถูกเปลี่ยนแล้ว)
    const changes = [...(query.normalized ?? []), ...(query.redirects ?? [])];
    const result: WikiImageMap = {};
    for (const title of titles) {
        const image = imageByPage.get(resolveTitle(title, changes));
        if (image) {
            result[title] = image;
        }
    }
    return result;
}

// ดึงสรุปบทความ 1 หน้า: คำอธิบายสั้น + ย่อหน้าแรก + รูป + ลิงก์ (ไม่เจอ/เป็นหน้ารวมความหมาย → null)
export async function fetchWikiSummary(title: string): Promise<WikiSummary | null> {
    const params = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        prop: "extracts|description|info|pageimages|pageprops",
        exintro: "1",
        explaintext: "1",
        exsentences: "4",
        inprop: "url",
        piprop: "thumbnail",
        pithumbsize: "800",
        ppprop: "disambiguation",
        redirects: "1",
        origin: "*",
        titles: title,
    });
    const page = (await getWikiQuery(params))?.pages[0];
    if (!page || page.missing || page.pageprops?.disambiguation || !page.extract) {
        return null;
    }
    const image = page.thumbnail?.source;
    return {
        title: page.title,
        description: page.description ?? null,
        extract: page.extract,
        url: page.fullurl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
        image: image && !image.includes(".svg") ? image : null,
    };
}
