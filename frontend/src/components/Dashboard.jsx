import {useEffect, useState} from "react";
import api from "../api";

export default function Dashboard() {
    const [stats, setStats] = useState(null)

    // Tự dộng gọi GET/dashboard/stats đúng 1 lần khi mở Dashboard
    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await api.get("/dashboard/stats");
                setStats(res.data);
            } catch (error) {
                console.log("Lỗi tải thống kê:", error);
            }
        }

        fetchStats();
    }, []);

    if (!stats) {
        return <p className="text-gray-500">Đang tải số liệu thống kê...</p>
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Tổng quan cửa hàng</h2>

            {/* Lưới 4 thẻ thống kê tự co giãn (1 cột trên điện thoại, 4 cột trên máy tính) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Tổng sản phẩm</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                        {stats.total_products}
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Tổng đơn hàng</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                        {stats.total_orders}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Tổng doanh thu</p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">
                        {stats.total_revenue.toLocaleString("vi-VN")}đ
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Sắp hết hàng (&le; 10)</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">
                        {stats.low_stock_products}
                    </p>
                </div>
            </div>
        </div>
    )
}