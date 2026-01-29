import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface Step {
    id: string;
    title: string;
    component: React.ReactNode;
}

interface StepWizardProps {
    steps: Step[];
    onComplete: (data: any) => void;
}

const StepWizard: React.FC<StepWizardProps> = ({ steps, onComplete }) => {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [formData, setFormData] = useState({});

    const isLastStep = currentStepIndex === steps.length - 1;

    const nextStep = () => {
        if (isLastStep) {
            onComplete(formData);
        } else {
            setCurrentStepIndex((prev) => prev + 1);
        }
    };

    const prevStep = () => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex((prev) => prev - 1);
        }
    };

    const updateFormData = (data: any) => {
        setFormData((prev) => ({ ...prev, ...data }));
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            {/* Progress Bar */}
            <div className="flex items-center justify-between mb-8 relative">
                {/* Connecting Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-800 -z-10" />

                {steps.map((step, index) => {
                    const isCompleted = index < currentStepIndex;
                    const isCurrent = index === currentStepIndex;

                    return (
                        <div key={step.id} className="flex flex-col items-center">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors bg-slate-950 ${isCompleted ? 'border-emerald-500 text-emerald-500' :
                                        isCurrent ? 'border-blue-500 text-blue-500 shadow-lg shadow-blue-500/20' :
                                            'border-slate-700 text-slate-500'
                                    }`}
                            >
                                {isCompleted ? <Check size={20} /> : <span className="font-bold">{index + 1}</span>}
                            </div>
                            <span className={`text-xs font-medium mt-2 ${isCurrent ? 'text-white' : 'text-slate-500'}`}>
                                {step.title}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Step Content */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
                {React.cloneElement(steps[currentStepIndex].component as React.ReactElement, {
                    onNext: nextStep,
                    onBack: prevStep,
                    data: formData,
                    updateData: updateFormData,
                    isLastStep
                })}
            </div>
        </div>
    );
};

export default StepWizard;
