using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using api.Data;
using api.Models;
using api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly LoginService _loginService;
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(LoginService loginService, AppDbContext context, IConfiguration configuration)
        {
            _loginService = loginService;
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Usuario) || string.IsNullOrWhiteSpace(request.Senha))
            {
                return BadRequest("Usuário e senha são obrigatórios.");
            }

            var seiResponse = await _loginService.AuthenticateAsync(request.Usuario, request.Senha);
            if (seiResponse == null)
            {
                return Unauthorized(new { message = "Usuário ou Senha inválidos. Use o mesmo acesso do SEI." });
            }

            // Verifica se o usuário já existe na base local
            var usuarioLocal = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.CodAcademico == seiResponse.Pessoa.Codigo);

            if (usuarioLocal == null)
            {
                // Se não existir, importa/cria o cadastro local
                usuarioLocal = new Usuario
                {
                    Nome = seiResponse.Pessoa.Nome,
                    Email = seiResponse.Pessoa.Email,
                    TipoUsuario = seiResponse.TipoUsuario, // Professor, Aluno, Funcionario
                    CodAcademico = seiResponse.Pessoa.Codigo,
                    Ativo = true
                };

                // Tratar se for Admin explicitamente
                if (seiResponse.PerfilAdministrador)
                {
                    usuarioLocal.TipoUsuario = "Admin";
                }
                else if (request.Usuario.Equals("admin", StringComparison.OrdinalIgnoreCase))
                {
                    usuarioLocal.TipoUsuario = "Admin";
                }
                else if (request.Usuario.Equals("atendente", StringComparison.OrdinalIgnoreCase))
                {
                    usuarioLocal.TipoUsuario = "Atendente";
                }

                _context.Usuarios.Add(usuarioLocal);
                await _context.SaveChangesAsync();
            }
            else
            {
                // Atualiza dados caso tenham mudado na base institucional
                usuarioLocal.Nome = seiResponse.Pessoa.Nome;
                usuarioLocal.Email = seiResponse.Pessoa.Email;
                if (seiResponse.PerfilAdministrador && usuarioLocal.TipoUsuario != "Admin")
                {
                    usuarioLocal.TipoUsuario = "Admin";
                }
                _context.Entry(usuarioLocal).State = EntityState.Modified;
                await _context.SaveChangesAsync();
            }

            // Gerar Token JWT
            var tokenString = GenerateJwtToken(usuarioLocal);

            return Ok(new
            {
                token = tokenString,
                usuario = new
                {
                    id = usuarioLocal.Id,
                    nome = usuarioLocal.Nome,
                    email = usuarioLocal.Email,
                    tipoUsuario = usuarioLocal.TipoUsuario,
                    codAcademico = usuarioLocal.CodAcademico
                }
            });
        }

        private string GenerateJwtToken(Usuario usuario)
        {
            var jwtSettings = _configuration.GetSection("Jwt");
            var keyBytes = Encoding.ASCII.GetBytes(jwtSettings["Key"] ?? "MinhaChaveSuperSecretaPadraoSeoPortalJWT2026");

            var tokenHandler = new JwtSecurityTokenHandler();
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
                    new Claim(ClaimTypes.Name, usuario.Nome),
                    new Claim(ClaimTypes.Email, usuario.Email),
                    new Claim(ClaimTypes.Role, usuario.TipoUsuario), // Aluno, Professor, Funcionario, Atendente, Admin
                    new Claim("CodAcademico", usuario.CodAcademico.ToString())
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                Issuer = jwtSettings["Issuer"],
                Audience = jwtSettings["Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(keyBytes), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }

    public class LoginRequest
    {
        public string Usuario { get; set; } = string.Empty;
        public string Senha { get; set; } = string.Empty;
    }
}
