import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { Loader2, Download, ArrowLeft, TrendingUp, Package, Truck, CheckCircle, Calendar } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const ReportsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');

    const inventoryByCategory = [
        { name: 'Electronics', value: 450000 },
        { name: 'Apparel', value: 280000 },
        { name: 'Cold Chain', value: 150000 },
        { name: 'Office', value: 95000 },
    ];

    const vehiclesByType = [
        { name: 'Trucks', value: 12 },
        { name: 'Vans', value: 8 },
        { name: 'Pickups', value: 5 },
    ];

    const weeklyTrend = [
        { day: 'Mon', orders: 45, shipments: 38 },
        { day: 'Tue', orders: 52, shipments: 45 },
        { day: 'Wed', orders: 48, shipments: 42 },
        { day: 'Thu', orders: 61, shipments: 55 },
        { day: 'Fri', orders: 55, shipments: 48 },
    ];

    useEffect(() => { setTimeout(() => setLoading(false), 500); }, []);

    const handleExport = () => {
        // 1. Prepare Data
        const date = new Date().toLocaleDateString();
        const metrics = [
            { label: 'Total SKUs', value: '8,547', trend: '+12%' },
            { label: 'Fleet Size', value: '25', trend: '+5%' },
            { label: 'Trips', value: '201', trend: '+18%' },
            { label: 'Return Rate', value: '1.5%', trend: '-3%' },
        ];

        // 2. Build CSV Content
        let csvContent = `FastFare WMS Report - Generated on ${date}\n\n`;

        csvContent += `--- Key Metrics ---\nMetric,Value,Trend\n`;
        metrics.forEach(m => csvContent += `${m.label},"${m.value}",${m.trend}\n`);

        csvContent += `\n--- Weekly Activity ---\nDay,Orders,Shipments\n`;
        weeklyTrend.forEach(d => csvContent += `${d.day},${d.orders},${d.shipments}\n`);

        csvContent += `\n--- Inventory Value by Category ---\nCategory,Value (INR)\n`;
        inventoryByCategory.forEach(c => csvContent += `${c.name},${c.value}\n`);

        csvContent += `\n--- Fleet Composition ---\nType,Count\n`;
        vehiclesByType.forEach(v => csvContent += `${v.name},${v.value}\n`);

        // 3. Trigger Download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `fastfare_report_${date.replace(/\//g, '-')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setSuccessMsg('Report exported successfully');
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;

    return (
        <div className="space-y-6 animate-[slideIn_300ms_ease-out]">
            {successMsg && <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 toast-enter"><CheckCircle size={20} />{successMsg}</div>}

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><ArrowLeft size={20} className="text-gray-600" /></button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
                        <p className="text-gray-500 text-sm">Operational insights and metrics</p>
                    </div>
                </div>
                <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-lg"><Download size={18} /> Export CSV</button>
            </div>

            <div className="grid grid-cols-4 gap-4">
                {[
                    { icon: Package, label: 'Total SKUs', value: '8,547', trend: '+12%' },
                    { icon: Truck, label: 'Fleet Size', value: '25', trend: '+5%' },
                    { icon: TrendingUp, label: 'Trips', value: '201', trend: '+18%' },
                    { icon: Calendar, label: 'Return Rate', value: '1.5%', trend: '-3%' },
                ].map((card, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 card-hover cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <card.icon size={20} className="text-blue-500" />
                            <span className={`text-xs px-2 py-0.5 rounded ${card.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{card.trend}</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                        <p className="text-sm text-gray-500">{card.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis dataKey="day" stroke="#6B7280" fontSize={12} />
                                <YAxis stroke="#6B7280" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E5E7EB', borderRadius: '8px' }} />
                                <Legend />
                                <Area type="monotone" dataKey="orders" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
                                <Area type="monotone" dataKey="shipments" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Inventory by Category</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={inventoryByCategory} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis type="number" stroke="#6B7280" fontSize={12} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                                <YAxis type="category" dataKey="name" stroke="#6B7280" fontSize={12} width={80} />
                                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E5E7EB', borderRadius: '8px' }} formatter={(v: any) => [`₹${v.toLocaleString()}`, 'Value']} />
                                <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Fleet Composition</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={vehiclesByType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                    {vehiclesByType.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#E5E7EB', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Insights</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Total Categories', value: '5' },
                            { label: 'Fleet Size', value: '25' },
                            { label: 'Total Trips', value: '201' },
                            { label: 'Success Rate', value: '98.5%', color: 'text-emerald-600' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">{item.label}</span>
                                <span className={`text-lg font-bold ${item.color || 'text-gray-800'}`}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage;
