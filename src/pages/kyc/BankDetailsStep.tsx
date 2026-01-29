import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Database, CreditCard, User } from 'lucide-react';

const BankDetailsStep = ({ onNext, onBack, updateData, data }: any) => {
    return (
        <div className="space-y-6">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white">Bank Account Setup</h2>
                <p className="text-slate-400">We'll deposit ₹1 to verify ownership instantly.</p>
            </div>

            <Input
                label="Account Holder Name"
                placeholder="As per bank records"
                leftIcon={<User size={18} />}
                defaultValue={data.accountName}
                onChange={(e) => updateData({ accountName: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-4">
                <Input
                    label="Account Number"
                    placeholder="0000000000"
                    leftIcon={<Database size={18} />}
                    defaultValue={data.accountNumber}
                    onChange={(e) => updateData({ accountNumber: e.target.value })}
                />
                <Input
                    label="IFSC Code"
                    placeholder="HDFC0001234"
                    leftIcon={<CreditCard size={18} />}
                    defaultValue={data.ifsc}
                    onChange={(e) => updateData({ ifsc: e.target.value })}
                />
            </div>

            <div className="flex gap-4 pt-4">
                <Button variant="ghost" onClick={onBack} className="w-1/3">Back</Button>
                <Button onClick={onNext} className="w-2/3">Verify & Continue</Button>
            </div>
        </div>
    );
};

export default BankDetailsStep;
