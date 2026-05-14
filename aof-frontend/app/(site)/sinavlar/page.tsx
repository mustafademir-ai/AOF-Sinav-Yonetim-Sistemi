"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { CalendarDays, Clock, Info, CheckCircle2, Timer } from 'lucide-react';

export default function SinavTakvimiPage() {
  const [oturumlari, setOturumlari] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    const fetchOturumlar = async () => {
      try {
        const res = await api.get('/SinavOturumlari/Listele');
        setOturumlari(res.data);
      } catch (error) {
        console.error("Sınav oturumları yüklenemedi:", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchOturumlar();
  }, []);

  // Duruma göre renk veren yardımcı fonksiyon
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Planlandi':
        return { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', text: 'Planlandı', icon: <CalendarDays size={14}/> };
      case 'Tamamlandi':
        return { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.1)', text: 'Tamamlandı', icon: <CheckCircle2 size={14}/> };
      case 'DevamEdiyor':
        return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', text: 'Sınav Anı', icon: <Timer size={14}/> };
      default:
        return { color: 'var(--text-muted)', bg: 'var(--bg-main)', text: status, icon: <Info size={14}/> };
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header">
        <h1 className="page-title">Sınav Oturum Takvimi</h1>
        <p className="page-subtitle">Akademik takvime göre planlanmış tüm sınav oturumlarını ve durumlarını buradan görebilirsiniz.</p>
      </div>

      <div className="list-card">
        <div className="list-header" style={{ borderBottom: '2px solid var(--border)' }}>
          <h2 className="list-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarDays size={22} style={{ color: 'var(--primary)' }} />
            Güncel Sınav Listesi
          </h2>
        </div>

        <div className="list-body">
          {yukleniyor ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Oturumlar veritabanından yükleniyor...</div>
          ) : oturumlari.length > 0 ? (
            <div style={{ display: 'grid', gap: '1px', backgroundColor: 'var(--border)' }}>
              {oturumlari.map((o: any) => {
                const status = getStatusBadge(o.oturumDurumu);
                const tarih = new Date(o.oturumTarihi);
                
                return (
                  <div key={o.id} className="list-item" style={{ backgroundColor: 'var(--bg-surface)', padding: '1.5rem 2rem' }}>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', width: '100%' }}>
                      
                      {/* Tarih Kutusu */}
                      <div style={{ width: '80px', textAlign: 'center', padding: '10px', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)' }}>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-main)', lineHeight: '1' }}>{tarih.getDate()}</div>
                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginTop: '4px' }}>
                          {tarih.toLocaleString('tr-TR', { month: 'short' })}
                        </div>
                      </div>

                      {/* Sınav Bilgisi */}
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>{o.ad}</h3>
                        <div style={{ display: 'flex', gap: '15px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Clock size={16} /> {o.baslangicSaati} - {o.bitisSaati}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <CalendarDays size={16} /> {tarih.toLocaleDateString('tr-TR', { weekday: 'long' })}
                          </span>
                        </div>
                      </div>

                      {/* Durum Badge */}
                      <div style={{ 
                        display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', 
                        borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700,
                        backgroundColor: status.bg, color: status.color
                      }}>
                        {status.icon}
                        {status.text}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sistemde kayıtlı herhangi bir sınav oturumu bulunamadı.</div>
          )}
        </div>
      </div>
    </div>
  );
}