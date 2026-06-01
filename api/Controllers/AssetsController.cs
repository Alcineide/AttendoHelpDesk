using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AssetsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AssetsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("espacos")]
        public async Task<ActionResult<IEnumerable<Espaco>>> GetEspacos()
        {
            var espacos = await _context.Espacos.ToListAsync();
            return Ok(espacos);
        }

        [HttpGet("equipamentos")]
        public async Task<ActionResult<IEnumerable<Equipamento>>> GetEquipamentos()
        {
            var equipamentos = await _context.Equipamentos.ToListAsync();
            return Ok(equipamentos);
        }

        // Endpoint de utilidade para alimentar dados de teste locais
        [AllowAnonymous]
        [HttpPost("seed")]
        public async Task<IActionResult> Seed()
        {
            if (!_context.Espacos.Any())
            {
                var espacos = new List<Espaco>
                {
                    new Espaco { Nome = "Auditório Dom Orione", Localizacao = "Bloco Principal, Térreo", Capacidade = 150 },
                    new Espaco { Nome = "Laboratório de Informática 1", Localizacao = "Bloco B, Piso 2", Capacidade = 30 },
                    new Espaco { Nome = "Laboratório de Informática 2", Localizacao = "Bloco B, Piso 2", Capacidade = 25 },
                    new Espaco { Nome = "Sala de Reuniões Multiuso", Localizacao = "Bloco Administrativo, Piso 1", Capacidade = 12 },
                    new Espaco { Nome = "Mini Auditório A", Localizacao = "Bloco C, Térreo", Capacidade = 50 },
                    new Espaco { Nome = "Laboratório de Redes", Localizacao = "Bloco B, Piso 1", Capacidade = 20 }
                };

                _context.Espacos.AddRange(espacos);
            }

            if (!_context.Equipamentos.Any())
            {
                var equipamentos = new List<Equipamento>
                {
                    new Equipamento { Nome = "Projetor Epson HD 3D", CodigoPatrimonio = "PAT-08923", Disponivel = true },
                    new Equipamento { Nome = "Kit Som Ativo + Microfone", CodigoPatrimonio = "PAT-11204", Disponivel = true },
                    new Equipamento { Nome = "Lousa Digital Móvel", CodigoPatrimonio = "PAT-00432", Disponivel = true },
                    new Equipamento { Nome = "Notebook Dell Latitude i7", CodigoPatrimonio = "PAT-98432", Disponivel = true },
                    new Equipamento { Nome = "Caixa de Som Portátil JBL", CodigoPatrimonio = "PAT-23112", Disponivel = true },
                    new Equipamento { Nome = "Microfone de Lapela Sem Fio", CodigoPatrimonio = "PAT-05491", Disponivel = true }
                };

                _context.Equipamentos.AddRange(equipamentos);
            }

            await _context.SaveChangesAsync();
            return Ok("Banco de dados alimentado com salas e equipamentos de teste com sucesso!");
        }
    }
}
