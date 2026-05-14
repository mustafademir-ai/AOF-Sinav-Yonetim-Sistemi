using Microsoft.AspNetCore.Http;
using System.Collections.Generic;

namespace AOFPro1.API.DTOs
{
    public class OgrenciIslemDto
    {
        public string Tckn { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Telefon { get; set; } = string.Empty; // EKLENDİ
        public string? Sifre { get; set; }
        public string OgrenciNo { get; set; } = string.Empty;
        public string Ad { get; set; } = string.Empty;
        public string Soyad { get; set; } = string.Empty;
        public int BolumId { get; set; }
        public bool EngelliMi { get; set; }
        public List<int> SecilenDersIds { get; set; } = new List<int>();
        public IFormFile? ProfilFoto { get; set; }
    }
}