using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System.Threading.Tasks;
using System.Linq;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class YoklamaController : ControllerBase
    {
        private readonly AofDbContext _context;
        public YoklamaController(AofDbContext context) { _context = context; }

        // =========================================================================
        // 1. SINIF LİSTESİ VE GERÇEK ÖĞRENCİ SAYISI (30 vs 15 Hatası Çözüldü)
        // =========================================================================
        [HttpGet("SiniflariGetir")]
        public async Task<IActionResult> GetYoklamaSiniflari()
        {
            var list = await _context.Set<SinavYerlesimleri>()
                .Include(y => y.Sinif).ThenInclude(s => s.Bina)
                .Include(y => y.Oturum)
                .Select(y => new {
                    OturumId = y.OturumId,
                    OturumAdi = y.Oturum.Ad,
                    SinifId = y.SinifId,
                    SinifAdi = y.Sinif.Ad,
                    BinaAdi = y.Sinif.Bina.Ad
                })
                .Distinct()
                .ToListAsync();

            var result = list.Select(l => new {
                l.OturumId,
                l.OturumAdi,
                l.SinifId,
                l.SinifAdi,
                l.BinaAdi,
                // DİKKAT: Burada Distinct() ile fiziksel olarak sınıfta bulunan tekil kişileri sayıyoruz!
                OgrenciSayisi = _context.Set<SinavYerlesimleri>()
                    .Where(sy => sy.OturumId == l.OturumId && sy.SinifId == l.SinifId)
                    .Select(sy => sy.OgrenciId)
                    .Distinct()
                    .Count()
            })
            .OrderBy(x => x.OturumAdi)
            .ThenBy(x => x.BinaAdi)
            .ThenBy(x => x.SinifAdi)
            .ToList();

            return Ok(result);
        }

        // =========================================================================
        // 2. A4 KAĞIDI İÇİN DETAYLI LİSTE VE GÖZETMEN İMZALARI
        // =========================================================================
        [HttpGet("Liste/{oturumId}/{sinifId}")]
        public async Task<IActionResult> GetYoklamaListesi(int oturumId, int sinifId)
        {
            // 1. Öğrencileri Çek
            var ogrenciler = await _context.Set<SinavYerlesimleri>()
                .Where(y => y.OturumId == oturumId && y.SinifId == sinifId)
                .Include(y => y.Ogrenci).ThenInclude(o => o.IdNavigation)
                .Select(y => new {
                    SiraNo = y.SiraNo,
                    Tckn = y.Ogrenci.IdNavigation.Tckn, // Tablodaki kolon ismine göre TCKN veya Tckn olarak yaz
                    AdSoyad = y.Ogrenci.Ad + " " + y.Ogrenci.Soyad,
                    OgrenciNo = y.Ogrenci.OgrenciNo,
                    ProfilFotoUrl = y.Ogrenci.IdNavigation.ProfilFotoUrl
                })
                .OrderBy(y => y.SiraNo)
                .Distinct()
                .ToListAsync();

            // 2. Bu Sınıfa Atanan Gözetmenleri Çek (Gerçek Hayat AÖF İmza Alanı İçin)
            var gozetmenler = await _context.Set<GozetmenAtamalari>()
                .Where(ga => ga.OturumId == oturumId && ga.SinifId == sinifId)
                .Include(ga => ga.Gozetmen)
                .Include(ga => ga.GorevTuru)
                .Select(ga => new {
                    Gorev = ga.GorevTuru.Ad,
                    Unvan = ga.Gozetmen.Unvan ?? "",
                    AdSoyad = ga.Gozetmen.Ad + " " + ga.Gozetmen.Soyad,
                    GorevSira = ga.GorevTuruId // Salon başkanı sola, gözetmen sağa geçsin diye sıralama
                })
                .OrderBy(g => g.GorevSira)
                .ToListAsync();

            var oturum = await _context.Set<SinavOturumlari>().FindAsync(oturumId);
            var sinif = await _context.Set<Siniflar>().Include(s => s.Bina).FirstOrDefaultAsync(s => s.Id == sinifId);

            return Ok(new
            {
                OturumAdi = oturum?.Ad,
                BinaAdi = sinif?.Bina?.Ad,
                SinifAdi = sinif?.Ad,
                Ogrenciler = ogrenciler,
                Gozetmenler = gozetmenler // React tarafına gönderilen efsane detay!
            });
        }
    }
}