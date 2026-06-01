using System;

namespace api.Models
{
    public class Usuario
    {
        public int Id { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Cpf { get; set; }
        public string TipoUsuario { get; set; } = "Funcionario"; // Professor, Aluno, Funcionario
        public int CodAcademico { get; set; } // ID returned by SEI API
        public bool Ativo { get; set; } = true;
    }
}
