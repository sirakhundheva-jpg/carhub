import { Outlet } from "react-router";
import Navbar from "../components/Navbar";

// โครงหน้าที่ใช้ร่วมกันทุกหน้า: Navbar ด้านบน, เนื้อหาตรงกลาง, footer ด้านล่าง
export default function RootLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-base-200">
            <Navbar />
            <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6">
                {/* Outlet = ช่องว่างที่หน้าลูก (Items, Detail, ...) จะมาแสดง */}
                <Outlet />
            </main>
            <footer className="footer footer-center p-4 text-sm text-base-content/70">
                <p>
                    Data from{" "}
                    <a href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noreferrer" className="link">
                        NHTSA vPIC API
                    </a>
                </p>
            </footer>
        </div>
    );
}
