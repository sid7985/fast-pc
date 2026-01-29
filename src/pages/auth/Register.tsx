import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, ArrowRight } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api from '../../lib/api';

const Register = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await api.post('/auth/register', { name, email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            navigate('/kyc');
        } catch (err: any) {
            console.error("Registration failed", err);
            alert(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create Account"
            subtitle="Join FastFare WMS to streamline your logistics and inventory."
        >
            <form onSubmit={handleRegister} className="space-y-4">
                <Input
                    label="Full Name"
                    placeholder="John Doe"
                    leftIcon={<User size={18} />}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <Input
                    label="Email Address"
                    type="email"
                    placeholder="john@company.com"
                    leftIcon={<Mail size={18} />}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    placeholder="Create a strong password"
                    leftIcon={<Lock size={18} />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <div className="pt-2">
                    <Button type="submit" isLoading={loading} className="w-full" size="lg">
                        Create Account <ArrowRight size={18} className="ml-2" />
                    </Button>
                </div>

                <div className="text-center text-sm text-slate-400">
                    Already have an account?{' '}
                    <NavLink to="/login" className="text-blue-500 hover:text-blue-400 font-medium">
                        Sign In
                    </NavLink>
                </div>
            </form>
        </AuthLayout>
    );
};

export default Register;
