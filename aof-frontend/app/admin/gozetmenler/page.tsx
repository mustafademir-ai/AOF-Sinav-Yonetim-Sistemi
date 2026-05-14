"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Plus, Trash2, UserCog, Users, X, Loader2, AlertCircle, Save, IdCard, Building, CreditCard, Camera } from 'lucide-react';

export default function AdminGozetmenlerPage() {
  const [gozetmenler, setGozetmenler] = useState<any[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [islemYapiliyor, setIslemYapiliyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null);
  
  const [seciliFoto, setSeciliFoto] = useState<File | null>(null);
  const [previewFotoUrl, setPreviewFotoUrl] = useState<string>(''); // CANLI ÖNİZLEME İÇİN
  
  const [formData, setFormData] = useState<any>({
    tckn: '', ad: '', soyad: '', email: '', telefon: '', sifre: '', 
    unvan: '', kurumSicilNo: '', bankaAdi: '', iban: '', vergiDairesi: '', vergiKimlikNo: '', adres: '', profilFotoUrl: ''
  });

  const fetchData = async () => {
    try {
      setYukleniyor(true);
      const res = await api.get('/Gozetmenler/Listele');
      setGozetmenler(res.data);
    } catch { console.error("Veriler çekilemedi"); } finally { setYukleniyor(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleYeniEkleClick = () => {
    setHataMesaji(''); setDuzenlenenId(null); setSeciliFoto(null); setPreviewFotoUrl('');
    setFormData({ tckn: '', ad: '', soyad: '', email: '', telefon: '', sifre: '', unvan: '', kurumSicilNo: '', bankaAdi: '', iban: '', vergiDairesi: '', vergiKimlikNo: '', adres: '', profilFotoUrl: '' });
    setModalAcik(true);
  };

  const handleDuzenleClick = async (id: number) => {
    setHataMesaji(''); setDuzenlenenId(id); setSeciliFoto(null); setPreviewFotoUrl('');
    try {
      const res = await api.get(`/Gozetmenler/Detay/${id}`);
      setFormData({ 
        tckn: res.data.tckn || '', ad: res.data.ad || '', soyad: res.data.soyad || '', 
        email: res.data.email || '', telefon: res.data.telefon || '', sifre: '', 
        unvan: res.data.unvan || '', kurumSicilNo: res.data.kurumSicilNo || '', 
        bankaAdi: res.data.bankaAdi || '', iban: res.data.iban || '', 
        vergiDairesi: res.data.vergiDairesi || '', vergiKimlikNo: res.data.vergiKimlikNo || '', 
        adres: res.data.adres || '', profilFotoUrl: res.data.profilFotoUrl || ''
      });
      setModalAcik(true);
    } catch { alert("Detaylar getirilemedi."); }
  };

  // RESİM SEÇİLDİĞİNDE EKRANDA GÖSTEREN KOD
  const handleFotoSecimi = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSeciliFoto(file);
      setPreviewFotoUrl(URL.createObjectURL(file));
    }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setIslemYapiliyor(true); 
    setHataMesaji('');

    try {
      const data = new FormData();
      data.append('Tckn', formData.tckn);
      data.append('Ad', formData.ad);
      data.append('Soyad', formData.soyad);
      
      if (formData.email) data.append('Email', formData.email);
      if (formData.telefon) data.append('Telefon', formData.telefon);
      if (formData.sifre && formData.sifre.trim() !== '') data.append('Sifre', formData.sifre);
      if (formData.unvan) data.append('Unvan', formData.unvan);
      if (formData.kurumSicilNo) data.append('KurumSicilNo', formData.kurumSicilNo);
      if (formData.bankaAdi) data.append('BankaAdi', formData.bankaAdi);
      if (formData.iban) data.append('Iban', formData.iban);
      if (formData.vergiDairesi) data.append('VergiDairesi', formData.vergiDairesi);
      if (formData.vergiKimlikNo) data.append('VergiKimlikNo', formData.vergiKimlikNo);
      if (formData.adres) data.append('Adres', formData.adres);
      
      if (seciliFoto) data.append('ProfilFoto', seciliFoto);

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (duzenlenenId) await api.put(`/Gozetmenler/Guncelle/${duzenlenenId}`, data, config);
      else await api.post('/Gozetmenler/Ekle', data, config);
      
      setModalAcik(false); 
      fetchData();
    } catch (err: any) { setHataMesaji("İşlem sırasında hata oluştu. Verileri kontrol edin."); } 
    finally { setIslemYapiliyor(false); }
  };

  const handleSil = async (id: number, adSoyad: string) => {
    if (!window.confirm(`${adSoyad} isimli görevliyi silmek istediğinize emin misiniz?`)) return;
    try { await api.delete(`/Gozetmenler/Sil/${id}`); fetchData(); } catch (err: any) { alert("Silme işlemi başarısız."); }
  };

  const varsayilanFoto = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
  
  // URL BİRLEŞTİRİCİ (Maskesiz)
  const getFotoUrl = (url: string) => {
    if (!url || url.trim() === "" || url === "-") return varsayilanFoto;
    if (url.startsWith("http")) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'https://localhost:7060';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
  };

  const filtrelenmisListe = gozetmenler.filter(g => g.adSoyad?.toLowerCase().includes(arama.toLowerCase()) || g.tckn?.includes(arama));

  return (
    <div className="animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{__html: `
        .modern-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17,24,39,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modern-modal-content { background: #fff; width: 100%; max-width: 850px; border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
        .modern-modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f9fafb; }
        .modern-modal-body { padding: 2rem; overflow-y: auto; flex: 1; }
        .modern-modal-footer { padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; justify-content: flex-end; gap: 1rem; }
        .form-section { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .form-section-title { font-size: 1.05rem; font-weight: 600; color: #111827; display: flex; align-items: center; gap: 8px; margin-bottom: 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f3f4f6; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
        .modern-label { display: block; font-size: 0.85rem; font-weight: 600; color: #4b5563; margin-bottom: 6px; }
        .modern-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; background: #fff; outline: none; transition: 0.2s; }
        .modern-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
      `}} />

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><h1 className="page-title">Gözetmen Yönetimi</h1><p className="page-subtitle">Sınav görevlilerinin kayıtlarını ve atamalarını yönetin.</p></div>
        <button onClick={handleYeniEkleClick} className="btn-primary" style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderRadius: '10px' }}><Plus size={20} /> Yeni Görevli Ekle</button>
      </div>

      <div className="list-card">
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* MODERN ARAMA KUTUSU EKLENDİ */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input 
              placeholder="İsim veya TCKN ara..." 
              value={arama} 
              onChange={e => setArama(e.target.value)} 
              style={{ width: '100%', padding: '10px 14px 10px 40px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', fontSize: '0.95rem', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', backgroundColor: '#fff' }} 
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)'; }}
            />
          </div>
          
          <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>Kayıtlı: {filtrelenmisListe.length}</div>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f9fafb', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}><th style={{ padding: '15px 20px', color: '#4b5563' }}>Görevli Bilgisi</th><th style={{ padding: '15px 20px', color: '#4b5563' }}>Kurum Sicil</th><th style={{ padding: '15px 20px', color: '#4b5563' }}>İletişim</th><th style={{ padding: '15px 20px', textAlign: 'center', color: '#4b5563' }}>Atama Sayısı</th><th style={{ padding: '15px 20px', textAlign: 'right', color: '#4b5563' }}>İşlemler</th></tr></thead>
            <tbody>
              {yukleniyor ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#3b82f6' }} /></td></tr> : 
              filtrelenmisListe.map(g => (
                <tr key={g.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '15px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img 
                      src={getFotoUrl(g.profilFotoUrl)} 
                      alt="" 
                      style={{width:'45px', height:'45px', borderRadius:'50%', objectFit:'cover', border:'2px solid #e5e7eb', backgroundColor: '#f9fafb'}} 
                    />
                    <div>
                      <strong style={{ color: '#111827', fontSize: '1rem' }}>{g.adSoyad}</strong><br/>
                      <span style={{color: '#6b7280', fontSize: '0.85rem'}}>{g.unvan || 'Unvan Belirtilmemiş'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '15px 20px', color: '#374151', fontWeight: 500 }}>{g.kurumSicilNo || '-'}</td>
                  <td style={{ padding: '15px 20px', fontSize: '0.9rem' }}><span style={{ color: '#4b5563' }}>{g.email}</span><br/><span style={{ fontSize:'0.8rem', color:'#9ca3af' }}>Tel: {g.telefon || '-'}</span></td>
                  <td style={{ padding: '15px 20px', textAlign: 'center' }}>
                    <span style={{ padding: '6px 12px', backgroundColor: g.atamaSayisi > 0 ? '#ecfdf5' : '#f3f4f6', color: g.atamaSayisi > 0 ? '#10b981' : '#6b7280', borderRadius: '12px', fontWeight: 700, fontSize: '0.85rem' }}>{g.atamaSayisi}</span>
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button onClick={() => handleDuzenleClick(g.id)} style={{ marginRight: '12px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#2563eb'} onMouseLeave={e => e.currentTarget.style.color = '#3b82f6'}><UserCog size={20}/></button>
                    <button onClick={() => handleSil(g.id, g.adSoyad)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#dc2626'} onMouseLeave={e => e.currentTarget.style.color = '#ef4444'}><Trash2 size={20}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalAcik && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content animate-in zoom-in-95 duration-200">
            <div className="modern-modal-header">
              <div><h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, fontSize: '1.25rem' }}><Users color="#3b82f6" /> {duzenlenenId ? 'Görevli Güncelle' : 'Yeni Görevli Kaydı'}</h2></div>
              <button onClick={() => setModalAcik(false)} style={{ background: '#f3f4f6', border: 'none', cursor: 'pointer', borderRadius: '50%', padding: '8px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'} onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}><X size={20}/></button>
            </div>
            
            <div className="modern-modal-body">
              {hataMesaji && <div style={{ padding: '12px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fecaca' }}><AlertCircle size={18}/> {hataMesaji}</div>}
              
              <form id="gozetmenForm" onSubmit={handleKaydet}>
                <div className="form-section">
                  <div className="form-section-title"><IdCard size={18} color="#3b82f6"/> Kişisel Bilgiler</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ width: '70px', height: '70px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      {/* SEÇİLEN FOTOĞRAFI ANINDA GÖSTEREN KOD */}
                      <img 
                        src={previewFotoUrl || getFotoUrl(formData.profilFotoUrl)} 
                        alt="Profil Önizleme"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Camera size={16}/> {duzenlenenId ? 'Fotoğrafı Değiştir' : 'Profil Fotoğrafı Yükle'}</label>
                      <input type="file" accept="image/*" onChange={handleFotoSecimi} className="modern-input" style={{ padding: '8px', border: '1px dashed #3b82f6', background: '#eff6ff', cursor: 'pointer' }} />
                    </div>
                  </div>
                  <div className="grid-2">
                    <div><label className="modern-label">TC Kimlik No *</label><input required maxLength={11} value={formData.tckn} onChange={e=>setFormData({...formData, tckn: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Ünvanı</label><input placeholder="Örn: Prof. Dr. / Öğretmen" value={formData.unvan} onChange={e=>setFormData({...formData, unvan: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Ad *</label><input required value={formData.ad} onChange={e=>setFormData({...formData, ad: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Soyad *</label><input required value={formData.soyad} onChange={e=>setFormData({...formData, soyad: e.target.value})} className="modern-input"/></div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title"><Building size={18} color="#8b5cf6"/> İletişim ve Kurum Bilgileri</div>
                  <div className="grid-2">
                    <div><label className="modern-label">E-Posta Adresi</label><input type="email" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Cep Telefonu</label><input value={formData.telefon} onChange={e=>setFormData({...formData, telefon: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Kurum Sicil No</label><input value={formData.kurumSicilNo} onChange={e=>setFormData({...formData, kurumSicilNo: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Sistem Şifresi</label><input type="password" placeholder="Boş bırakılırsa 123456 atanır" value={formData.sifre} onChange={e=>setFormData({...formData, sifre: e.target.value})} className="modern-input" style={{background: '#f9fafb'}}/></div>
                    <div style={{gridColumn: '1 / -1'}}><label className="modern-label">İkamet Adresi</label><input value={formData.adres} onChange={e=>setFormData({...formData, adres: e.target.value})} className="modern-input"/></div>
                  </div>
                </div>

                <div className="form-section" style={{ marginBottom: 0 }}>
                  <div className="form-section-title"><CreditCard size={18} color="#10b981"/> Finansal Bilgiler (Ücret Ödemesi İçin)</div>
                  <div className="grid-2">
                    <div style={{gridColumn: '1 / -1'}}><label className="modern-label">Banka Adı</label><input value={formData.bankaAdi} onChange={e=>setFormData({...formData, bankaAdi: e.target.value})} className="modern-input"/></div>
                    <div style={{gridColumn: '1 / -1'}}><label className="modern-label">IBAN Numarası</label><input placeholder="TR ile başlayan 26 haneli numara" value={formData.iban} onChange={e=>setFormData({...formData, iban: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Vergi Dairesi</label><input value={formData.vergiDairesi} onChange={e=>setFormData({...formData, vergiDairesi: e.target.value})} className="modern-input"/></div>
                    <div><label className="modern-label">Vergi Kimlik No</label><input value={formData.vergiKimlikNo} onChange={e=>setFormData({...formData, vergiKimlikNo: e.target.value})} className="modern-input"/></div>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="modern-modal-footer">
              <button type="button" onClick={() => setModalAcik(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontWeight: 600, color: '#4b5563' }}>İptal</button>
              <button type="submit" form="gozetmenForm" disabled={islemYapiliyor} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', display: 'flex', gap: '8px', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 6px rgba(59,130,246,0.2)' }}>{islemYapiliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>} Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}