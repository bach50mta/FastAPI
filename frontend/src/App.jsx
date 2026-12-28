import {useState, useEffect} from 'react'
import {Toaster, toast} from "react-hot-toast"
import api from './api'
import Dashboard from './components/Dashboard'
import Products from './components/Products'
import Layout from "./components/Layout";

export default function App() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [user, setUser] = useState(null)
    const [tab, setTab] = useState("dashboard")

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            api.get("/auth/me")
                .then((res) => setUser(res.data))
                .catch(() => localStorage.removeItem("token"));
        }
    }, []);

    // 2. Hàm chạy khi bấm nút đăng nhập
    async function handleLogin(e) {
        e.preventDefault(); //Chặn trình duệt tải lại trang
        setError("");

        try {
            // Đóng gói d liệu dạng Form giống Swagger UI gửi lên /auth/login
            const form = new URLSearchParams();
            form.append("username", username);
            form.append("password", password);

            // Gọi FastAPI lấy JWT token rồi cất vào trình duyệt
            const res = await api.post("/auth/login", form);
            localStorage.setItem("token", res.data.access_token);

            // GỌi GET/auth/me để lấy thông tin user (id, username, role)
            const me = await api.get("/auth/me");
            setUser(me.data);
            toast.success("Đăng nhập thành công!");
        } catch (err) {
            setError(err.response?.data?.detail || "Đăng nhập thất bại!");
        }
    }

    // 3. Hàm chạy khi bấm nút "Đăng XUất"
    function handleLogout() {
        localStorage.removeItem("token");
        setUser(null);
        setUsername("");
        setPassword("");
    }

    // 4. Giao diện khi đã đăng nhập
    if (user) {
        return (
                <>
                    <Toaster position="top-right"/>
                    <Layout
                        user={user}
                        activeTab={tab}
                        onChangeTab={setTab}
                        onLogout={handleLogout}
                    >
                        {tab === "dashboard" && <Dashboard/>}
                        {tab === "products" && <Products user={user}/>}
                        {tab === "orders" && (
                            <p className="text-slate-500">Màn hình Bán hàng & Đơn (làm ở bước tiếp theo!)</p>
                        )}
                    </Layout>
                </>
        );
    }

    // 5. Giao diện khi chưa đăng nhập (Form login)
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <form
                onSubmit={handleLogin}
                className="bg-white p-8 rounded-xl shadow-md w-full max-w-md space-y-4"
            >
                <h1 className="text-2xl font-bold text-gray-800 text-center">
                    Quản Lý Bán Hàng và Kho
                </h1>
                {error && (
                    <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
                        {error}
                    </p>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên đăng nhập
                    </label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        placeholder="Nhập username..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mật khẩu
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        placeholder="Nhập mật khẩu..."
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium cursor-pointer"
                >
                    Đăng nhập
                </button>

            </form>
        </div>
    );

}

