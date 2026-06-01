using System;

namespace api.Models
{
    public class HistoricoChamado
    {
        public int Id { get; set; }
        public int ChamadoId { get; set; }
        public string Mensagem { get; set; } = string.Empty;
        public DateTime DataCad { get; set; } = DateTime.UtcNow;
        public int UsuarioId { get; set; }
        public Usuario? Usuario { get; set; }
        public string? NomeArquivo { get; set; }
        public string? Extensao { get; set; }
        public string? ArquivoBase64 { get; set; } // Opcional: para salvar imagens de anexo
    }
}
