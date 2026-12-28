import {useEffect, useState} from "react";
import api from "../api";

export default function Products({user}) {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [error, setError] = useState("");

    const isAdmin = user.role === "admin";

    // Hàm gọi GET/products (có kèm từ khóa search nếu có)
    async function fetchProducts(keyword = "") {
        try {
            const res = await api.get("/products", {
                params: keyword ? {search: keyword} : {},
            });
            setProducts(res.data);
        } catch (err) {
            console.error("Lỗi tải sản phẩm:", err)
        }
    }

    // tự tải danh sách mỗi khi mở trangh hoặc khi ô search thay đổi
    useEffect(() => {
        fetchProducts(search);
    }, [search]);

    // Hàm thm sản phẩm mới (chỉ admin)
    async function handleAdd(e) {
        e.preventDefault();
        setError("");
        try {
            await api.post("/products", {
                name,
                price: number(price),
                stock: number(stock),
            });
            setName("")
            setPrice("")
            setStock("")
            fetchProducts(search); // Tải lại bảng ngay sau khi thêm
        } catch (err) {
            setError(err.response?.data?.detail || "Không thể thêm sản phẩm");
        }
    }

    // Hàm xóa sản phẩm (Chỉ admin)
    async function handleDelete(id) {
        if (!window.confirm(`Bạn chắc chắn muốn xóa sản phẩm ID = ${id}?`)) return;
        try {
            await api.delete(`/products/${id}`);
            fetchProducts(search);
        } catch (err) {
            alert(err.response?.data?.detail || "Xóa thất bại");
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Quản lý sản phẩm</h2>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm theo tên sản phẩm..."
                    className="border border-gray-300 bg-white rounded-lg px-4 py-2 w-full sm:w-72"
                />
            </div>

            {/* Form thêm sản pẩm - chỉ hiện khi là admin */}
            {isAdmin && (
                <form
                    onSubmit={handleAdd}
                    className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-3"
                >
                    <h3 className="font-semibold text-gray-700">Thêm sản phẩm mới</h3>
                    {error && <p className="text-red-600 text-sm">{error}</p>}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tên sản phẩm"
                            required
                            className="border border-gray-300 rounded-lg px-3 py-2"
                        />
                        <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="Giá (VNĐ)"
                            min="1"
                            required
                            className="border border-gray-300 rounded-lg px-3 py-2"
                        />
                        <input
                            type="number"
                            value={stock}
                            onChange={(e) => setStock(e.target.value)}
                            placeholder="Tồn kho"
                            min="0"
                            required
                            className="border border-gray-300 rounded-lg px-3 py-2"
                        />
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium cursor-pointer"
                        >
                            + Thêm mới
                        </button>
                    </div>
                </form>
            )}

            {/* Bảng danh sách sản phẩm */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-600 text-sm">
                    <tr>
                        <th className="p-4">ID</th>
                        <th className="p-4">Tên sản phẩm</th>
                        <th className="p-4">Giá</th>
                        <th className="p-4">Tồn kho</th>
                        {isAdmin && <th className="p-4 text-right">Thao tác</th>}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                            <td className="p-4 text-gray-500">#{p.id}</td>
                            <td className="p-4 font-medium text-gray-800">{p.name}</td>
                            <td className="p-4">{p.price.toLocaleString("vi-VN")}đ</td>
                            <td className="p-4">
                  <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          p.stock <= 10
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                      }`}
                  >
                    {p.stock}
                  </span>
                            </td>
                            {isAdmin && (
                                <td className="p-4 text-right">
                                    <button
                                        onClick={() => handleDelete(p.id)}
                                        className="text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer"
                                    >
                                        Xóa
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}