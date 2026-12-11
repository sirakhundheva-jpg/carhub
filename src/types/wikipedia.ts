// ข้อมูลที่ Wikipedia API ส่งกลับมา (เฉพาะส่วนที่ใช้หารูป)
export interface WikiPage {
    title: string;
    missing?: boolean; // ไม่มีหน้านี้ใน Wikipedia
    pageprops?: {
        disambiguation?: string; // หน้ารวมความหมาย (ไม่ใช่หน้ารถ)
    };
    description?: string; // คำอธิบายสั้น เช่น "Japanese automotive manufacturer"
    extract?: string; // ย่อหน้าแรกของบทความ (ข้อความล้วน)
    fullurl?: string; // ลิงก์ไปหน้าบทความ
    thumbnail?: {
        source: string; // ลิงก์รูป
        width: number;
        height: number;
    };
}

// ชื่อที่ Wikipedia เปลี่ยนให้ เช่น "Honda del Sol" → "Honda CR-X del Sol"
export interface WikiTitleChange {
    from: string;
    to: string;
}

export interface WikiQueryResponse {
    query?: {
        normalized?: WikiTitleChange[];
        redirects?: WikiTitleChange[];
        pages: WikiPage[];
    };
}

// ผลลัพธ์: ชื่อที่ขอ → ลิงก์รูป
export type WikiImageMap = Record<string, string>;

// สรุปบทความ 1 หน้า (ใช้ในหน้า Detail)
export interface WikiSummary {
    title: string;
    description: string | null;
    extract: string;
    url: string;
    image: string | null;
}
