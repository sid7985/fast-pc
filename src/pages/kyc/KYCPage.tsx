import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import StepWizard from '../../components/ui/StepWizard';
import VerifyBusinessStep from './VerifyBusinessStep';
import BankDetailsStep from './BankDetailsStep';

const KYCPage: React.FC = () => {
    const navigate = useNavigate();

    const handleComplete = (data: any) => {
        console.log('KYC Completed:', data);
        navigate('/'); // Go to Dashboard
    };

    const steps = [
        { id: 'business', title: 'Business Info', component: <VerifyBusinessStep /> },
        { id: 'bank', title: 'Bank Details', component: <BankDetailsStep /> },
        { id: 'review', title: 'Review', component: <div className="text-white text-center p-8">Review Screen Placeholder (Click below to Finish) <br /><br /><button onClick={() => handleComplete({})} className="bg-blue-600 p-2 rounded">Complete Setup</button></div> }
        // Simplified review step for brevity
    ];

    return (
        <AuthLayout
            title="Complete Setup"
            subtitle="Just a few more steps to activate your account."
        >
            <StepWizard steps={steps} onComplete={handleComplete} />
        </AuthLayout>
    );
};

export default KYCPage;
