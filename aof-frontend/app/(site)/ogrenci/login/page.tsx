"use client";

import { useState } from 'react';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import { GraduationCap, ArrowLeft, LogIn } from 'lucide-react';
import Link from 'next/link';

export default function OgrenciLogin() {
  const [tckn, setTckn] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setYukleniyor(true);
    setHata('');

    try {
      const res = await api.post('/Auth/Login', { tckn, sifre, rol: 'Ogrenci' });
      // Gelen veri kesin doğruysa giriş yap
      if(res.data && res.data.kullaniciId) {
        login(res.data);
        window.location.href = '/ogrenci'; 
      }
    } catch (err: any) {
      // SWAGGER KAPALIYSA VEYA API ÇÖKTÜYSE BURAYA DÜŞER!
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setHata("API ile bağlantı sağlanamadı. Lütfen sunucunun (Swagger) açık olduğundan emin olun.");
      } else {
        setHata(err.response?.data?.mesaj || "Giriş başarısız. TCKN veya şifre hatalı.");
      }
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '420px', backgroundColor: 'var(--bg-surface)', borderRadius: '16px', boxShadow: 'var(--shadow)', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderBottom: '1px solid var(--border)', padding: '2rem', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', backgroundColor: '#3b82f6', color: 'white', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' }}>
            <GraduationCap size={32} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Öğrenci Girişi</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>AÖF Öğrenci Bilgi Sistemine Hoş Geldiniz</p>
        </div>

        <form onSubmit={handleLogin} style={{ padding: '2rem' }}>
          {hata && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              {hata}
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>TC Kimlik Numarası</label>
            <input type="text" maxLength={11} required value={tckn} onChange={(e) => setTckn(e.target.value)} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.95rem', outline: 'none' }} placeholder="11 Haneli TCKN" />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Şifre</label>
            <input type="password" required value={sifre} onChange={(e) => setSifre(e.target.value)} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '0.95rem', outline: 'none' }} placeholder="••••••••" />
          </div>

          <button type="submit" disabled={yukleniyor} style={{ width: '100%', padding: '0.85rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 600, cursor: yukleniyor ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: yukleniyor ? 0.7 : 1, transition: 'all 0.2s' }}>
            {yukleniyor ? "Giriş Yapılıyor..." : <><LogIn size={20} /> Sisteme Giriş Yap</>}
          </button>
        </form>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', textAlign: 'center' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 }}>
            <ArrowLeft size={16} /> Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}