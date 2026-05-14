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
    public class OgrencilerController : ControllerBase
    {
        private readonly AofDbContext _context;
        public OgrencilerController(AofDbContext context) { _context = context; }

        [HttpGet("PortalSinavlarim/{ogrenciId}")]
        public async Task<IActionResult> GetPortalSinavlarim(int ogrenciId)
        {
            try
            {
                var hamVeriler = await _context.Set<SinavYerlesimleri>()
                    .Include(y => y.Oturum).Include(y => y.Sinif).ThenInclude(s => s.Bina)
                    .Where(y => y.OgrenciId == ogrenciId)
                    .Select(y => new {
                        OturumAd = y.Oturum != null ? y.Oturum.Ad : "Bilinmeyen Oturum",
                        TarihHam = y.Oturum != null ? (DateOnly?)y.Oturum.OturumTarihi : null,
                        SaatHam = y.Oturum != null ? (TimeOnly?)y.Oturum.BaslangicSaati : null,
                        BinaAd = (y.Sinif != null && y.Sinif.Bina != null) ? y.Sinif.Bina.Ad : "Bina Belirtilmemiş",
                        SinifAd = y.Sinif != null ? y.Sinif.Ad : "Salon Belirtilmemiş",
                        KatHam = y.Sinif != null ? (int?)y.Sinif.BulunduguKat : null,
                        SiraNo = y.SiraNo
                    }).ToListAsync();

                var yerlesimler = hamVeriler.Select(y => new {
                    OturumAd = y.OturumAd,
                    Tarih = y.TarihHam.HasValue ? y.TarihHam.Value.ToString("dd.MM.yyyy") : "-",
                    Saat = y.SaatHam.HasValue ? y.SaatHam.Value.ToString("HH:mm") : "-",
                    BinaAd = y.BinaAd,
                    SinifAd = y.SinifAd,
                    Kat = y.KatHam.HasValue ? y.KatHam.Value.ToString() : "-",
                    SiraNo = y.SiraNo
                }).OrderBy(y => y.Tarih).ThenBy(y => y.Saat).ToList();

                return Ok(yerlesimler);
            }
            catch (Exception ex) { return StatusCode(500, new { mesaj = "Hata: " + ex.Message }); }
        }

        [HttpGet("BolumVeDersleriGetir")]
        public async Task<IActionResult> GetBolumVeDersler()
        {
            var bolumler = await _context.Set<Bolumler>().Select(b => new {
                id = b.Id,
                ad = b.Ad,
                dersler = _context.Set<Dersler>().Where(d => d.BolumId == b.Id).Select(d => new { id = d.Id, ad = d.Kod + " - " + d.Ad }).ToList()
            }).ToListAsync();
            return Ok(bolumler);
        }

        [HttpGet("Listele")]
        public async Task<IActionResult> GetOgrenciler()
        {
            var liste = await (from o in _context.Set<Ogrenciler>()
                               join k in _context.Set<Kullanicilar>() on o.Id equals k.Id into kGroup
                               from k in kGroup.DefaultIfEmpty()
                               join b in _context.Set<Bolumler>() on o.BolumId equals b.Id into bGroup
                               from b in bGroup.DefaultIfEmpty()
                               select new
                               {
                                   Id = o.Id,
                                   OgrenciNo = o.OgrenciNo,
                                   TCKN = k != null ? k.Tckn : "-",
                                   AdSoyad = o.Ad + " " + o.Soyad,
                                   BolumAd = b != null ? b.Ad : "-",
                                   Email = k != null ? k.Email : "-",
                                   Telefon = k != null ? k.Telefon : "-",
                                   genelNotOrtalamasi = o.GenelNotOrtalamasi,
                                   Durum = o.Durum,
                                   // ZIRH: bool? hatasını önlemek için "== true" ile kesin bool yaptık!
                                   EngelliMi = o.EngelliMi == true,
                                   AktifMi = k != null && k.AktifMi == true,
                                   ProfilFotoUrl = k != null ? k.ProfilFotoUrl : ""
                               }).AsNoTracking().ToListAsync();
            return Ok(liste);
        }

        [HttpGet("Detay/{id}")]
        public async Task<IActionResult> GetOgrenciDetay(int id)
        {
            var ogrenci = await (from o in _context.Set<Ogrenciler>()
                                 where o.Id == id
                                 join k in _context.Set<Kullanicilar>() on o.Id equals k.Id into kGroup
                                 from k in kGroup.DefaultIfEmpty()
                                 join b in _context.Set<Bolumler>() on o.BolumId equals b.Id into bGroup
                                 from b in bGroup.DefaultIfEmpty()
                                 select new
                                 {
                                     id = o.Id,
                                     ogrenciNo = o.OgrenciNo,
                                     tckn = k != null ? k.Tckn : "-",
                                     ad = o.Ad,
                                     soyad = o.Soyad,
                                     bolumId = o.BolumId,
                                     bolumAd = b != null ? b.Ad : "-",
                                     email = k != null ? k.Email : "-",
                                     telefon = k != null ? k.Telefon : "-",
                                     genelNotOrtalamasi = o.GenelNotOrtalamasi,
                                     // ZIRH: bool? hatası giderildi.
                                     engelliMi = o.EngelliMi == true,
                                     engelTuru = o.EngelTuru,
                                     ozelGereksinimTalebi = o.OzelGereksinimTalebi,
                                     profilFotoUrl = k != null ? k.ProfilFotoUrl : "",
                                     secilenDersIds = _context.Set<OgrenciDersleri>().Where(od => od.OgrenciId == o.Id).Select(od => od.DersId).ToList(),
                                     dersler = (from od in _context.Set<OgrenciDersleri>()
                                                join d in _context.Set<Dersler>() on od.DersId equals d.Id
                                                where od.OgrenciId == o.Id
                                                select new { id = d.Id, ad = d.Kod + " - " + d.Ad }).ToList()
                                 }).AsNoTracking().FirstOrDefaultAsync();

            if (ogrenci == null) return NotFound(new { mesaj = "Öğrenci bulunamadı." });
            return Ok(ogrenci);
        }

        [HttpPost("Ekle")]
        public async Task<IActionResult> OgrenciEkle([FromForm] OgrenciIslemDto dto)
        {
            using var trans = await _context.Database.BeginTransactionAsync();
            try
            {
                if (dto.BolumId == 0)
                {
                    if (Request.Form.TryGetValue("BolumId", out var b1) && int.TryParse(b1, out int p1)) dto.BolumId = p1;
                }

                bool bolumVarMi = await _context.Set<Bolumler>().AnyAsync(b => b.Id == dto.BolumId);
                if (!bolumVarMi) return BadRequest(new { mesaj = "Geçersiz Bölüm! Lütfen listeden geçerli bir bölüm seçiniz." });

                if (await _context.Set<Kullanicilar>().AnyAsync(k => k.Tckn == dto.Tckn || k.Email == dto.Email))
                    return BadRequest(new { mesaj = "TCKN veya E-Posta sistemde kayıtlı!" });
                if (await _context.Set<Ogrenciler>().AnyAsync(o => o.OgrenciNo == dto.OgrenciNo))
                    return BadRequest(new { mesaj = "Bu öğrenci numarası zaten kullanılıyor!" });

                Microsoft.AspNetCore.Http.IFormFile profilFoto = null;
                if (Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    profilFoto = Request.Form.Files.FirstOrDefault();
                }

                string fotoUrl = await SaveImage(profilFoto);

                var k = new Kullanicilar
                {
                    Tckn = dto.Tckn,
                    Email = dto.Email,
                    Telefon = "-",
                    SifreHash = string.IsNullOrWhiteSpace(dto.Sifre) ? "123456" : dto.Sifre,
                    RolId = 2,
                    AktifMi = true,
                    OlusturulmaTarihi = DateTime.Now,
                    ProfilFotoUrl = fotoUrl ?? ""
                };
                _context.Set<Kullanicilar>().Add(k); await _context.SaveChangesAsync();

                var o = new Ogrenciler
                {
                    Id = k.Id,
                    OgrenciNo = dto.OgrenciNo,
                    Ad = dto.Ad,
                    Soyad = dto.Soyad,
                    BolumId = dto.BolumId,
                    KayitTarihi = DateOnly.FromDateTime(DateTime.Now),
                    Durum = "Aktif",
                    EngelliMi = dto.EngelliMi,
                    GenelNotOrtalamasi = 0
                };
                _context.Set<Ogrenciler>().Add(o); await _context.SaveChangesAsync();

                if (dto.SecilenDersIds != null && dto.SecilenDersIds.Any())
                {
                    var dersler = dto.SecilenDersIds.Select(dId => new OgrenciDersleri
                    {
                        OgrenciId = o.Id,
                        DersId = dId,
                        DonemYili = "2025-2026",
                        DonemTipi = "Bahar",
                        Durum = "Aktif"
                    }).ToList();
                    _context.Set<OgrenciDersleri>().AddRange(dersler); await _context.SaveChangesAsync();
                }

                await trans.CommitAsync();
                return Ok(new { mesaj = "Öğrenci başarıyla eklendi." });
            }
            catch (Exception ex)
            {
                await trans.RollbackAsync();
                return StatusCode(500, new { mesaj = "Kayıt Hatası: " + (ex.InnerException?.Message ?? ex.Message) });
            }
        }

        [HttpPut("Guncelle/{id}")]
        public async Task<IActionResult> OgrenciGuncelle(int id, [FromForm] OgrenciIslemDto dto)
        {
            using var trans = await _context.Database.BeginTransactionAsync();
            try
            {
                if (dto.BolumId == 0)
                {
                    if (Request.Form.TryGetValue("BolumId", out var b1) && int.TryParse(b1, out int p1)) dto.BolumId = p1;
                }

                bool bolumVarMi = await _context.Set<Bolumler>().AnyAsync(b => b.Id == dto.BolumId);
                if (!bolumVarMi) return BadRequest(new { mesaj = "Geçersiz Bölüm! Lütfen listeden geçerli bir bölüm seçiniz." });

                var k = await _context.Set<Kullanicilar>().FindAsync(id);
                var o = await _context.Set<Ogrenciler>().FindAsync(id);
                if (k == null || o == null) return NotFound(new { mesaj = "Öğrenci bulunamadı!" });

                if (await _context.Set<Kullanicilar>().AnyAsync(x => (x.Tckn == dto.Tckn || x.Email == dto.Email) && x.Id != id))
                    return BadRequest(new { mesaj = "TCKN veya Email çakışıyor!" });

                if (Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    var profilFoto = Request.Form.Files.FirstOrDefault();
                    k.ProfilFotoUrl = await SaveImage(profilFoto) ?? k.ProfilFotoUrl;
                }

                k.Tckn = dto.Tckn; k.Email = dto.Email;
                if (!string.IsNullOrWhiteSpace(dto.Sifre)) k.SifreHash = dto.Sifre;

                o.OgrenciNo = dto.OgrenciNo; o.Ad = dto.Ad; o.Soyad = dto.Soyad; o.BolumId = dto.BolumId; o.EngelliMi = dto.EngelliMi;
                if (!dto.EngelliMi) { o.EngelTuru = null; o.OzelGereksinimTalebi = null; }

                var eskiDersler = await _context.Set<OgrenciDersleri>().Where(od => od.OgrenciId == id).ToListAsync();
                _context.Set<OgrenciDersleri>().RemoveRange(eskiDersler);

                if (dto.SecilenDersIds != null && dto.SecilenDersIds.Any())
                {
                    var yeniDersler = dto.SecilenDersIds.Select(dId => new OgrenciDersleri
                    {
                        OgrenciId = id,
                        DersId = dId,
                        DonemYili = "2025-2026",
                        DonemTipi = "Bahar",
                        Durum = "Aktif"
                    }).ToList();
                    _context.Set<OgrenciDersleri>().AddRange(yeniDersler);
                }
                await _context.SaveChangesAsync(); await trans.CommitAsync();

                return Ok(new { mesaj = "Öğrenci güncellendi." });
            }
            catch (Exception ex)
            {
                await trans.RollbackAsync();
                return StatusCode(500, new { mesaj = "Güncelleme Hatası: " + (ex.InnerException?.Message ?? ex.Message) });
            }
        }

        [HttpPut("ProfilGuncelle/{id}")]
        public async Task<IActionResult> ProfilGuncelle(int id, [FromForm] OgrenciProfilGuncelleDto dto)
        {
            try
            {
                var k = await _context.Set<Kullanicilar>().FindAsync(id);
                var o = await _context.Set<Ogrenciler>().FindAsync(id);
                if (k == null || o == null) return NotFound(new { mesaj = "Kullanıcı bulunamadı." });

                if (Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    var profilFoto = Request.Form.Files.FirstOrDefault();
                    k.ProfilFotoUrl = await SaveImage(profilFoto) ?? k.ProfilFotoUrl;
                }

                k.Email = dto.Email ?? k.Email;
                k.Telefon = dto.Telefon ?? k.Telefon;
                o.EngelTuru = dto.EngelTuru ?? o.EngelTuru;
                o.OzelGereksinimTalebi = dto.OzelGereksinimTalebi ?? o.OzelGereksinimTalebi;

                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Profiliniz güncellendi." });
            }
            catch (Exception ex) { return StatusCode(500, new { mesaj = "Hata: " + (ex.InnerException?.Message ?? ex.Message) }); }
        }

        [HttpDelete("Sil/{id}")]
        public async Task<IActionResult> OgrenciSil(int id)
        {
            try
            {
                if (await _context.Set<SinavYerlesimleri>().AnyAsync(sy => sy.OgrenciId == id)) return BadRequest(new { mesaj = "Sınav yerleşimi olan öğrenci silinemez." });
                var o = await _context.Set<Ogrenciler>().FindAsync(id);
                var k = await _context.Set<Kullanicilar>().FindAsync(id);
                if (o == null) return NotFound();
                using var trans = await _context.Database.BeginTransactionAsync();
                var dersKayitlari = await _context.Set<OgrenciDersleri>().Where(od => od.OgrenciId == id).ToListAsync();
                _context.Set<OgrenciDersleri>().RemoveRange(dersKayitlari); await _context.SaveChangesAsync();
                _context.Set<Ogrenciler>().Remove(o); if (k != null) _context.Set<Kullanicilar>().Remove(k);
                await _context.SaveChangesAsync(); await trans.CommitAsync();
                return Ok(new { mesaj = "Silindi." });
            }
            catch (Exception ex) { return StatusCode(500, new { mesaj = ex.Message }); }
        }

        private async Task<string> SaveImage(Microsoft.AspNetCore.Http.IFormFile? file)
        {
            if (file == null || file.Length == 0) return null;
            var path = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(path)) Directory.CreateDirectory(path);
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            using (var stream = new FileStream(Path.Combine(path, fileName), FileMode.Create)) { await file.CopyToAsync(stream); }
            return "/uploads/" + fileName;
        }
    }
}