using Microsoft.AspNetCore.Http;

namespace AOFPro1.API.DTOs
{
    public class OgrenciProfilGuncelleDto
    {
        public string Email { get; set; } = string.Empty;
        public string Telefon { get; set; } = string.Empty;
        public IFormFile? ProfilFoto { get; set; } // EKLENDİ (HATA ÇÖZÜCÜ)
        public string? EngelTuru { get; set; }
        public string? OzelGereksinimTalebi { get; set; }
    }
}