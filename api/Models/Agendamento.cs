using System;

namespace api.Models
{
    public class Agendamento
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public Usuario? Usuario { get; set; }
        public int? EspacoId { get; set; }
        public Espaco? Espaco { get; set; }
        public int? EquipamentoId { get; set; }
        public Equipamento? Equipamento { get; set; }
        public DateTime DataHoraInicio { get; set; }
        public DateTime DataHoraFim { get; set; }
        public string Status { get; set; } = "Pendente"; // Pendente, Aprovado, Cancelado
        public string Motivo { get; set; } = string.Empty;
    }
}
