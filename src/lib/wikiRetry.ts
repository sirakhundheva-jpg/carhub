// ตั้งค่าการลองใหม่สำหรับ Wikipedia: ถ้าโดนจำกัดความถี่ (429) ให้รอ 5 วินาทีแล้วลองใหม่ ไม่เกิน 2 ครั้ง
export const WIKI_QUERY_OPTIONS = {
    staleTime: 1000 * 60 * 60 * 24, // ข้อมูลจาก Wikipedia แทบไม่เปลี่ยน → cache 1 วัน
    retry: 2,
    retryDelay: 5000,
};
