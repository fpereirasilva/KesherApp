/**
 * Mock Authentication para desenvolvimento local
 * Permite login sem Supabase configurado
 */

export interface MockUser {
  id: string;
  email: string;
  email_confirmed_at: string;
  created_at: string;
}

export interface MockSession {
  user: MockUser;
  access_token: string;
  expires_at: number;
}

// Usuários hardcoded para desenvolvimento
const MOCK_USERS = [
  {
    email: 'fabiosilva@fabiosilva.com.br',
    password: 'Ak47@2238***',
    id: 'mock-super-admin-001',
    isSuperAdmin: true,
  },
  {
    email: 'admin@kesherapp.com.br',
    password: 'Ak47@2238***',
    id: 'mock-super-admin-003',
    isSuperAdmin: true,
  },
  {
    email: 'fabiosilva@bariti.io',
    password: 'Ak47@2238***',
    id: 'mock-super-admin-002',
    isSuperAdmin: true,
  },
];

// Storage keys
const SESSION_KEY = 'kesher_mock_session';

// Modo demo — controlado por variável de ambiente, NUNCA ativo em produção
const DEMO_MODE = !process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true';

export class MockAuthClient {
  private session: MockSession | null = null;
  private authChangeCallbacks: Array<(event: string, session: MockSession | null) => void> = [];

  constructor() {
    // Em modo demo, fazer auto-login
    if (DEMO_MODE) {
      this.autoLogin();
    } else {
      // Carregar sessão do localStorage
      this.loadSession();
    }
  }

  private autoLogin() {
    const demoUser = MOCK_USERS[0]; // Super admin
    const user: MockUser = {
      id: demoUser.id,
      email: demoUser.email,
      email_confirmed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    this.session = {
      user,
      access_token: `demo_token_${Date.now()}`,
      expires_at: Date.now() + (365 * 24 * 60 * 60 * 1000), // 1 ano
    };

    console.log('🚀 MODO DEMO: Auto-login como', demoUser.email);
  }

  private notifyAuthChange(event: string, session: MockSession | null) {
    this.authChangeCallbacks.forEach(callback => {
      try {
        callback(event, session);
      } catch (e) {
        console.error('Error in auth change callback:', e);
      }
    });
  }

  private loadSession() {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Verificar se não expirou
        if (parsed.expires_at > Date.now()) {
          this.session = parsed;
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch (e) {
      console.error('Error loading mock session:', e);
    }
  }

  private saveSession(session: MockSession, triggerEvent: boolean = true) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      this.session = session;
      if (triggerEvent) {
        this.notifyAuthChange('SIGNED_IN', session);
      }
    } catch (e) {
      console.error('Error saving mock session:', e);
    }
  }

  async signIn(email: string, password: string): Promise<{ data: { session: MockSession | null; user: MockUser | null }; error: any }> {
    return this.signInWithPassword({ email, password });
  }

  async signInWithPassword({ email, password }: { email: string; password: string }): Promise<{ data: { session: MockSession | null; user: MockUser | null }; error: any }> {
    // Buscar usuário mock (case-insensitive para email)
    const mockUser = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!mockUser) {
      return {
        data: { session: null, user: null },
        error: { message: 'Email ou senha inválidos' }
      };
    }

    // Criar sessão
    const user: MockUser = {
      id: mockUser.id,
      email: mockUser.email,
      email_confirmed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    const session: MockSession = {
      user,
      access_token: `mock_token_${Date.now()}`,
      expires_at: Date.now() + (24 * 60 * 60 * 1000), // 24 horas
    };

    this.saveSession(session);

    console.log('✅ Mock login successful:', email);

    return {
      data: { session, user },
      error: null
    };
  }

  async signUp(email: string, password: string): Promise<{ data: { session: MockSession | null; user: MockUser | null }; error: any }> {
    // No modo mock, signup cria um usuário temporário
    const user: MockUser = {
      id: `mock-user-${Date.now()}`,
      email,
      email_confirmed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    const session: MockSession = {
      user,
      access_token: `mock_token_${Date.now()}`,
      expires_at: Date.now() + (24 * 60 * 60 * 1000),
    };

    this.saveSession(session);

    console.log('✅ Mock signup successful:', email);

    return {
      data: { session, user },
      error: null
    };
  }

  async signOut(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
    this.session = null;
    this.notifyAuthChange('SIGNED_OUT', null);
    console.log('✅ Mock logout successful');
  }

  async getSession(): Promise<{ data: { session: MockSession | null }; error: any }> {
    return {
      data: { session: this.session },
      error: null
    };
  }

  async getUser(): Promise<{ data: { user: MockUser | null }; error: any }> {
    return {
      data: { user: this.session?.user || null },
      error: null
    };
  }

  onAuthStateChange(callback: (event: string, session: MockSession | null) => void) {
    // Registrar callback para receber notificações de mudança de estado
    this.authChangeCallbacks.push(callback);

    // Simular evento inicial de autenticação
    setTimeout(() => {
      callback('INITIAL_SESSION', this.session);
    }, 0);

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.authChangeCallbacks.indexOf(callback);
            if (index > -1) {
              this.authChangeCallbacks.splice(index, 1);
            }
          }
        }
      }
    };
  }
}

// Cliente mock de banco de dados
export class MockDatabaseClient {
  from(table: string) {
    return new MockTableClient(table);
  }
}

class MockTableClient {
  private table: string;
  private filters: Array<{ column: string; operator: string; value: any }> = [];
  private limitCount: number | null = null;
  private orderColumn: string | null = null;
  private orderAscending: boolean = true;

  constructor(table: string) {
    this.table = table;
  }

  select(columns: string = '*') {
    return this;
  }

  insert(data: any) {
    return this;
  }

  update(data: any) {
    return this;
  }

  delete() {
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ column, operator: 'neq', value });
    return this;
  }

  gt(column: string, value: any) {
    this.filters.push({ column, operator: 'gt', value });
    return this;
  }

  lt(column: string, value: any) {
    this.filters.push({ column, operator: 'lt', value });
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push({ column, operator: 'gte', value });
    return this;
  }

  lte(column: string, value: any) {
    this.filters.push({ column, operator: 'lte', value });
    return this;
  }

  like(column: string, value: any) {
    this.filters.push({ column, operator: 'like', value });
    return this;
  }

  ilike(column: string, value: any) {
    this.filters.push({ column, operator: 'ilike', value });
    return this;
  }

  is(column: string, value: any) {
    this.filters.push({ column, operator: 'is', value });
    return this;
  }

  in(column: string, values: any[]) {
    this.filters.push({ column, operator: 'in', value: values });
    return this;
  }

  order(column: string, options?: any) {
    this.orderColumn = column;
    this.orderAscending = options?.ascending !== false;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    return this.maybeSingle();
  }

  maybeSingle() {
    const mockData = this.getMockData();
    const filtered = this.applyFilters(mockData);
    return Promise.resolve({ data: Array.isArray(filtered) ? filtered[0] || null : filtered, error: null });
  }

  async then(resolve: any) {
    const mockData = this.getMockData();
    const filtered = this.applyFilters(mockData);
    return resolve({ data: Array.isArray(filtered) ? filtered : [filtered], error: null });
  }

  private applyFilters(data: any): any {
    if (!data) return data;

    // Se data não for array, verificar filtros no objeto único
    if (!Array.isArray(data)) {
      for (const filter of this.filters) {
        const value = data[filter.column];
        switch (filter.operator) {
          case 'eq':
            if (value !== filter.value) return null;
            break;
          case 'neq':
            if (value === filter.value) return null;
            break;
        }
      }
      return data;
    }

    // Aplicar filtros em arrays
    let result = [...data];

    for (const filter of this.filters) {
      result = result.filter((item: any) => {
        const value = item[filter.column];
        switch (filter.operator) {
          case 'eq':
            return value === filter.value;
          case 'neq':
            return value !== filter.value;
          case 'gt':
            return value > filter.value;
          case 'lt':
            return value < filter.value;
          case 'gte':
            return value >= filter.value;
          case 'lte':
            return value <= filter.value;
          case 'in':
            return filter.value.includes(value);
          default:
            return true;
        }
      });
    }

    // Aplicar ordenação
    if (this.orderColumn && result.length > 0) {
      result.sort((a: any, b: any) => {
        const aVal = a[this.orderColumn!];
        const bVal = b[this.orderColumn!];
        const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        return this.orderAscending ? comparison : -comparison;
      });
    }

    // Aplicar limit
    if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }

    return result;
  }

  private getMockData() {
    // Retornar dados mock baseado no tipo de tabela
    switch (this.table) {
      case 'profiles': {
        // Importar perfis mock
        const { MOCK_PROFILES } = require('../data/mockProfiles');
        return MOCK_PROFILES;
      }
      case 'admin_users':
        return {
          id: 'mock-admin-001',
          user_id: 'mock-super-admin-001',
          role: 'super_admin',
          is_active: true,
        };
      case 'user_approval_status':
        return {
          user_id: 'mock-super-admin-001',
          status: 'approved',
        };
      case 'questionnaire_responses': {
        const { MOCK_PROFILES } = require('../data/mockProfiles');
        return MOCK_PROFILES.map((p: any) => ({
          user_id: p.user_id,
          occupation: p.occupation,
          education_level: p.education_level,
          relationship_goal: p.relationship_goal
        }));
      }
      default:
        return null;
    }
  }
}

export function createMockSupabaseClient() {
  return {
    auth: new MockAuthClient(),
    from: (table: string) => new MockDatabaseClient().from(table),
  };
}
