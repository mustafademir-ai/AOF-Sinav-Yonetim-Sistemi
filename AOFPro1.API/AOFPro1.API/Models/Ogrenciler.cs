using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Ogrenciler
{
    public int Id { get; set; }

    public string OgrenciNo { get; set; } = null!;

    public string Ad { get; set; } = null!;

    public string Soyad { get; set; } = null!;

    public int BolumId { get; set; }

    public decimal? GenelNotOrtalamasi { get; set; }

    public DateOnly KayitTarihi { get; set; }

    public string? Durum { get; set; }

    public bool? EngelliMi { get; set; }

    public string? EngelTuru { get; set; }

    public string? OzelGereksinimTalebi { get; set; }

    public virtual Bolumler Bolum { get; set; } = null!;

    public virtual Kullanicilar IdNavigation { get; set; } = null!;

    public virtual ICollection<OgrenciDersleri> OgrenciDersleris { get; set; } = new List<OgrenciDersleri>();

    public virtual ICollection<SinavYerlesimleri> SinavYerlesimleris { get; set; } = new List<SinavYerlesimleri>();
}
