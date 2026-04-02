import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'coast_guard'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!isLogin && formData.password !== formData.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      const roleFirstPageMap = {
        coast_guard: '/marine-map',
        fisheries_officer: '/analytics',
        marine_biologist: '/analytics',
        ngo_worker: '/marine-map'
      };

      const endpoint = isLogin ? '/login' : '/signup';
      const payload = isLogin 
        ? { username: formData.username, password: formData.password }
        : { 
            username: formData.username, 
            email: formData.email, 
            password: formData.password, 
            phone: formData.phone,
            role: formData.role
          };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (isLogin) {
        localStorage.setItem('access_token', data.access_token);
        // Redirect to first page allowed for their role
        const landingPage = roleFirstPageMap[data.role] || '/marine-map';
        navigate(landingPage);
        window.location.href = landingPage; // force full reload so AppContext re-reads JWT
      } else {
        // success signup
        setIsLogin(true); // switch to login screen
        setError('');
        alert(`Account created successfully as ${formData.role.replace('_', ' ')}. Please login.`);
        setFormData({ username: formData.username, email: '', password: '', confirmPassword: '', phone: '', role: 'coast_guard' });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background elements to simulate fluidity */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-24 -right-24 w-[32rem] h-[32rem] bg-secondary-container/20 rounded-full blur-3xl"></div>
      
      <main className="w-full max-w-md relative z-10 my-8">
        {/* Logo Branding */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-4xl" data-weight="fill" style={{ fontVariationSettings: "'FILL' 1" }}>waves</span>
            <span className="text-3xl font-extrabold tracking-tighter text-on-surface">OceanAI</span>
          </div>
        </div>
        
        {/* Login Card */}
        <div className="bg-surface-container-lowest editorial-shadow rounded-xl p-8 flex flex-col items-center">
          <header className="text-center mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-on-surface mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
            <p className="text-on-surface-variant font-medium text-sm">Marine Intelligence Dashboard</p>
          </header>
          
          <form className="w-full space-y-5" onSubmit={handleSubmit}>
            
            {/* Username Field (Both) */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Username</label>
              <div className="relative">
                <input required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline-variant" placeholder="Enter username" type="text" name="username" value={formData.username} onChange={handleChange} />
              </div>
            </div>

            {/* Signup specific fields */}
            {!isLogin && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Email</label>
                  <div className="relative">
                    <input required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline-variant" placeholder="name@domain.com" type="email" name="email" value={formData.email} onChange={handleChange} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Phone Number</label>
                  <div className="relative">
                    <input required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline-variant" placeholder="+1234567890" type="tel" name="phone" value={formData.phone} onChange={handleChange} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Role</label>
                  <div className="relative">
                    <select required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all" name="role" value={formData.role} onChange={handleChange}>
                      <option value="coast_guard">Coast Guard</option>
                      <option value="fisheries_officer">Fisheries Officer</option>
                      <option value="marine_biologist">Marine Biologist</option>
                      <option value="ngo_worker">NGO Worker</option>
                    </select>
                  </div>
                </div>
              </>
            )}
            
            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Password</label>
              <div className="relative">
                <input required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline-variant" placeholder="••••••••" type="password" name="password" value={formData.password} onChange={handleChange} />
              </div>
            </div>

            {/* Confirm Password Field (Signup only) */}
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant ml-1">Re-enter Password</label>
                <div className="relative">
                  <input required className="w-full bg-surface-container-low border-none rounded-lg px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline-variant" placeholder="••••••••" type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} />
                </div>
              </div>
            )}

            {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}
            
            {/* Submit Button */}
            <button disabled={loading} type="submit" className="w-full block text-center btn-gradient text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all text-sm uppercase tracking-widest mt-4 disabled:opacity-50">
              {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
            </button>
          </form>
          
          <div className="mt-8 pt-8 border-t border-outline-variant/10 w-full text-center">
            <button onClick={() => setIsLogin(!isLogin)} className="text-sm font-semibold text-primary hover:text-primary-container transition-colors gap-2 mx-auto inline-flex items-center">
              {isLogin ? 'Sign Up' : 'Back to Login'}
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </div>
        
        {/* Footer / Technical Disclaimer */}
        <footer className="mt-8 text-center pb-8">
          <p className="text-[10px] uppercase tracking-widest font-medium text-slate-400">
            © 2024 OceanAI Marine Intelligence. Built for the Ethereal Tide.
          </p>
          <div className="flex justify-center gap-6 mt-4">
            <a className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-primary transition-colors" href="#">Privacy</a>
            <a className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-primary transition-colors" href="#">Terms</a>
            <a className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-primary transition-colors" href="#">Support</a>
          </div>
        </footer>
      </main>
      
      {/* Aesthetic overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] contrast-150 mix-blend-multiply" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDHBYs8hUsvFdOQKrleWJuCl4id7CbbJp7gwfIk7djwEtGqgkJHyujBl3frAYMGSXA7dMBE0JI6KzOZzt8XC66zish549SOM9nnz0FRcYBxgJxWXBxXeFKoyxT_qEvI16QecTSuCHR4iklQWCFsJBNtFK7Ev-Kn5hnAN3-sezPiQlqZA8rIU5YDcrf5n43RLKfVQeFUVGI4-tygIeK15DnKEkUV4hzJvw7xyLv-DxqGaRxD7mXQAlEglJz_zDOZwuNCgiRhH3zUbQ')" }}>
      </div>
    </div>
  );
}
