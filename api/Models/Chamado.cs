using System;
using System.Collections.Generic;

namespace api.Models
{
    public class Chamado
    {
        public int Id { get; set; }
        public int UsuarioSolicitanteId { get; set; }
        public Usuario? UsuarioSolicitante { get; set; }
        public int? TecnicoResponsavelId { get; set; }
        public Usuario? TecnicoResponsavel { get; set; }
        public string Categoria { get; set; } = "TI"; // TI, Manutencao
        public string Assunto { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public string Status { get; set; } = "Aberto"; // Aberto, Em Atendimento, Concluido, etc.
        public string Prioridade { get; set; } = "Media"; // Baixa, Media, Alta
        public DateTime DataAbertura { get; set; } = DateTime.UtcNow;
        public DateTime? DataFechamento { get; set; }

        public ICollection<HistoricoChamado> Historicos { get; set; } = new List<HistoricoChamado>();
    }
}
