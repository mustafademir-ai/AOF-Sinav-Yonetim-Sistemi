"use client";

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/authStore';
import { GraduationCap, BookOpen, MapPin, Award, FileText, UserCog, Printer, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

export default function OgrenciPortali() {
  const { user } = useAuthStore();
  const [yukleniyor, setYukleniyor] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [sinavYerleri, setSinavYerleri] = useState<any[]>([]);
  const [guncelProfil, setGuncelProfil] = useState<any>(null); 

  useEffect(() => {
    const fetchData = async () => {
      const userId = (user as any)?.kullaniciId || (user as any)?.id;
      if (userId) {
        try {
          const resSinav = await api.get(`/Ogrenciler/PortalSinavlarim/${userId}`);
          
          // SENIOR DOKUNUŞU: Aynı oturumdan (Örn: Cumartesi Öğle) 3 ders varsa, belgeye sadece 1 tanesini yazar!
          const benzersizSinavlar = Array.from(new Map(resSinav.data.map((s: any) => [s.oturumAd, s])).values());
          setSinavYerleri(benzersizSinavlar);
          
          const resProfil = await api.get(`/Ogrenciler/Detay/${userId}`);
          setGuncelProfil(resProfil.data);
        } catch (error) {
          console.error("Veriler çekilemedi.", error);
        }
      }
      setYukleniyor(false);
    };

    fetchData();
  }, [user]);

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 400); 
  };

  const getFotoUrl = (url: string) => {
    if (!url || url.trim() === "" || url === "-") return "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
    if (url.startsWith("http")) return url;
    const baseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace('/api', '') : 'https://localhost:7060';
    return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  if (!user || yukleniyor) return <div style={{ padding: '5rem', display: 'flex', justifyContent: 'center' }}><Loader2 className="animate-spin" size={40} color="var(--primary)" /></div>;

  const tckn = guncelProfil?.tckn || (user as any).tcKimlikNo || (user as any).tckn;
  const adSoyad = guncelProfil ? `${guncelProfil.ad} ${guncelProfil.soyad}` : "Öğrenci";
  const profilFoto = getFotoUrl(guncelProfil?.profilFotoUrl);

  if (isPrinting) {
    return (
      <div style={{ background: '#fff', color: '#000', width: '100%', minHeight: '100vh', padding: '0', fontFamily: 'Arial, sans-serif', position: 'absolute', top: 0, left: 0, zIndex: 99999 }}>
        {/* TEK SAYFAYA SIĞMASI İÇİN ÖZEL PRINT CSS */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print { 
            @page { size: A4 portrait; margin: 8mm; } 
            body { background: white !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; } 
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            th, td { padding: 6px !important; }
          }
        `}} />
        
        <div style={{ textAlign: 'center', marginBottom: '15px', borderBottom: '2px solid #000', paddingBottom: '10px', position: 'relative' }}>
          <h2 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>T.C. ANADOLU ÜNİVERSİTESİ</h2>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'normal' }}>Açıköğretim Fakültesi - Sınava Giriş Belgesi</h3>
          <p style={{ margin: '5px 0 0 0', fontSize: '13px', fontWeight: 'bold' }}>Bahar Dönemi Ara Sınavı - 2025/2026 Eğitim Öğretim Yılı</p>
          <div style={{ position: 'absolute', right: '0', top: '0', width: '90px', height: '115px', border: '1px solid #000' }}>
            <img src={profilFoto} alt="Profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
        
        <h4 style={{ fontSize: '14px', margin: '10px 0 5px 0', textTransform: 'uppercase' }}>Öğrenci Bilgileri</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '12px' }}>
          <tbody>
            <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6', width: '30%' }}>TC Kimlik Numarası</th><td style={{ border: '1px solid #000', padding: '6px' }}>{tckn}</td></tr>
            <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Adı Soyadı</th><td style={{ border: '1px solid #000', padding: '6px' }}>{adSoyad}</td></tr>
            <tr><th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Kayıtlı Olduğu Program</th><td style={{ border: '1px solid #000', padding: '6px' }}>{guncelProfil?.bolumAd || "Genel Öğrenci Programı"}</td></tr>
          </tbody>
        </table>

        <h4 style={{ fontSize: '14px', margin: '10px 0 5px 0', textTransform: 'uppercase' }}>Sınav Oturum Bilgileri</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '12px' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Oturum / Tarih</th>
              <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Bina ve Adres Bilgisi</th>
              <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', background: '#f3f4f6' }}>Salon / Sıra</th>
            </tr>
          </thead>
          <tbody>
            {sinavYerleri.length > 0 ? sinavYerleri.map((sinav, idx) => (
              <tr key={idx}>
                <td style={{ border: '1px solid #000', padding: '6px' }}><strong>{sinav.oturumAd}</strong><br/>{sinav.tarih}<br/>Saat: {sinav.saat}</td>
                <td style={{ border: '1px solid #000', padding: '6px' }}><strong>{sinav.binaAd}</strong></td>
                <td style={{ border: '1px solid #000', padding: '6px' }}>Kat: {sinav.kat}<br/>Salon: {sinav.sinifAd}<br/>Sıra No: {sinav.siraNo}</td>
              </tr>
            )) : (
               <tr><td colSpan={3} style={{ border: '1px solid #000', padding: '15px', textAlign: 'center', fontWeight: 'bold' }}>Sınav atamanız henüz yapılmamıştır.</td></tr>
            )}
          </tbody>
        </table>

        {guncelProfil?.engelliMi && (
           <div style={{ marginTop: '10px', padding: '8px', border: '2px dashed #000', color: '#000', fontWeight: 'bold', fontSize: '12px' }}>
             ÖZEL GEREKSİNİM DURUMU: Bu öğrenci için sınav salonunda "{guncelProfil.ozelGereksinimTalebi}" sağlanmalıdır. (Engel Türü: {guncelProfil.engelTuru})
           </div>
        )}

        {/* SINAV KURALLARI BÖLÜMÜ */}
        <div style={{ marginTop: '15px', borderTop: '2px solid #000', paddingTop: '10px' }}>
          <h4 style={{ fontSize: '13px', margin: '0 0 10px 0', textTransform: 'uppercase', textAlign: 'center' }}>Sınavda Uyulması Gereken Kurallar</h4>
          <ol style={{ fontSize: '11px', lineHeight: '1.4', paddingLeft: '20px', textAlign: 'justify', margin: 0 }}>
            <li style={{ marginBottom: '4px' }}>Adaylar sınava girerken bu <strong>Sınava Giriş Belgesi</strong> ile birlikte fotoğraflı ve onaylı <strong>Kimlik Belgesini</strong> (Nüfus Cüzdanı, T.C. Kimlik Kartı, süresi geçerli Pasaport veya Sürücü Belgesi) yanlarında bulundurmak zorundadır. Öğrenci kimlik kartları tek başına geçerli değildir.</li>
            <li style={{ marginBottom: '4px' }}>Sınavın başlama saatinden en az 30 dakika önce sınav binasında hazır bulunulmalıdır. Sınav başladıktan sonra ilk 15 dakika içinde gelen adaylar sınava alınır, ancak ek süre verilmez. Sınavın ilk 30 dakikası salondan çıkılamaz.</li>
            <li style={{ marginBottom: '4px' }}>Sınav salonuna cep telefonu, akıllı saat, bluetooth kulaklık, kamera, her türlü elektronik cihaz, kitap, defter, müsvedde kâğıdı vb. araç gereçlerle girilmesi kesinlikle yasaktır. Tespiti halinde sınav iptal edilir.</li>
            <li style={{ marginBottom: '4px' }}>Cevap kâğıtlarına yapılacak işaretlemeler için sadece <strong>koyu siyah ve yumuşak uçlu kurşun kalem</strong> kullanılmalıdır.</li>
            <li style={{ marginBottom: '4px' }}>Sınav süresince adayların birbiriyle konuşması, kopya çekmesi veya düzeni bozacak davranışlarda bulunması tutanakla tespit edilerek sınavları geçersiz sayılacaktır.</li>
          </ol>
        </div>

      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img src={profilFoto} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
          <div>
            <h1 className="page-title" style={{margin: 0}}>Öğrenci Portalı</h1>
            <p className="page-subtitle" style={{margin: '5px 0 0 0'}}>Hoş geldin, {adSoyad}. Sınav giriş belgeni alabilir ve bilgilerini güncelleyebilirsin.</p>
          </div>
        </div>
        
        <Link href="/ogrenci/profil" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', boxShadow: 'var(--shadow)', textDecoration: 'none' }}>
          <UserCog size={18} style={{ color: 'var(--primary)' }} /> Profilimi Düzenle
        </Link>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}><div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><GraduationCap size={28}/></div><div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>TCKN / ÖĞRENCİ NO</div><div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>{tckn}</div></div></div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16a34a' }}><Award size={28}/></div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>GENEL NOT ORTALAMASI</div>
            {/* ZIRHLI KONTROL: NaN hatasını önler, virgülü noktaya çevirir ve büyük/küçük harf duyarlılığını çözer */}
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>
              {(() => {
                const gno = guncelProfil?.genelNotOrtalamasi ?? guncelProfil?.GenelNotOrtalamasi;
                if (gno === null || gno === undefined || gno === "") return "Belirsiz";
                const parsed = parseFloat(gno.toString().replace(',', '.'));
                return isNaN(parsed) ? "Belirsiz" : parsed.toFixed(2);
              })()}
            </div>
          </div> 
        </div>
        <div className="list-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}><div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(147, 51, 234, 0.1)', color: '#9333ea' }}><FileText size={28}/></div><div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700 }}>KAYIT DURUMU</div><div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#16a34a' }}>Aktif</div></div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="list-card">
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}><h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><BookOpen size={20} style={{ color: 'var(--primary)' }} /> Kayıtlı Olduğum Dersler</h2></div>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {guncelProfil?.dersler?.length > 0 ? guncelProfil.dersler.map((ders: any, i: number) => (
               <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                 <div><div style={{ fontWeight: 700, fontSize: '1rem' }}>{ders.ad}</div></div>
                 <span style={{ padding: '4px 8px', backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', fontSize: '0.75rem', fontWeight: 'bold', borderRadius: '6px' }}>Kayıtlı</span>
               </div>
            )) : <div style={{ color: 'var(--text-muted)' }}>Kayıtlı dersiniz bulunmuyor.</div>}
          </div>
        </div>

        <div className="list-card">
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={20} style={{ color: '#ef4444' }} /> Sınav Giriş Yerlerim</h2>
            {sinavYerleri.length > 0 && (
              <button onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                <Printer size={16} /> Resmi Belgeyi Yazdır
              </button>
            )}
          </div>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {sinavYerleri.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px dashed #ef4444', borderRadius: '12px', textAlign: 'center' }}>
                <AlertCircle size={40} color="#ef4444" style={{ marginBottom: '1rem' }} />
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#ef4444' }}>Atama Bekleniyor</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Sınav bina ve salon atamalarınız sistem tarafından henüz gerçekleştirilmemiştir.</p>
              </div>
            ) : (
              sinavYerleri.map((sinav, index) => (
                <div key={index} style={{ border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
                  <div style={{ backgroundColor: 'var(--bg-main)', padding: '10px 15px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ fontWeight: 700, margin: 0, color: 'var(--primary)' }}>{sinav.oturumAd}</div><span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{sinav.tarih} - {sinav.saat}</span></div>
                  <div style={{ padding: '15px' }}><div style={{ fontSize: '0.95rem', fontWeight: 600 }}>{sinav.binaAd}</div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>Kat: <span style={{fontWeight: 600, color: 'var(--text-main)'}}>{sinav.kat}</span> | Salon: <span style={{fontWeight: 600, color: 'var(--text-main)'}}>{sinav.sinifAd}</span> | Sıra No: <span style={{fontWeight: 600, color: 'var(--text-main)'}}>{sinav.siraNo}</span></div></div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}