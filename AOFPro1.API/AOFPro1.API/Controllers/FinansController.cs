using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using System;
using System.Threading.Tasks;
using System.Linq;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FinansController : ControllerBase
    {
        private readonly AofDbContext _context;
        public FinansController(AofDbContext context) { _context = context; }

        // 1. ÖZET İSTATİSTİKLERİ GETİR
        [HttpGet("Ozet")]
        public async Task<IActionResult> GetOzet()
        {
            var bekleyenTutar = await _context.Set<GozetmenOdemeleri>().Where(o => o.OdemeDurumu == "Bekliyor").SumAsync(o => (decimal?)o.HesaplananTutar) ?? 0;
            var odenenTutar = await _context.Set<GozetmenOdemeleri>().Where(o => o.OdemeDurumu == "Odendi").SumAsync(o => (decimal?)o.HesaplananTutar) ?? 0;
            var bekleyenKisi = await _context.Set<GozetmenOdemeleri>().CountAsync(o => o.OdemeDurumu == "Bekliyor");

            return Ok(new { bekleyenTutar, odenenTutar, bekleyenKisi });
        }

        // 2. TÜM ÖDEMELERİ LİSTELE (Tabloları birleştirerek Gözetmen ve IBAN bilgilerini çekiyoruz)
        [HttpGet("Listele")]
        public async Task<IActionResult> GetOdemeler()
        {
            var odemeler = await (from o in _context.Set<GozetmenOdemeleri>()
                                  join ga in _context.Set<GozetmenAtamalari>() on o.GozetmenAtamaId equals ga.Id
                                  join g in _context.Set<Gozetmenler>() on ga.GozetmenId equals g.Id
                                  // Görev türünden "Baskan" veya "Gozetmen" bilgisini çek
                                  join gt in _context.Set<GorevTurleri>() on ga.GorevTuruId equals gt.Id
                                  join ot in _context.Set<SinavOturumlari>() on ga.OturumId equals ot.Id
                                  select new
                                  {
                                      id = o.Id,
                                      gozetmenAdSoyad = g.Ad + " " + g.Soyad,
                                      iban = g.Iban,
                                      gorev = gt.Ad,
                                      oturum = ot.Ad,
                                      tutar = o.HesaplananTutar,
                                      durum = o.OdemeDurumu,
                                      odemeTarihi = o.OdemeTarihi,
                                      dekontNo = o.DekontNo
                                  }).AsNoTracking().OrderByDescending(x => x.id).ToListAsync();

            return Ok(odemeler);
        }

        public class OdemeIslemDto { public string DekontNo { get; set; } = null!; }

        // 3. ÖDEME YAP (Durumu günceller ve dekont ekler)
        [HttpPut("OdemeYap/{id}")]
        public async Task<IActionResult> OdemeYap(int id, [FromBody] OdemeIslemDto dto)
        {
            var odeme = await _context.Set<GozetmenOdemeleri>().FindAsync(id);
            if (odeme == null) return NotFound(new { mesaj = "Ödeme kaydı bulunamadı." });

            if (odeme.OdemeDurumu == "Odendi") return BadRequest(new { mesaj = "Bu ödeme zaten daha önce yapılmış!" });

            odeme.OdemeDurumu = "Odendi";
            odeme.OdemeTarihi = DateTime.Now;
            odeme.DekontNo = dto.DekontNo;

            await _context.SaveChangesAsync();
            return Ok(new { mesaj = "Ödeme başarıyla sisteme işlendi." });
        }

        // 4. ATAMALARDAN ÖDEME BORDROLARINI OLUŞTUR (Senior Dokunuşu)
        [HttpPost("TahakkukOlustur")]
        public async Task<IActionResult> TahakkukOlustur()
        {
            // Gözetmen atamalarında olup da henüz ödemeler tablosunda kaydı olmayanları bul
            var atanmislar = await _context.Set<GozetmenAtamalari>()
                 .Where(ga => !_context.Set<GozetmenOdemeleri>().Any(go => go.GozetmenAtamaId == ga.Id))
                 .ToListAsync();

            if (!atanmislar.Any()) return Ok(new { mesaj = "Sistemde yeni tahakkuk edecek ödeme bulunmuyor." });

            var yeniOdemeler = new System.Collections.Generic.List<GozetmenOdemeleri>();

            foreach (var atama in atanmislar)
            {
                // Görev türünün taban ücretini çekiyoruz
                var gorev = await _context.Set<GorevTurleri>().FindAsync(atama.GorevTuruId);
                decimal ucret = gorev?.TabanUcret ?? 0;

                yeniOdemeler.Add(new GozetmenOdemeleri
                {
                    GozetmenAtamaId = atama.Id,
                    HesaplananTutar = ucret,
                    OdemeDurumu = "Bekliyor"
                });
            }

            _context.Set<GozetmenOdemeleri>().AddRange(yeniOdemeler);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = $"{yeniOdemeler.Count} adet yeni ödeme bordrosu oluşturuldu." });
        }
    }
}