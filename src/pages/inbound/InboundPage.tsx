import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Clock, CheckCircle, Search, Plus, Calendar, ArrowLeft, Loader2, X, Package, Truck } from 'lucide-react';
import api from '../../lib/api';

// Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 modal-backdrop" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-auto modal-content">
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

const InboundPage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'expected' | 'received'>('expected');
    const [shipments, setShipments] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [isASNModalOpen, setIsASNModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');

    // ASN Form
    const [asnForm, setAsnForm] = useState({
        shipmentId: '',
        provider: '',
        expectedArrival: '',
        items: [{ sku: '', expectedQty: 0 }]
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [shipRes, vehRes] = await Promise.all([
                api.get('/inbound'),
                api.get('/vehicles')
            ]);
            setShipments(shipRes.data);
            setVehicles(vehRes.data);
        } catch (err) {
            // Demo data
            setShipments([
                { _id: '1', shipmentId: 'SHP-001', provider: 'ABC Supplies', expectedArrival: new Date().toISOString(), items: [{ sku: 'SKU-001', expectedQty: 50 }], status: 'expected' },
                { _id: '2', shipmentId: 'SHP-002', provider: 'XYZ Traders', expectedArrival: new Date().toISOString(), items: [{ sku: 'SKU-002', expectedQty: 100 }], status: 'arrived' },
                { _id: '3', shipmentId: 'SHP-003', provider: 'Global Imports', expectedArrival: new Date(Date.now() - 86400000).toISOString(), items: [{ sku: 'SKU-003', expectedQty: 25 }], status: 'received' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleReceive = async (id: string) => {
        if (!confirm('Mark shipment as fully received?')) return;
        try {
            await api.put(`/inbound/${id}/status`, { status: 'received' });
            fetchData();
            showSuccess('Shipment marked as received');
        } catch (err) {
            // Update locally for demo
            setShipments(shipments.map(s => s._id === id ? { ...s, status: 'received' } : s));
            showSuccess('Shipment marked as received');
        }
    };

    const handleCreateASN = async () => {
        try {
            await api.post('/inbound', asnForm);
            fetchData();
        } catch (err) {
            // Add locally for demo
            setShipments([{
                _id: Date.now().toString(),
                ...asnForm,
                status: 'expected',
                expectedArrival: asnForm.expectedArrival || new Date().toISOString()
            }, ...shipments]);
        }
        setIsASNModalOpen(false);
        setAsnForm({ shipmentId: '', provider: '', expectedArrival: '', items: [{ sku: '', expectedQty: 0 }] });
        showSuccess('ASN created successfully');
    };

    const filteredShipments = shipments.filter(s => {
        if (activeTab === 'expected') return ['expected', 'arrived', 'processing'].includes(s.status);
        return ['received', 'cancelled'].includes(s.status);
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'expected': return 'bg-blue-100 text-blue-700';
            case 'arrived': return 'bg-amber-100 text-amber-700';
            case 'processing': return 'bg-purple-100 text-purple-700';
            case 'received': return 'bg-emerald-100 text-emerald-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-6 animate-[slideIn_300ms_ease-out]">
            {/* Success Toast */}
            {successMsg && (
                <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 toast-enter">
                    <CheckCircle size={20} />
                    {successMsg}
                </div>
            )}

            {/* Header with Back Button */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={20} className="text-gray-600" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Inbound Shipments</h2>
                        <p className="text-gray-500 text-sm">Manage incoming stock and ASNs</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsASNModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                    <Plus size={18} /> Create ASN
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
                <button
                    onClick={() => setActiveTab('expected')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'expected'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <Clock size={16} /> Expected / Active
                </button>
                <button
                    onClick={() => setActiveTab('received')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'received'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <CheckCircle size={16} /> Received History
                </button>
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-medium">Shipment ID</th>
                            <th className="px-6 py-4 font-medium">Provider</th>
                            <th className="px-6 py-4 font-medium">Arrival Info</th>
                            <th className="px-6 py-4 font-medium">Items</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan={6} className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></td></tr>
                        ) : filteredShipments.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-gray-400">No shipments found.</td></tr>
                        ) : (
                            filteredShipments.map((s, idx) => (
                                <tr key={s._id} className="hover:bg-gray-50 transition-colors table-row-animate" style={{ animationDelay: `${idx * 50}ms` }}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                                <Package size={18} className="text-blue-500" />
                                            </div>
                                            <span className="font-medium text-gray-800">{s.shipmentId}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">{s.provider}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-gray-700">
                                            <Calendar size={14} className="text-gray-400" />
                                            {new Date(s.expectedArrival).toLocaleDateString()}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {s.vehicleId ? `Vehicle: ${s.vehicleId.numberPlate}` : '3rd Party Logistics'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                        <span className="font-medium">{s.items?.length || 1} SKUs</span>
                                        <div className="text-xs text-gray-400">Total: {s.items?.reduce((acc: any, i: any) => acc + (i.expectedQty || 0), 0) || 0}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(s.status)}`}>
                                            {s.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {s.status !== 'received' && (
                                            <button
                                                onClick={() => handleReceive(s._id)}
                                                className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
                                            >
                                                Receive
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create ASN Modal */}
            <Modal isOpen={isASNModalOpen} onClose={() => setIsASNModalOpen(false)} title="Create Advanced Shipping Notice">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Shipment ID</label>
                            <input
                                type="text"
                                value={asnForm.shipmentId}
                                onChange={e => setAsnForm({ ...asnForm, shipmentId: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                                placeholder="SHP-001"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Provider/Supplier</label>
                            <input
                                type="text"
                                value={asnForm.provider}
                                onChange={e => setAsnForm({ ...asnForm, provider: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                                placeholder="ABC Supplies"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Expected Arrival Date</label>
                        <input
                            type="date"
                            value={asnForm.expectedArrival}
                            onChange={e => setAsnForm({ ...asnForm, expectedArrival: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Items</label>
                        <div className="space-y-2">
                            {asnForm.items.map((item, idx) => (
                                <div key={idx} className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="SKU"
                                        value={item.sku}
                                        onChange={e => {
                                            const newItems = [...asnForm.items];
                                            newItems[idx].sku = e.target.value;
                                            setAsnForm({ ...asnForm, items: newItems });
                                        }}
                                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Qty"
                                        value={item.expectedQty || ''}
                                        onChange={e => {
                                            const newItems = [...asnForm.items];
                                            newItems[idx].expectedQty = parseInt(e.target.value) || 0;
                                            setAsnForm({ ...asnForm, items: newItems });
                                        }}
                                        className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                                    />
                                </div>
                            ))}
                            <button
                                onClick={() => setAsnForm({ ...asnForm, items: [...asnForm.items, { sku: '', expectedQty: 0 }] })}
                                className="text-sm text-blue-600 hover:text-blue-700"
                            >
                                + Add Item
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={handleCreateASN}
                        disabled={!asnForm.shipmentId || !asnForm.provider}
                        className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors"
                    >
                        Create ASN
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default InboundPage;
