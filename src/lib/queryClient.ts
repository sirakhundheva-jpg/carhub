import { QueryClient } from "@tanstack/react-query";

// ตั้งค่ากลางของ TanStack Query (ทุก query ใช้ค่านี้ ถ้าไม่ได้ตั้งเอง)
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // ข้อมูลถือว่า "สด" 5 นาที → ไม่โหลดซ้ำ
            gcTime: 1000 * 60 * 30, // ไม่มีใครใช้ cache นาน 30 นาที → ลบทิ้ง
            retry: 1, // โหลดพลาด → ลองใหม่ให้เอง 1 ครั้ง
            refetchOnWindowFocus: false, // สลับแท็บกลับมา ไม่ต้องโหลดใหม่
        },
    },
});
