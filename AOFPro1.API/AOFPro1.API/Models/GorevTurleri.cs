using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class GorevTurleri
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public decimal TabanUcret { get; set; }

    public virtual ICollection<GozetmenAtamalari> GozetmenAtamalaris { get; set; } = new List<GozetmenAtamalari>();
}
