using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class SinavYerlesimleri
{
    public int Id { get; set; }

    public int OturumId { get; set; }

    public int OgrenciId { get; set; }

    public int SinifId { get; set; }

    public int DersId { get; set; }

    public int KitapcikTurId { get; set; }

    public int SinavSayisiGrubu { get; set; }

    public bool? HavuzSinifiMi { get; set; }

    public int? SiraNo { get; set; }

    public string? YoklamaDurumu { get; set; }

    public virtual Dersler Ders { get; set; } = null!;

    public virtual KitapcikTurleri KitapcikTur { get; set; } = null!;

    public virtual Ogrenciler Ogrenci { get; set; } = null!;

    public virtual SinavOturumlari Oturum { get; set; } = null!;

    public virtual Siniflar Sinif { get; set; } = null!;
}
