import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Package, RotateCcw, CheckCircle, Clock, ArrowLeft, Loader2, AlertTriangle, X, RefreshCw } from 'lucide-react';
import api from '../../lib/api';

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 modal-backdrop" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-auto modal-content">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><X size={20} className="text-gray-500" /></button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

const RTDDashboard = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');
    const [selectedReport, setSelectedReport] = useState<any>(null);
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [newReport, setNewReport] = useState({ reason: 'CUSTOMER_UNAVAILABLE', description: '' });

    useEffect(() => {
        fetchReports();
        if (searchParams.get('action') === 'report') {
            setShowReportModal(true);
        }
    }, [searchParams]);

    const demoReports = [
        { _id: '1', rtdId: 'RTD-001', reasonCode: 'CUSTOMER_UNAVAILABLE', description: 'No one at delivery address', driverId: { name: 'Rahul Sharma' }, vehicleId: { numberPlate: 'MH12AB1234' }, status: 'reported', createdAt: new Date().toISOString() },
        { _id: '2', rtdId: 'RTD-002', reasonCode: 'DAMAGED_PACKAGE', description: 'Package damaged during transit', driverId: { name: 'Amit Kumar' }, vehicleId: { numberPlate: 'MH14CD5678' }, status: 'reported', createdAt: new Date().toISOString() },
        { _id: '3', rtdId: 'RTD-003', reasonCode: 'WRONG_ADDRESS', description: 'Address does not exist', driverId: { name: 'Suresh Patel' }, vehicleId: { numberPlate: 'MH20EF9012' }, status: 'resolved', createdAt: new Date(Date.now() - 86400000).toISOString(), resolution: { resolvedAt: new Date().toISOString() } },
    ];

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await api.get('/rtd');
            setReports(res.data.length > 0 ? res.data : demoReports);
        } catch {
            setReports(demoReports);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReports(); }, []);

    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleResolve = (report: any) => {
        setSelectedReport(report);
        setShowResolveModal(true);
    };

    const confirmResolve = (action: string) => {
        setReports(reports.map(r => r._id === selectedReport._id ? { ...r, status: 'resolved', resolution: { action, resolvedAt: new Date().toISOString() } } : r));
        setShowResolveModal(false);
        showSuccess(`Return ${action === 'restock' ? 'restocked' : 'rescheduled'} successfully`);
    };

    const getReasonColor = (reason: string) => {
        switch (reason) {
            case 'CUSTOMER_UNAVAILABLE': return 'bg-amber-100 text-amber-700';
            case 'DAMAGED_PACKAGE': return 'bg-red-100 text-red-700';
            case 'WRONG_ADDRESS': return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const pendingCount = reports.filter(r => r.status === 'reported').length;
    const resolvedToday = reports.filter(r => r.status === 'resolved' && new Date(r.resolution?.resolvedAt).toDateString() === new Date().toDateString()).length;

    return (
        <div className="space-y-6 animate-[slideIn_300ms_ease-out]">
            {successMsg && <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 toast-enter"><CheckCircle size={20} />{successMsg}</div>}

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><ArrowLeft size={20} className="text-gray-600" /></button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Return to Depot (RTD)</h2>
                        <p className="text-gray-500 text-sm">Manage and resolve failed deliveries</p>
                    </div>
                </div>
                <button onClick={fetchReports} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"><RefreshCw size={18} /> Refresh</button>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-xl p-5 card-hover">
                    <div className="flex items-center gap-3 mb-2"><Clock size={20} className="text-amber-500" /></div>
                    <p className="text-3xl font-bold text-gray-800">{pendingCount}</p>
                    <p className="text-sm text-gray-500">Pending Returns</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-5 card-hover">
                    <div className="flex items-center gap-3 mb-2"><CheckCircle size={20} className="text-emerald-500" /></div>
                    <p className="text-3xl font-bold text-emerald-600">{resolvedToday}</p>
                    <p className="text-sm text-gray-500">Resolved Today</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-5 card-hover">
                    <div className="flex items-center gap-3 mb-2"><AlertTriangle size={20} className="text-blue-500" /></div>
                    <p className="text-3xl font-bold text-blue-600">2.4%</p>
                    <p className="text-sm text-gray-500">Return Rate</p>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 font-medium">Report ID</th>
                            <th className="px-6 py-4 font-medium">Reason</th>
                            <th className="px-6 py-4 font-medium">Driver / Vehicle</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></td></tr>
                        ) : reports.length === 0 ? (
                            <tr><td colSpan={5} className="p-8 text-center text-gray-400">No RTD reports found.</td></tr>
                        ) : reports.map((r, idx) => (
                            <tr key={r._id} className="hover:bg-gray-50 transition-colors table-row-animate" style={{ animationDelay: `${idx * 50}ms` }}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center"><RotateCcw size={18} className="text-amber-500" /></div>
                                        <div>
                                            <span className="font-medium text-gray-800">{r.rtdId}</span>
                                            <div className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getReasonColor(r.reasonCode)}`}>{r.reasonCode?.replace(/_/g, ' ')}</span>
                                    <div className="text-xs text-gray-400 mt-1">{r.description}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-800">{r.driverId?.name}</div>
                                    <div className="text-xs text-gray-400">{r.vehicleId?.numberPlate}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${r.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>{r.status}</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {r.status !== 'resolved' && (
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleResolve(r)} className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium">Resolve</button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={showResolveModal} onClose={() => setShowResolveModal(false)} title={`Resolve ${selectedReport?.rtdId}`}>
                <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Reason: <strong>{selectedReport?.reasonCode?.replace(/_/g, ' ')}</strong></p>
                        <p className="text-sm text-gray-500">{selectedReport?.description}</p>
                    </div>
                    <p className="text-sm text-gray-600">Choose resolution action:</p>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => confirmResolve('restock')} className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-colors">
                            <Package size={24} className="text-blue-500" />
                            <span className="font-medium text-gray-800">Restock</span>
                            <span className="text-xs text-gray-400">Return to inventory</span>
                        </button>
                        <button onClick={() => confirmResolve('reschedule')} className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-emerald-50 hover:border-emerald-200 transition-colors">
                            <RefreshCw size={24} className="text-emerald-500" />
                            <span className="font-medium text-gray-800">Reschedule</span>
                            <span className="text-xs text-gray-400">Try delivery again</span>
                        </button>
                    </div>
                </div>
            </Modal>

            {/* New Report Modal */}
            <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Report New Issue">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Reason Code</label>
                        <select
                            value={newReport.reason}
                            onChange={e => setNewReport({ ...newReport, reason: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="CUSTOMER_UNAVAILABLE">Customer Unavailable</option>
                            <option value="DAMAGED_PACKAGE">Damaged Package</option>
                            <option value="WRONG_ADDRESS">Wrong Address</option>
                            <option value="VEHICLE_BREAKDOWN">Vehicle Breakdown</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                        <textarea
                            value={newReport.description}
                            onChange={e => setNewReport({ ...newReport, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={3}
                            placeholder="Describe the issue..."
                        />
                    </div>
                    <button
                        onClick={() => {
                            const report = {
                                _id: Date.now().toString(),
                                rtdId: `RTD-${Math.floor(Math.random() * 1000)}`,
                                reasonCode: newReport.reason,
                                description: newReport.description,
                                driverId: { name: 'Current Driver' },
                                vehicleId: { numberPlate: 'MH-XX-XXXX' },
                                status: 'reported',
                                createdAt: new Date().toISOString()
                            };
                            setReports([report, ...reports]);
                            setShowReportModal(false);
                            setNewReport({ reason: 'CUSTOMER_UNAVAILABLE', description: '' });
                            showSuccess('Issue reported successfully');
                        }}
                        disabled={!newReport.description}
                        className="w-full py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors"
                    >
                        Submit Report
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default RTDDashboard;
