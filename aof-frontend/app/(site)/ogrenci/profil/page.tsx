"use client";

import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import { Phone, Accessibility, Save, Camera, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function ProfilDuzenle() {
  const { user, updateProfilePhoto } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [yukleniyor, setYukleniyor] = useState(true);
  const [previewFoto, setPreviewFoto] = useState('');
  const [seciliFotoDosya, setSeciliFotoDosya] = useState<File | null>(null);
  const [sabitVeri, setSabitVeri] = useState<any>({});

  const [formData, setFormData] = useState({
    email: '',
    telefon: '',
    engelliMi: false,
    engelTuru: '',
    ozelGereksinim: ''
  });

  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState({ tip: '', metin: '' });

  // ADMIN PANELİNDEKİ FOTOĞRAF ZIRHI VE URL YARDIMCISI EKLENDİ
  const varsayilanFoto = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

  const getFotoUrl = (url: string) => {
    if (!url || url.trim() === "" || url === "-") return varsayilanFoto;
    if (url.startsWith("http")) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'http://localhost:7060';
    return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
  };

  useEffect(() => {
    const fetchProfilData = async () => {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      if (!userId) return;
      try {
        const res = await api.get(`/Ogrenciler/Detay/${userId}`);
        const data = res.data;
        
        setSabitVeri(data);
        
        setFormData({
          email: data.email || '',
          telefon: data.telefon || '',
          engelliMi: data.engelliMi || false,
          engelTuru: data.engelTuru || '',
          ozelGereksinim: data.ozelGereksinimTalebi || ''
        });

      } catch (error) {
        console.error("Profil verisi çekilemedi", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchProfilData();
  }, [user]);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFotoSecimi = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSeciliFotoDosya(file);
      // Hızlı önizleme için URL.createObjectURL kullanıyoruz
      setPreviewFoto(URL.createObjectURL(file));
    }
  };

  const handleKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setKaydediliyor(true);
    setMesaj({ tip: '', metin: '' });

    try {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      
      const data = new FormData();
      data.append('Email', formData.email);
      data.append('Telefon', formData.telefon);
      
      // Axios null'da çökmesin diye boş da olsa yolluyoruz
      data.append('EngelTuru', formData.engelliMi ? formData.engelTuru : '');
      data.append('OzelGereksinimTalebi', formData.engelliMi ? formData.ozelGereksinim : '');
      
      if (seciliFotoDosya) {
        data.append('ProfilFoto', seciliFotoDosya); 
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      await api.put(`/Ogrenciler/ProfilGuncelle/${userId}`, data, config);
      
      if(previewFoto) updateProfilePhoto(previewFoto);

      setMesaj({ tip: 'basari', metin: 'Profil bilgileriniz başarıyla güncellendi.' });
      setTimeout(() => { window.location.href = '/ogrenci'; }, 1000);

    } catch (error: any) {
      setMesaj({ tip: 'hata', metin: error.response?.data?.mesaj || 'Güncelleme sırasında hata oluştu.' });
    } finally {
      setKaydediliyor(false);
    }
  };

  if (!user) return null;
  if (yukleniyor) return <div style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: 'var(--primary)' }}/></div>;

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl" style={{ margin: '0 auto', padding: '2rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Profilimi Düzenle</h1>
          <p className="page-subtitle">İletişim, erişilebilirlik ve fotoğraf bilgilerinizi güncelleyin.</p>
        </div>
        <Link href="/ogrenci" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600, textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Portala Dön
        </Link>
      </div>

      <div className="list-card" style={{ padding: '2rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '16px', boxShadow: 'var(--shadow)' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', overflow: 'hidden', border: '3px solid var(--bg-surface)', boxShadow: 'var(--shadow)' }}>
              
              {/* RESİM ZIRHI UYGULANDI: crossOrigin silindi, onError ve getFotoUrl eklendi */}
              <img 
                src={previewFoto || getFotoUrl(sabitVeri.profilFotoUrl)} 
                onError={(e) => { e.currentTarget.src = varsayilanFoto; }}
                alt="Profil" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
              
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Profil Fotoğrafı</h3>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFotoSecimi} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}>
              <Camera size={16} /> Fotoğraf Değiştir
            </button>
          </div>
        </div>

        {mesaj.metin && (
          <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px', backgroundColor: mesaj.tip === 'hata' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(22, 163, 74, 0.1)', color: mesaj.tip === 'hata' ? '#ef4444' : '#16a34a', fontWeight: 600, border: `1px solid ${mesaj.tip === 'hata' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(22, 163, 74, 0.2)'}` }}>
            {mesaj.metin}
          </div>
        )}

        <form onSubmit={handleKaydet}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            
            <div style={{ gridColumn: '1 / -1' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)' }}>Kimlik Bilgileri (Öğrenci İşleri Tarafından Değiştirilebilir)</h3></div>
            
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>TC Kimlik Numarası</label><input type="text" disabled value={sabitVeri.tckn || ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Öğrenci Numarası</label><input type="text" disabled value={sabitVeri.ogrenciNo || ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Ad Soyad</label><input type="text" disabled value={sabitVeri.ad ? `${sabitVeri.ad} ${sabitVeri.soyad}` : ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>
            <div><label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Kayıtlı Bölüm</label><input type="text" disabled value={sabitVeri.bolumAd || ''} style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)' }} /></div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Phone size={18} /> İletişim Bilgileri (Düzenlenebilir)</h3></div>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>E-Posta Adresi</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Telefon Numarası</label>
              <input type="text" name="telefon" value={formData.telefon} onChange={handleChange} required style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} />
            </div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}><h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Accessibility size={18} /> Sınav Erişilebilirlik Durumu</h3></div>
            
            <div style={{ gridColumn: '1 / -1', padding: '15px', backgroundColor: formData.engelliMi ? 'rgba(239, 68, 68, 0.05)' : 'var(--bg-main)', border: '1px solid', borderColor: formData.engelliMi ? 'rgba(239, 68, 68, 0.2)' : 'var(--border)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" name="engelliMi" id="engelliMi" checked={formData.engelliMi} disabled style={{ width: '18px', height: '18px', cursor: 'not-allowed' }} />
                <label htmlFor="engelliMi" style={{ fontSize: '0.9rem', fontWeight: 600, cursor: 'not-allowed', color: formData.engelliMi ? '#ef4444' : 'var(--text-muted)' }}>Engellilik Durumum Var (Öğrenci İşleri Onaylı)</label>
              </div>
            </div>

            {formData.engelliMi && (
              <>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Engel Türü</label>
                  <input type="text" name="engelTuru" value={formData.engelTuru} onChange={handleChange} placeholder="Örn: Görme, İşitme, Ortopedik..." style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Özel Gereksinim Talebi</label>
                  <textarea name="ozelGereksinim" value={formData.ozelGereksinim} onChange={handleChange} rows={3} placeholder="Örn: Okuyucu desteği istiyorum." style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none', resize: 'vertical' }} />
                </div>
              </>
            )}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <button type="submit" disabled={kaydediliyor} style={{ padding: '0.85rem 2rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 600, cursor: kaydediliyor ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)' }}>
              {kaydediliyor ? <Loader2 className="animate-spin" size={18}/> : <Save size={18} />} 
              {kaydediliyor ? 'Kaydediliyor...' : 'Bilgileri Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}