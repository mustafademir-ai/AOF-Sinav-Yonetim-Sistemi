"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Lock, Mail, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata('');
    setYukleniyor(true);

    try {
      // Senin yazdığın backend ucuna istek atıyoruz
      const res = await api.post('/Auth/AdminLogin', { email, sifre });
      
      // Giriş başarılıysa kilidi açacak token'ı tarayıcı hafızasına yazıyoruz
      localStorage.setItem('adminToken', res.data.token);
      localStorage.setItem('adminInfo', JSON.stringify(res.data.kullanici));
      
      // Ve efsanevi admin paneline fırlatıyoruz!
      router.push('/admin');
    } catch (err: any) {
      setHata(err.response?.data?.mesaj || "Giriş yapılamadı. Bilgilerinizi kontrol edin.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ backgroundColor: 'var(--bg-surface)', padding: '3rem', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '450px', border: '1px solid var(--border)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ width: '72px', height: '72px', backgroundColor: 'var(--primary)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)' }}>
            <ShieldCheck color="white" size={36} />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 0.5rem 0', letterSpacing: '-0.5px' }}>Yönetim Paneli</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Sisteme erişmek için yetkili girişi yapınız.</p>
        </div>

        {hata && (
          <div className="animate-in fade-in" style={{ backgroundColor: '#fef2f2', color: '#ef4444', padding: '12px 16px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', border: '1px solid #fee2e2' }}>
            <AlertCircle size={18} /> {hata}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              required type="email" placeholder="Kurumsal E-Posta" value={email} onChange={e => setEmail(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 42px', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s' }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              required type="password" placeholder="Şifre" value={sifre} onChange={e => setSifre(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 42px', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s' }}
            />
          </div>

          <button 
            type="submit" disabled={yukleniyor}
            style={{ marginTop: '1rem', width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'var(--primary)', color: 'white', fontSize: '1rem', fontWeight: 700, cursor: yukleniyor ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)' }}
          >
            {yukleniyor ? <Loader2 size={20} className="animate-spin" /> : 'Sisteme Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  );
}