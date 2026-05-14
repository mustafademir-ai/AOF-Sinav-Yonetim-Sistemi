using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Kullanicilar
{
    public int Id { get; set; }

    public string Tckn { get; set; } = null!;

    public string SifreHash { get; set; } = null!;

    public string? Email { get; set; }

    public string? Telefon { get; set; }

    public int RolId { get; set; }

    public bool? AktifMi { get; set; }

    public string? ProfilFotoUrl { get; set; }

    public DateTime? SonGirisTarihi { get; set; }

    public DateTime? OlusturulmaTarihi { get; set; }

    public virtual ICollection<Duyurular> Duyurulars { get; set; } = new List<Duyurular>();

    public virtual Gozetmenler? Gozetmenler { get; set; }

    public virtual Ogrenciler? Ogrenciler { get; set; }

    public virtual Roller Rol { get; set; } = null!;
}
