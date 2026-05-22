import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, CircleDollarSign, Building2, AlertCircle, Eye, EyeOff, TrendingUp, ShieldCheck, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { UserRole } from '../../types';

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('entrepreneur');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    try {
      await register({ fullName, email, password, role });
      navigate(role === 'entrepreneur' ? '/dashboard/entrepreneur' : '/dashboard/investor');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row overflow-hidden font-sans">
      
      {/* LEFT SIDE: Wahi Glassmorphism Panel jo aapne manga (2nd Last Wala) */}
      <div className="relative hidden lg:flex lg:w-[45%] bg-[#042F2E] items-center justify-center p-12 overflow-hidden">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80" 
            alt="Business Background" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900/80 via-secondary-950/90 to-black/50" />
        </div>

        {/* Floating Glass Card */}
        <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-accent-500 rounded-xl flex items-center justify-center shadow-lg shadow-accent-500/30">
               <TrendingUp size={28} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">Business Nexus</span>
          </div>
          
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-6">
            Invest in the <span className="text-accent-400">Future</span> of Innovation.
          </h1>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-secondary-500/20 p-2 rounded-lg">
                <ShieldCheck className="text-secondary-400" size={20} />
              </div>
              <div>
                <h3 className="text-white font-semibold">Verified Opportunities</h3>
                <p className="text-gray-400 text-sm">Access to vetted startups and global investors.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-accent-500/20 p-2 rounded-lg">
                <Globe className="text-accent-400" size={20} />
              </div>
              <div>
                <h3 className="text-white font-semibold">Global Network</h3>
                <p className="text-gray-400 text-sm">Connect across borders with zero friction.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Blur Orbs */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary-500/20 rounded-full blur-[100px]" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-accent-500/10 rounded-full blur-[100px]" />
      </div>

      {/* RIGHT SIDE: Form with In-Field Labels & Responsive Icons */}
      <div className="w-full lg:w-[55%] flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-gray-50/50">
        <div className="w-full max-w-lg animate-slide-in">
          
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Get Started</h2>
            <p className="mt-2 text-gray-500 font-medium">Create your account to join the network.</p>
          </div>

          {error && (
            <div className="mb-6 bg-error-50 border-l-4 border-error-500 p-4 rounded-xl flex items-center text-error-700 animate-slide-in">
              <AlertCircle size={20} className="mr-3 shrink-0" />
              <p className="text-xs sm:text-sm font-bold">{error}</p>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Role Toggle Selector */}
            <div className="bg-gray-200/60 p-1.5 rounded-2xl flex gap-1 mb-6 shadow-inner">
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 ${
                  role === 'entrepreneur' 
                  ? 'bg-white text-primary-600 shadow-md transform scale-[1.01]' 
                  : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setRole('entrepreneur')}
              >
                <Building2 size={16} /> Entrepreneur
              </button>
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 ${
                  role === 'investor' 
                  ? 'bg-white text-primary-600 shadow-md transform scale-[1.01]' 
                  : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setRole('investor')}
              >
                <CircleDollarSign size={16} /> Investor
              </button>
            </div>

            {/* In-Field Input: Full Name */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                <User size={20} />
              </div>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-gray-700 placeholder-gray-400 font-medium"
                required
              />
            </div>

            {/* In-Field Input: Email */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                <Mail size={20} />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-gray-700 placeholder-gray-400 font-medium"
                required
              />
            </div>

            {/* Password Row - Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                  <Lock size={20} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white border border-gray-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-gray-700 placeholder-gray-400 font-medium"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                  <Lock size={20} />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white border border-gray-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-gray-700 placeholder-gray-400 font-medium"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              className="py-4 mt-4 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold text-lg shadow-xl shadow-primary-500/20 active:scale-[0.98] transition-all"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-8 text-center text-gray-500 font-medium">
            Already a member?{' '}
            <Link to="/login" className="text-primary-600 font-bold hover:text-primary-700 underline underline-offset-4">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};