import React from 'react';
import { HashRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import KYCPage from './pages/kyc/KYCPage';
import Sidebar from './components/layout/Sidebar';
import DashboardHome from './pages/dashboard/DashboardHome';
import FleetManagement from './pages/fleet/FleetManagement';
import InventoryPage from './pages/inventory/InventoryPage';
import RTDDashboard from './pages/rtd/RTDDashboard';
import ReportsPage from './pages/reports/ReportsPage';
import InboundPage from './pages/inbound/InboundPage';
import SettingsPage from './pages/settings/SettingsPage';
import LiveTrackingPage from './pages/tracking/LiveTrackingPage';
import DriverLogin from './mobile/DriverLogin';
import DriverHome from './mobile/DriverHome';
import logo from './assets/logo.png';
import TitleBar from './components/layout/TitleBar';

// Header Component
const Header = () => (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <img src={logo} alt="FastFare Logo" className="w-10 h-10 object-contain" />
                <span className="font-bold text-gray-800">FastFare</span>
            </div>
            <div className="relative ml-8">
                <input
                    type="text"
                    placeholder="Search SKU, Order #, or Location..."
                    className="w-80 pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Alex Morgan</span>
            <span className="text-xs text-gray-400">Logistics Manager</span>
            <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-medium">
                AM
            </div>
        </div>
    </header>
);

// Layout for Dashboard pages (Sidebar + Content)
const DashboardLayout = () => (
    <div className="flex flex-col h-screen bg-gray-50 font-sans overflow-hidden">
        <TitleBar />
        <Header />
        <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-auto p-8">
                <Outlet />
            </main>
        </div>
    </div>
);

function App() {
    return (
        <Router>
            <Routes>
                {/* Public / Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/kyc" element={<KYCPage />} />

                {/* Mobile Driver Routes */}
                <Route path="/mobile/login" element={<DriverLogin />} />
                <Route path="/mobile/home" element={<DriverHome />} />

                {/* Dashboard Routes */}
                <Route path="/" element={<DashboardLayout />}>
                    <Route index element={<DashboardHome />} />
                    <Route path="fleet" element={<FleetManagement />} />
                    <Route path="inventory" element={<InventoryPage />} />
                    <Route path="rtd" element={<RTDDashboard />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="inbound" element={<InboundPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="tracking" element={<LiveTrackingPage />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;
