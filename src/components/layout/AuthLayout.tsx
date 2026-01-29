import React from 'react';
import logo from '../../assets/logo.png';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen bg-slate-950 flex font-sans">
            {/* Left Side - Hero / Branding (Wider on large screens) */}
            <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center border-r border-slate-800">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/10 z-0" />

                <div className="relative z-10 p-12 max-w-lg text-center">
                    <img src={logo} alt="FastFare Logo" className="w-24 h-24 object-contain mx-auto mb-8" />
                    <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">FastFare Logistics</h1>
                    <p className="text-slate-400 text-lg leading-relaxed">
                        Powers the next generation of logistics.
                        <br />
                        Manage warehouses, fleets, and inventory in one unified ecosystem.
                    </p>
                </div>

                {/* Decorative Circles */}
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl opacity-50" />
                <div className="absolute top-1/2 -right-24 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl opacity-30" />
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="max-w-md w-full">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
                        <p className="text-slate-400">{subtitle}</p>
                    </div>

                    {children}

                    <div className="mt-8 text-center text-sm text-slate-500">
                        © 2026 FastFare Logistics. All rights reserved.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
