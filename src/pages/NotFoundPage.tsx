import { Link } from "react-router";

export default function NotFoundPage() {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
            <h1 className="text-6xl font-bold">404</h1>
            <p>ไม่พบหน้าที่คุณต้องการ</p>
            <Link to="/" className="btn btn-primary">
                กลับหน้าแรก
            </Link>
        </div>
    );
}
