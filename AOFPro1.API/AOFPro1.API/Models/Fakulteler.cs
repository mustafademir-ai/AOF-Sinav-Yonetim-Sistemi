using System;
using System.Collections.Generic;

namespace AOFPro1.API.Models;

public partial class Fakulteler
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public virtual ICollection<Bolumler> Bolumlers { get; set; } = new List<Bolumler>();
}
