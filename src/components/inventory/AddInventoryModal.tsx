import React, { useState } from 'react';
import { X, Save, Package } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import api from '../../lib/api';

interface AddInventoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

const AddInventoryModal: React.FC<AddInventoryModalProps> = ({ isOpen, onClose, onSuccess }) => {
    if (!isOpen) return null;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        sku: '',
        name: '',
        category: '',
        price: '',
        stock: '',
        zone: 'Zone A',
        rack: '',
        bin: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/inventory', {
                ...formData,
                location: {
                    zone: formData.zone,
                    rack: formData.rack,
                    bin: formData.bin
                }
            });
            if (onSuccess) onSuccess();
            onClose();
            setFormData({ sku: '', name: '', category: '', price: '', stock: '', zone: 'Zone A', rack: '', bin: '' });
        } catch (error: any) {
            console.error("Failed to add item", error);
            alert(error.response?.data?.message || "Failed to add item.");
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

                <h3 className="text-xl font-bold text-white mb-6">Add New SKU</h3>

                <form onSubmit={handleSave} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Input name="sku" label="SKU Code" placeholder="PROD-001" required value={formData.sku} onChange={handleChange} />
                        <Input name="category" label="Category" placeholder="Electronics" required value={formData.category} onChange={handleChange} />
                    </div>

                    <Input name="name" label="Product Name" placeholder="Wireless Headphones" required value={formData.name} onChange={handleChange} />

                    <div className="grid grid-cols-2 gap-4">
                        <Input name="price" label="Price (₹)" type="number" required value={formData.price} onChange={handleChange} />
                        <Input name="stock" label="Initial Stock" type="number" required value={formData.stock} onChange={handleChange} />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-800">
                        <h4 className="text-sm font-semibold text-slate-400">Warehouse Location</h4>
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">Zone</label>
                                <select name="zone" value={formData.zone} onChange={handleChange} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-sm text-white">
                                    <option>Zone A</option>
                                    <option>Zone B</option>
                                    <option>Cold Storage</option>
                                    <option>Receiving</option>
                                </select>
                            </div>
                            <Input name="rack" label="Rack" placeholder="R-01" value={formData.rack} onChange={handleChange} />
                            <Input name="bin" label="Bin" placeholder="B-12" value={formData.bin} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>
                            <Save size={18} className="mr-2" /> Add Item
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddInventoryModal;
