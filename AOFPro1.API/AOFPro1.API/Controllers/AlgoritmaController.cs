using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AlgoritmaController : ControllerBase
    {
        private readonly AofDbContext _context;
        private static readonly Random _random = new Random();

        public AlgoritmaController(AofDbContext context)
        {
            _context = context;
        }

        // =========================================================================
        // 1. ADMIN PANELİ İÇİN GENEL ATAMA ÖZETİ
        // =========================================================================
        [HttpGet("Ozet")]
        public async Task<IActionResult> GetOzet()
        {
            try
            {
                var atananOgrenci = await _context.Set<SinavYerlesimleri>().Select(x => x.OgrenciId).Distinct().CountAsync();
                var atananGozetmen = await _context.Set<GozetmenAtamalari>().Select(x => x.GozetmenId).Distinct().CountAsync();

                var sinifIds = await _context.Set<SinavYerlesimleri>().Select(x => x.SinifId).Distinct().ToListAsync();
                var kullanilanSinif = sinifIds.Count;

                var kullanilanBina = await _context.Set<Siniflar>()
                    .Where(s => sinifIds.Contains(s.Id))
                    .Select(s => s.BinaId)
                    .Distinct()
                    .CountAsync();

                var oturumlar = await _context.Set<SinavOturumlari>()
                    .Select(o => new {
                        id = o.Id,
                        ad = o.Ad,
                        tarih = o.OturumTarihi,
                        durum = o.OturumDurumu,
                        ogrenciSayisi = _context.Set<SinavYerlesimleri>().Where(sy => sy.OturumId == o.Id).Select(sy => sy.OgrenciId).Distinct().Count(),
                        gozetmenSayisi = _context.Set<GozetmenAtamalari>().Count(ga => ga.OturumId == o.Id)
                    })
                    .OrderBy(o => o.tarih)
                    .ToListAsync();

                return Ok(new { atananOgrenci, atananGozetmen, kullanilanSinif, kullanilanBina, oturumlar });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Veriler hesaplanırken hata: " + ex.Message });
            }
        }

        // =========================================================================
        // 2. SINIF BAZLI GERÇEK DOLULUK RAPORU
        // =========================================================================
        [HttpGet("SinifRaporu")]
        public async Task<IActionResult> GetSinifRaporu()
        {
            try
            {
                var rapor = await _context.Set<SinavYerlesimleri>()
                    .Include(sy => sy.Sinif)
                    .Include(sy => sy.Sinif.Bina)
                    .Include(sy => sy.Oturum)
                    .GroupBy(sy => new { sy.OturumId, sy.Oturum.Ad, sy.SinifId, SinifAdi = sy.Sinif.Ad, BinaAdi = sy.Sinif.Bina.Ad, sy.Sinif.Kapasite })
                    .Select(g => new
                    {
                        OturumAdi = g.Key.Ad,
                        BinaAdi = g.Key.BinaAdi,
                        SinifAdi = g.Key.SinifAdi,
                        Kapasite = g.Key.Kapasite,
                        GercekOgrenciSayisi = g.Select(x => x.OgrenciId).Distinct().Count()
                    })
                    .OrderBy(r => r.OturumAdi).ThenBy(r => r.BinaAdi).ThenBy(r => r.SinifAdi)
                    .ToListAsync();

                return Ok(rapor);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Rapor çekilirken hata: " + ex.Message });
            }
        }

        // =========================================================================
        // 3. TAM PROFESYONEL: DENGELİ BİNA DAĞILIMI VE SAF SINIF GARANTİSİ
        // =========================================================================
        [HttpPost("TumOturumlariDagit")]
        public async Task<IActionResult> TumOturumlariDagit()
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var tumOturumlar = await _context.Set<SinavOturumlari>().ToListAsync();
                if (!tumOturumlar.Any()) return BadRequest(new { mesaj = "Sistemde oturum bulunamadı." });

                // Temizlik
                await _context.Set<GozetmenOdemeleri>().ExecuteDeleteAsync();
                await _context.Set<SinavYerlesimleri>().ExecuteDeleteAsync();
                await _context.Set<GozetmenAtamalari>().ExecuteDeleteAsync();

                var hamSiniflar = await _context.Set<Siniflar>().Include(s => s.Bina).ToListAsync();
                var gozetmenler = await _context.Set<Gozetmenler>().ToListAsync();
                var gorevTurleri = await _context.Set<GorevTurleri>().ToListAsync();

                int baskanRolId = gorevTurleri.FirstOrDefault(g => g.Ad.Contains("Baskan"))?.Id ?? 1;
                int gozetmenRolId = gorevTurleri.FirstOrDefault(g => g.Ad == "Gozetmen")?.Id ?? 2;

                var yeniYerlesimler = new List<SinavYerlesimleri>();
                var yeniGozetmenAtamalari = new List<GozetmenAtamalari>();
                int toplamAtananOgrenci = 0;

                foreach (var oturum in tumOturumlar)
                {
                    var oturumDersleri = await _context.Set<OturumDersleri>()
                        .Where(od => od.OturumId == oturum.Id).Select(od => od.DersId).ToListAsync();

                    if (!oturumDersleri.Any()) continue;

                    var ogrenciDersList = await _context.Set<OgrenciDersleri>().Where(od => oturumDersleri.Contains(od.DersId)).ToListAsync();
                    if (!ogrenciDersList.Any()) continue;

                    var ogrIds = ogrenciDersList.Select(od => od.OgrenciId).Distinct().ToList();
                    var ogrBilgileri = await _context.Set<Ogrenciler>().Where(o => ogrIds.Contains(o.Id)).ToListAsync();

                    // Öğrencileri Sınav Sayılarına Göre Grupluyoruz
                    var ogrenciDetaylari = ogrBilgileri.Select(o => new {
                        Ogrenci = o,
                        Dersler = ogrenciDersList.Where(od => od.OgrenciId == o.Id).Select(od => od.DersId).ToList(),
                        SinavSayisi = ogrenciDersList.Count(od => od.OgrenciId == o.Id),
                        IsEngelli = o.EngelliMi == true
                    }).ToList();

                    // Binaları başlangıç durumuna (0 kapasiteyle) hazırlıyoruz
                    var binalar = hamSiniflar.GroupBy(s => s.Bina).Select(g => new BinaDurum
                    {
                        Bina = g.Key,
                        Siniflar = g.Select(s => new SinifDurum
                        {
                            Sinif = s,
                            KalanKapasite = s.Kapasite,
                            AdanmisSinavSayisi = 0,
                            BosSiralar = new Stack<int>(Enumerable.Range(1, s.Kapasite).OrderBy(x => _random.Next())),
                            IceridekiSinavSayilari = new List<int>()
                        }).ToList(),
                        AtananOgrenciSayisi = 0 // Dengeli dağıtım için sayaç
                    }).ToList();

                    int kitapcikIndex = _random.Next(1, 10);
                    var tumArtiklar = new List<dynamic>(); // GLOBAL HAVUZ (Herkes yerleştikten sonra artanlar)

                    var gruplar = ogrenciDetaylari.GroupBy(x => x.SinavSayisi).OrderBy(g => g.Key).ToList();

                    // AŞAMA 1: SAF SINIFLARI BLOKLAR HALİNDE BİNALARA EŞİT DAĞIT
                    foreach (var grup in gruplar)
                    {
                        int currentSinavSayisi = grup.Key;
                        var bekleyenler = grup.OrderByDescending(o => o.IsEngelli).ThenBy(x => _random.Next()).ToList();

                        while (bekleyenler.Any())
                        {
                            bool hasEngelli = bekleyenler.Take(Math.Min(15, bekleyenler.Count)).Any(o => o.IsEngelli);

                            // Binaları doluluk oranına göre diz (En boş bina en başa geçsin ki DENGELİ dağılsın)
                            var adayBinalar = binalar.OrderBy(b => b.AtananOgrenciSayisi).ToList();
                            bool sinifDolduruldu = false;

                            foreach (var bina in adayBinalar)
                            {
                                // Sadece TAMAMEN BOŞ sınıfları getir
                                var bosSiniflarQuery = bina.Siniflar.Where(s => s.AdanmisSinavSayisi == 0 && s.KalanKapasite == s.Sinif.Kapasite);

                                if (hasEngelli)
                                {
                                    bosSiniflarQuery = bosSiniflarQuery.Where(s => s.Sinif.BulunduguKat == 0 || s.Sinif.Bina.AsansorVarMi == true);
                                }

                                var bosSinif = bosSiniflarQuery.OrderByDescending(s => s.Sinif.Kapasite).FirstOrDefault();

                                // İŞTE SENİN KURALIN: Bekleyen adam sayısı, bu boş sınıfın kapasitesini %100 doldurabiliyorsa İŞLEM YAP
                                if (bosSinif != null && bekleyenler.Count >= bosSinif.Sinif.Kapasite)
                                {
                                    bosSinif.AdanmisSinavSayisi = currentSinavSayisi; // Saf Sınıf Mührü
                                    int alinacakSayi = bosSinif.Sinif.Kapasite;
                                    var eklenecekler = bekleyenler.Take(alinacakSayi).ToList();

                                    foreach (var ogr in eklenecekler)
                                    {
                                        YerlesimOlustur(ogr, bosSinif, oturum.Id, ref kitapcikIndex, yeniYerlesimler);
                                        bina.AtananOgrenciSayisi++;
                                        toplamAtananOgrenci++;
                                    }

                                    bekleyenler.RemoveRange(0, alinacakSayi);
                                    sinifDolduruldu = true;
                                    break; // Bir binaya 1 blok koyduk, dengenin sağlanması için diğer binaya geç. (Break ile döngü başa sarar)
                                }
                            }

                            // Eğer hiçbir binada bu grubu TAM DOLDURACAK kapasitede boş sınıf kalmadıysa veya 
                            // öğrenci sayısı sınıf kapasitesinin (15'in) altına düştüyse (Artıklar oluştuysa) HAVUZA GÖNDER!
                            if (!sinifDolduruldu)
                            {
                                tumArtiklar.AddRange(bekleyenler);
                                break;
                            }
                        }
                    }

                    // AŞAMA 2: TÜM ARTANLARI (HAVUZU) BİNALARA DENGELİ ŞEKİLDE YAMAN
                    if (tumArtiklar.Any())
                    {
                        var siraliArtiklar = tumArtiklar.OrderByDescending(o => o.IsEngelli).ThenBy(x => _random.Next()).ToList();

                        foreach (var ogr in siraliArtiklar)
                        {
                            // Yine en boş binayı önceliklendir (Dengeyi koru)
                            var adayBinalar = binalar.OrderBy(b => b.AtananOgrenciSayisi).ToList();
                            bool yerlesti = false;

                            foreach (var bina in adayBinalar)
                            {
                                var uygunSiniflar = bina.Siniflar.Where(s => s.KalanKapasite > 0);

                                if (ogr.IsEngelli)
                                {
                                    var engelliUygun = uygunSiniflar.Where(s => s.Sinif.BulunduguKat == 0 || s.Sinif.Bina.AsansorVarMi == true).ToList();
                                    if (engelliUygun.Any()) uygunSiniflar = engelliUygun;
                                }

                                // KUSURSUZ YAMALAMA: Boş sınıf açmak yerine ÖNCE yarım kalmış sınıflara (Karma) öncelik ver
                                var hedefSinif = uygunSiniflar
                                    .OrderBy(s => s.KalanKapasite == s.Sinif.Kapasite ? 1 : 0) // Yarım kalmışlar (0) öne çıksın
                                    .ThenBy(s => s.KalanKapasite) // En çok dolu olan sınıfa girsin ki paketleme sıkı olsun
                                    .FirstOrDefault();

                                if (hedefSinif != null)
                                {
                                    YerlesimOlustur(ogr, hedefSinif, oturum.Id, ref kitapcikIndex, yeniYerlesimler);
                                    bina.AtananOgrenciSayisi++;
                                    toplamAtananOgrenci++;
                                    yerlesti = true;
                                    break; // Bir kişiyi yerleştirdik, sıradakine geç
                                }
                            }
                        }
                    }

                    // AŞAMA 3: GÖZETMEN ATAMALARI VE "KARMA FLAG" İŞARETLEMESİ
                    int gozetmenIndex = _random.Next(0, gozetmenler.Count);

                    var doluSiniflar = hamSiniflar.Where(hs => yeniYerlesimler.Any(y => y.SinifId == hs.Id && y.OturumId == oturum.Id)).ToList();

                    foreach (var salon in doluSiniflar)
                    {
                        var salondakiOgrenciler = yeniYerlesimler.Where(y => y.SinifId == salon.Id && y.OturumId == oturum.Id).ToList();

                        // İçerideki öğrenciler arasında farklı sınav sayısı grubu varsa orası resmen KARMA (Havuz) sınıftır.
                        bool isKarma = salondakiOgrenciler.Select(y => y.SinavSayisiGrubu).Distinct().Count() > 1;

                        foreach (var y in salondakiOgrenciler)
                        {
                            y.HavuzSinifiMi = isKarma;
                        }

                        if (gozetmenler.Any())
                        {
                            yeniGozetmenAtamalari.Add(new GozetmenAtamalari { OturumId = oturum.Id, SinifId = salon.Id, GozetmenId = gozetmenler[gozetmenIndex++ % gozetmenler.Count].Id, GorevTuruId = baskanRolId, OnayDurumu = "Bekliyor" });
                            yeniGozetmenAtamalari.Add(new GozetmenAtamalari { OturumId = oturum.Id, SinifId = salon.Id, GozetmenId = gozetmenler[gozetmenIndex++ % gozetmenler.Count].Id, GorevTuruId = gozetmenRolId, OnayDurumu = "Bekliyor" });
                        }
                    }
                }

                if (yeniYerlesimler.Any()) _context.Set<SinavYerlesimleri>().AddRange(yeniYerlesimler);
                if (yeniGozetmenAtamalari.Any()) _context.Set<GozetmenAtamalari>().AddRange(yeniGozetmenAtamalari);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    mesaj = "Binalara dengeli dağılım yapıldı! Saf sınıflar tam dolduruldu, artanlar Karma sınıflara yamandı.",
                    islenenToplamOgrenci = toplamAtananOgrenci
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }

        private void YerlesimOlustur(dynamic ogr, SinifDurum hedefSinif, int oturumId, ref int kitapcikIndex, List<SinavYerlesimleri> yeniYerlesimler)
        {
            // SiraNo havuzundan rastgele bir sayı çeker.
            int siraNo = hedefSinif.BosSiralar.Pop();

            foreach (var dersId in ogr.Dersler)
            {
                yeniYerlesimler.Add(new SinavYerlesimleri
                {
                    OturumId = oturumId,
                    OgrenciId = ogr.Ogrenci.Id,
                    SinifId = hedefSinif.Sinif.Id,
                    DersId = dersId,
                    KitapcikTurId = (kitapcikIndex % 4) + 1, // Kitapçıklar A, B, C, D dağılımı
                    SinavSayisiGrubu = ogr.SinavSayisi,
                    SiraNo = siraNo,
                    YoklamaDurumu = "Bekleniyor"
                });
                kitapcikIndex++;
            }

            hedefSinif.KalanKapasite--;
            hedefSinif.IceridekiSinavSayilari.Add((int)ogr.SinavSayisi);
        }
    }

    public class BinaDurum
    {
        public Binalar Bina { get; set; } = null!;
        public List<SinifDurum> Siniflar { get; set; } = new List<SinifDurum>();
        public int AtananOgrenciSayisi { get; set; } // Bu sayaç, Load Balancing (Eşit Dağılım) için kullanılır!
    }

    public class SinifDurum
    {
        public Siniflar Sinif { get; set; } = null!;
        public int KalanKapasite { get; set; }
        public int AdanmisSinavSayisi { get; set; }
        public Stack<int> BosSiralar { get; set; } = new Stack<int>();
        public List<int> IceridekiSinavSayilari { get; set; } = new List<int>();
    }
}