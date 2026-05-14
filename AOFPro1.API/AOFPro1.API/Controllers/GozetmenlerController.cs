using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AOFPro1.API.Models;
using AOFPro1.API.DTOs;
using System;
using System.IO;
using System.Threading.Tasks;
using System.Linq;

namespace AOFPro1.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GozetmenlerController : ControllerBase
    {
        private readonly AofDbContext _context;

        public GozetmenlerController(AofDbContext context)
        {
            _context = context;
        }

        [HttpGet("Listele")]
        public async Task<IActionResult> GetGozetmenler()
        {
            var liste = await (from g in _context.Set<Gozetmenler>()
                               join k in _context.Set<Kullanicilar>() on g.Id equals k.Id
                               select new
                               {
                                   Id = g.Id,
                                   TCKN = k.Tckn,
                                   AdSoyad = g.Ad + " " + g.Soyad,
                                   Unvan = g.Unvan,
                                   Email = k.Email,
                                   Telefon = k.Telefon,
                                   KurumSicilNo = g.KurumSicilNo,
                                   AktifMi = k.AktifMi,
                                   AtamaSayisi = _context.Set<GozetmenAtamalari>().Count(ga => ga.GozetmenId == g.Id),
                                   ProfilFotoUrl = k.ProfilFotoUrl
                               }).AsNoTracking().ToListAsync();

            return Ok(liste);
        }

        [HttpGet("Atamalarim/{gozetmenId}")]
        public async Task<IActionResult> GetAtamalarim(int gozetmenId)
        {
            var atamalar = await _context.Set<GozetmenAtamalari>()
                .Where(ga => ga.GozetmenId == gozetmenId)
                .Include(ga => ga.Oturum)
                .Include(ga => ga.Sinif).ThenInclude(s => s.Bina)
                .Include(ga => ga.GorevTuru)
                .Select(ga => new
                {
                    OturumAdi = ga.Oturum != null ? ga.Oturum.Ad : "Belirtilmemiş",
                    Tarih = ga.Oturum != null ? ga.Oturum.OturumTarihi.ToString("dd.MM.yyyy") : "-",
                    Saat = ga.Oturum != null ? ga.Oturum.BaslangicSaati.ToString(@"hh\:mm") : "-",
                    BinaAdi = (ga.Sinif != null && ga.Sinif.Bina != null) ? ga.Sinif.Bina.Ad : "-",
                    SinifAdi = ga.Sinif != null ? ga.Sinif.Ad : "-",
                    GorevAdi = ga.GorevTuru != null ? ga.GorevTuru.Ad : "Gözetmen"
                }).AsNoTracking().ToListAsync();

            return Ok(atamalar);
        }

        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetGozetmen(int id)
        {
            var detay = await (from g in _context.Set<Gozetmenler>()
                               join k in _context.Set<Kullanicilar>() on g.Id equals k.Id
                               where g.Id == id
                               select new
                               {
                                   Id = g.Id,
                                   tckn = k.Tckn,
                                   ad = g.Ad,
                                   soyad = g.Soyad,
                                   unvan = g.Unvan,
                                   email = k.Email,
                                   telefon = k.Telefon,
                                   kurumSicilNo = g.KurumSicilNo,
                                   iban = g.Iban,
                                   bankaAdi = g.BankaAdi,
                                   vergiDairesi = g.VergiDairesi,
                                   vergiKimlikNo = g.VergiKimlikNo,
                                   adres = g.Adres,
                                   profilFotoUrl = k.ProfilFotoUrl
                               }).AsNoTracking().FirstOrDefaultAsync();

            return detay == null ? NotFound() : Ok(detay);
        }

        [HttpPost("Ekle")]
        public async Task<IActionResult> GozetmenEkle([FromForm] GozetmenIslemDto dto)
        {
            using var trans = await _context.Database.BeginTransactionAsync();
            try
            {
                // Content-Type hatasına karşı güvenlik önlemi
                Microsoft.AspNetCore.Http.IFormFile profilFoto = dto.ProfilFoto;
                if (profilFoto == null && Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    profilFoto = Request.Form.Files.FirstOrDefault();
                }

                string fotoPath = await SaveFile(profilFoto);
                var kullanici = new Kullanicilar
                {
                    Tckn = dto.Tckn,
                    Email = dto.Email,
                    Telefon = dto.Telefon,
                    SifreHash = string.IsNullOrWhiteSpace(dto.Sifre) ? "123456" : dto.Sifre,
                    RolId = 3,
                    AktifMi = true,
                    OlusturulmaTarihi = DateTime.Now,
                    ProfilFotoUrl = fotoPath ?? ""
                };
                _context.Set<Kullanicilar>().Add(kullanici);
                await _context.SaveChangesAsync();

                var gozetmen = new Gozetmenler
                {
                    Id = kullanici.Id,
                    Ad = dto.Ad,
                    Soyad = dto.Soyad,
                    Unvan = dto.Unvan,
                    KurumSicilNo = dto.KurumSicilNo,
                    BankaAdi = dto.BankaAdi,
                    Iban = dto.Iban,
                    VergiDairesi = dto.VergiDairesi,
                    VergiKimlikNo = dto.VergiKimlikNo,
                    Adres = dto.Adres
                };
                _context.Set<Gozetmenler>().Add(gozetmen);
                await _context.SaveChangesAsync();
                await trans.CommitAsync();
                return Ok(new { mesaj = "Başarıyla eklendi." });
            }
            catch (Exception ex) { await trans.RollbackAsync(); return StatusCode(500, new { mesaj = ex.Message }); }
        }

        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> GozetmenGuncelle(int id, [FromForm] GozetmenIslemDto dto)
        {
            using var trans = await _context.Database.BeginTransactionAsync();
            try
            {
                var k = await _context.Set<Kullanicilar>().FindAsync(id);
                var g = await _context.Set<Gozetmenler>().FindAsync(id);
                if (k == null || g == null) return NotFound(new { mesaj = "Görevli bulunamadı." });

                // Content-Type hatasına karşı güvenlik önlemi
                Microsoft.AspNetCore.Http.IFormFile profilFoto = dto.ProfilFoto;
                if (profilFoto == null && Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    profilFoto = Request.Form.Files.FirstOrDefault();
                }

                if (profilFoto != null) k.ProfilFotoUrl = await SaveFile(profilFoto) ?? k.ProfilFotoUrl;
                k.Tckn = dto.Tckn; k.Email = dto.Email; k.Telefon = dto.Telefon;
                if (!string.IsNullOrEmpty(dto.Sifre)) k.SifreHash = dto.Sifre;

                g.Ad = dto.Ad; g.Soyad = dto.Soyad; g.Unvan = dto.Unvan;
                g.KurumSicilNo = dto.KurumSicilNo; g.Iban = dto.Iban; g.Adres = dto.Adres;
                g.BankaAdi = dto.BankaAdi; g.VergiDairesi = dto.VergiDairesi; g.VergiKimlikNo = dto.VergiKimlikNo;

                await _context.SaveChangesAsync();
                await trans.CommitAsync();
                return Ok(new { mesaj = "Güncellendi." });
            }
            catch (Exception ex) { await trans.RollbackAsync(); return StatusCode(500, new { mesaj = ex.Message }); }
        }

        private async Task<string> SaveFile(Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null || file.Length == 0) return null;
            var path = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads");
            if (!Directory.Exists(path)) Directory.CreateDirectory(path);
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            using (var stream = new FileStream(Path.Combine(path, fileName), FileMode.Create)) { await file.CopyToAsync(stream); }
            return "/uploads/" + fileName;
        }

        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> GozetmenSil(int id)
        {
            var k = await _context.Set<Kullanicilar>().FindAsync(id);
            if (k != null) _context.Set<Kullanicilar>().Remove(k);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}