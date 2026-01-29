import React, { useState, useEffect } from 'react';
import { X, Save, Upload } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import api from '../../lib/api';

interface AddDriverModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    initialData?: any;
}

const AddDriverModal: React.FC<AddDriverModalProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    if (!isOpen) return null;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        licenseNumber: '',
        licenseExpiry: '',
        aadhaar: '',
        address: '',
        status: 'active'
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                email: initialData.email || '',
                phone: initialData.phone || '',
                licenseNumber: initialData.license?.number || '',
                licenseExpiry: initialData.license?.expiry ? new Date(initialData.license.expiry).toISOString().split('T')[0] : '',
                aadhaar: initialData.identity?.aadhaar || '',
                address: initialData.address?.full || '',
                status: initialData.status || 'active'
            });
        } else {
            setFormData({ name: '', email: '', phone: '', licenseNumber: '', licenseExpiry: '', aadhaar: '', address: '', status: 'active' });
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
                await api.put(`/drivers/${initialData._id}`, formData);
            } else {
                // New drivers get default password 'driver123' handled by backend
                await api.post('/drivers', formData);
            }

            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to save driver", error);
            alert("Failed to save driver. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                    <X size={20} />
                </button>

                <h3 className="text-xl font-bold text-white mb-6">
                    {initialData ? 'Edit Driver' : 'Register New Driver'}
                </h3>

                <form onSubmit={handleSave} className="space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-300">Driver Photo</label>
                            <div className="h-32 w-32 rounded-lg border-2 border-dashed border-slate-700 hover:border-blue-500 transition-colors flex flex-col items-center justify-center cursor-pointer bg-slate-950">
                                <Upload size={24} className="text-slate-500 mb-2" />
                                <span className="text-xs text-slate-500">Upload</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Input name="name" label="Full Name" placeholder="Rajesh Kumar" required value={formData.name} onChange={handleChange} />
                            <Input name="phone" label="Phone Number" placeholder="+91 98765 43210" required value={formData.phone} onChange={handleChange} />
                        </div>
                    </div>

                    <Input name="email" label="Email Address (Login)" placeholder="driver@fastfare.com" type="email" required value={formData.email} onChange={handleChange} />

                    <div className="grid grid-cols-2 gap-4">
                        <Input name="licenseNumber" label="License Number" placeholder="DL-1234567890123" required value={formData.licenseNumber} onChange={handleChange} />
                        <Input name="licenseExpiry" label="License Expiry" type="date" required value={formData.licenseExpiry} onChange={handleChange} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input name="aadhaar" label="Aadhaar Number" placeholder="0000 0000 0000" value={formData.aadhaar} onChange={handleChange} />
                        <div>
                            <label className="text-sm font-medium text-slate-300 block mb-1.5">Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            >
                                <option value="active">Active</option>
                                <option value="on_leave">On Leave</option>
                                <option value="terminated">Terminated</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-4 pt-2 border-t border-slate-800">
                        <h4 className="text-sm font-semibold text-slate-400">Address Details</h4>
                        <Input name="address" label="Full Address" placeholder="#123, Main Street, Area, City" value={formData.address} onChange={handleChange} />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>
                            <Save size={18} className="mr-2" /> {initialData ? 'Update Driver' : 'Save Driver'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddDriverModal;
