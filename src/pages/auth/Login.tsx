import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api from '../../lib/api';

const Login = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await api.post('/auth/login', { email, password });
            // Store token in localStorage
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));

            // Navigate
            navigate('/');
        } catch (err: any) {
            console.error("Login failed", err);
            alert(err.response?.data?.message || "Invalid credentials. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome Back!"
            subtitle="Sign in to access your warehouse dashboard and manage fleet operations."
        >
            <form onSubmit={handleLogin} className="space-y-6">
                <Input
                    label="Email Address"
                    type="email"
                    placeholder="admin@fastfare.com"
                    leftIcon={<Mail size={18} />}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <div>
                    <Input
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        leftIcon={<Lock size={18} />}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <div className="flex justify-end mt-2">
                        <a href="#" className="text-sm text-blue-500 hover:text-blue-400 font-medium">Forgot Password?</a>
                    </div>
                </div>

                <Button type="submit" isLoading={loading} className="w-full" size="lg">
                    Sign In <ArrowRight size={18} className="ml-2" />
                </Button>

                <div className="text-center text-sm text-slate-400">
                    Don't have an account?{' '}
                    <NavLink to="/register" className="text-blue-500 hover:text-blue-400 font-medium">
                        Create Account
                    </NavLink>
                </div>
            </form>
        </AuthLayout>
    );
};

export default Login;
