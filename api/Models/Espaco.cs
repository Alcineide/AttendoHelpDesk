using System;

namespace api.Models
{
    public class Espaco
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Localizacao { get; set; } = string.Empty;
        public int Capacidade { get; set; }
    }
}
