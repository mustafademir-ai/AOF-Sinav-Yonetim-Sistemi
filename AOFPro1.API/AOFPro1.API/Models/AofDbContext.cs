using Microsoft.EntityFrameworkCore;

namespace AOFPro1.API.Models
{
    public partial class AofDbContext : DbContext
    {
        public AofDbContext()
        {
        }

        public AofDbContext(DbContextOptions<AofDbContext> options)
            : base(options)
        {
        }

        public virtual DbSet<Binalar> Binalar { get; set; } = null!;
        public virtual DbSet<Bolumler> Bolumler { get; set; } = null!;
        public virtual DbSet<Dersler> Dersler { get; set; } = null!;
        public virtual DbSet<Duyurular> Duyurular { get; set; } = null!;
        public virtual DbSet<Fakulteler> Fakulteler { get; set; } = null!;
        public virtual DbSet<GorevTurleri> GorevTurleri { get; set; } = null!;
        public virtual DbSet<GozetmenAtamalari> GozetmenAtamalari { get; set; } = null!;
        public virtual DbSet<GozetmenOdemeleri> GozetmenOdemeleri { get; set; } = null!;
        public virtual DbSet<Gozetmenler> Gozetmenler { get; set; } = null!;
        public virtual DbSet<Haberler> Haberler { get; set; } = null!;
        public virtual DbSet<KitapcikTurleri> KitapcikTurleri { get; set; } = null!;
        public virtual DbSet<Kullanicilar> Kullanicilar { get; set; } = null!;
        public virtual DbSet<OgrenciDersleri> OgrenciDersleri { get; set; } = null!;
        public virtual DbSet<Ogrenciler> Ogrenciler { get; set; } = null!;
        public virtual DbSet<Roller> Roller { get; set; } = null!;
        public virtual DbSet<SinavOturumlari> SinavOturumlari { get; set; } = null!;
        public virtual DbSet<SinavYerlesimleri> SinavYerlesimleri { get; set; } = null!;
        public virtual DbSet<Siniflar> Siniflar { get; set; } = null!;

        // EKLENEN YENİ TABLO
        public virtual DbSet<OturumDersleri> OturumDersleri { get; set; } = null!;

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // 1. ÇÖKÜŞÜ ENGELLEYEN KISIM: EF Core'a hangi property'lerin bağlandığını açıkça söylüyoruz
            modelBuilder.Entity<Gozetmenler>(entity =>
            {
                entity.HasOne<Kullanicilar>("IdNavigation")
                    .WithOne("Gozetmenler")
                    .HasForeignKey<Gozetmenler>(d => d.Id)
                    .OnDelete(DeleteBehavior.ClientSetNull);
            });

            modelBuilder.Entity<Ogrenciler>(entity =>
            {
                entity.HasOne<Kullanicilar>("IdNavigation")
                    .WithOne("Ogrenciler")
                    .HasForeignKey<Ogrenciler>(d => d.Id)
                    .OnDelete(DeleteBehavior.ClientSetNull);
            });

            // 2. OTURUM DERSLERİ ÇAKIŞMASINI ÇÖZEN KISIM
            modelBuilder.Entity<OturumDersleri>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.ToTable("OturumDersleri");
            });

            OnModelCreatingPartial(modelBuilder);
        }

        partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
    }
}