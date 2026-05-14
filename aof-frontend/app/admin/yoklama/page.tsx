"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, FileSignature, Printer, X, Loader2, Users } from 'lucide-react';

interface YoklamaSinif {
  oturumId: number;
  oturumAdi: string;
  sinifId: number;
  sinifAdi: string;
  binaAdi: string;
  ogrenciSayisi: number;
}

export default function AdminYoklamaPage() {
  const [siniflar, setSiniflar] = useState<YoklamaSinif[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState('');
  
  const [modalAcik, setModalAcik] = useState(false);
  const [listeDetay, setListeDetay] = useState<any>(null);
  const [listeYukleniyor, setListeYukleniyor] = useState(false);

  useEffect(() => {
    const fetchSiniflar = async () => {
      try {
        const res = await api.get('/Yoklama/SiniflariGetir');
        setSiniflar(res.data);
      } catch (error) {
        console.error("Sınıflar getirilirken hata:", error);
      } finally {
        setYukleniyor(false);
      }
    };
    fetchSiniflar();
  }, []);

  const handleGoruntule = async (oturumId: number, sinifId: number) => {
    setModalAcik(true);
    setListeYukleniyor(true);
    try {
      const res = await api.get(`/Yoklama/Liste/${oturumId}/${sinifId}`);
      setListeDetay(res.data);
    } catch (error) {
      alert("Liste getirilemedi. Lütfen API bağlantınızı kontrol edin.");
      setModalAcik(false);
    } finally {
      setListeYukleniyor(false);
    }
  };

  const handleYazdir = () => {
    window.print();
  };

  const filtrelenmisListe = siniflar.filter(s => 
    s.sinifAdi.toLowerCase().includes(arama.toLowerCase()) || 
    s.binaAdi.toLowerCase().includes(arama.toLowerCase()) ||
    s.oturumAdi.toLowerCase().includes(arama.toLowerCase())
  );

  return (
    <>
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          .print-safe-parent {
            position: static !important;
            overflow: visible !important;
            height: auto !important;
            width: auto !important;
            background: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #print-area {
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
            background-color: white !important;
          }
          #print-area * { visibility: visible; }
          .no-print { display: none !important; }
          @page { size: A4 portrait; margin: 10mm; }
          
          .print-table { width: 100%; border-collapse: collapse; font-size: 11pt; color: #000; margin-bottom: 40px; }
          .print-table th, .print-table td { border: 1px solid #000; padding: 8px; text-align: left; vertical-align: middle; }
          .print-table th { background-color: #e5e7eb !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: bold; }
          .signature-box { height: 50px; }
        }
      `}</style>

      {/* ADMIN PANEL LİSTESİ */}
      <div className="animate-in fade-in duration-500 no-print">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 className="page-title">Sınav Yoklama Listeleri</h1>
            <p className="page-subtitle">Sınıf bazlı imza sirkülerini A4 formatında görüntüleyin ve yazdırın.</p>
          </div>
        </div>

        <div className="list-card" style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '350px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input 
                type="text" 
                placeholder="Sınıf, Bina veya Oturum ara..." 
                value={arama} 
                onChange={e => setArama(e.target.value)} 
                style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none' }} 
              />
            </div>
            <div style={{ fontWeight: 600, color: '#4b5563', backgroundColor: '#f3f4f6', padding: '8px 16px', borderRadius: '20px' }}>
              Toplam: {filtrelenmisListe.length} Sınıf
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb', color: '#4b5563', fontSize: '0.9rem' }}>
                  <th style={{ padding: '15px 20px' }}>Sınav Oturumu</th>
                  <th style={{ padding: '15px 20px' }}>Bina / Fakülte</th>
                  <th style={{ padding: '15px 20px' }}>Sınıf Adı</th>
                  <th style={{ padding: '15px 20px' }}>Öğrenci Sayısı</th>
                  <th style={{ padding: '15px 20px', textAlign: 'right' }}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {yukleniyor ? (
                  <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center' }}><Loader2 className="animate-spin" style={{ margin: '0 auto', color: '#2563eb' }} /></td></tr>
                ) : filtrelenmisListe.map((s, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '15px 20px', fontWeight: 600, color: '#111827' }}>{s.oturumAdi}</td>
                    <td style={{ padding: '15px 20px', color: '#4b5563' }}>{s.binaAdi}</td>
                    <td style={{ padding: '15px 20px', fontWeight: 800, color: '#2563eb' }}>{s.sinifAdi}</td>
                    <td style={{ padding: '15px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4b5563', fontWeight: 500 }}>
                        <Users size={16} color="#9ca3af"/> {s.ogrenciSayisi}
                      </div>
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <button onClick={() => handleGoruntule(s.oturumId, s.sinifId)} style={{ backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '8px 14px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FileSignature size={16} /> Görüntüle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* A4 YAZDIRMA MODALI */}
      {modalAcik && (
        <div className="print-safe-parent" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}>
          
          <div className="print-safe-parent" style={{ backgroundColor: 'white', width: '100%', maxWidth: '900px', height: '90vh', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            
            <div className="no-print" style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9fafb' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#111827', fontWeight: 700 }}>A4 İmza Sirküsü Önizleme</h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>Gerçek boyutta görüntülenmektedir.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleYazdir} disabled={listeYukleniyor} style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', opacity: listeYukleniyor ? 0.7 : 1 }}>
                  <Printer size={18}/> Listeyi Yazdır
                </button>
                <button onClick={() => setModalAcik(false)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <X size={20}/>
                </button>
              </div>
            </div>

            <div className="print-safe-parent" style={{ flex: 1, overflowY: 'auto', padding: '2rem', backgroundColor: '#e5e7eb' }}>
              {listeYukleniyor ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: '10rem', color: '#4b5563' }}>
                  <Loader2 className="animate-spin" size={40} color="#2563eb" style={{ marginBottom: '1rem' }} />
                  <span>Yoklama listesi oluşturuluyor...</span>
                </div>
              ) : (
                <div id="print-area" style={{ backgroundColor: 'white', padding: '15mm', width: '210mm', minHeight: '297mm', margin: '0 auto', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', color: 'black' }}>
                  
                  <div style={{ textAlign: 'center', marginBottom: '25px', borderBottom: '2px solid black', paddingBottom: '15px' }}>
                    <h1 style={{ fontSize: '18pt', margin: '0 0 10px 0', letterSpacing: '1px' }}>AÖF SINAV YOKLAMA LİSTESİ</h1>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11pt', fontWeight: 'bold' }}>
                      <span>OTURUM: <span style={{ fontWeight: 'normal' }}>{listeDetay?.oturumAdi}</span></span>
                      <span>BİNA/SALON: <span style={{ fontWeight: 'normal' }}>{listeDetay?.binaAdi} / {listeDetay?.sinifAdi}</span></span>
                    </div>
                  </div>

                  <table className="print-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px', textAlign: 'center' }}>Sıra</th>
                        <th style={{ width: '70px', textAlign: 'center' }}>Fotoğraf</th>
                        <th style={{ width: '120px' }}>TC Kimlik No</th>
                        <th style={{ width: '110px' }}>Öğrenci No</th>
                        <th>Adı Soyadı</th>
                        <th style={{ width: '120px', textAlign: 'center' }}>İmza</th>
                      </tr>
                    </thead>
                    <tbody>
                      {listeDetay?.ogrenciler?.map((ogr: any, index: number) => (
                        <tr key={index}>
                          <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{ogr.siraNo}</td>
                          <td style={{ textAlign: 'center', padding: '4px' }}>
                            {ogr.profilFotoUrl ? (
                              <img src={ogr.profilFotoUrl} alt="foto" style={{ width: '45px', height: '55px', objectFit: 'cover', border: '1px solid #ccc' }} />
                            ) : (
                              <div style={{ width: '45px', height: '55px', backgroundColor: '#f9fafb', border: '1px solid #ccc', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7pt', color: '#9ca3af' }}>FOTO</div>
                            )}
                          </td>
                          <td style={{ fontSize: '10pt' }}>{ogr.tckn}</td>
                          <td style={{ fontSize: '10pt' }}>{ogr.ogrenciNo}</td>
                          <td style={{ fontWeight: 'bold', fontSize: '11pt' }}>{ogr.adSoyad}</td>
                          <td className="signature-box"></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* GERÇEK GÖZETMEN İSİMLERİ BURADA DİNAMİK OLARAK BASILIR */}
                  <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '30px', fontSize: '11pt', padding: '0 10px' }}>
                    {listeDetay?.gozetmenler?.length > 0 ? (
                      listeDetay.gozetmenler.map((gozetmen: any, idx: number) => (
                        <div key={idx} style={{ textAlign: 'center', minWidth: '200px' }}>
                          <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>{gozetmen.gorev}</div>
                          <div style={{ minHeight: '60px' }}></div>
                          <div style={{ borderTop: '1px dashed #000', paddingTop: '8px', display: 'inline-block', minWidth: '150px' }}>
                            <span style={{ fontWeight: 'bold' }}>{gozetmen.unvan} {gozetmen.adSoyad}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <>
                        <div style={{ textAlign: 'center', minWidth: '200px' }}>
                          <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Salon Başkanı</div>
                          <div style={{ minHeight: '60px' }}></div>
                          <div style={{ borderTop: '1px dashed #000', paddingTop: '8px', display: 'inline-block', minWidth: '150px' }}>
                            <span style={{ color: '#6b7280', fontSize: '9pt', fontStyle: 'italic' }}>Ad Soyad / İmza</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'center', minWidth: '200px' }}>
                          <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Gözetmen</div>
                          <div style={{ minHeight: '60px' }}></div>
                          <div style={{ borderTop: '1px dashed #000', paddingTop: '8px', display: 'inline-block', minWidth: '150px' }}>
                            <span style={{ color: '#6b7280', fontSize: '9pt', fontStyle: 'italic' }}>Ad Soyad / İmza</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}