import React, { useState } from 'react';
import { User, Bell, Shield, Palette, Database, Save, Loader2, Building, Globe, Clock, Key, Mail, Phone, X } from 'lucide-react';

// Reusable Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6 modal-content">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded text-gray-400">
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

const SettingsPage = () => {
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);
    const [activeTab, setActiveTab] = useState('company');

    const [settings, setSettings] = useState({
        companyName: 'FastFare Logistics',
        adminEmail: 'admin@fastfare.com',
        phone: '+91 98765 43210',
        address: '123 Logistics Hub, Industrial Area, Mumbai 400001',
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        notifications: true,
        emailAlerts: true,
        lowStockThreshold: 20,
        darkMode: false,
        autoBackup: true,
        dataRetention: '90',
        twoFactor: false,
    });

    // Security States
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showUserModal, setShowUserModal] = useState(false);
    const [users, setUsers] = useState([
        { id: '1', name: 'Admin User', email: 'admin@fastfare.com', role: 'admin', status: 'active' },
        { id: '2', name: 'Warehouse Mgr', email: 'manager@fastfare.com', role: 'manager', status: 'active' },
        { id: '3', name: 'Operator 1', email: 'op1@fastfare.com', role: 'operator', status: 'active' },
    ]);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: 'operator' });

    const handleAddUser = () => {
        if (!newUser.name || !newUser.email) return;
        setUsers([...users, { id: Date.now().toString(), ...newUser, status: 'active' }]);
        setNewUser({ name: '', email: '', role: 'operator' });
    };

    const handleRemoveUser = (id: string) => {
        setUsers(users.filter(u => u.id !== id));
    };

    const handleSave = async () => {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSaved(true);
        setLoading(false);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleChange = (key: string, value: any) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const tabs = [
        { id: 'company', label: 'Company Profile', icon: Building },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'warehouse', label: 'Warehouse Settings', icon: Database },
        { id: 'security', label: 'Security', icon: Shield },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
                <p className="text-gray-500 mt-1">Manage your warehouse and application preferences</p>
            </div>

            <div className="flex gap-6">
                {/* Sidebar Tabs */}
                <div className="w-56 bg-white rounded-xl border border-gray-200 p-2 h-fit">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {activeTab === 'company' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-6">Company Profile</h2>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Company Name</label>
                                    <input
                                        type="text"
                                        value={settings.companyName}
                                        onChange={(e) => handleChange('companyName', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Admin Email</label>
                                    <input
                                        type="email"
                                        value={settings.adminEmail}
                                        onChange={(e) => handleChange('adminEmail', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Phone Number</label>
                                    <input
                                        type="text"
                                        value={settings.phone}
                                        onChange={(e) => handleChange('phone', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Timezone</label>
                                    <select
                                        value={settings.timezone}
                                        onChange={(e) => handleChange('timezone', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                        <option value="UTC">UTC</option>
                                        <option value="America/New_York">America/New_York (EST)</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Business Address</label>
                                    <textarea
                                        value={settings.address}
                                        onChange={(e) => handleChange('address', e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-6">Notification Preferences</h2>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-gray-800 font-medium">Push Notifications</p>
                                        <p className="text-gray-500 text-sm">Receive real-time alerts in the app</p>
                                    </div>
                                    <button
                                        onClick={() => handleChange('notifications', !settings.notifications)}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${settings.notifications ? 'bg-blue-500' : 'bg-gray-300'}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.notifications ? 'translate-x-6' : ''}`} />
                                    </button>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-gray-800 font-medium">Email Alerts</p>
                                        <p className="text-gray-500 text-sm">Receive important updates via email</p>
                                    </div>
                                    <button
                                        onClick={() => handleChange('emailAlerts', !settings.emailAlerts)}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${settings.emailAlerts ? 'bg-blue-500' : 'bg-gray-300'}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.emailAlerts ? 'translate-x-6' : ''}`} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'warehouse' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-6">Warehouse Configuration</h2>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Low Stock Threshold</label>
                                    <input
                                        type="number"
                                        value={settings.lowStockThreshold}
                                        onChange={(e) => handleChange('lowStockThreshold', parseInt(e.target.value))}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">Alert when stock falls below this number</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Currency</label>
                                    <select
                                        value={settings.currency}
                                        onChange={(e) => handleChange('currency', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="INR">Indian Rupee (₹)</option>
                                        <option value="USD">US Dollar ($)</option>
                                        <option value="EUR">Euro (€)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">Data Retention</label>
                                    <select
                                        value={settings.dataRetention}
                                        onChange={(e) => handleChange('dataRetention', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="30">30 days</option>
                                        <option value="60">60 days</option>
                                        <option value="90">90 days</option>
                                        <option value="180">180 days</option>
                                        <option value="365">1 year</option>
                                    </select>
                                    <p className="text-xs text-gray-400 mt-1">How long to keep historical data</p>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-gray-800 font-medium">Auto Backup</p>
                                        <p className="text-gray-500 text-sm">Daily automatic backups</p>
                                    </div>
                                    <button
                                        onClick={() => handleChange('autoBackup', !settings.autoBackup)}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${settings.autoBackup ? 'bg-blue-500' : 'bg-gray-300'}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.autoBackup ? 'translate-x-6' : ''}`} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-6">Security Settings</h2>
                            <div className="space-y-4">
                                <button
                                    onClick={() => setShowPasswordModal(true)}
                                    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <Key size={20} className="text-gray-500" />
                                        <div className="text-left">
                                            <p className="text-gray-800 font-medium">Change Password</p>
                                            <p className="text-gray-500 text-sm">Update your account password</p>
                                        </div>
                                    </div>
                                    <span className="text-gray-400">→</span>
                                </button>
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <Shield size={20} className="text-gray-500" />
                                        <div className="text-left">
                                            <p className="text-gray-800 font-medium">Two-Factor Authentication</p>
                                            <p className="text-gray-500 text-sm">Add extra security to your account</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newState = !settings.twoFactor;
                                            handleChange('twoFactor', newState);
                                            // Mock toast or alert
                                            alert(`Two-Factor Authentication ${newState ? 'Enabled' : 'Disabled'}`);
                                        }}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${settings.twoFactor ? 'bg-blue-500' : 'bg-gray-300'}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.twoFactor ? 'translate-x-6' : ''}`} />
                                    </button>
                                </div>
                                <button onClick={() => setShowUserModal(true)} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <User size={20} className="text-gray-500" />
                                        <div className="text-left">
                                            <p className="text-gray-800 font-medium">Manage Users</p>
                                            <p className="text-gray-500 text-sm">Add or remove team members</p>
                                        </div>
                                    </div>
                                    <span className="text-gray-400">→</span>
                                </button>
                            </div>

                            {/* Password Modal */}
                            <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 mb-1">Current Password</label>
                                        <input type="password" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 mb-1">New Password</label>
                                        <input type="password" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 mb-1">Confirm Password</label>
                                        <input type="password" className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" />
                                    </div>
                                    <button
                                        onClick={() => {
                                            setShowPasswordModal(false);
                                            alert('Password updated successfully');
                                        }}
                                        className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors mt-2"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            </Modal>

                            {/* User Management Modal */}
                            <Modal isOpen={showUserModal} onClose={() => setShowUserModal(false)} title="Manage Users">
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-5 gap-3">
                                            <input
                                                placeholder="Name"
                                                value={newUser.name}
                                                onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                                                className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <input
                                                placeholder="Email"
                                                value={newUser.email}
                                                onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                                className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <button
                                                onClick={handleAddUser}
                                                className="bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>

                                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-gray-50 text-gray-600">
                                                <tr>
                                                    <th className="px-4 py-2 font-medium">User</th>
                                                    <th className="px-4 py-2 font-medium">Role</th>
                                                    <th className="px-4 py-2 font-medium">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {users.map(u => (
                                                    <tr key={u.id}>
                                                        <td className="px-4 py-2">
                                                            <div className="font-medium text-gray-800">{u.name}</div>
                                                            <div className="text-xs text-gray-400">{u.email}</div>
                                                        </td>
                                                        <td className="px-4 py-2 capitalize text-gray-600">{u.role}</td>
                                                        <td className="px-4 py-2">
                                                            <button
                                                                onClick={() => handleRemoveUser(u.id)}
                                                                className="text-red-500 hover:text-red-700 text-xs font-medium"
                                                            >
                                                                Remove
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </Modal>
                        </div>
                    )}

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Save size={18} />
                            )}
                            {saved ? 'Saved!' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
