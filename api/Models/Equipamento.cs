using System;

namespace api.Models
{
    public class Equipamento
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string CodigoPatrimonio { get; set; } = string.Empty;
        public bool Disponivel { get; set; } = true;
    }
}
