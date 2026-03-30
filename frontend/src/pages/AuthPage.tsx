import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle, Users, BarChart3, MessageSquare } from 'lucide-react';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Terjadi kesalahan, coba lagi');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: <CheckCircle size={18} />, text: 'Kelola tugas dengan Kanban Board' },
    { icon: <Users size={18} />, text: 'Pantau kinerja seluruh tim' },
    { icon: <MessageSquare size={18} />, text: 'Chat realtime dalam satu aplikasi' },
    { icon: <BarChart3 size={18} />, text: 'Laporan aktivitas otomatis' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <span className="text-white font-bold text-xl">Cicle</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Kelola Tim &<br />Proyek dalam<br />Satu Aplikasi
          </h1>
          <p className="text-indigo-200 text-lg mb-10">
            Simple, tapi efektif. Bantu owner & manager bebas dari stres kerjaan.
          </p>
          <div className="space-y-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90">
                <div className="text-indigo-300">{f.icon}</div>
                <span className="text-sm font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
          <p className="text-white/80 text-sm italic mb-3">
            "Akhirnya tim saya bisa kerja lebih rapi dan saya bisa pantau semuanya dari satu tempat!"
          </p>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-400 flex items-center justify-center text-white font-bold text-sm">B</div>
            <div>
              <p className="text-white font-semibold text-sm">Budi Santoso</p>
              <p className="text-indigo-300 text-xs">CEO, PT. Maju Bersama</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black">C</span>
            </div>
            <span className="text-slate-800 font-bold text-xl">Cicle</span>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-800 mb-1">
            {mode === 'login' ? 'Selamat datang kembali!' : 'Buat akun baru'}
          </h2>
          <p className="text-slate-500 text-sm mb-8">
            {mode === 'login'
              ? 'Masuk untuk melanjutkan ke workspace Anda'
              : 'Daftar gratis dan mulai kelola tim Anda'}
          </p>

          {/* Demo credentials */}
          {mode === 'login' && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 mb-6 text-xs text-indigo-700">
              <strong>Demo:</strong> admin@cicle.app / password
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="contoh@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="Masukkan password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 text-sm mt-2"
            >
              {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-indigo-600 font-semibold hover:underline"
            >
              {mode === 'login' ? 'Daftar gratis' : 'Masuk disini'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
