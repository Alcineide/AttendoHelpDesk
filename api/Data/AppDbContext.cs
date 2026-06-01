using Microsoft.EntityFrameworkCore;
using api.Models;

namespace api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Chamado> Chamados { get; set; }
        public DbSet<HistoricoChamado> HistoricoChamados { get; set; }
        public DbSet<Espaco> Espacos { get; set; }
        public DbSet<Equipamento> Equipamentos { get; set; }
        public DbSet<Agendamento> Agendamentos { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure relation for Chamado Solicitante
            modelBuilder.Entity<Chamado>()
                .HasOne(c => c.UsuarioSolicitante)
                .WithMany()
                .HasForeignKey(c => c.UsuarioSolicitanteId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure relation for Chamado Tecnico
            modelBuilder.Entity<Chamado>()
                .HasOne(c => c.TecnicoResponsavel)
                .WithMany()
                .HasForeignKey(c => c.TecnicoResponsavelId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure relation for HistoricoChamado
            modelBuilder.Entity<HistoricoChamado>()
                .HasOne(h => h.Usuario)
                .WithMany()
                .HasForeignKey(h => h.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
