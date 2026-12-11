import { createBrowserRouter } from "react-router";
import RootLayout from "../layouts/RootLayout";
import ItemsPage from "../pages/ItemsPage";
import DetailPage from "../pages/DetailPage";
import ModelPage from "../pages/ModelPage";
import CollectionPage from "../pages/CollectionPage";
import AboutPage from "../pages/AboutPage";
import VinDecoderPage from "../pages/VinDecoderPage";
import NotFoundPage from "../pages/NotFoundPage";

// กำหนดว่า URL ไหน → แสดงหน้าไหน
export const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLayout />, // โครงหน้าหลัก (Navbar + footer) ครอบทุกหน้า
        errorElement: <NotFoundPage />,
        // หน้าลูก จะไปแสดงตรง <Outlet /> ใน RootLayout
        children: [
            { index: true, element: <ItemsPage /> }, // index = หน้าแรก "/"
            { path: "makes/:id", element: <DetailPage /> }, // :id = Dynamic Route อ่านด้วย useParams
            { path: "makes/:id/models/:model", element: <ModelPage /> }, // หน้ารุ่นรถ: ข้อมูลสำหรับคนจะซื้อรถ
            { path: "collection", element: <CollectionPage /> },
            { path: "vin", element: <VinDecoderPage /> },
            { path: "about", element: <AboutPage /> },
            { path: "*", element: <NotFoundPage /> }, // * = URL ที่ไม่ตรงกับหน้าไหนเลย
        ],
    },
]);
