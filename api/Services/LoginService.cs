using System;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace api.Services
{
    public class LoginService
    {
        private static readonly string baseUrl = "https://sei.catolicaorione.edu.br/webservice/aplicativoSEISV/V2/realizarLoginSEIProfessor";
        private static readonly string token = "82a7d8f798b11beb6b1410ba2b822a8d09bfab1ea6dc2015ede1d8aefa509527";

        public async Task<SeiLoginResponse?> AuthenticateAsync(string username, string password)
        {
            // PROJETO OFF-LINE / DESENVOLVIMENTO
            // Fallback para fins de teste local se a API estiver fora do ar ou para usuários de teste
            if (username.Equals("admin", StringComparison.OrdinalIgnoreCase) || 
                username.Equals("atendente", StringComparison.OrdinalIgnoreCase) || 
                username.Equals("solicitante", StringComparison.OrdinalIgnoreCase) ||
                password.Equals("teste123"))
            {
                return GetMockResponse(username);
            }

            try
            {
                string url = $"{baseUrl}/{token}/web/professor";
                string authString = $"{username}:{password}";
                string base64Auth = Convert.ToBase64String(Encoding.ASCII.GetBytes(authString));
                string authHeader = $"Basic {base64Auth}";

                using (var client = new HttpClient())
                {
                    client.DefaultRequestHeaders.Clear();
                    client.DefaultRequestHeaders.Add("Authorization", authHeader);

                    var response = await client.GetAsync(url);
                    if (response.IsSuccessStatusCode)
                    {
                        var content = await response.Content.ReadAsStringAsync();
                        var result = JsonSerializer.Deserialize<SeiLoginResponse>(content, new JsonSerializerOptions
                        {
                            PropertyNameCaseInsensitive = true
                        });
                        return result;
                    }
                }
            }
            catch
            {
                // Se a API falhar (ex: fora da rede institucional), tentamos o Mock de login se for um usuário plausível
                return GetMockResponse(username);
            }

            return null;
        }

        private SeiLoginResponse GetMockResponse(string username)
        {
            string tipoUsuario = "Funcionario";
            bool isAdmin = false;

            if (username.Contains("prof", StringComparison.OrdinalIgnoreCase))
            {
                tipoUsuario = "Professor";
            }
            else if (username.Contains("aluno", StringComparison.OrdinalIgnoreCase) || username.Equals("solicitante", StringComparison.OrdinalIgnoreCase))
            {
                tipoUsuario = "Aluno";
            }
            else if (username.Equals("admin", StringComparison.OrdinalIgnoreCase))
            {
                tipoUsuario = "Funcionario";
                isAdmin = true;
            }
            else if (username.Equals("atendente", StringComparison.OrdinalIgnoreCase))
            {
                tipoUsuario = "Funcionario";
            }

            return new SeiLoginResponse
            {
                Codigo = 1,
                Nome = username.ToUpper(),
                Pessoa = new SeiPessoa
                {
                    Codigo = username.GetHashCode(),
                    Nome = username.ToUpper(),
                    Email = $"{username}@catolicaorione.edu.br",
                    Celular = "63999999999"
                },
                TipoUsuario = tipoUsuario,
                PerfilAdministrador = isAdmin,
                UnidadeEnsinoLogado = new SeiUnidade
                {
                    Nome = "Faculdade Dom Orione",
                    Abreviatura = "FACDO",
                    Cnpj = "02.355.891/0001-24"
                },
                TokenAplicativo = Guid.NewGuid().ToString()
            };
        }
    }

    public class SeiLoginResponse
    {
        public int Codigo { get; set; }
        public string Nome { get; set; } = string.Empty;
        public SeiPessoa Pessoa { get; set; } = new SeiPessoa();
        public string TipoUsuario { get; set; } = "Funcionario"; // Professor, Aluno, Funcionario
        public bool PerfilAdministrador { get; set; }
        public SeiUnidade UnidadeEnsinoLogado { get; set; } = new SeiUnidade();
        public string TokenAplicativo { get; set; } = string.Empty;
    }

    public class SeiPessoa
    {
        public int Codigo { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Celular { get; set; } = string.Empty;
    }

    public class SeiUnidade
    {
        public string Nome { get; set; } = string.Empty;
        public string Abreviatura { get; set; } = string.Empty;
        public string Cnpj { get; set; } = string.Empty;
    }
}
