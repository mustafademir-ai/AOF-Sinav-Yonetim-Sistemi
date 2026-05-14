using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Dersler
{
    public int Id { get; set; }

    public int BolumId { get; set; }

    public string Kod { get; set; } = null!;

    public string Ad { get; set; } = null!;

    public int Donem { get; set; }

    public decimal Kredi { get; set; }

    public int Akts { get; set; }

    public virtual Bolumler Bolum { get; set; } = null!;

    public virtual ICollection<OgrenciDersleri> OgrenciDersleris { get; set; } = new List<OgrenciDersleri>();

    public virtual ICollection<SinavYerlesimleri> SinavYerlesimleris { get; set; } = new List<SinavYerlesimleri>();

    public virtual ICollection<SinavOturumlari> Oturums { get; set; } = new List<SinavOturumlari>();
}
