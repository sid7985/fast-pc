import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Truck, Users, Map, Plus, Search, Loader2, Navigation, Trash2, Edit2, ArrowLeft, X, CheckCircle } from 'lucide-react';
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

const FleetManagement = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'vehicles' | 'drivers' | 'trips' | 'map'>('vehicles');
    const [searchTerm, setSearchTerm] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
    const [isAddDriverOpen, setIsAddDriverOpen] = useState(false);
    const [isAssignTripOpen, setIsAssignTripOpen] = useState(false);

    const [vehicles, setVehicles] = useState<any[]>([]);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [trips, setTrips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [vehicleForm, setVehicleForm] = useState({ numberPlate: '', type: 'truck', capacity: 10, status: 'active' });
    const [driverForm, setDriverForm] = useState({ name: '', phone: '', licenseNumber: '', status: 'active' });
    const [tripForm, setTripForm] = useState({ vehicleId: '', driverId: '', destination: '' });

    // Demo data
    const demoVehicles = [
        { _id: '1', numberPlate: 'MH12AB1234', type: 'truck', capacity: { weight: 10 }, status: 'active' },
        { _id: '2', numberPlate: 'MH14CD5678', type: 'van', capacity: { weight: 5 }, status: 'active' },
        { _id: '3', numberPlate: 'MH20EF9012', type: 'truck', capacity: { weight: 15 }, status: 'maintenance' },
    ];
    const demoDrivers = [
        { _id: '1', name: 'Rahul Sharma', phone: '+91 98765 43210', license: { number: 'DL12345678' }, status: 'active' },
        { _id: '2', name: 'Amit Kumar', phone: '+91 98765 12345', license: { number: 'DL87654321' }, status: 'active' },
    ];
    const demoTrips = [
        { _id: '1', tripId: 'TRP-001', vehicleId: { numberPlate: 'MH12AB1234' }, driverId: { name: 'Rahul Sharma' }, route: { destination: 'Mumbai Hub' }, status: 'in_transit' },
        { _id: '2', tripId: 'TRP-002', vehicleId: { numberPlate: 'MH14CD5678' }, driverId: { name: 'Amit Kumar' }, route: { destination: 'Pune Depot' }, status: 'scheduled' },
    ];

    const refreshAll = async () => {
        setLoading(true);
        try {
            const [vRes, dRes, tRes] = await Promise.all([
                api.get('/vehicles'),
                api.get('/drivers'),
                api.get('/trips')
            ]);
            setVehicles(vRes.data.length > 0 ? vRes.data : demoVehicles);
            setDrivers(dRes.data.length > 0 ? dRes.data : demoDrivers);
            setTrips(tRes.data.length > 0 ? tRes.data : demoTrips);
        } catch {
            setVehicles(demoVehicles);
            setDrivers(demoDrivers);
            setTrips(demoTrips);
        } finally {
            setLoading(false);
        }
    };

    const [searchParams] = useSearchParams();

    useEffect(() => {
        refreshAll();
        if (searchParams.get('action') === 'dispatch') {
            setActiveTab('trips');
            setIsAssignTripOpen(true);
        }
    }, [searchParams]);

    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleAddVehicle = () => {
        const newVehicle = {
            _id: Date.now().toString(),
            numberPlate: vehicleForm.numberPlate,
            type: vehicleForm.type,
            capacity: { weight: vehicleForm.capacity },
            status: vehicleForm.status
        };
        setVehicles([newVehicle, ...vehicles]);
        setIsAddVehicleOpen(false);
        setVehicleForm({ numberPlate: '', type: 'truck', capacity: 10, status: 'active' });
        showSuccess('Vehicle added successfully');
    };

    const handleAddDriver = () => {
        const newDriver = {
            _id: Date.now().toString(),
            name: driverForm.name,
            phone: driverForm.phone,
            license: { number: driverForm.licenseNumber },
            status: driverForm.status
        };
        setDrivers([newDriver, ...drivers]);
        setIsAddDriverOpen(false);
        setDriverForm({ name: '', phone: '', licenseNumber: '', status: 'active' });
        showSuccess('Driver added successfully');
    };

    const handleDispatchTrip = () => {
        const vehicle = vehicles.find(v => v._id === tripForm.vehicleId);
        const driver = drivers.find(d => d._id === tripForm.driverId);
        const newTrip = {
            _id: Date.now().toString(),
            tripId: `TRP-${Date.now().toString().slice(-4)}`,
            vehicleId: { numberPlate: vehicle?.numberPlate || 'N/A' },
            driverId: { name: driver?.name || 'N/A' },
            route: { destination: tripForm.destination },
            status: 'scheduled'
        };
        setTrips([newTrip, ...trips]);
        setIsAssignTripOpen(false);
        setTripForm({ vehicleId: '', driverId: '', destination: '' });
        showSuccess('Trip dispatched successfully');
    };

    const handleDeleteVehicle = (id: string) => {
        if (!confirm('Delete this vehicle?')) return;
        setVehicles(vehicles.filter(v => v._id !== id));
        showSuccess('Vehicle deleted');
    };

    const handleDeleteDriver = (id: string) => {
        if (!confirm('Delete this driver?')) return;
        setDrivers(drivers.filter(d => d._id !== id));
        showSuccess('Driver deleted');
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700';
            case 'maintenance': return 'bg-amber-100 text-amber-700';
            case 'in_transit': return 'bg-blue-100 text-blue-700';
            case 'scheduled': return 'bg-purple-100 text-purple-700';
            case 'completed': return 'bg-emerald-100 text-emerald-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const openAddModal = () => {
        if (activeTab === 'vehicles') setIsAddVehicleOpen(true);
        if (activeTab === 'drivers') setIsAddDriverOpen(true);
        if (activeTab === 'trips') setIsAssignTripOpen(true);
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

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft size={20} className="text-gray-600" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Fleet Management</h2>
                        <p className="text-gray-500 text-sm">Manage vehicles, drivers, and tracking</p>
                    </div>
                </div>
                {activeTab !== 'map' && (
                    <button
                        onClick={openAddModal}
                        className={`flex items-center gap-2 px-4 py-2.5 font-medium rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-lg ${activeTab === 'trips'
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                            }`}
                    >
                        {activeTab === 'trips' ? <><Navigation size={18} /> Dispatch Trip</> : <><Plus size={18} /> Add {activeTab === 'drivers' ? 'Driver' : 'Vehicle'}</>}
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
                {[
                    { id: 'vehicles', label: 'Vehicles', icon: Truck },
                    { id: 'drivers', label: 'Drivers', icon: Users },
                    { id: 'trips', label: 'Active Trips', icon: Navigation },
                    { id: 'map', label: 'Live Map', icon: Map }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === tab.id
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                            }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="flex gap-4">
                <div className="relative max-w-xs">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                    />
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-blue-500" size={32} />
                </div>
            ) : (
                <>
                    {/* Vehicles */}
                    {activeTab === 'vehicles' && (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Vehicle Info</th>
                                        <th className="px-6 py-4 font-medium">Type</th>
                                        <th className="px-6 py-4 font-medium">Capacity</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {vehicles.length === 0 ? (
                                        <tr><td colSpan={5} className="p-8 text-center text-gray-400">No vehicles. Add one to get started.</td></tr>
                                    ) : vehicles.map((v, idx) => (
                                        <tr key={v._id} className="hover:bg-gray-50 transition-colors table-row-animate" style={{ animationDelay: `${idx * 50}ms` }}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                                        <Truck size={18} className="text-blue-500" />
                                                    </div>
                                                    <span className="font-medium text-gray-800">{v.numberPlate}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 capitalize">{v.type}</td>
                                            <td className="px-6 py-4 text-gray-700">{v.capacity?.weight} Ton</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(v.status)}`}>{v.status}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button className="p-2 hover:bg-blue-50 rounded-lg text-gray-500 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDeleteVehicle(v._id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Drivers */}
                    {activeTab === 'drivers' && (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Driver Name</th>
                                        <th className="px-6 py-4 font-medium">License</th>
                                        <th className="px-6 py-4 font-medium">Phone</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {drivers.length === 0 ? (
                                        <tr><td colSpan={5} className="p-8 text-center text-gray-400">No drivers. Add one to get started.</td></tr>
                                    ) : drivers.map((d, idx) => (
                                        <tr key={d._id} className="hover:bg-gray-50 transition-colors table-row-animate" style={{ animationDelay: `${idx * 50}ms` }}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                                                        <Users size={18} className="text-emerald-500" />
                                                    </div>
                                                    <span className="font-medium text-gray-800">{d.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700">{d.license?.number}</td>
                                            <td className="px-6 py-4 text-gray-700">{d.phone}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(d.status)}`}>{d.status}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button className="p-2 hover:bg-blue-50 rounded-lg text-gray-500 hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDeleteDriver(d._id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Trips */}
                    {activeTab === 'trips' && (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Trip ID</th>
                                        <th className="px-6 py-4 font-medium">Vehicle / Driver</th>
                                        <th className="px-6 py-4 font-medium">Route</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {trips.length === 0 ? (
                                        <tr><td colSpan={5} className="p-8 text-center text-gray-400">No active trips. Dispatch a vehicle to see it here.</td></tr>
                                    ) : trips.map((t, idx) => (
                                        <tr key={t._id} className="hover:bg-gray-50 transition-colors table-row-animate" style={{ animationDelay: `${idx * 50}ms` }}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                                        <Navigation size={18} className="text-purple-500" />
                                                    </div>
                                                    <span className="font-medium text-gray-800">{t.tripId}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-800">{t.vehicleId?.numberPlate}</div>
                                                <div className="text-xs text-gray-400">{t.driverId?.name}</div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700">{t.route?.destination}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(t.status)}`}>{t.status?.replace('_', ' ')}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium">Details</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Map Placeholder */}
                    {activeTab === 'map' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
                            <Map size={48} className="mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Live Map</h3>
                            <p className="text-gray-500">Real-time GPS tracking coming soon</p>
                        </div>
                    )}
                </>
            )}

            {/* Add Vehicle Modal */}
            <Modal isOpen={isAddVehicleOpen} onClose={() => setIsAddVehicleOpen(false)} title="Add Vehicle">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Number Plate</label>
                        <input type="text" value={vehicleForm.numberPlate} onChange={e => setVehicleForm({ ...vehicleForm, numberPlate: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" placeholder="MH12AB1234" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Type</label>
                            <select value={vehicleForm.type} onChange={e => setVehicleForm({ ...vehicleForm, type: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800">
                                <option value="truck">Truck</option>
                                <option value="van">Van</option>
                                <option value="pickup">Pickup</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Capacity (Ton)</label>
                            <input type="number" value={vehicleForm.capacity} onChange={e => setVehicleForm({ ...vehicleForm, capacity: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" />
                        </div>
                    </div>
                    <button onClick={handleAddVehicle} disabled={!vehicleForm.numberPlate} className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">Add Vehicle</button>
                </div>
            </Modal>

            {/* Add Driver Modal */}
            <Modal isOpen={isAddDriverOpen} onClose={() => setIsAddDriverOpen(false)} title="Add Driver">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                        <input type="text" value={driverForm.name} onChange={e => setDriverForm({ ...driverForm, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" placeholder="Rahul Sharma" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
                            <input type="text" value={driverForm.phone} onChange={e => setDriverForm({ ...driverForm, phone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" placeholder="+91 98765 43210" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">License Number</label>
                            <input type="text" value={driverForm.licenseNumber} onChange={e => setDriverForm({ ...driverForm, licenseNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" placeholder="DL12345678" />
                        </div>
                    </div>
                    <button onClick={handleAddDriver} disabled={!driverForm.name} className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">Add Driver</button>
                </div>
            </Modal>

            {/* Dispatch Trip Modal */}
            <Modal isOpen={isAssignTripOpen} onClose={() => setIsAssignTripOpen(false)} title="Dispatch Trip">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Vehicle</label>
                        <select value={tripForm.vehicleId} onChange={e => setTripForm({ ...tripForm, vehicleId: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800">
                            <option value="">Choose vehicle...</option>
                            {vehicles.filter(v => v.status === 'active').map(v => (
                                <option key={v._id} value={v._id}>{v.numberPlate} ({v.type})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Driver</label>
                        <select value={tripForm.driverId} onChange={e => setTripForm({ ...tripForm, driverId: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800">
                            <option value="">Choose driver...</option>
                            {drivers.filter(d => d.status === 'active').map(d => (
                                <option key={d._id} value={d._id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Destination</label>
                        <input type="text" value={tripForm.destination} onChange={e => setTripForm({ ...tripForm, destination: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" placeholder="Mumbai Hub" />
                    </div>
                    <button onClick={handleDispatchTrip} disabled={!tripForm.vehicleId || !tripForm.driverId || !tripForm.destination} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors">Dispatch Trip</button>
                </div>
            </Modal>
        </div>
    );
};

export default FleetManagement;
