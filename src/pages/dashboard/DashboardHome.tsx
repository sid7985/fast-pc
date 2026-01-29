import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Package, RotateCcw, Activity, Users, Navigation, AlertTriangle, Clock, ArrowUp, ArrowDown } from 'lucide-react';
import api from '../../lib/api';

const StatCard = ({ title, value, subtext, icon: Icon, trend, trendUp }: any) => (
    <div className="bg-white border border-gray-200 p-6 rounded-xl hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-gray-800 mb-2">{value}</h3>
                <div className="flex items-center gap-2">
                    {trend && (
                        <span className={`flex items-center text-xs font-medium ${trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
                            {trendUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {trend}
                        </span>
                    )}
                    <p className="text-xs text-gray-400">{subtext}</p>
                </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-500">
                <Icon size={24} />
            </div>
        </div>
    </div>
);

const DashboardHome = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchStats = async () => {
        setLoading(true);
        setError(false);
        try {
            const res = await api.get('/stats');
            setStats(res.data);
        } catch (err) {
            console.error("Failed to fetch stats");
            setError(true);
            // Demo data for preview
            setStats({
                fleet: { active: 24, utilization: 87 },
                operations: { activeTrips: 12, pendingReturns: 8 },
                inventory: { lowStock: 15 }
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Dashboard Overview</h2>
                <p className="text-gray-500 mt-1">Welcome back, Warehouse Manager.</p>
            </div>

            {loading ? (
                <div className="text-gray-400">Loading dashboard...</div>
            ) : error ? (
                <div className="bg-white border border-amber-200 rounded-xl p-8 text-center">
                    <AlertTriangle className="mx-auto mb-4 text-amber-500" size={32} />
                    <p className="text-amber-600 mb-4">Using demo data - server connection issue</p>
                    <button
                        onClick={fetchStats}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                    >
                        Retry Connection
                    </button>
                </div>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Active Fleet"
                    value={stats?.fleet?.active || 0}
                    trend="+12%"
                    trendUp={true}
                    subtext={`${stats?.fleet?.utilization || 0}% utilization`}
                    icon={Truck}
                />
                <StatCard
                    title="Active Trips"
                    value={stats?.operations?.activeTrips || 0}
                    trend="+8%"
                    trendUp={true}
                    subtext="Currently in transit"
                    icon={Navigation}
                />
                <StatCard
                    title="Low Stock Items"
                    value={stats?.inventory?.lowStock || 0}
                    trend="-5%"
                    trendUp={false}
                    subtext="Requires reordering"
                    icon={Package}
                />
                <StatCard
                    title="Pending Returns"
                    value={stats?.operations?.pendingReturns || 0}
                    subtext="RTD cases to resolve"
                    icon={RotateCcw}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity Feed */}
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                        {[
                            { text: 'Trip dispatched to Zone B', time: '2 hours ago', icon: Truck },
                            { text: 'New inventory received - 150 units', time: '4 hours ago', icon: Package },
                            { text: 'RTD processed for Order #4521', time: '5 hours ago', icon: RotateCcw },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                    <item.icon size={18} />
                                </div>
                                <div className="flex-1">
                                    <div className="text-sm text-gray-800 font-medium">{item.text}</div>
                                    <div className="text-xs text-gray-400 flex items-center gap-1">
                                        <Clock size={10} />
                                        {item.time}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => navigate('/fleet?action=dispatch')}
                            className="w-full text-left px-4 py-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors text-sm font-medium"
                        >
                            + Dispatch New Vehicle
                        </button>
                        <button
                            onClick={() => navigate('/inventory?action=add')}
                            className="w-full text-left px-4 py-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors text-sm font-medium"
                        >
                            + Add Inventory Stock
                        </button>
                        <button
                            onClick={() => navigate('/rtd', { state: { action: 'resolve' } })}
                            className="w-full text-left px-4 py-3 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors text-sm font-medium"
                        >
                            ! Report Issue
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
