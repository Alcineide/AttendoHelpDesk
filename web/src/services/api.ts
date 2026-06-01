const BASE_URL = 'http://localhost:5066/api';

export interface User {
  id: number;
  nome: string;
  email: string;
  tipoUsuario: string; // Professor, Aluno, Funcionario, Atendente, Admin
  codAcademico: number;
}

export interface LoginResponse {
  token: string;
  usuario: User;
}

export const api = {
  getToken(): string | null {
    return localStorage.getItem('attendo_token');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('attendo_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setSession(token: string, user: User) {
    localStorage.setItem('attendo_token', token);
    localStorage.setItem('attendo_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('attendo_token');
    localStorage.removeItem('attendo_user');
  },

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers = new Headers(options.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.clearSession();
      window.dispatchEvent(new Event('auth-expired'));
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = 'Erro na requisição';
      try {
        const errObj = JSON.parse(errText);
        errMsg = errObj.message || errObj.Message || errMsg;
      } catch {
        errMsg = errText || errMsg;
      }
      throw new Error(errMsg);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }
};
