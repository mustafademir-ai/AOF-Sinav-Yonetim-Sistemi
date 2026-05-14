"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, BadgeDollarSign, FileText, CheckCircle2, AlertCircle, X, Loader2, RefreshCw } from 'lucide-react';

interface OdemeListe {
  id: number;
  gozetmenAdSoyad: string;
  iban: string;
  gorev: string;
  oturum: string;
  tutar: number;
  durum: string;
  odemeTarihi: string | null;
  dekontNo: string | null;
}

export default function AdminFinansPage() {
  const [odemeler, setOdemeler] = useState<OdemeListe[]>([]);
  const [ozet, setOzet] = useState({ bekleyenTutar: 0, odenenTutar: 0, bekleyenKisi: 0 });
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [seciliOdemeId, setSeciliOdemeId] = useState<number | null>(null);
  const [dekontNo, setDekontNo] = useState('');

  const fetchData = async () => {
    try {
      setYukleniyor(true);
      const [ozetRes, listeRes] = await Promise.all([
        api.get('/Finans/Ozet'),
        api.get('/Finans/Listele')
      ]);
      setOzet(ozetRes.data);
      setOdemeler(listeRes.data);
    } catch (error) {
      console.error("Finans verileri çekilemedi", error);
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleTahakkuk = async () => {
    try {
      setIslemYapiliyor(true);
      const res = await api.post('/Finans/TahakkukOlustur');
      alert(res.data.mesaj);
      fetchData();
    } catch (error: any) {
      alert("Hata oluştu.");
    } finally { setIslemYapiliyor(false); }
  };

  const handleOdemeYapClick = (id: number) => {
    setSeciliOdemeId(id);
    setDekontNo('');
    setModalAcik(true);
  };

  const handleOdemeTamamla = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seciliOdemeId) return;
    
    setIslemYapiliyor(true);
    try {
      await api.put(`/Finans/OdemeYap/${seciliOdemeId}`, { dekontNo });
      setModalAcik(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.mesaj || "İşlem başarısız.");
    } finally { setIslemYapiliyor(false); }
  };

  const filtrelenmisListe = odemeler.filter(o => 
    o.gozetmenAdSoyad?.toLowerCase().includes(arama.toLowerCase()) || 
    o.iban?.includes(arama) || o.oturum?.toLowerCase().includes(arama.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Finans ve Ödemeler</h1><p className="page-subtitle">Gözetmen hak edişlerini ve IBAN ödemelerini yönetin.</p></div>
        <button onClick={handleTahakkuk} disabled={islemYapiliyor} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px', backgroundColor: '#8b5cf6' }}>
          <RefreshCw size={20} className={islemYapiliyor ? "animate-spin" : ""} /> Yeni Atamaları Bordroya Yansıt
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}><AlertCircle size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>BEKLEYEN TOPLAM ÖDEME</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#ef4444' }}>₺{ozet.bekleyenTutar.toLocaleString('tr-TR')}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><CheckCircle2 size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>TAMAMLANAN ÖDEMELER</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#10b981' }}>₺{ozet.odenenTutar.toLocaleString('tr-TR')}</div></div>
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><BadgeDollarSign size={28}/></div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>ÖDEME BEKLEYEN KİŞİ</div><div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)' }}>{ozet.bekleyenKisi}</div></div>
        </div>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" placeholder="İsim, Oturum veya IBAN ara..." value={arama} onChange={e => setArama(e.target.value)} className="input-field" style={{ width: '100%', paddingLeft: '40px' }} />
          </div>
          <div style={{ fontWeight: 600 }}>Toplam Bordro: {filtrelenmisListe.length}</div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '15px 20px' }}>Gözetmen Adı / Görevi</th>
                <th style={{ padding: '15px 20px' }}>Oturum Bilgisi</th>
                <th style={{ padding: '15px 20px' }}>IBAN Numarası</th>
                <th style={{ padding: '15px 20px' }}>Tutar</th>
                <th style={{ padding: '15px 20px' }}>Durum</th>
                <th style={{ padding: '15px 20px', textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto' }} /></td></tr>
              ) : filtrelenmisListe.length > 0 ? filtrelenmisListe.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: o.durum === 'Odendi' ? '#f8fafc' : 'transparent' }}>
                  <td style={{ padding: '15px 20px', fontWeight: 700, color: 'var(--text-main)' }}>{o.gozetmenAdSoyad}<br/><span style={{fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500}}>{o.gorev}</span></td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem' }}>{o.oturum}</td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem', fontFamily: 'monospace' }}>{o.iban || 'Belirtilmemiş'}</td>
                  <td style={{ padding: '15px 20px', fontWeight: 800, color: 'var(--text-main)' }}>₺{o.tutar.toLocaleString('tr-TR')}</td>
                  <td style={{ padding: '15px 20px' }}>
                    {o.durum === 'Odendi' ? (
                      <div>
                        <span style={{ padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#dcfce7', color: '#16a34a', fontWeight: 700 }}>Ödendi</span>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Dekont: {o.dekontNo}</div>
                      </div>
                    ) : (
                      <span style={{ padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem', backgroundColor: '#fee2e2', color: '#ef4444', fontWeight: 700 }}>Bekliyor</span>
                    )}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    {o.durum === 'Bekliyor' && (
                       <button onClick={() => handleOdemeYapClick(o.id)} style={{ padding: '8px 12px', backgroundColor: '#10b981', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                         <FileText size={16}/> Ödemeyi İşle
                       </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Kayıt bulunamadı. Lütfen üstteki butona tıklayarak yeni atamaları bordroya yansıtın.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--bg-surface)', width: '100%', maxWidth: '450px', borderRadius: '16px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}><BadgeDollarSign color="#10b981"/> Ödeme Onayı</h2>
              <button onClick={() => setModalAcik(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24}/></button>
            </div>
            
            <form onSubmit={handleOdemeTamamla} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label className="form-label">Banka Dekont / Referans Numarası <span style={{color: 'red'}}>*</span></label>
                <input required placeholder="Örn: TR-123456789" value={dekontNo} onChange={e=>setDekontNo(e.target.value)} className="input-field" style={{ width: '100%' }} />
              </div>
              
              <button type="submit" disabled={islemYapiliyor} className="btn-primary" style={{ padding: '14px', marginTop: '0.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '1rem', backgroundColor: '#10b981' }}>
                {islemYapiliyor ? <Loader2 className="animate-spin"/> : <CheckCircle2 size={20}/>} 
                Ödendi Olarak İşaretle
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}