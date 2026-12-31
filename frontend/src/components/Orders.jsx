import {useEffect, useState} from "react";
import api from "../api";
import {toast} from "react-hot-toast";
import { ShoppingCart, Receipt, Clock } from "lucide-react";

export default function Orders() {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    //State cho form tạo đơn
    const [productId, setProductId] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [submitting, setSubmitting] = useState(false);


    async function fetchData() {
        setLoading(true);
        try {
            // Gọi song song 2 API cùng lúc bằng Promise.all cho nhanh!
            const [prodRes, orderRes] = await Promise.all([
                api.get("/products", {params: {limit: 100}}),
                api.get("/orders"),
            ]);
            setProducts(prodRes.data);
            // đảo ngược để đơn mới nhất hiện lên đầu bảng
            setOrders([...orderRes.data].reverse());
        } catch (err) {
            toast.error("Không thể tải dữ liệu bán hàng!");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    // Tìm sản phẩm đang chọn để hiển thị tồn kho và tạm tính
    const selectedProduct = products.find((p) => p.id === Number(productId));
    const estimatedTotal = selectedProduct ? selectedProduct.price * Number(quantity || 0) : 0;

    // Tra tên sản phẩm theo ID cho bảng lịch sử đơn hàng
    function getProductName(id) {
        const found = products.find((p) => p.id === id);
        return found ? found.name : `Sản phẩm #${id}`;
    }

    async function handleCreateOrder(e) {
        e.preventDefault();
        if (!productId) {
            toast.error("Vui lòng chọn sản phẩm!");
            return;
        }
        setSubmitting(true);
        try {
            await api.post("/orders", {
                product_id: Number(productId),
                quantity: Number(quantity),
            });
            toast.success("Tạo đơn hàng thành công!");
            setQuantity(1);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Tạo đơn hàng thất bai!");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cột trái: Quầy tạo đơn hàng nhanh (1/3 màn hình) */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <ShoppingCart className="w-5 h-5"/>
                    </div>
                    <div>
                        <h2 className="font-semibold text-slate-800">Tạo đơn bán hàng</h2>
                        <p className="text-xs text-slate-400">Tồn kho sẽ tự động trừ sau khi bán</p>
                    </div>
                </div>

                <form onSubmit={handleCreateOrder} className="mt-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Chọn sản phẩm
                        </label>
                        <select
                            value={productId}
                            onChange={(e) => setProductId(e.target.value)}
                            required
                            className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Chọn sản phẩm trong kho --</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id} disabled={p.stock === 0}>
                                    {p.name} — {p.price.toLocaleString("vi-VN")}đ (Còn: {p.stock})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Số lượng mua
                        </label>
                        <input
                            type="number"
                            min="1"
                            max={selectedProduct ? selectedProduct.stock : undefined}
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                            className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {selectedProduct && (
                            <p className="text-xs text-slate-500 mt-1">
                                Tồn kho hiện có: <b className="text-slate-700">{selectedProduct.stock}</b> cái
                            </p>
                        )}
                    </div>

                    {/* Hộp Tạm tính */}
                    <div
                        className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between">
                        <span className="text-sm text-slate-600">Tạm tính:</span>
                        <span className="text-xl font-bold text-blue-600">
                            {estimatedTotal.toLocaleString("vi-VN")}đ
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !productId}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 transition cursor-pointer disabled:cursor-not-allowed"
                    >
                        {submitting ? "Đang xử lý..." : "Xác nhận tạo đơn"}
                    </button>
                </form>
            </div>

            {/* Cột phải: Bảng Lịch sử đơn hàng (2/3 màn hình) */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-slate-500"/>
                        <h2 className="font-semibold text-slate-800">Lịch sử đơn hàng</h2>
                    </div>
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                        {orders.length} đơn
                    </span>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-400 text-sm">
                        Đang tải lịch sử đơn hàng...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="p-12 text-center space-y-2">
                        <Receipt className="w-10 h-10 text-slate-300 mx-auto"/>
                        <p className="text-slate-600 font-medium">Chưa có đơn hàng nào</p>
                        <p className="text-xs text-slate-400">
                            Hãy chọn sản phẩm ở khung bên trái để tạo đơn hàng đầu tiên.
                        </p>
                    </div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead
                            className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-3.5">Mã đơn</th>
                            <th className="px-6 py-3.5">Sản phẩm</th>
                            <th className="px-6 py-3.5">SL</th>
                            <th className="px-6 py-3.5">Thành tiền</th>
                            <th className="px-6 py-3.5">Thời gian</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                        {orders.map((o) => (
                            <tr key={o.id} className="hover:bg-slate-50/80 transition">
                                <td className="px-6 py-4 font-mono text-slate-400">#{o.id}</td>
                                <td className="px-6 py-4 font-medium text-slate-800">
                                    {getProductName(o.product_id)}
                                </td>
                                <td className="px-6 py-4">
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-semibold text-xs">
                                      x{o.quantity}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-semibold text-emerald-600">
                                    {o.total_price.toLocaleString("vi-VN")}đ
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5"/>
                                        {new Date(o.created_at).toLocaleString("vi-VN")}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}