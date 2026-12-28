import {LayoutDashboard, Package, ShoppingCart, LogOut, Store} from "lucide-react";

const MENU_ITEMS = [
    {id: "dashboard", label: "Tổng quan", icon: LayoutDashboard},
    {id: "products", label: "Kho sản phẩm", icon: Package},
    {id: "orders", label: "Bán hàng và Đơn", icon: ShoppingCart},
];

export default function Layout({user, activeTab, onChangeTab, onLogout, children}) {
    const currentMenu = MENU_ITEMS.find((item) => item.id === activeTab);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar bên trái cố định */}
            <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0">
                {/* Logo thương hiệu */}
                <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800">
                    <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                        <Store className="w-5 h-5"/>
                    </div>
                    <div>
                        <p className="font-bold text-white leading-tight">SalesPro</p>
                        <p className="text-xs text-slate-400">Quản lý Bán hàng & Kho</p>
                    </div>
                </div>

                {/*    Danh sách Menu*/}
                <nav className="flex-1 p-4 space-y-1">
                    {MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onChangeTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`}
                            >
                                <Icon className="w-5 h-5"/>
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/*    Thông tin tài khoản và Đăng xuất ở đáy Sidebar */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center justify-between gap-2 bg-slate-800/70 p-3 rounded-lg">
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                                {user.username}
                            </p>
                            <span
                                className={`inline-block text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full mt-1 ${
                                    user.role === "admin"
                                        ? "bg-amber-500/20 text-amber-300"
                                        : "bg-sky-500/20 text-sky-300"
                                }`}
                            >
                                {user.role}
                            </span>
                        </div>
                        <button
                            onClick={onLogout}
                            title="Đăng xuất"
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition cursor-pointer"
                        >
                            <LogOut className="w-4 h-4"/>
                        </button>
                    </div>
                </div>
            </aside>
            {/* Cột phải: Topbar + Nội dung chính */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
                    <h1 className="text-lg font-semibold text-slate-800">
                        {currentMenu?.label}
                    </h1>
                    <span className="text-xs text-slate-500">
                        Hệ thống quản lý kho thời gian thực
                    </span>
                </header>

                <main className="flex-1 p-8 overflow-y-auto">
                    <div className="max-w-6xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}