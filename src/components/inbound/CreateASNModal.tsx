import React, { useState } from 'react';
import { X, Save, Plus, Trash } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import api from '../../lib/api';

interface CreateASNModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    vehicles: any[]; // List of vehicles to select from
}

const CreateASNModal: React.FC<CreateASNModalProps> = ({ isOpen, onClose, onSuccess, vehicles }) => {
    if (!isOpen) return null;

    const [loading, setLoading] = useState(false);
    const [items, setItems] = useState([{ sku: '', name: '', expectedQty: 1 }]);
    const [formData, setFormData] = useState({
        provider: '',
        expectedArrival: '',
        vehicleId: '',
        notes: ''
    });

    const handleItemChange = (index: number, field: string, value: any) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const addItem = () => setItems([...items, { sku: '', name: '', expectedQty: 1 }]);
    const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/inbound', {
                ...formData,
                items
            });
            onSuccess();
            onClose();
            setFormData({ provider: '', expectedArrival: '', vehicleId: '', notes: '' });
            setItems([{ sku: '', name: '', expectedQty: 1 }]);
        } catch (error) {
            alert("Failed to create ASN");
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

                <h3 className="text-xl font-bold text-white mb-6">Create ASN (Inbound Notice)</h3>

                <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            name="provider"
                            label="Supplier / Provider"
                            placeholder="Global Electronics Ltd"
                            required
                            value={formData.provider}
                            onChange={e => setFormData({ ...formData, provider: e.target.value })}
                        />
                        <Input
                            name="expectedArrival"
                            label="Expected Arrival"
                            type="datetime-local"
                            required
                            value={formData.expectedArrival}
                            onChange={e => setFormData({ ...formData, expectedArrival: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-300 block mb-1.5">Assigned Vehicle (Optional)</label>
                        <select
                            className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded-lg px-3 py-2.5 text-sm"
                            value={formData.vehicleId}
                            onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}
                        >
                            <option value="">-- Select Inbound Vehicle --</option>
                            {vehicles.map(v => (
                                <option key={v._id} value={v._id}>{v.numberPlate} ({v.type})</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-800">
                        <div className="flex justify-between items-center">
                            <h4 className="text-sm font-semibold text-slate-400">Items Manifest</h4>
                            <Button type="button" size="sm" variant="ghost" onClick={addItem}><Plus size={16} className="mr-1" /> Add Item</Button>
                        </div>

                        {items.map((item, index) => (
                            <div key={index} className="flex gap-2 items-end">
                                <div className="flex-1">
                                    {index === 0 && <label className="text-xs text-slate-500 mb-1 block">SKU</label>}
                                    <Input placeholder="PROD-001" value={item.sku} onChange={e => handleItemChange(index, 'sku', e.target.value)} />
                                </div>
                                <div className="flex-[2]">
                                    {index === 0 && <label className="text-xs text-slate-500 mb-1 block">Product Name</label>}
                                    <Input placeholder="Widget X" value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} />
                                </div>
                                <div className="w-24">
                                    {index === 0 && <label className="text-xs text-slate-500 mb-1 block">Qty</label>}
                                    <Input type="number" placeholder="10" value={item.expectedQty} onChange={e => handleItemChange(index, 'expectedQty', parseInt(e.target.value))} />
                                </div>
                                <button type="button" onClick={() => removeItem(index)} className="p-2.5 text-slate-500 hover:text-red-500">
                                    <Trash size={18} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <Input name="notes" label="Notes" placeholder="Special handling instructions..." value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>
                            <Save size={18} className="mr-2" /> Create ASN
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateASNModal;
