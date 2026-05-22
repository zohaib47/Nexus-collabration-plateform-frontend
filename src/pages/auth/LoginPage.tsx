import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Building2,
  CircleDollarSign,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/Button";
import { UserRole } from "../../types";
import toast from "react-hot-toast";

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("entrepreneur");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Password progress calculation
  const passwordProgress = Math.min((password.length / 8) * 100, 100);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await (login({ email, password, role }) as any);
      if (!response || !response.user) return;

      const actualRole = response.user.role;

      if (actualRole !== role) {
        const errorMsg = `Unauthorized: This account is registered as an ${actualRole}.`;
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      toast.success(`Welcome back, ${response.user.fullName}!`);
      navigate(
        actualRole === "entrepreneur"
          ? "/dashboard/entrepreneur"
          : "/dashboard/investor",
      );
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Invalid email or password";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden font-sans">
      {/* --- BACKGROUND WITH IMAGES --- */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-primary-900/40 backdrop-blur-[2px] z-10" />
        <img
          src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80"
          alt="Collaboration"
          className="w-full h-full object-cover"
        />
      </div>

      {/* --- GLASS CONTAINER --- */}
      <div className="relative z-20 w-full max-w-5xl mx-4 flex flex-col md:flex-row bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] shadow-2xl overflow-hidden">
        {/* Left Side: Info/Branding */}
        <div className="md:w-1/2 p-12 flex flex-col justify-center text-white bg-gradient-to-br from-primary-600/20 to-transparent">
          <div className="mb-8">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 border border-white/30">
              <LogIn size={32} className="text-white" />
            </div>
            <h1 className="text-4xl font-black tracking-tight mb-4">
              Business <span className="text-primary-400">Nexus</span>
            </h1>
            <p className="text-gray-200 text-lg leading-relaxed">
              The ultimate bridge between visionary{" "}
              <span className="font-bold text-white underline decoration-primary-400">
                Entrepreneurs
              </span>{" "}
              and elite{" "}
              <span className="font-bold text-white underline decoration-primary-400">
                Investors
              </span>
              .
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm bg-white/5 p-3 rounded-xl border border-white/10">
              <CheckCircle2 size={18} className="text-primary-400" />
              <span>Verified Global Investment Opportunities</span>
            </div>
            <div className="flex items-center gap-3 text-sm bg-white/5 p-3 rounded-xl border border-white/10">
              <CheckCircle2 size={18} className="text-primary-400" />
              <span>Secure Pitch Deck Management</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:w-1/2 bg-white/90 p-8 md:p-12">
          <div className="max-w-sm mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
              <p className="text-gray-500 text-sm mt-1">
                Access your professional dashboard
              </p>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-3 flex items-center text-red-700 animate-shake">
                <AlertCircle size={18} className="mr-2 shrink-0" />
                <p className="text-xs font-bold uppercase">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Toggle */}
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRole("entrepreneur")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${role === "entrepreneur" ? "bg-white text-primary-600 shadow-sm" : "text-gray-500"}`}
                >
                  <Building2 size={14} /> Entrepreneur
                </button>
                <button
                  type="button"
                  onClick={() => setRole("investor")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${role === "investor" ? "bg-white text-primary-600 shadow-sm" : "text-gray-500"}`}
                >
                  <CircleDollarSign size={14} /> Investor
                </button>
              </div>

              {/* Email Input */}
              <div className="relative group">
                <label className="text-xs font-bold text-gray-400 uppercase mb-1 block ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-600 transition-colors"
                    size={18}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 outline-none transition-all text-sm"
                    placeholder="zee@nexus.com"
                    required
                  />
                </div>
              </div>

              {/* Password Input with Smart Border */}
              <div className="relative group">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[10px] font-bold text-primary-600 hover:underline"
                  >
                    Forgot?
                  </Link>{" "}
                </div>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-600 transition-colors"
                    size={18}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 outline-none transition-all text-sm"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                  {/* Smart Progress Border Bottom */}
                  <div className="absolute bottom-0 left-0 h-[3px] bg-gray-200 w-full rounded-b-xl overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all duration-500 ease-out"
                      style={{ width: `${passwordProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                fullWidth
                isLoading={isLoading}
                className="py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-600/20 active:scale-[0.98] transition-all"
              >
                Access Dashboard
              </Button>
            </form>

            <p className="mt-8 text-center text-gray-500 text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-primary-600 font-bold hover:underline"
              >
                Register Now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
