"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Cpu, Users, GraduationCap, Building2, DoorOpen, CheckCircle2, Loader2, CalendarRange, Play } from 'lucide-react';

interface OturumOzet {
  id: number;
  ad: string;
  tarih: string;
  durum: string;
  ogrenciSayisi: number;
  gozetmenSayisi: number;
}

interface AtamaIstatistik {
  atananOgrenci: number;
  atananGozetmen: number;
  kullanilanSinif: number;
  kullanilanBina: number;
  oturumlar: OturumOzet[];
}

export default function AdminAtamalarPage() {
  const [istatistik, setIstatistik] = useState<AtamaIstatistik | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  
  const [atamaYapiliyor, setAtamaYapiliyor] = useState(false);
  const [atamaSonucu, setAtamaSonucu] = useState<{tip: string, mesaj: string} | null>(null);

  const fetchOzet = async () => {
    try {
      setYukleniyor(true);
      // DİKKAT: Senin AlgoritmaController'ına bağlandı
      const res = await api.get('/Algoritma/Ozet');
      setIstatistik(res.data);
    } catch (error) {
      console.error("Özet çekilemedi", error);
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => { fetchOzet(); }, []);

  const handleOtomatikAtama = async () => {
    if (!window.confirm("DİKKAT: Bu işlem, sistemdeki mevcut yerleşimleri silip SIFIRDAN yepyeni bir dağıtım başlatır. Onaylıyor musunuz?")) return;
    
    setAtamaYapiliyor(true);
    setAtamaSonucu(null);

    try {
      // DİKKAT: Senin muazzam algoritmana bağlandı
      const res = await api.post('/Algoritma/TumOturumlariDagit');
      
      // Senin C#'ta döndüğün mesajı alıyoruz
      setAtamaSonucu({ tip: 'basari', mesaj: res.data.mesaj || res.data.Mesaj });
      
      // Algoritma bittikten sonra yeni verileri ekranda göstermek için listeyi tazele
      fetchOzet();
    } catch (error: any) {
      setAtamaSonucu({ tip: 'hata', mesaj: error.response?.data?.mesaj || 'Atama işlemi sırasında hata oluştu!' });
    } finally {
      setAtamaYapiliyor(false);
    }
  };

  if (yukleniyor && !istatistik) return <div style={{ padding: '5rem', textAlign: 'center' }}><Loader2 className="animate-spin" size={40} style={{ margin: '0 auto', color: 'var(--primary)' }}/></div>;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Yerleşim ve Atama Yönetimi</h1>
        <p className="page-subtitle">Yapay zeka destekli atama algoritmasını çalıştırın ve sonuçları inceleyin.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><GraduationCap size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>YERLEŞEN ÖĞRENCİ</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)' }}>{istatistik?.atananOgrenci.toLocaleString('tr-TR')}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}><Users size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>ATANAN GÖZETMEN</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)' }}>{istatistik?.atananGozetmen.toLocaleString('tr-TR')}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Building2 size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>KULLANILAN BİNA</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)' }}>{istatistik?.kullanilanBina}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><DoorOpen size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>AKTİF SINIF/SALON</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)' }}>{istatistik?.kullanilanSinif}</div></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        <div className="list-card" style={{ padding: '2rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
            <Cpu size={28} style={{ color: 'var(--primary)' }} />
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Akıllı Atama Motoru</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Sistemdeki aktif öğrencileri mevcut sınav binalarındaki sınıflara yerleştirir. Engelli öğrenciler zemin kat veya asansörlü binalara öncelikli atanır. Gerekli gözetmen atamaları kapasiteye göre otomatik yapılır.
          </p>

          <button 
            onClick={handleOtomatikAtama}
            disabled={atamaYapiliyor}
            style={{ 
              width: '100%', padding: '18px', borderRadius: '12px', border: 'none',
              backgroundColor: 'var(--primary)', color: 'white', fontSize: '1.1rem', fontWeight: 800,
              cursor: atamaYapiliyor ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px',
              boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)', transition: 'all 0.2s', opacity: atamaYapiliyor ? 0.7 : 1
            }}
          >
            {atamaYapiliyor ? <><Loader2 className="animate-spin" size={24} /> Algoritma İşleniyor...</> : <><Play fill="white" size={20} /> Otomatik Atamayı Başlat</>}
          </button>

          {atamaSonucu && (
            <div style={{ 
              marginTop: '1.5rem', padding: '1.2rem', borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'flex-start',
              backgroundColor: atamaSonucu.tip === 'hata' ? '#fee2e2' : '#dcfce7', 
              color: atamaSonucu.tip === 'hata' ? '#dc2626' : '#16a34a' 
            }}>
              <CheckCircle2 size={24} style={{ flexShrink: 0 }} />
              <span style={{ fontWeight: 600, fontSize: '0.95rem', lineHeight: '1.4' }}>{atamaSonucu.mesaj}</span>
            </div>
          )}
        </div>

        <div className="list-card">
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarRange color="var(--text-main)" size={20}/>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Oturum Bazlı Yerleşim Durumu</h2>
          </div>
          
          <div style={{ overflowX: 'auto', padding: '1rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '12px 15px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sınav Oturumu</th>
                  <th style={{ padding: '12px 15px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Yerleşen Öğrenci</th>
                  <th style={{ padding: '12px 15px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Görevli Gözetmen</th>
                  <th style={{ padding: '12px 15px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Durum</th>
                </tr>
              </thead>
              <tbody>
                {istatistik?.oturumlar.length === 0 ? (
                   <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Tanımlı oturum bulunmamaktadır.</td></tr>
                ) : istatistik?.oturumlar.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '15px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{o.ad}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(o.tarih).toLocaleDateString('tr-TR')}</div>
                    </td>
                    <td style={{ padding: '15px', fontWeight: 800, color: '#3b82f6' }}>{o.ogrenciSayisi === 0 ? '-' : o.ogrenciSayisi}</td>
                    <td style={{ padding: '15px', fontWeight: 800, color: '#8b5cf6' }}>{o.gozetmenSayisi === 0 ? '-' : o.gozetmenSayisi}</td>
                    <td style={{ padding: '15px' }}>
                      {o.ogrenciSayisi > 0 ? (
                        <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#dcfce7', color: '#16a34a', fontWeight: 700 }}>Atama Yapıldı</span>
                      ) : (
                        <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#f3f4f6', color: '#6b7280', fontWeight: 700 }}>Bekliyor</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}