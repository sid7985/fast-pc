import React from 'react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Building2 } from 'lucide-react';

const VerifyBusinessStep = ({ onNext, onBack, updateData, data }: any) => {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onNext();
    };

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Business Verification</h2>
                <p className="text-slate-400">Verify your GSTIN and business activity.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                    label="GSTIN Number"
                    placeholder="22AAAAA0000A1Z5"
                    value={data.gstin || ''}
                    onChange={(e) => updateData({ gstin: e.target.value })}
                    required
                    leftIcon={<Building2 size={18} />}
                />

                <Input
                    label="PAN Number"
                    placeholder="ABCDE1234F"
                    value={data.pan || ''}
                    onChange={(e) => updateData({ pan: e.target.value })}
                    required
                />

                <div className="flex gap-4 pt-4">
                    <Button type="button" variant="outline" onClick={onBack} className="w-full">
                        Back
                    </Button>
                    <Button type="submit" className="w-full">
                        Continue
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default VerifyBusinessStep;
