using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class OgrenciDersleri
{
    public int Id { get; set; }

    public int OgrenciId { get; set; }

    public int DersId { get; set; }

    public string? DonemYili { get; set; }

    public string? DonemTipi { get; set; }

    public string? Durum { get; set; }

    public virtual Dersler Ders { get; set; } = null!;

    public virtual Ogrenciler Ogrenci { get; set; } = null!;
}
