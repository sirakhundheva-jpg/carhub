import type { WikiImageMap, WikiQueryResponse, WikiTitleChange } from "../types/wikipedia";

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
    const res = await fetch(`${WIKI_URL}?${params}`);
    if (!res.ok) {
        throw new Error(`Wikipedia request failed: ${res.status}`);
    }
    const data = (await res.json()) as WikiQueryResponse;
    const query = data.query;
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
