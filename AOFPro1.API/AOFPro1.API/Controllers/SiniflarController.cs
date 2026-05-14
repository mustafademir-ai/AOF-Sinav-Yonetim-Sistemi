using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using AOFPro1.API.DTOs;
using System;
using System.Threading.Tasks;
using System.Linq;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SiniflarController : ControllerBase
    {
        private readonly AofDbContext _context;
        public SiniflarController(AofDbContext context) { _context = context; }

        // 1. LİSTELE (Senior Dokunuşu: Veriler frontend'e uygun şekilde isimlendirilerek gönderiliyor)
        [HttpGet("Listele")]
        public async Task<IActionResult> GetSiniflar()
        {
            var siniflar = await _context.Set<Siniflar>()
                .Include(s => s.Bina)
                .Select(s => new
                {
                    id = s.Id,
                    binaId = s.BinaId,
                    binaAd = s.Bina.Ad, // Binanın adını doğrudan düz metin olarak alıyoruz
                    ad = s.Ad,
                    kapasite = s.Kapasite,
                    bulunduguKat = s.BulunduguKat,
                    engelliErisimiVarMi = s.EngelliErisimiVarMi // Küçük harf garantisi!
                })
                .AsNoTracking()
                .ToListAsync();

            return Ok(siniflar);
        }

        // 2. DETAY GETİR
        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetSinif(int id)
        {
            var sinif = await _context.Set<Siniflar>()
                .Select(s => new
                {
                    id = s.Id,
                    binaId = s.BinaId,
                    ad = s.Ad,
                    kapasite = s.Kapasite,
                    bulunduguKat = s.BulunduguKat,
                    engelliErisimiVarMi = s.EngelliErisimiVarMi // Küçük harf garantisi!
                })
                .FirstOrDefaultAsync(s => s.id == id);

            if (sinif == null) return NotFound(new { mesaj = "Sınıf bulunamadı." });
            return Ok(sinif);
        }

        [HttpPost("Ekle")]
        public async Task<IActionResult> SinifEkle([FromBody] SinifIslemDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Ad)) return BadRequest(new { mesaj = "Sınıf adı boş bırakılamaz." });
            if (dto.Kapasite <= 0) return BadRequest(new { mesaj = "Sınıf kapasitesi 0'dan büyük olmalıdır!" });

            try
            {
                var yeniSinif = new Siniflar
                {
                    BinaId = dto.BinaId,
                    Ad = dto.Ad,
                    Kapasite = dto.Kapasite,
                    BulunduguKat = dto.BulunduguKat,
                    EngelliErisimiVarMi = dto.EngelliErisimiVarMi
                };

                _context.Set<Siniflar>().Add(yeniSinif);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Sınıf başarıyla eklendi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata oluştu: " + ex.Message });
            }
        }

        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> SinifGuncelle(int id, [FromBody] SinifIslemDto dto)
        {
            if (dto.Kapasite <= 0) return BadRequest(new { mesaj = "Sınıf kapasitesi 0'dan büyük olmalıdır!" });

            var mevcutSinif = await _context.Set<Siniflar>().FindAsync(id);
            if (mevcutSinif == null) return NotFound(new { mesaj = "Güncellenecek sınıf bulunamadı." });

            mevcutSinif.BinaId = dto.BinaId;
            mevcutSinif.Ad = dto.Ad;
            mevcutSinif.Kapasite = dto.Kapasite;
            mevcutSinif.BulunduguKat = dto.BulunduguKat;
            mevcutSinif.EngelliErisimiVarMi = dto.EngelliErisimiVarMi;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Sınıf başarıyla güncellendi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata oluştu: " + ex.Message });
            }
        }

        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> SinifSil(int id)
        {
            var sinif = await _context.Set<Siniflar>().FindAsync(id);
            if (sinif == null) return NotFound(new { mesaj = "Silinecek sınıf bulunamadı!" });

            try
            {
                bool yerlesimVarMi = await _context.Set<SinavYerlesimleri>().AnyAsync(sy => sy.SinifId == id);
                bool atamaVarMi = await _context.Set<GozetmenAtamalari>().AnyAsync(ga => ga.SinifId == id);

                if (yerlesimVarMi || atamaVarMi)
                    return BadRequest(new { mesaj = "Bu sınıf sınav atamalarında kullanıldığı için silinemez! Önce atamaları temizleyin." });

                _context.Set<Siniflar>().Remove(sinif);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Sınıf başarıyla silindi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata oluştu: " + ex.Message });
            }
        }
    }
}