import React, { useState, useEffect } from 'react';
import { X, Navigation, Truck, User } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import api from '../../lib/api';

interface AssignTripModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

const AssignTripModal: React.FC<AssignTripModalProps> = ({ isOpen, onClose, onSuccess }) => {
    if (!isOpen) return null;

    const [loading, setLoading] = useState(false);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [drivers, setDrivers] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        vehicleId: '',
        driverId: '',
        origin: 'Warehouse - Bangalore Central',
        destination: '',
        estimatedDistance: ''
    });

    // Fetch available resources when modal opens
    useEffect(() => {
        if (isOpen) {
            api.get('/vehicles').then(res => setVehicles(res.data)); // Ideally filter for available
            api.get('/drivers').then(res => setDrivers(res.data)); // Ideally filter for available
        }
    }, [isOpen]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/trips', formData);
            if (onSuccess) onSuccess();
            onClose();
            setFormData({ ...formData, destination: '', estimatedDistance: '' });
        } catch (error: any) {
            console.error("Failed to create trip", error);
            alert(error.response?.data?.message || "Failed to create trip.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                    <X size={20} />
                </button>

                <h3 className="text-xl font-bold text-white mb-6">Dispatch New Trip</h3>

                <form onSubmit={handleSave} className="space-y-6">

                    <div className="space-y-4">
                        {/* Vehicle Selection */}
                        <div>
                            <label className="text-sm font-medium text-slate-300 block mb-1.5">Select Vehicle</label>
                            <div className="relative">
                                <Truck className="absolute left-3 top-2.5 text-slate-500" size={18} />
                                <select
                                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    value={formData.vehicleId}
                                    onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                                    required
                                >
                                    <option value="">Choose a vehicle...</option>
                                    {vehicles.map(v => (
                                        <option key={v._id} value={v._id}>{v.numberPlate} ({v.type})</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Driver Selection */}
                        <div>
                            <label className="text-sm font-medium text-slate-300 block mb-1.5">Assign Driver</label>
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 text-slate-500" size={18} />
                                <select
                                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    value={formData.driverId}
                                    onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                                    required
                                >
                                    <option value="">Choose a driver...</option>
                                    {drivers.map(d => (
                                        <option key={d._id} value={d._id}>{d.name} ({d.phone})</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-800">
                        <h4 className="text-sm font-semibold text-slate-400">Route Details</h4>
                        <Input
                            label="Origin (Current Location)"
                            value={formData.origin}
                            readOnly
                            className="bg-slate-800/50 text-slate-400 cursor-not-allowed"
                        />
                        <Input
                            label="Destination"
                            placeholder="Target Warehouse or Customer Area"
                            leftIcon={<Navigation size={18} />}
                            required
                            value={formData.destination}
                            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                        />
                        <Input
                            label="Est. Distance (km)"
                            type="number"
                            placeholder="150"
                            required
                            value={formData.estimatedDistance}
                            onChange={(e) => setFormData({ ...formData, estimatedDistance: e.target.value })}
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading} className="bg-emerald-600 hover:bg-emerald-500">
                            <Navigation size={18} className="mr-2" /> Dispatch Trip
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignTripModal;
