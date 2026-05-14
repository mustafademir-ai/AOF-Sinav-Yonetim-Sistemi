"use client";

import { useState, useEffect } from 'react';
import { 
  Users, GraduationCap, Building2, CalendarRange, 
  Cpu, CheckCircle2, AlertCircle, BadgeDollarSign, Loader2
} from 'lucide-react';
import api from '@/lib/api';

export default function AdminDashboard() {
  const [atamaYapiliyor, setAtamaYapiliyor] = useState(false);
  const [atamaSonucu, setAtamaSonucu] = useState<{tip: string, mesaj: string} | null>(null);
  
  // Veritabanından gelecek gerçek verileri tutacağımız state
  const [stats, setStats] = useState({
    toplamOgrenci: 0,
    aktifGozetmen: 0,
    binaSayisi: 0,
    bekleyenOdemeTutar: 0
  });
  const [yukleniyor, setYukleniyor] = useState(true);

  // Sayfa açıldığında API'den gerçek istatistikleri çek
  useEffect(() => {
    const fetchIstatistikler = async () => {
      try {
        const res = await api.get('/Admin/Istatistikler');
        setStats(res.data);
      } catch (error) {
        console.error("İstatistikler çekilemedi:", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchIstatistikler();
  }, []);

  // OTOMATİK ATAMA API'SİNİ TETİKLEYEN FONKSİYON
  const handleOtomatikAtama = async () => {
    if (!window.confirm("DİKKAT: Bu işlem tüm aktif oturumlar için öğrenci salon yerleştirmelerini ve gözetmen atamalarını algoritmik olarak başlatacaktır. Onaylıyor musunuz?")) return;
    
    setAtamaYapiliyor(true);
    setAtamaSonucu(null);

    try {
      // Backend'deki algoritmayı tetikler (API yolunu C# tarafını yazınca ayarlarsın)
      // const res = await api.post('/Algoritma/OtomatikAtamaBaslat');
      await new Promise(r => setTimeout(r, 2500)); // Simülasyon
      setAtamaSonucu({ tip: 'basari', mesaj: 'Algoritma başarıyla çalıştı. Veritabanındaki tüm öğrenciler sınıflara atandı.' });
    } catch (error) {
      setAtamaSonucu({ tip: 'hata', mesaj: 'Atama işlemi sırasında hata oluştu!' });
    } finally {
      setAtamaYapiliyor(false);
    }
  };

  // Dinamik verilerle oluşturulmuş liste
  const istatistikKartlari = [
    { baslik: 'Kayıtlı Öğrenci', deger: stats.toplamOgrenci.toLocaleString('tr-TR'), ikon: <GraduationCap size={26}/>, renk: '#3b82f6' },
    { baslik: 'Aktif Gözetmen', deger: stats.aktifGozetmen.toLocaleString('tr-TR'), ikon: <Users size={26}/>, renk: '#8b5cf6' },
    { baslik: 'Sınav Binası', deger: stats.binaSayisi.toLocaleString('tr-TR'), ikon: <Building2 size={26}/>, renk: '#f59e0b' },
    { baslik: 'Bekleyen Ödeme', deger: `₺${stats.bekleyenOdemeTutar.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`, ikon: <BadgeDollarSign size={26}/>, renk: '#ef4444' },
  ];

  if (yukleniyor) return <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Sistem verileri taranıyor...</div>;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Yönetim Karargahı</h1>
        <p className="page-subtitle">Sistemin veritabanından çekilen güncel durumu ve algoritmik yönetim paneli.</p>
      </div>

      {/* CANLI İSTATİSTİK KARTLARI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {istatistikKartlari.map((stat, i) => (
          <div key={i} style={{ backgroundColor: 'var(--bg-surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', backgroundColor: `${stat.renk}15`, color: stat.renk, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {stat.ikon}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>{stat.baslik}</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: '1' }}>{stat.deger}</div>
            </div>
          </div>
        ))}
      </div>

      {/* SİSTEM KONTROL VE ATAMA PANELİ */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Sol Taraf: Algoritma */}
        <div className="list-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <Cpu size={24} style={{ color: 'var(--primary)' }} />
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Akıllı Atama Algoritması</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem' }}>
            Sistemdeki aktif öğrencileri mevcut sınav binalarındaki sınıflara yerleştirir ve gözetmen atamalarını otomatik gerçekleştirir.
          </p>

          <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
             <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
               <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600 }}><CheckCircle2 size={16} color="#10b981"/> Öğrenci ve Sınav Kayıtları Kontrolü</li>
               <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600 }}><CheckCircle2 size={16} color="#10b981"/> Bina ve Sınıf Kapasite Analizi</li>
               <li style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600 }}><AlertCircle size={16} color="#f59e0b"/> Engelli Öğrenci Zemin Kat Optimizasyonu</li>
             </ul>
          </div>

          <button 
            onClick={handleOtomatikAtama}
            disabled={atamaYapiliyor}
            style={{ 
              width: '100%', padding: '16px', borderRadius: '12px', border: 'none',
              backgroundColor: 'var(--primary)', color: 'white', fontSize: '1.1rem', fontWeight: 800,
              cursor: atamaYapiliyor ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px',
              boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)', transition: 'all 0.2s', opacity: atamaYapiliyor ? 0.7 : 1
            }}
          >
            {atamaYapiliyor ? <><Loader2 className="animate-spin" size={22} /> Algoritma İşleniyor...</> : <><Cpu size={22} /> Otomatik Yerleşimi Başlat</>}
          </button>

          {atamaSonucu && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', borderRadius: '10px', backgroundColor: atamaSonucu.tip === 'hata' ? '#fee2e2' : '#dcfce7', color: atamaSonucu.tip === 'hata' ? '#dc2626' : '#16a34a', fontWeight: 700, textAlign: 'center' }}>
              {atamaSonucu.mesaj}
            </div>
          )}
        </div>

        {/* Sağ Taraf: Hızlı Sistem Durumu */}
        <div className="list-card" style={{ padding: '2rem' }}>
           <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem' }}>Veritabanı Durumu</h2>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  <span>API Bağlantısı</span> <span style={{ color: '#10b981' }}>Aktif</span>
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Veriler doğrudan <strong>AOFSinavSistemiDB</strong> üzerinden canlı olarak çekilmektedir. Sisteme yeni bir öğrenci veya bina eklendiğinde bu rakamlar anında güncellenir.
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}