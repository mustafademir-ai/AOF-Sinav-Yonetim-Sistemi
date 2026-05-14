"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Plus, Trash2, Edit, Building2, X, Loader2, AlertCircle, Save, MapPin } from 'lucide-react';

interface BinaListe {
  id: number;
  ad: string;
  adres: string;
  iletisimNo: string;
  asansorVarMi: boolean;
}

export default function AdminBinalarPage() {
  const [binalar, setBinalar] = useState<BinaListe[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    id: 0, ad: '', adres: '', iletisimNo: '', asansorVarMi: false
  });

  const fetchBinalar = async () => {
    try {
      setYukleniyor(true);
      const res = await api.get('/Bina/Listele');
      setBinalar(res.data);
    } catch (error) {
      console.error("Bina listesi çekilemedi", error);
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => { fetchBinalar(); }, []);

  const handleYeniEkleClick = () => {
    setHataMesaji('');
    setDuzenlenenId(null);
    setFormData({ id: 0, ad: '', adres: '', iletisimNo: '', asansorVarMi: false });
    setModalAcik(true);
  };

  const handleDuzenleClick = async (id: number) => {
    setHataMesaji('');
    setDuzenlenenId(id);
    try {
      const res = await api.get(`/Bina/Detay/${id}`);
      const d = res.data;
      setFormData({
        id: d.id,
        ad: d.ad || '',
        adres: d.adres || '',
        iletisimNo: d.iletisimNo || '',
        asansorVarMi: d.asansorVarMi || false
      });
      setModalAcik(true);
    } catch { alert("Bina detayları getirilemedi."); }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setIslemYapiliyor(true);
    setHataMesaji('');
    
    try {
      if (duzenlenenId) {
        await api.put(`/Bina/Guncelle/${duzenlenenId}`, formData);
      } else {
        await api.post('/Bina/Ekle', formData);
      }
      setModalAcik(false);
      fetchBinalar();
    } catch (err: any) {
      setHataMesaji(err.response?.data?.mesaj || "İşlem başarısız.");
    } finally { setIslemYapiliyor(false); }
  };

  const handleSil = async (id: number, ad: string) => {
    if (!window.confirm(`"${ad}" binasını sistemden kalıcı olarak silmek istediğinize emin misiniz?`)) return;
    try {
      await api.delete(`/Bina/Sil/${id}`);
      setBinalar(binalar.filter(b => b.id !== id));
    } catch (err: any) { 
      alert(err.response?.data?.mesaj || "Bu bina silinemez. İçerisinde kayıtlı sınıflar olabilir."); 
    }
  };

  const filtrelenmisListe = binalar.filter(b => 
    b.ad?.toLowerCase().includes(arama.toLowerCase()) || 
    b.iletisimNo?.includes(arama)
  );

  return (
    <div className="animate-in fade-in duration-500">
      {/* SAYFAYA ÖZEL MODERN STİLLER EKLENDİ */}
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 600px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .form-section { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .form-section-title { font-size: 1.05rem; font-weight: 600; color: #111827; display: flex; align-items: center; gap: 8px; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f3f4f6; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Sınav Binaları Yönetimi</h1><p className="page-subtitle">Sınavların gerçekleştirileceği bina ve fakülteleri yönetin.</p></div>
        <button onClick={handleYeniEkleClick} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}>
          <Plus size={20} /> Yeni Bina Ekle
        </button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* ARAMA KUTUSU: ŞIK VE MODERN HALE GETİRİLDİ */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="Bina adı veya telefon ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', fontSize: '0.95rem', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', backgroundColor: '#fff' }} 
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'; }}
            />
          </div>

          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Toplam: {filtrelenmisListe.length} Bina</div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Bina / Fakülte Adı</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>İletişim</th>
                <th style={{ padding: '15px 20px', color: '#4b5563' }}>Erişilebilirlik</th>
                <th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={4} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr>
              ) : filtrelenmisListe.length > 0 ? filtrelenmisListe.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '15px 20px', maxWidth: '300px' }}>
                    <div style={{ fontWeight: 700, color: '#111827', marginBottom: '4px', fontSize: '1rem' }}>{b.ad}</div>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={14} color="#ef4444" /> {b.adres || 'Adres belirtilmemiş'}
                    </div>
                  </td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem', color: '#374151', fontWeight: 500 }}>{b.iletisimNo || '-'}</td>
                  <td style={{ padding: '15px 20px' }}>
                    {b.asansorVarMi ? (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.80rem', backgroundColor: '#ecfdf5', color: '#10b981', fontWeight: 700 }}>Asansörlü / Erişilebilir</span>
                    ) : (
                      <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '0.80rem', backgroundColor: '#f3f4f6', color: '#6b7280', fontWeight: 600 }}>Standart Bina</span>
                    )}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenleClick(b.id)} style={{ marginRight: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#2563eb'} onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}><Edit size={20}/></button>
                    <button onClick={() => handleSil(b.id, b.ad)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#dc2626'} onMouseLeave={e => e.currentTarget.style.color = '#ef4444'}><Trash2 size={20}/></button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Kayıt bulunamadı.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content animate-in zoom-in-95 duration-200">
            <div className="modern-modal-header">
              <div><h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><Building2 color="#3b82f6" /> {duzenlenenId ? 'Bina Güncelle' : 'Yeni Bina Ekle'}</h2></div>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'} onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              {hataMesaji && <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fecaca' }}><AlertCircle size={18}/> {hataMesaji}</div>}
              
              <form id="binaForm" onSubmit={handleKaydet}>
                <div className="form-section" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <div>
                      <label className="modern-label">Bina / Fakülte Adı <span style={{color: 'red'}}>*</span></label>
                      <input required value={formData.ad} onChange={e=>setFormData({...formData, ad: e.target.value})} className="modern-input" />
                    </div>
                    
                    <div>
                      <label className="modern-label">Açık Adres</label>
                      <textarea value={formData.adres} onChange={e=>setFormData({...formData, adres: e.target.value})} className="modern-input" rows={3} style={{ resize: 'vertical' }} />
                    </div>
                    
                    <div>
                      <label className="modern-label">İletişim Numarası (Santral/Sekreterlik)</label>
                      <input value={formData.iletisimNo} onChange={e=>setFormData({...formData, iletisimNo: e.target.value})} className="modern-input" />
                    </div>

                    <div style={{ padding: '15px', backgroundColor: formData.asansorVarMi ? '#ecfdf5' : '#f9fafb', border: '1px solid', borderColor: formData.asansorVarMi ? '#a7f3d0' : '#e5e7eb', borderRadius: '8px', transition: 'all 0.2s' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600, color: formData.asansorVarMi ? '#059669' : '#4b5563' }}>
                        <input type="checkbox" checked={formData.asansorVarMi} onChange={e=>setFormData({...formData, asansorVarMi: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                        Bu binada asansör veya engelli erişimi mevcuttur.
                      </label>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="binaForm" disabled={islemYapiliyor} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59,130,246,0.2)' }}>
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