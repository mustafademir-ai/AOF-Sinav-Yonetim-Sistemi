"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Megaphone, Clock, Calendar, ChevronRight, Info, Search, Loader2, X } from 'lucide-react';

interface Duyuru {
  id: number;
  baslik: string;
  icerik: string;
  yayinTarihi: string;
  bitisTarihi?: string;
  aktifMi: boolean;
}

export default function DuyurularPage() {
  const [duyurular, setDuyurular] = useState<Duyuru[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [aramaTerimi, setAramaTerimi] = useState("");
  
  // İncele butonuna basıldığında duyuruyu tam ekranda göstermek için state
  const [seciliDuyuru, setSeciliDuyuru] = useState<Duyuru | null>(null);

  useEffect(() => {
    const fetchDuyurular = async () => {
      try {
        const res = await api.get('/Duyurular/AktifDuyurular');
        setDuyurular(res.data);
      } catch (error) {
        console.error("Duyurular yüklenirken hata oluştu:", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchDuyurular();
  }, []);

  const filtrelenmisDuyurular = duyurular.filter((d: Duyuru) => 
    d.baslik?.toLowerCase().includes(aramaTerimi.toLowerCase()) ||
    d.icerik?.toLowerCase().includes(aramaTerimi.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500">
      
      {/* SADECE GÖRSEL: Modal ve Satır Sınırlama Stilleri */}
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: var(--bg-surface); width: 100%; max-width: 800px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; color: var(--text-main); line-height: 1.8; font-size: 1.05rem; }
        .ck-content-preview {
            display: -webkit-box;
            -webkit-line-clamp: 3; /* Listede sadece 3 satır gösterir */
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        /* Gelen HTML'in içindeki stilleri korumak için */
        .html-content-container p { margin-bottom: 1em; }
        .html-content-container strong { font-weight: bold; }
        .html-content-container em { font-style: italic; }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Sistem Duyuruları</h1>
          <p className="page-subtitle">Üniversitemiz ve sınav süreçleri hakkındaki tüm güncel bilgilendirmeler.</p>
        </div>

        <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Başlık veya içerikte ara..." 
            value={aramaTerimi}
            onChange={(e) => setAramaTerimi(e.target.value)}
            style={{ 
              width: '100%', padding: '12px 15px 12px 40px', borderRadius: '12px', 
              border: '1px solid var(--border)', backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-main)', outline: 'none', fontSize: '0.9rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          />
        </div>
      </div>

      <div className="list-card">
        <div className="list-header" style={{ borderBottom: '2px solid var(--border)', padding: '1.5rem 2rem' }}>
          <h2 className="list-title" style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
            <Megaphone size={24} style={{ color: 'var(--primary)' }} />
            Güncel Bilgilendirmeler
          </h2>
        </div>

        <div className="list-body">
          {yukleniyor ? (
            <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <Loader2 className="animate-spin" size={32} />
              <span>Veritabanı bağlantısı kuruluyor...</span>
            </div>
          ) : filtrelenmisDuyurular.length > 0 ? (
            filtrelenmisDuyurular.map((d: Duyuru) => (
              <div key={d.id} className="list-item" style={{ 
                flexDirection: 'column', alignItems: 'flex-start', padding: '2rem',
                borderBottom: '1px solid var(--border)', cursor: 'default'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '1.2rem' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ 
                      padding: '4px 12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', 
                      color: '#3b82f6', fontSize: '0.75rem', fontWeight: 800, 
                      borderRadius: '20px', textTransform: 'uppercase'
                    }}>
                      DUYURU
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>
                      <Calendar size={14} />
                      {new Date(d.yayinTarihi).toLocaleDateString('tr-TR')}
                    </div>
                  </div>
                  
                  {d.bitisTarihi && (
                    <div style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '4px 10px', borderRadius: '8px' }}>
                      <Clock size={14} />
                      Son Tarih: {new Date(d.bitisTarihi).toLocaleDateString('tr-TR')}
                    </div>
                  )}
                </div>

                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem', lineHeight: '1.4' }}>
                  {d.baslik}
                </h3>
                
                {/* CKEDITOR HTML OKUYUCU VE 3 SATIR SINIRLAMASI */}
                <div 
                  className="ck-content-preview html-content-container"
                  style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.8', marginBottom: '1.5rem' }}
                  dangerouslySetInnerHTML={{ __html: d.icerik }}
                />

                {/* TIKLANABİLİR İNCELE BUTONU */}
                <div 
                  onClick={() => setSeciliDuyuru(d)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', transition: 'gap 0.2s', padding: '5px 0' }} 
                  onMouseEnter={(e) => (e.currentTarget.style.gap = '10px')}
                  onMouseLeave={(e) => (e.currentTarget.style.gap = '6px')}
                >
                  İncele <ChevronRight size={18} />
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Info size={40} style={{ marginBottom: '1rem', opacity: 0.5, margin: '0 auto' }} />
              <p style={{ fontSize: '1.1rem' }}>
                {aramaTerimi ? `"${aramaTerimi}" ile ilgili bir kayıt bulunamadı.` : "Şu an yayında olan aktif bir duyuru bulunmuyor."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* DUYURU DETAY MODALI */}
      {seciliDuyuru && (
        <div className="modern-modal-overlay" onClick={() => setSeciliDuyuru(null)}>
          <div className="modern-modal-content animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="modern-modal-header">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span style={{ padding: '4px 10px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', borderRadius: '12px' }}>BİLGİLENDİRME</span>
                  <Calendar size={14} /> {new Date(seciliDuyuru.yayinTarihi).toLocaleDateString('tr-TR')}
                </div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.4rem', color: 'var(--text-main)' }}>
                  {seciliDuyuru.baslik}
                </h2>
              </div>
              <button onClick={() => setSeciliDuyuru(null)} style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', cursor: 'pointer', borderRadius: '50%', padding: '8px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={20}/>
              </button>
            </div>
            
            <div className="modern-modal-body html-content-container">
               {/* DUYURUNUN TAMAMI BURADA OKUNUR */}
               <div dangerouslySetInnerHTML={{ __html: seciliDuyuru.icerik }} />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}