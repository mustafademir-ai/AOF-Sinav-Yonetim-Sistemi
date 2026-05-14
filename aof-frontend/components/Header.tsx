"use client";

import { useTheme } from "next-themes";
import { Moon, Sun, LogOut, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/authStore";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuthStore();

  // Next.js Hydration hatasını önlemek için mounted kontrolü
  useEffect(() => setMounted(true), []);

  return (
    <header className="header" style={{
      display: 'flex',
      justifyContent: 'flex-end', // Sağa yasla
      alignItems: 'center',
      padding: '0 2rem',
      height: '70px',
      backgroundColor: 'var(--bg-surface, #ffffff)',
      borderBottom: '1px solid var(--border, #e5e7eb)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    }}>
      
      {/* İÇ STİLLER (Hover efektleri için) */}
      <style dangerouslySetInnerHTML={{__html: `
        .header-action-btn {
          display: flex; align-items: center; justify-content: center;
          width: 40px; height: 40px; border-radius: 50%; border: none;
          background: transparent; cursor: pointer; color: var(--text-muted, #6b7280);
          transition: all 0.2s ease;
        }
        .header-action-btn:hover {
          background-color: var(--bg-main, #f3f4f6); color: var(--primary, #3b82f6);
        }
        .header-logout-btn {
          display: flex; align-items: center; justify-content: center;
          width: 40px; height: 40px; border-radius: 50%; border: none;
          background: rgba(239, 68, 68, 0.1); cursor: pointer; color: #ef4444;
          transition: all 0.2s ease;
        }
        .header-logout-btn:hover {
          background-color: #ef4444; color: #ffffff;
        }
      `}} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        
        {/* TEMA DEĞİŞTİRME BUTONU (GÜNEŞ / AY) */}
        {mounted && (
          <button 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
            className="header-action-btn"
            title={theme === "dark" ? "Aydınlık Moda Geç" : "Karanlık Moda Geç"}
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        )}
        
        {/* DİKEY AYIRICI ÇİZGİ */}
        <div style={{ width: '1px', height: '30px', backgroundColor: 'var(--border, #e5e7eb)' }}></div>
        
        {/* KULLANICI BİLGİLERİ VE ÇIKIŞ */}
        <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main, #111827)', lineHeight: '1.2' }}>
              {user ? user.adSoyad : "Misafir Kullanıcı"}
            </span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted, #6b7280)', letterSpacing: '0.5px', textTransform: 'uppercase', marginTop: '2px' }}>
              {user?.rolId === 2 ? "Öğrenci" : user?.rolId === 3 ? "Gözetmen" : "Yönetici"}
            </span>
          </div>

          <div style={{ 
            width: '40px', height: '40px', borderRadius: '12px', 
            backgroundColor: 'var(--primary, #3b82f6)', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
          }}>
            <User size={20} />
          </div>

          {user && (
            <button 
              onClick={logout} 
              className="header-logout-btn" 
              title="Sistemden Çıkış Yap"
              style={{ marginLeft: '0.5rem' }}
            >
              <LogOut size={18} style={{ marginLeft: '-2px' }} />
            </button>
          )}
        </div>

      </div>
    </header>
  );
}