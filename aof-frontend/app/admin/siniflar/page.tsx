"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Plus, Trash2, Edit, DoorOpen, X, Loader2, AlertCircle, Save, Info, MapPin } from 'lucide-react';

interface BinaListe {
  id: number;
  ad: string;
  asansorVarMi: boolean;
}

interface SinifListe {
  id: number;
  binaId: number;
  binaAd: string;
  ad: string;
  kapasite: number;
  bulunduguKat: number;
  engelliErisimiVarMi: boolean;
}

export default function AdminSiniflarPage() {
  const [siniflar, setSiniflar] = useState<SinifListe[]>([]);
  const [binalar, setBinalar] = useState<BinaListe[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    id: 0, binaId: 0, ad: '', kapasite: 30, bulunduguKat: 0, engelliErisimiVarMi: false
  });

  const fetchData = async () => {
    try {
      setYukleniyor(true);
      const [sinifRes, binaRes] = await Promise.all([
        api.get('/Siniflar/Listele'),
        api.get('/Bina/Listele')
      ]);
      setSiniflar(sinifRes.data);
      setBinalar(binaRes.data);
    } catch (error) {
      console.error("Veriler çekilemedi", error);
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleYeniEkleClick = () => {
    setHataMesaji('');
    setDuzenlenenId(null);
    setFormData({ 
      id: 0, 
      binaId: binalar.length > 0 ? binalar[0].id : 0, 
      ad: '', kapasite: 30, bulunduguKat: 0, engelliErisimiVarMi: false 
    });
    setModalAcik(true);
  };

  const handleDuzenleClick = async (id: number) => {
    setHataMesaji('');
    setDuzenlenenId(id);
    try {
      const res = await api.get(`/Siniflar/Detay/${id}`);
      const d = res.data;
      setFormData({
        id: d.id,
        binaId: d.binaId,
        ad: d.ad || '',
        kapasite: d.kapasite || 0,
        bulunduguKat: d.bulunduguKat || 0,
        engelliErisimiVarMi: d.engelliErisimiVarMi || false
      });
      setModalAcik(true);
    } catch { alert("Sınıf detayları getirilemedi."); }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.binaId === 0) {
      setHataMesaji("Lütfen bir bina seçiniz.");
      return;
    }

    setIslemYapiliyor(true);
    setHataMesaji('');
    
    const seciliBina = binalar.find(b => b.id === formData.binaId);
    const otomatikErisilebilir = formData.bulunduguKat === 0 || (seciliBina && seciliBina.asansorVarMi);

    try {
      const payload = { 
        binaId: Number(formData.binaId), 
        ad: formData.ad, 
        kapasite: Number(formData.kapasite), 
        bulunduguKat: Number(formData.bulunduguKat),
        engelliErisimiVarMi: otomatikErisilebilir ? true : formData.engelliErisimiVarMi
      };
      
      if (duzenlenenId) {
        await api.put(`/Siniflar/Guncelle/${duzenlenenId}`, payload);
      } else {
        await api.post('/Siniflar/Ekle', payload);
      }
      setModalAcik(false);
      fetchData(); 
    } catch (err: any) {
      setHataMesaji(err.response?.data?.mesaj || "İşlem başarısız.");
    } finally { setIslemYapiliyor(false); }
  };

  const handleSil = async (id: number, ad: string) => {
    if (!window.confirm(`"${ad}" isimli sınıfı sistemden kalıcı olarak silmek istediğinize emin misiniz?`)) return;
    try {
      await api.delete(`/Siniflar/Sil/${id}`);
      setSiniflar(siniflar.filter(s => s.id !== id));
    } catch (err: any) { 
      alert(err.response?.data?.mesaj || "Hata oluştu."); 
    }
  };

  const filtrelenmisListe = siniflar.filter(s => 
    s.ad?.toLowerCase().includes(arama.toLowerCase()) || 
    s.binaAd?.toLowerCase().includes(arama.toLowerCase())
  );

  const seciliBina = binalar.find(b => b.id === formData.binaId);
  const isOtomatikErisilebilir = formData.bulunduguKat === 0 || (seciliBina && seciliBina.asansorVarMi);

  return (
    <div className="animate-in fade-in duration-500">
      {/* SADECE GÖRSEL: MODERN STİLLER EKLENDİ */}
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 600px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Sınıf Yönetimi</h1><p className="page-subtitle">Sınav salonlarını, kapasitelerini ve fiziksel özelliklerini yönetin.</p></div>
        <button onClick={handleYeniEkleClick} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}>
          <Plus size={20} /> Yeni Sınıf Ekle
        </button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* ARAMA KUTUSU: ŞIK VE MODERN HALE GETİRİLDİ */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="Sınıf veya bina ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', fontSize: '0.95rem', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', backgroundColor: '#fff' }} 
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'; }}
            />
          </div>
          
          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Toplam: {filtrelenmisListe.length} Sınıf</div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Sınıf Adı</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Bulunduğu Bina</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Kapasite / Kat</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Erişilebilirlik</th>
                <th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr>
              ) : filtrelenmisListe.length > 0 ? filtrelenmisListe.map(s => {
                
                const binaBilgisi = binalar.find(b => b.id === s.binaId);
                const gercektenErisilebilirMi = s.engelliErisimiVarMi || s.bulunduguKat === 0 || (binaBilgisi && binaBilgisi.asansorVarMi);

                return (
                <tr key={s.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '15px 20px', fontWeight: 700, color: '#111827', fontSize: '1rem' }}>{s.ad}</td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem', color: '#374151', fontWeight: 500 }}>{s.binaAd || 'Bilinmiyor'}</td>
                  <td style={{ padding: '15px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, color: '#111827' }}>{s.kapasite} Kişi</span>
                      <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>| {s.bulunduguKat}. Kat</span>
                    </div>
                  </td>
                  <td style={{ padding: '15px 20px' }}>
                    {gercektenErisilebilirMi ? (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.80rem', backgroundColor: '#ecfdf5', color: '#10b981', fontWeight: 700 }}>Uygun</span>
                    ) : (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.80rem', backgroundColor: '#fef2f2', color: '#ef4444', fontWeight: 700 }}>Uygun Değil</span>
                    )}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenleClick(s.id)} style={{ marginRight: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#2563eb'} onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}><Edit size={20}/></button>
                    <button onClick={() => handleSil(s.id, s.ad)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#dc2626'} onMouseLeave={e => e.currentTarget.style.color = '#ef4444'}><Trash2 size={20}/></button>
                  </td>
                </tr>
              )}) : (
                <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Kayıt bulunamadı. Lütfen önce bina eklediğinizden emin olun.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content animate-in zoom-in-95 duration-200">
            <div className="modern-modal-header">
              <div><h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><DoorOpen color="#3b82f6"/> {duzenlenenId ? 'Sınıf Güncelle' : 'Yeni Sınıf Ekle'}</h2></div>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'} onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              {hataMesaji && <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fecaca' }}><AlertCircle size={18}/> {hataMesaji}</div>}
              
              <form id="sinifForm" onSubmit={handleKaydet} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div>
                  <label className="modern-label">Bağlı Olduğu Bina <span style={{color: 'red'}}>*</span></label>
                  <select required value={formData.binaId} onChange={e=>setFormData({...formData, binaId: Number(e.target.value)})} className="modern-input" style={{ cursor: 'pointer' }}>
                    <option value={0} disabled>Lütfen bir bina seçin...</option>
                    {binalar.map(b => <option key={b.id} value={b.id}>{b.ad}</option>)}
                  </select>
                </div>

                <div>
                  <label className="modern-label">Sınıf / Salon Adı <span style={{color: 'red'}}>*</span></label>
                  <input required placeholder="Örn: 101 Nolu Salon, Amfi-3" value={formData.ad} onChange={e=>setFormData({...formData, ad: e.target.value})} className="modern-input" />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="modern-label">Kapasite (Öğrenci Sayısı) <span style={{color: 'red'}}>*</span></label>
                    <input required type="number" min="1" value={formData.kapasite} onChange={e=>setFormData({...formData, kapasite: Number(e.target.value)})} className="modern-input" />
                  </div>
                  <div>
                    <label className="modern-label">Bulunduğu Kat</label>
                    <input required type="number" value={formData.bulunduguKat} onChange={e=>setFormData({...formData, bulunduguKat: Number(e.target.value)})} className="modern-input" />
                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px', display: 'block' }}>Zemin kat için 0 giriniz.</span>
                  </div>
                </div>

                {isOtomatikErisilebilir ? (
                  <div style={{ padding: '12px', backgroundColor: '#ecfdf5', border: '1px solid #10b981', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Info size={20} color="#10b981" />
                    <span style={{ fontSize: '0.85rem', color: '#065f46', fontWeight: 600 }}>
                      Bu sınıf zemin katta veya asansörlü bir binada olduğu için sistem tarafından <strong style={{textDecoration: 'underline'}}>otomatik olarak</strong> engelli erişimine uygun kabul edilir.
                    </span>
                  </div>
                ) : (
                  <div style={{ padding: '15px', backgroundColor: formData.engelliErisimiVarMi ? '#ecfdf5' : '#f9fafb', border: '1px solid', borderColor: formData.engelliErisimiVarMi ? '#a7f3d0' : '#e5e7eb', borderRadius: '8px', transition: 'all 0.2s' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600, color: formData.engelliErisimiVarMi ? '#059669' : '#4b5563' }}>
                      <input type="checkbox" checked={formData.engelliErisimiVarMi} onChange={e=>setFormData({...formData, engelliErisimiVarMi: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                      Bu sınıfa engelli erişimi (rampa vb.) mevcuttur.
                    </label>
                  </div>
                )}
              </form>
            </div>

            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="sinifForm" disabled={islemYapiliyor} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59,130,246,0.2)' }}>
                {islemYapiliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>} 
                {duzenlenenId ? 'Değişiklikleri Kaydet' : 'Sisteme Ekle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}