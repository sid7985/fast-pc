import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, Package, Navigation, LogOut, CheckCircle } from 'lucide-react';
import api from '@/lib/api';

const DriverHome = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState<any>(null);
    const [trip, setTrip] = useState<any>(null);

    useEffect(() => {
        // Custom check since we use 'driverToken' here
        const token = localStorage.getItem('driverToken');
        if (!token) {
            navigate('/mobile/login');
            return;
        }

        const fetchProfile = async () => {
            try {
                // Need to manually pass header because global interceptor uses 'token' (User)
                const res = await api.get('/driver-auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setDriver(res.data.driver);
                setTrip(res.data.activeTrip);
            } catch (err) {
                localStorage.removeItem('driverToken');
                navigate('/mobile/login');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [navigate]);

    const handleUpdateStatus = async (status: string) => {
        if (!trip) return;
        try {
            await api.put(`/trips/${trip._id}/status`, { status });
            // Refresh
            window.location.reload();
        } catch (err) {
            alert('Update failed');
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-950 pb-20">
            {/* Header */}
            <div className="bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center sticky top-0 z-10">
                <div>
                    <div className="text-xs text-slate-400">Welcome,</div>
                    <div className="text-lg font-bold text-white">{driver?.name}</div>
                </div>
                <button onClick={() => { localStorage.removeItem('driverToken'); navigate('/mobile/login'); }} className="text-slate-500">
                    <LogOut size={20} />
                </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
                {!trip ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center">
                            <CheckCircle size={40} className="text-emerald-500" />
                        </div>
                        <h3 className="text-xl font-bold text-white">No Active Trips</h3>
                        <p className="text-slate-400 max-w-xs">You are currently idle. Wait for dispatch to assign a new route.</p>
                    </div>
                ) : (
                    <>
                        {/* Trip Card */}
                        <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="text-blue-200 text-sm font-medium">Trip ID</div>
                                    <div className="text-2xl font-bold">{trip.tripId}</div>
                                </div>
                                <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm uppercase">
                                    {trip.status}
                                </div>
                            </div>

                            <div className="space-y-4 relative">
                                {/* Connector line */}
                                <div className="absolute left-2 top-2 bottom-10 w-0.5 bg-blue-400/50"></div>

                                <div className="flex gap-4 relative z-10">
                                    <div className="w-4 h-4 rounded-full bg-white mt-1 shrink-0 shadow"></div>
                                    <div>
                                        <div className="text-blue-100 text-xs">Origin</div>
                                        <div className="font-semibold">{trip.route.origin}</div>
                                    </div>
                                </div>
                                <div className="flex gap-4 relative z-10">
                                    <div className="w-4 h-4 rounded-full bg-blue-950 mt-1 shrink-0 border-2 border-white shadow"></div>
                                    <div>
                                        <div className="text-blue-100 text-xs">Destination</div>
                                        <div className="font-semibold">{trip.route.destination}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-4">
                            <button className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center gap-2 hover:bg-slate-800 transition-colors">
                                <Navigation className="text-blue-500" />
                                <span className="text-white text-sm font-medium">Navigate</span>
                            </button>
                            <button className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center gap-2 hover:bg-slate-800 transition-colors">
                                <Phone className="text-emerald-500" />
                                <span className="text-white text-sm font-medium">Contact</span>
                            </button>
                        </div>

                        {/* Manifest */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                            <div className="p-4 border-b border-slate-800 font-semibold text-white flex gap-2">
                                <Package className="text-blue-500" /> Cargo Manifest
                            </div>
                            <div className="p-4 text-sm text-slate-400">
                                Check manifest details in paperwork.
                            </div>
                        </div>

                        {/* Status Slider Area */}
                        <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-950 border-t border-slate-900">
                            {trip.status === 'scheduled' && (
                                <button onClick={() => handleUpdateStatus('in_transit')} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20">
                                    Start Trip
                                </button>
                            )}
                            {trip.status === 'in_transit' && (
                                <button onClick={() => handleUpdateStatus('completed')} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20">
                                    Mark Delivered
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default DriverHome;
