using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Roller
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public string? Aciklama { get; set; }

    public virtual ICollection<Kullanicilar> Kullanicilars { get; set; } = new List<Kullanicilar>();
}
