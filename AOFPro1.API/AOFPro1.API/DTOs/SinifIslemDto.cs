namespace AOFPro1.API.DTOs
{
    public class SinifIslemDto
    {
        public int BinaId { get; set; }
        public string Ad { get; set; } = null!;
        public int Kapasite { get; set; }
        public int BulunduguKat { get; set; }
        public bool EngelliErisimiVarMi { get; set; }
    }
}