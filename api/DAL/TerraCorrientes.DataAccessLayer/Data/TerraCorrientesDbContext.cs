using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Data
{
    public class TerraCorrientesDbContext : IdentityDbContext<ApplicationUser>
    {
        public TerraCorrientesDbContext(DbContextOptions<TerraCorrientesDbContext> options)
            : base(options) { }

        public DbSet<SoilUnit> SoilUnits => Set<SoilUnit>();
        public DbSet<Parcel> Parcels => Set<Parcel>();
        public DbSet<ParcelAssessment> ParcelAssessments => Set<ParcelAssessment>();
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuración SoilUnit
            modelBuilder.Entity<SoilUnit>(entity =>
            {
                entity.ToTable("SoilUnits");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Symbol).HasMaxLength(20).IsRequired();
                entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
                entity.Property(e => e.Taxonomy).HasMaxLength(150);
                entity.Property(e => e.UsdaClass).HasMaxLength(20);
                entity.Property(e => e.PhRange).HasMaxLength(30);

                entity.HasIndex(e => e.Symbol);
                entity.HasIndex(e => new
                {
                    e.MinLat,
                    e.MaxLat,
                    e.MinLon,
                    e.MaxLon,
                });
            });

            // Configuración Parcel
            modelBuilder.Entity<Parcel>(entity =>
            {
                entity.ToTable("Parcels");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
                entity.Property(e => e.CadastralId).HasMaxLength(50);
                entity.Property(e => e.Department).HasMaxLength(100);
                entity.Property(e => e.NearbyReference).HasMaxLength(200);
                entity.Property(e => e.Notes).HasMaxLength(1000);
                entity.Property(e => e.WaterSources).HasColumnType("integer[]");
                entity.Property(e => e.ExistingInfrastructure).HasColumnType("integer[]");

                entity
                    .HasOne(p => p.User)
                    .WithMany(u => u.Parcels)
                    .HasForeignKey(p => p.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configuración ParcelAssessment
            modelBuilder.Entity<ParcelAssessment>(entity =>
            {
                entity.ToTable("ParcelAssessments");
                entity.HasKey(e => e.Id);

                entity
                    .HasOne(a => a.Parcel)
                    .WithMany(p => p.Assessments)
                    .HasForeignKey(a => a.ParcelId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasOne(a => a.DominantSoilUnit)
                    .WithMany()
                    .HasForeignKey(a => a.DominantSoilUnitId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configuración RefreshToken
            modelBuilder.Entity<RefreshToken>(entity =>
            {
                entity.ToTable("RefreshTokens");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.UserId).IsRequired();
                entity.Property(e => e.TokenHash).HasMaxLength(64).IsRequired();
                entity.Property(e => e.ConcurrencyStamp).IsConcurrencyToken();

                entity.HasIndex(e => e.TokenHash).IsUnique();
                entity.HasIndex(e => new { e.UserId, e.TokenFamilyId });
                entity.HasIndex(e => e.ExpiresAt);

                entity
                    .HasOne(e => e.User)
                    .WithMany(u => u.RefreshTokens)
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasOne(e => e.ReplacedByToken)
                    .WithMany()
                    .HasForeignKey(e => e.ReplacedByTokenId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
