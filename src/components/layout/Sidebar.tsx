import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Truck, RotateCcw, LogOut, Settings, FileText, Container, MapPin } from 'lucide-react';

const MENU_ITEMS = [
    { icon: LayoutDashboard, label: 'Overview', path: '/' },
    { icon: MapPin, label: 'Live Tracking', path: '/tracking' },
    { icon: Package, label: 'Inventory', path: '/inventory' },
    { icon: Container, label: 'Inbound / Receiving', path: '/inbound' },
    { icon: Truck, label: 'Fleet Management', path: '/fleet' },
    { icon: RotateCcw, label: 'Returns (RTD)', path: '/rtd' },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: Settings, label: 'Settings', path: '/settings' },
];

const Sidebar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1">
                {MENU_ITEMS.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                            ${isActive
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'}
                        `}
                    >
                        <item.icon size={18} />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
