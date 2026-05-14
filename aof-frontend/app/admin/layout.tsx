"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from "next-themes"; // Koyu Tema için Eklendi
import { 
  LayoutDashboard, Users, GraduationCap, Building2, 
  CalendarRange, MapPin, BadgeDollarSign, Megaphone, 
  LogOut, DoorOpen, ClipboardSignature, Sun, Moon, User
} from 'lucide-react';
import { useAuthStore } from '@/lib/authStore';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  const [yetkiliMi, setYetkiliMi] = useState(false);
  
  // Tema State'leri
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // KORUMA KALKANI (GUARD) - Token yoksa Login'e atar
  useEffect(() => {
    setMounted(true); // Tema butonunun SSR hatası vermemesi için
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin-login');
    } else {
      setYetkiliMi(true);
    }
  }, [router]);

  const handleCikisYap = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    logout();
    router.push('/admin-login');
  };

  const menuItems = [
    { name: 'Dashboard (Özet)', href: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Öğrenci Yönetimi', href: '/admin/ogrenciler', icon: <GraduationCap size={20} /> },
    { name: 'Gözetmen Yönetimi', href: '/admin/gozetmenler', icon: <Users size={20} /> },
    { name: 'Bina Yönetimi', href: '/admin/binalar', icon: <Building2 size={20} /> },
    { name: 'Sınıf Yönetimi', href: '/admin/siniflar', icon: <DoorOpen size={20} /> },
    { name: 'Sınav Oturumları', href: '/admin/sinavlar', icon: <CalendarRange size={20} /> },
    { name: 'Yerleşim ve Atama', href: '/admin/atamalar', icon: <MapPin size={20} /> },
    { name: 'Sınav Yoklama', href: '/admin/yoklama', icon: <ClipboardSignature size={20} /> },
    { name: 'Finans ve Ödemeler', href: '/admin/finans', icon: <BadgeDollarSign size={20} /> },
    { name: 'İçerik (Duyuru/Haber)', href: '/admin/icerik', icon: <Megaphone size={20} /> },
  ];

  if (!yetkiliMi) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
      
      {/* SOL MENÜ (SİDEBAR) */}
      <aside style={{ 
        width: '280px', backgroundColor: 'var(--bg-surface)', 
        borderRight: '1px solid var(--border)', padding: '2rem 1.5rem',
        display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh',
        boxShadow: '4px 0 15px rgba(0,0,0,0.03)', zIndex: 10
      }}>
        <div style={{ marginBottom: '2.5rem', padding: '0 0.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1.2rem' }}>
            AÖF
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.5px', margin: 0 }}>
            ADMIN <span style={{ color: 'var(--primary)', fontWeight: 600 }}>PRO</span>
          </h2>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', overflowY: 'auto' }}>
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
               <Link key={item.href} href={item.href} style={{
                 display: 'flex', alignItems: 'center', gap: '12px',
                 padding: '12px 16px', borderRadius: '10px', textDecoration: 'none',
                 fontSize: '0.95rem', fontWeight: isActive ? 700 : 600, transition: 'all 0.2s',
                 backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                 color: isActive ? 'white' : 'var(--text-muted)'
               }}>
                 {item.icon}
                 {item.name}
               </Link>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', marginTop: '1rem' }}>
          <button 
            onClick={handleCikisYap}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
              padding: '12px 16px', borderRadius: '10px', border: '1px solid #ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.05)', color: '#ef4444', 
              fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            <LogOut size={20} /> Sistemden Çıkış
          </button>
        </div>
      </aside>

      {/* SAĞ İÇERİK ALANI */}
      <div style={{ flex: 1, marginLeft: '280px', display: 'flex', flexDirection: 'column' }}>
        
        {/* ÜST BAR (HEADER) - Tema ve Yönetici Bilgisi İçin Eklendi */}
        <header style={{
          display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
          padding: '1rem 2.5rem', borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 5,
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.02)'
        }}>
          
          {/* İç stiller */}
          <style dangerouslySetInnerHTML={{__html: `
            .theme-btn {
              display: flex; align-items: center; justify-content: center;
              width: 38px; height: 38px; border-radius: 50%; border: none;
              background: transparent; cursor: pointer; color: var(--text-muted);
              transition: all 0.2s ease;
            }
            .theme-btn:hover { background-color: var(--bg-main); color: var(--primary); }
          `}} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {/* TEMA BUTONU */}
            {mounted && (
              <button 
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
                className="theme-btn"
                title="Temayı Değiştir"
              >
                {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            )}

            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)' }}></div>

            {/* YÖNETİCİ PROFİL BİLGİSİ */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>Sistem Yöneticisi</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Yetkili Kullanıcı</span>
              </div>
              <div style={{ 
                width: '38px', height: '38px', borderRadius: '10px', 
                backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(59, 130, 246, 0.2)'
              }}>
                <User size={18} />
              </div>
            </div>
          </div>
        </header>

        {/* SAYFA İÇERİĞİ (CHILDREN) */}
        <main style={{ padding: '2.5rem', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

    </div>
  );
}