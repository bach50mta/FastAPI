import {useEffect, useState} from "react";
import {Plus, Search, Pencil, Trash2, X, PackageOpen, ChevronLeft, ChevronRight} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";

const PAGE_SIZE = 6;

export default function Products({user}) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);

    // State điều khiển Modal Thêm/ Sửa
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isAdmin = user.role === "admin";

    // Hàm gọi GET/products
    async function fetchProducts() {
        setLoading(true);
        try {
            const res = await api.get("/products", {
                params: {
                    ...(search ? {search} : {}),
                    skip: page * PAGE_SIZE,
                    limit: PAGE_SIZE,
                },
            });
            setProducts(res.data);
        } catch (err) {
            toast.error("Không thể tải danh sách sản phẩm!");
        } finally {
            setLoading(false);
        }
    }

    // tự tải danh sách mỗi khi mở trangh hoặc khi ô search thay đổi
    useEffect(() => {
        fetchProducts();
    }, [search, page]);

    // Mở Modal thêm mới
    function openCreateModal() {
        setEditingProduct(null);
        setName("");
        setPrice("");
        setStock("");
        setShowModal(true);
    }

    // Mở modal sửa (điền sãn thông tin cũ)
    function openEditModal(product) {
        setEditingProduct(product);
        setName(product.name);
        setPrice(String(product.price));
        setStock(String(product.stock));
        setShowModal(true);
    }

    // Xử lý lưu (tự phân biệt thêm mới hay cập nhật)
    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {name, price: Number(price), stock: Number(stock)};
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, payload);
                toast.success(`Đã cập nhật "${name}"!`);
            } else {
                await api.post("/products", payload);
                toast.success(`Đã thêm sản phẩm "${name}"`);
            }
            setShowModal(false);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.error?.detail || "Lưu sản phẩm thất bại!");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(product) {
        if (!window.confirm(`Xác nhận xóa "${product.name}" khỏi kho?`)) return;
        try {
            await api.delete(`/products/${product.id}`);
            toast.success(`Đã xóa "${product.name}"`);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Xóa thất bại!")
        }
    }

    return (
        <div className="space-y-6">
            {/* Thanh công cụ: Tìm kiếm + Nút Thêm mới */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"/>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(0); // Quay về trang đầu khi đổi từ khóa tìm kiếm
                        }}
                        placeholder="Tìm kiếm theo tên sản phẩm..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {isAdmin && (
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer"
                    >
                        <Plus className="w-4 h-4"/>
                        <span>Thêm sản phẩm</span>
                    </button>
                )}
            </div>

            {/* Bảng dữ liệu */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400 text-sm">
                        Đang tải dữ liệu kho...
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-12 text-center space-y-2">
                        <PackageOpen className="w-10 h-10 text-slate-300 mx-auto"/>
                        <p className="text-slate-600 font-medium">Không tìm thấy sản phẩm nào</p>
                        <p className="text-xs text-slate-400">
                            Thử đổi từ khóa tìm kiếm hoặc thêm sản phẩm mới vào kho.
                        </p>
                    </div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead
                            className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-3.5">Mã SP</th>
                            <th className="px-6 py-3.5">Tên sản phẩm</th>
                            <th className="px-6 py-3.5">Đơn giá</th>
                            <th className="px-6 py-3.5">Tồn kho</th>
                            {isAdmin && <th className="px-6 py-3.5 text-right">Thao tác</th>}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50/80 transition">
                                <td className="px-6 py-4 text-slate-400 font-mono">#{p.id}</td>
                                <td className="px-6 py-4 font-medium text-slate-800">{p.name}</td>
                                <td className="px-6 py-4 font-semibold text-slate-700">
                                    {p.price.toLocaleString("vi-VN")}đ
                                </td>
                                <td className="px-6 py-4">
                    <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            p.stock === 0
                                ? "bg-slate-100 text-slate-500"
                                : p.stock <= 10
                                    ? "bg-red-50 text-red-600"
                                    : "bg-emerald-50 text-emerald-700"
                        }`}
                    >
                      {p.stock === 0 ? "Hết hàng" : `${p.stock} cái`}
                    </span>
                                </td>
                                {isAdmin && (
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => openEditModal(p)}
                                            title="Chỉnh sửa"
                                            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                                        >
                                            <Pencil className="w-4 h-4"/>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(p)}
                                            title="Xóa"
                                            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4"/>
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}

                {/* Thanh phân trang */}
                <div
                    className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-sm text-slate-600">
                    <span>Trang {page + 1}</span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage((p) => Math.max(0, p - 1))}
                            disabled={page === 0}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4"/> Trước
                        </button>
                        <button
                            onClick={() => setPage((p) => p + 1)}
                            disabled={products.length < PAGE_SIZE}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                            Sau <ChevronRight className="w-4 h-4"/>
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal Thêm / Sửa sản phẩm */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-semibold text-slate-800">
                                {editingProduct ? `Sửa sản phẩm #${editingProduct.id}` : "Thêm sản phẩm mới"}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                            >
                                <X className="w-5 h-5"/>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Tên sản phẩm
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="VD: Bàn phím cơ Keychron"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Đơn giá (VNĐ)
                                    </label>
                                    <input
                                        type="number"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        min="1"
                                        required
                                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Tồn kho
                                    </label>
                                    <input
                                        type="number"
                                        value={stock}
                                        onChange={(e) => setStock(e.target.value)}
                                        min="0"
                                        required
                                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting ? "Đang lưu..." : editingProduct ? "Lưu thay đổi" : "Thêm mới"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}