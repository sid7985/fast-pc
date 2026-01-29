import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Lock, Mail, ChevronRight, Loader2 } from 'lucide-react';
import api from '@/lib/api';

const DriverLogin = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/driver-auth/login', { email, password });
            localStorage.setItem('driverToken', res.data.token);
            // Optionally store driver info
            navigate('/mobile/home');
        } catch (err) {
            alert('Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <div className="mx-auto w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                        <Truck size={32} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Driver Partner App</h2>
                    <p className="text-slate-400 mt-2">Sign in to view your trips.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute left-3 top-3.5 text-slate-500" size={20} />
                            <input
                                type="email"
                                placeholder="Driver Email"
                                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3.5 text-slate-500" size={20} />
                            <input
                                type="password"
                                placeholder="Password"
                                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 active:scale-95 transition-transform flex items-center justify-center"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <>Sign In <ChevronRight className="ml-2" /></>}
                    </button>
                </form>

                <div className="text-center text-xs text-slate-500">
                    FastFare Logistics &bull; Build v1.0
                </div>
            </div>
        </div>
    );
};

export default DriverLogin;
