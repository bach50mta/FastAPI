import {useState, useEffect} from 'react'
import api from './api'
import Dashboard from './components/Dashboard'
import Products from './components/Products'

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
            <div className="min-h-screen bg-gray-100">
                <nav className="flex gap-2">
                    <button
                        onClick={() => setTab("dashboard")}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                            tab === "dashboard" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                        Tổng quan
                    </button>
                    <button
                        onClick={() => setTab("products")}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                            tab === "products" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                        Sản phẩm
                    </button>
                </nav>
                <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-blue-600">Quản Lý Bán Hàng & Kho</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">
                            Xin chào, <b>{user.username}</b>
                        </span>
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                            Đăng xuất
                        </button>
                    </div>
                </header>

                <main className="max-w-5xl mx-auto p-6">
                    {tab === "dashboard" && <Dashboard />}
                    {tab === "products" && <Products user={user} />}
                </main>
            </div>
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

