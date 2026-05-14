using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Binalar
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public string? Adres { get; set; }

    public string? IletisimNo { get; set; }

    public bool? AsansorVarMi { get; set; }

    public virtual ICollection<Siniflar> Siniflars { get; set; } = new List<Siniflar>();
}
