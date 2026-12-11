import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { router } from "./router";
import { queryClient } from "./lib/queryClient";
import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        {/* ครอบทั้งแอป → ทุกหน้าใช้ useQuery ได้และแชร์ cache เดียวกัน */}
        <QueryClientProvider client={queryClient}>
            {/* เปิดระบบ Router ตามที่กำหนดใน router/index.tsx */}
            <RouterProvider router={router} />
            {/* ปุ่มดู cache ของ TanStack Query (ใช้ตอน demo) */}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    </StrictMode>,
);
