import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import api from '../../lib/api';

interface AddVehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    initialData?: any; // If provided, mode is 'EDIT'
}

const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    if (!isOpen) return null;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        numberPlate: '',
        chassisNumber: '',
        engineNumber: '',
        type: 'truck',
        capacity: '',
        insuranceExpiry: '',
        fitnessExpiry: '',
        status: 'active'
    });

    useEffect(() => {
        if (initialData) {
            // Flatten nested data for form
            setFormData({
                numberPlate: initialData.numberPlate || '',
                chassisNumber: initialData.chassisNumber || '',
                engineNumber: initialData.engineNumber || '', // might be missing in schema
                type: initialData.type || 'truck',
                capacity: initialData.capacity?.weight || '',
                insuranceExpiry: initialData.documents?.insurance?.expiry ? new Date(initialData.documents.insurance.expiry).toISOString().split('T')[0] : '',
                fitnessExpiry: initialData.documents?.fitness?.expiry ? new Date(initialData.documents.fitness.expiry).toISOString().split('T')[0] : '',
                status: initialData.status || 'active'
            });
        } else {
            // Reset
            setFormData({ numberPlate: '', chassisNumber: '', engineNumber: '', type: 'truck', capacity: '', insuranceExpiry: '', fitnessExpiry: '', status: 'active' });
        }
    }, [initialData, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData) {
                await api.put(`/vehicles/${initialData._id}`, formData);
            } else {
                await api.post('/vehicles', formData);
            }

            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to save vehicle", error);
            alert("Failed to save vehicle. Please try again.");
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

                <h3 className="text-xl font-bold text-white mb-6">
                    {initialData ? 'Edit Vehicle' : 'Register New Vehicle'}
                </h3>

                <form onSubmit={handleSave} className="space-y-4">
                    <Input
                        name="numberPlate"
                        label="Vehicle Number Plate"
                        placeholder="KA-01-HH-1234"
                        required
                        value={formData.numberPlate}
                        onChange={handleChange}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            name="chassisNumber"
                            label="Chassis Number"
                            placeholder="CHS-123-456"
                            required
                            value={formData.chassisNumber}
                            onChange={handleChange}
                        />
                        <div>
                            <label className="text-sm font-medium text-slate-300 block mb-1.5">Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            >
                                <option value="active">Active</option>
                                <option value="maintenance">Maintenance</option>
                                <option value="retired">Retired</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-slate-300 block mb-1.5">Vehicle Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            >
                                <option value="truck">Truck</option>
                                <option value="van">Van</option>
                                <option value="tempo">Tempo</option>
                                <option value="bike">Bike</option>
                            </select>
                        </div>
                        <Input
                            name="capacity"
                            label="Capacity (Ton)"
                            placeholder="1.5"
                            type="number"
                            step="0.1"
                            value={formData.capacity}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input name="insuranceExpiry" label="Insurance Expiry" type="date" value={formData.insuranceExpiry} onChange={handleChange} />
                        <Input name="fitnessExpiry" label="Fitness Expiry" type="date" value={formData.fitnessExpiry} onChange={handleChange} />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>
                            <Save size={18} className="mr-2" /> {initialData ? 'Update Vehicle' : 'Save Vehicle'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddVehicleModal;
