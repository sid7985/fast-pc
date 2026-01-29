import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    Package, Search, Plus, Filter, AlertTriangle, Download, Box, Truck,
    MapPin, BarChart3, Tag, Printer, ArrowRightLeft, ClipboardCheck,
    ChevronLeft, ChevronRight, Warehouse, Clock, CheckCircle2, X,
    Loader2, Check, Save
} from 'lucide-react';
import api from '../../lib/api';

// Zone data
const ZONES = [
    { id: 'all', name: 'Main Warehouse', icon: Warehouse, count: 'All', active: true },
    { id: 'A', name: 'Zone A (Electronics)', icon: MapPin },
    { id: 'B', name: 'Zone B (Apparel)', icon: MapPin },
    { id: 'C', name: 'Zone C (Cold Chain)', icon: MapPin },
    { id: 'Q', name: 'Quarantine Area', icon: AlertTriangle, count: 4 },
];

const CATEGORIES = ['Audio', 'Wearables', 'Photography', 'Accessories', 'Office', 'Electronics'];

// Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-auto">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

// Sample fulfillment queue
const INITIAL_FULFILLMENT = [
    { id: 'ORD-4492', items: 3, location: 'Zone A • Bin 12, 14, 02', priority: 'HIGH PRIORITY', status: 'pending' },
    { id: 'ORD-4485', items: 1, location: 'Zone B • Rack 5', priority: null, status: 'pending' },
    { id: 'ORD-4593', items: 5, location: 'Zone A & C • Mixed', priority: null, status: 'pending' },
];

const InventoryPage = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedZone, setSelectedZone] = useState('all');
    const [stats, setStats] = useState({ totalSKUs: 0, lowStock: 0, pendingOrders: 0, utilization: 68 });
    const [fulfillmentQueue, setFulfillmentQueue] = useState(INITIAL_FULFILLMENT);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    // Selection State
    const [selectedItems, setSelectedItems] = useState<string[]>([]);

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showReceiveModal, setShowReceiveModal] = useState(false);
    const [showMoveModal, setShowMoveModal] = useState(false);
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [showAuditModal, setShowAuditModal] = useState(false);
    const [showPickingModal, setShowPickingModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [actionSuccess, setActionSuccess] = useState('');

    // Filter states
    const [filterCategory, setFilterCategory] = useState('');
    const [filterLowStock, setFilterLowStock] = useState(false);

    // Form states
    const [newItem, setNewItem] = useState({ name: '', sku: '', category: 'Audio', stock: 0, zone: 'A', bin: '' });
    const [receiveData, setReceiveData] = useState({ sku: '', quantity: 0, zone: 'A', bin: '' });
    const [moveData, setMoveData] = useState({ sku: '', fromZone: 'A', toZone: 'B', quantity: 0 });
    const [auditData, setAuditData] = useState({ zone: 'A', notes: '' });

    // Demo data
    const demoItems = [
        { _id: '1', name: 'Wireless Headphones Pro', sku: 'WH-2024-X', category: 'Audio', stock: { available: 5 }, location: { zone: 'A', bin: '11' }, image: '🎧' },
        { _id: '2', name: 'Smart Watch Series 5', sku: 'SW-5000-BL', category: 'Wearables', stock: { available: 142 }, location: { zone: 'A', bin: '84' }, image: '⌚' },
        { _id: '3', name: 'DSLR Lens 50mm', sku: 'LN-50MM-F18', category: 'Photography', stock: { available: 28 }, location: { zone: 'A', bin: '11' }, image: '📷' },
        { _id: '4', name: 'USB-C Hub Multiport', sku: 'USB-C-7IN1', category: 'Accessories', stock: { available: 12 }, location: { zone: 'A', bin: '05' }, image: '🔌' },
        { _id: '5', name: 'Portable Speaker Mini', sku: 'SPK-MN-200', category: 'Audio', stock: { available: 89 }, location: { zone: 'A', bin: '12' }, image: '🔊' },
        { _id: '6', name: 'Alloy Laptop Stand', sku: 'LP-STD-AL', category: 'Office', stock: { available: 210 }, location: { zone: 'B', bin: '85' }, image: '💻' },
        { _id: '7', name: 'Mechanical Keyboard', sku: 'KB-MECH-01', category: 'Accessories', stock: { available: 45 }, location: { zone: 'B', bin: '22' }, image: '⌨️' },
        { _id: '8', name: 'Wireless Mouse', sku: 'MS-WL-PRO', category: 'Accessories', stock: { available: 78 }, location: { zone: 'B', bin: '23' }, image: '🖱️' },
    ];

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const res = await api.get('/inventory');
            setItems(res.data.length > 0 ? res.data : demoItems);
            const lowStock = res.data.filter((i: any) => i.stock?.available < 20).length;
            setStats(prev => ({ ...prev, totalSKUs: res.data.length || 1245, lowStock: lowStock || 12 }));
        } catch (err) {
            setItems(demoItems);
            setStats({ totalSKUs: 1245, lowStock: 12, pendingOrders: 48, utilization: 68 });
        } finally {
            setLoading(false);
        }
    };

    const [searchParams] = useSearchParams();

    useEffect(() => {
        fetchInventory();
        if (searchParams.get('action') === 'add') {
            setShowAddModal(true);
        }
    }, [searchParams]);

    // Filter logic
    const filteredItems = items.filter(item => {
        if (selectedZone !== 'all' && item.location?.zone !== selectedZone) return false;
        if (filterCategory && item.category !== filterCategory) return false;
        if (filterLowStock && item.stock?.available >= 20) return false;
        return true;
    });

    // Pagination
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Selection Logic
    const toggleSelectAll = () => {
        if (paginatedItems.length === 0) return;

        const currentPageIds = paginatedItems.map(i => i._id);
        const allSelected = currentPageIds.every(id => selectedItems.includes(id));

        if (allSelected) {
            setSelectedItems(selectedItems.filter(id => !currentPageIds.includes(id)));
        } else {
            const newSelected = [...new Set([...selectedItems, ...currentPageIds])];
            setSelectedItems(newSelected);
        }
    };

    const toggleSelectItem = (id: string) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(itemId => itemId !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    const getStockColor = (stock: number) => {
        if (stock < 10) return 'text-red-500 bg-red-50';
        if (stock < 50) return 'text-amber-600 bg-amber-50';
        return 'text-emerald-600 bg-emerald-50';
    };

    const showSuccess = (message: string) => {
        setActionSuccess(message);
        setTimeout(() => setActionSuccess(''), 3000);
    };

    // Action handlers
    const handleAddItem = () => {
        const item = {
            _id: Date.now().toString(),
            name: newItem.name,
            sku: newItem.sku,
            category: newItem.category,
            stock: { available: newItem.stock },
            location: { zone: newItem.zone, bin: newItem.bin },
            image: '📦'
        };
        setItems([item, ...items]);
        setStats(prev => ({ ...prev, totalSKUs: prev.totalSKUs + 1 }));
        setShowAddModal(false);
        setNewItem({ name: '', sku: '', category: 'Audio', stock: 0, zone: 'A', bin: '' });
        showSuccess('Item added successfully!');
    };

    const handleExport = () => {
        const csv = [
            'Name,SKU,Category,Stock,Zone,Bin',
            ...filteredItems.map(i => `${i.name},${i.sku},${i.category},${i.stock?.available},${i.location?.zone},${i.location?.bin}`)
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'inventory_export.csv';
        a.click();
        showSuccess('Exported to inventory_export.csv');
    };

    const handleReceiveStock = () => {
        setItems(items.map(item => {
            if (item.sku === receiveData.sku) {
                return { ...item, stock: { available: (item.stock?.available || 0) + receiveData.quantity } };
            }
            return item;
        }));
        setShowReceiveModal(false);
        setReceiveData({ sku: '', quantity: 0, zone: 'A', bin: '' });
        showSuccess(`Received ${receiveData.quantity} units`);
    };

    const handleMoveItems = () => {
        setItems(items.map(item => {
            if (item.sku === moveData.sku && item.location?.zone === moveData.fromZone) {
                return { ...item, location: { ...item.location, zone: moveData.toZone } };
            }
            return item;
        }));
        setShowMoveModal(false);
        setMoveData({ sku: '', fromZone: 'A', toZone: 'B', quantity: 0 });
        showSuccess('Items moved successfully');
    };

    const handlePrintLabels = () => {
        if (selectedItems.length === 0) {
            showSuccess('Please select items to print labels');
            return;
        }
        setShowPrintModal(false);
        showSuccess(`Labels sent to printer for ${selectedItems.length} items`);
        setSelectedItems([]);
    };

    const handleStartAudit = () => {
        setShowAuditModal(false);
        showSuccess(`Audit started for Zone ${auditData.zone}`);
    };

    const handleStartPicking = (order: any) => {
        setSelectedOrder(order);
        setShowPickingModal(true);
    };

    const handleCompletePicking = () => {
        setFulfillmentQueue(fulfillmentQueue.map(o =>
            o.id === selectedOrder.id ? { ...o, status: 'completed' } : o
        ).filter(o => o.status !== 'completed'));
        setShowPickingModal(false);
        setStats(prev => ({ ...prev, pendingOrders: prev.pendingOrders - 1 }));
        showSuccess(`Order ${selectedOrder.id} completed!`);
    };

    const handleManagementClick = (id: string) => {
        if (id === 'adjust') setShowMoveModal(true);
        else if (id === 'inbound') navigate('/inbound');
        else if (id === 'reports') navigate('/reports');
    };

    return (
        <div className="flex h-full bg-gray-50 -m-8 -mt-8">
            {/* Success Toast */}
            {actionSuccess && (
                <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
                    <CheckCircle2 size={20} />
                    {actionSuccess}
                </div>
            )}

            {/* Left Sidebar */}
            <div className="w-56 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-100">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Locations</h3>
                </div>
                <div className="flex-1 py-2">
                    {ZONES.map((zone) => (
                        <button
                            key={zone.id}
                            onClick={() => { setSelectedZone(zone.id); setCurrentPage(1); }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${selectedZone === zone.id
                                ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-500'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <zone.icon size={16} />
                            <span className="flex-1 text-left">{zone.name}</span>
                            {zone.count && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${zone.id === 'all' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'
                                    }`}>{zone.count}</span>
                            )}
                        </button>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-100">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Management</h3>
                    {[
                        { id: 'adjust', name: 'Stock Adjustments', icon: ArrowRightLeft },
                        { id: 'inbound', name: 'Inbound Shipments', icon: Truck },
                        { id: 'reports', name: 'Reports & Analytics', icon: BarChart3 },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleManagementClick(item.id)}
                            className="w-full flex items-center gap-3 px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <item.icon size={16} />
                            <span>{item.name}</span>
                        </button>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-start gap-3 text-xs text-gray-500">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                        <div>
                            <p className="font-medium text-gray-700">System Maintenance</p>
                            <p>Scheduled for tonight at 02:00 AM UTC.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Stats Row */}
                <div className="p-6 pb-0">
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                            <div className="relative w-16 h-16">
                                <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3" />
                                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3B82F6" strokeWidth="3" strokeDasharray={`${stats.utilization}, 100`} />
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-blue-600">{stats.utilization}%</span>
                            </div>
                            <div>
                                <p className="text-gray-500 text-sm">Storage Utilization</p>
                                <p className="text-xl font-bold text-gray-800">Zone {selectedZone === 'all' ? 'A' : selectedZone}</p>
                                <p className="text-xs text-gray-400">Optimal capacity</p>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <div className="flex items-center gap-2 text-emerald-500 text-xs mb-1">
                                <span className="bg-emerald-50 px-2 py-0.5 rounded">+24 this week</span>
                            </div>
                            <p className="text-gray-500 text-sm">Total SKUs</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.totalSKUs.toLocaleString()}</p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-amber-300" onClick={() => { setFilterLowStock(true); setShowFilterModal(false); }}>
                            <div className="flex items-center gap-2 text-amber-500 mb-1">
                                <AlertTriangle size={16} />
                            </div>
                            <p className="text-gray-500 text-sm">Low Stock Alerts</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.lowStock} <span className="text-sm font-normal text-gray-400">items</span></p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                                <Clock size={12} />
                                <span>Updated 5m ago</span>
                            </div>
                            <p className="text-gray-500 text-sm">Pending Fulfillment</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.pendingOrders} <span className="text-sm font-normal text-gray-400">orders</span></p>
                        </div>
                    </div>
                </div>

                {/* Main Table Area */}
                <div className="flex-1 px-6 pb-6 flex gap-6 overflow-hidden">
                    <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    {selectedZone === 'all' ? 'All Zones' : `Zone ${selectedZone}`} Inventory
                                </h2>
                                <p className="text-sm text-gray-400">
                                    {filterCategory || 'Electronics & Accessories'}
                                    {filterLowStock && ' • Low Stock Only'}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setShowFilterModal(true)}
                                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${filterCategory || filterLowStock
                                        ? 'bg-blue-50 text-blue-600 border-blue-200'
                                        : 'text-gray-600 hover:bg-gray-50 border-gray-200'
                                        }`}
                                >
                                    <Filter size={16} />
                                    Filter {(filterCategory || filterLowStock) && '(Active)'}
                                </button>
                                <button
                                    onClick={handleExport}
                                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200"
                                >
                                    <Download size={16} />
                                    Export
                                </button>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg"
                                >
                                    <Plus size={16} />
                                    Add Item
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-gray-500 text-xs uppercase sticky top-0">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium">
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 focus:ring-blue-500 text-blue-600"
                                                checked={paginatedItems.length > 0 && paginatedItems.every(i => selectedItems.includes(i._id))}
                                                onChange={toggleSelectAll}
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">Product Name</th>
                                        <th className="px-4 py-3 text-left font-medium">SKU</th>
                                        <th className="px-4 py-3 text-left font-medium">Category</th>
                                        <th className="px-4 py-3 text-left font-medium">Stock Level</th>
                                        <th className="px-4 py-3 text-left font-medium">Loc.</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? (
                                        <tr><td colSpan={6} className="p-8 text-center text-gray-400"><Loader2 className="animate-spin mx-auto" /></td></tr>
                                    ) : paginatedItems.length === 0 ? (
                                        <tr><td colSpan={6} className="p-8 text-center text-gray-400">No items found</td></tr>
                                    ) : paginatedItems.map((item) => (
                                        <tr key={item._id} className={`hover:bg-gray-50 transition-colors ${selectedItems.includes(item._id) ? 'bg-blue-50/50' : ''}`}>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300 focus:ring-blue-500 text-blue-600"
                                                    checked={selectedItems.includes(item._id)}
                                                    onChange={() => toggleSelectItem(item._id)}
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">{item.image || '📦'}</div>
                                                    <span className="font-medium text-gray-800">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">{item.sku}</td>
                                            <td className="px-4 py-3 text-gray-500">{item.category}</td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-medium ${getStockColor(item.stock?.available || 0)}`}>
                                                    {item.stock?.available < 10 && <AlertTriangle size={12} />}
                                                    {item.stock?.available || 0} units
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">{item.location?.zone}-{item.location?.bin}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50">
                            <p className="text-sm text-gray-500">
                                Showing {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, filteredItems.length)} of {filteredItems.length} items
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:bg-white disabled:opacity-50"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="text-sm text-gray-600">Page {currentPage} of {totalPages || 1}</span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:bg-white disabled:opacity-50"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <div className="w-72 flex flex-col gap-4">
                        <div className="bg-white rounded-xl border border-gray-200 p-4">
                            <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={() => setShowReceiveModal(true)} className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                                    <Box size={20} className="text-gray-500" />
                                    <span className="text-xs text-gray-600">Receive Stock</span>
                                </button>
                                <button onClick={() => setShowMoveModal(true)} className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                                    <ArrowRightLeft size={20} className="text-gray-500" />
                                    <span className="text-xs text-gray-600">Move Items</span>
                                </button>
                                <button onClick={() => setShowPrintModal(true)} className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                                    <Printer size={20} className="text-gray-500" />
                                    <span className="text-xs text-gray-600">Print Labels</span>
                                </button>
                                <button onClick={() => setShowAuditModal(true)} className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                                    <ClipboardCheck size={20} className="text-gray-500" />
                                    <span className="text-xs text-gray-600">Stock Audit</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 bg-white rounded-xl border border-gray-200 p-4 flex flex-col overflow-hidden">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-gray-800">Fulfillment Queue</h3>
                                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">{fulfillmentQueue.length} Pending</span>
                            </div>
                            <div className="flex-1 overflow-auto space-y-3">
                                {fulfillmentQueue.map((order, idx) => (
                                    <div key={order.id} className="p-3 border border-gray-100 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-gray-800">{order.id}</span>
                                            {order.priority && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">{order.priority}</span>}
                                        </div>
                                        <p className="text-sm text-gray-800 mb-1">{order.items} Item{order.items > 1 ? 's' : ''} to Pick</p>
                                        <p className="text-xs text-gray-400 mb-3">{order.location}</p>
                                        {idx === 0 ? (
                                            <button onClick={() => handleStartPicking(order)} className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors">
                                                Start Picking
                                            </button>
                                        ) : (
                                            <button onClick={() => { setSelectedOrder(order); setShowPickingModal(true); }} className="w-full py-2 text-blue-600 text-sm font-medium hover:bg-blue-50 rounded-lg transition-colors">
                                                View Details
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {fulfillmentQueue.length === 0 && (
                                    <div className="text-center text-gray-400 py-8">
                                        <CheckCircle2 size={32} className="mx-auto mb-2 text-emerald-500" />
                                        <p>All orders fulfilled!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Item Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Inventory Item">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Product Name</label>
                        <input type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Enter product name" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">SKU</label>
                            <input type="text" value={newItem.sku} onChange={e => setNewItem({ ...newItem, sku: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="SKU-001" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
                            <select value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Initial Stock</label>
                            <input type="number" value={newItem.stock} onChange={e => setNewItem({ ...newItem, stock: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Zone</label>
                            <select value={newItem.zone} onChange={e => setNewItem({ ...newItem, zone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="A">Zone A</option>
                                <option value="B">Zone B</option>
                                <option value="C">Zone C</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Bin</label>
                            <input type="text" value={newItem.bin} onChange={e => setNewItem({ ...newItem, bin: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="01" />
                        </div>
                    </div>
                    <button onClick={handleAddItem} disabled={!newItem.name || !newItem.sku} className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">
                        Add Item
                    </button>
                </div>
            </Modal>

            {/* Filter Modal */}
            <Modal isOpen={showFilterModal} onClose={() => setShowFilterModal(false)} title="Filter Inventory">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
                        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="">All Categories</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                        <input type="checkbox" checked={filterLowStock} onChange={e => setFilterLowStock(e.target.checked)} className="rounded border-gray-300" />
                        <span className="text-sm text-gray-700">Show only low stock items (&lt;20 units)</span>
                    </label>
                    <div className="flex gap-3">
                        <button onClick={() => { setFilterCategory(''); setFilterLowStock(false); }} className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Clear</button>
                        <button onClick={() => setShowFilterModal(false)} className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Apply</button>
                    </div>
                </div>
            </Modal>

            {/* Receive Stock Modal */}
            <Modal isOpen={showReceiveModal} onClose={() => setShowReceiveModal(false)} title="Receive Stock">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Product (SKU)</label>
                        <select value={receiveData.sku} onChange={e => setReceiveData({ ...receiveData, sku: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="">Select SKU...</option>
                            {items.map(i => <option key={i._id} value={i.sku}>{i.sku} - {i.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Quantity Received</label>
                        <input type="number" value={receiveData.quantity} onChange={e => setReceiveData({ ...receiveData, quantity: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <button onClick={handleReceiveStock} disabled={!receiveData.sku || receiveData.quantity <= 0} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">
                        <Box size={18} className="inline mr-2" />Receive Stock
                    </button>
                </div>
            </Modal>

            {/* Move Items Modal */}
            <Modal isOpen={showMoveModal} onClose={() => setShowMoveModal(false)} title="Move Items">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Product</label>
                        <select value={moveData.sku} onChange={e => setMoveData({ ...moveData, sku: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="">Select SKU...</option>
                            {items.map(i => <option key={i._id} value={i.sku}>{i.sku} - {i.name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">From Zone</label>
                            <select value={moveData.fromZone} onChange={e => setMoveData({ ...moveData, fromZone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="A">Zone A</option>
                                <option value="B">Zone B</option>
                                <option value="C">Zone C</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">To Zone</label>
                            <select value={moveData.toZone} onChange={e => setMoveData({ ...moveData, toZone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="A">Zone A</option>
                                <option value="B">Zone B</option>
                                <option value="C">Zone C</option>
                            </select>
                        </div>
                    </div>
                    <button onClick={handleMoveItems} disabled={!moveData.sku} className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">
                        <ArrowRightLeft size={18} className="inline mr-2" />Move Items
                    </button>
                </div>
            </Modal>

            {/* Print Labels Modal */}
            <Modal isOpen={showPrintModal} onClose={() => setShowPrintModal(false)} title="Print Labels">
                <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Selected Items: <strong>{selectedItems.length > 0 ? selectedItems.length : filteredItems.length}</strong> {selectedItems.length === 0 && '(All Filtered)'}</p>
                        <p className="text-sm text-gray-600">Label Format: <strong>Standard (2x4 inches)</strong></p>
                    </div>
                    <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                        <Printer size={24} className="text-gray-400" />
                        <div>
                            <p className="font-medium text-gray-800">Default Printer</p>
                            <p className="text-sm text-gray-500">ZEBRA ZD420</p>
                        </div>
                    </div>
                    <button onClick={handlePrintLabels} className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors">
                        <Printer size={18} className="inline mr-2" />Print Labels
                    </button>
                </div>
            </Modal>

            {/* Stock Audit Modal */}
            <Modal isOpen={showAuditModal} onClose={() => setShowAuditModal(false)} title="Start Stock Audit">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Zone</label>
                        <select value={auditData.zone} onChange={e => setAuditData({ ...auditData, zone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="A">Zone A (Electronics)</option>
                            <option value="B">Zone B (Apparel)</option>
                            <option value="C">Zone C (Cold Chain)</option>
                            <option value="all">All Zones</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Notes (Optional)</label>
                        <textarea value={auditData.notes} onChange={e => setAuditData({ ...auditData, notes: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" rows={3} placeholder="Add any notes for this audit..."></textarea>
                    </div>
                    <button onClick={handleStartAudit} className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors">
                        <ClipboardCheck size={18} className="inline mr-2" />Start Audit
                    </button>
                </div>
            </Modal>

            {/* Picking Modal */}
            <Modal isOpen={showPickingModal} onClose={() => setShowPickingModal(false)} title={`Order ${selectedOrder?.id || ''}`}>
                {selectedOrder && (
                    <div className="space-y-4">
                        {selectedOrder.priority && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                ⚠️ {selectedOrder.priority}
                            </div>
                        )}
                        <div className="p-4 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-2">Items to Pick: <strong>{selectedOrder.items}</strong></p>
                            <p className="text-sm text-gray-600">Location: <strong>{selectedOrder.location}</strong></p>
                        </div>
                        <div className="space-y-2">
                            {Array.from({ length: selectedOrder.items }).map((_, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                                    <input type="checkbox" className="rounded border-gray-300" />
                                    <span className="text-sm text-gray-700">Item {i + 1} - Ready for pickup</span>
                                </div>
                            ))}
                        </div>
                        <button onClick={handleCompletePicking} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg transition-colors">
                            <Check size={18} className="inline mr-2" />Complete Picking
                        </button>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default InventoryPage;
