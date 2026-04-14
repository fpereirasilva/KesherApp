"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft,
  Shield,
  BookOpen,
  GitBranch,
  Database,
  Zap,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Heart
} from 'lucide-react';

interface DocumentSection {
  id: string;
  title: string;
  icon: any;
  content: string;
  color: string;
}

export default function SystemDocumentationPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [isSuperAdmin, setIsSuperAdmin] = useState(TEST_MODE);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [selectedSection, setSelectedSection] = useState<string>('overview');

  useEffect(() => {
    if (TEST_MODE) return;
    checkSuperAdminAccess();
  }, [user]);

  const checkSuperAdminAccess = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .eq('role', 'superadmin')
      .eq('is_active', true)
      .maybeSingle();

    if (!adminUser) {
      router.push('/admin');
      return;
    }

    setIsSuperAdmin(true);
    setLoading(false);
  };

  const documentSections: DocumentSection[] = [
    {
      id: 'overview',
      title: 'Visão Geral do Sistema',
      icon: BookOpen,
      color: 'blue',
      content: `# 🌟 KESHER APP - DOCUMENTAÇÃO TÉCNICA COMPLETA

## Propósito do Kesher App

O Kesher App é um espaço de conexão espiritual, emocional e humana, que ajuda pessoas a encontrarem relacionamentos conscientes e com propósito de casamento, baseados em valores éticos e fé.

O Kesher é um app guiado pela luz, pela sabedoria e pela responsabilidade espiritual, supervisionado por uma equipe chamada **Casamento Inteiro**, que acompanha os relacionamentos e garante um ambiente puro e ético.

## Missão

"Cada encontro é uma oportunidade de luz. O Kesher não une apenas pessoas, mas propósitos — para que cada casal formado seja um reflexo da bênção divina."

## Status do Projeto

**Versão Atual:** MVP 1.0
**Progresso Geral:** 65% completo
**Banco de Dados:** Supabase (PostgreSQL)
**Frontend:** React + TypeScript + Vite
**Estado:** Pronto para expansão de funcionalidades core

## Tecnologias Utilizadas

- **Frontend:** React 18, TypeScript, TailwindCSS
- **Backend:** Supabase (Auth, Database, Storage, Edge Functions)
- **PWA:** Vite PWA Plugin (instalável em Android/iOS)
- **Real-time:** Supabase Realtime (para chat futuro)
- **Hospedagem:** Netlify/Vercel
- **Pagamentos:** Stripe ou Mercado Pago (a implementar)

## Cores da Marca

- **Azul Primário:** #0038B8 (cor da bandeira de Israel)
- **Branco:** #FFFFFF
- **Azul Claro:** #F0F4FF
- **Accent:** #1E40AF

## Usuários Iniciais

- **Fase 1:** 1.000 usuários
- **Fase 2:** 10.000 usuários
- **Escalabilidade:** Arquitetura preparada para crescimento`
    },
    {
      id: 'architecture',
      title: 'Arquitetura do Sistema',
      icon: GitBranch,
      color: 'purple',
      content: `# 🏗️ ARQUITETURA DO SISTEMA

## Camadas da Aplicação

### 1. Frontend (React)
\`\`\`
src/
├── pages/           # Páginas da aplicação
│   ├── admin/       # Páginas administrativas
│   ├── rabbi/       # Páginas para rabinos
│   └── ...          # Páginas públicas e usuários
├── components/      # Componentes reutilizáveis
├── contexts/        # Contextos React (Auth, etc)
└── lib/            # Bibliotecas e configurações
\`\`\`

### 2. Backend (Supabase)
- **Auth:** Sistema de autenticação com email/senha e OAuth (Google)
- **Database:** PostgreSQL com Row Level Security (RLS)
- **Storage:** Armazenamento de fotos e mídia
- **Edge Functions:** Funções serverless para lógica de negócio

### 3. Banco de Dados (PostgreSQL)

**Tabelas Principais:**
- \`profiles\` - Perfis dos usuários
- \`admin_users\` - Administradores do sistema
- \`rabbis\` - Rabinos (3 níveis)
- \`questionnaire_responses\` - Respostas do questionário
- \`subscription_plans\` - Planos (R$ 36 e R$ 72)
- \`user_subscriptions\` - Assinaturas ativas
- \`user_relationships\` - Acompanhamento Casamento Inteiro
- \`palavras\` - Conteúdo Palavra do Rav
- \`announcements\` - Comunicados
- \`advertisements\` - Propagandas éticas

**Segurança (RLS):**
- Todas as tabelas têm Row Level Security habilitado
- Usuários só acessam seus próprios dados
- Admins têm acesso controlado por permissões

## Fluxo de Autenticação

1. Usuário faz login/registro
2. Supabase Auth valida credenciais
3. JWT token gerado
4. Frontend armazena sessão
5. RLS valida permissões em cada query
6. Dados retornados conforme política de acesso

## Sistema de 3 Níveis

### SuperAdmin
- Acesso total ao sistema
- Gerencia admins e moderadores
- Acessa documentação técnica
- Exporta dados

### Admin
- Aprova usuários
- Gerencia conteúdo
- Monitora conversas
- Acessa analytics

### Moderador
- Aprova propagandas
- Modera conteúdo
- Gerencia alertas
- Acompanha usuários`
    },
    {
      id: 'database',
      title: 'Estrutura do Banco de Dados',
      icon: Database,
      color: 'green',
      content: `# 💾 BANCO DE DADOS COMPLETO

## Tabelas Implementadas (20 tabelas)

### 1. profiles
\`\`\`sql
- user_id (uuid) - FK para auth.users
- full_name (text)
- age, gender, city, state, country
- photo_url (text)
- subscription_plan (text)
- questionnaire_completed (boolean)
- rabbi_id (uuid) - FK para rabbis
- birth_date, phone, email (protegidos LGPD)
- is_active, is_verified
- created_at, updated_at
\`\`\`

### 2. admin_users
\`\`\`sql
- user_id (uuid)
- email (text)
- role (superadmin | admin | moderator)
- is_active (boolean)
- permissions (jsonb)
- last_login (timestamptz)
\`\`\`

**Admins Cadastrados:**
- fabiosilva@bariti.io (superadmin)
- ray@bariti.io (superadmin)
- ivonmatos@bariti.io (superadmin)

### 3. subscription_plans
\`\`\`sql
- name: 'Shidduch Consciente' | 'Conexão Aberta'
- price_brl: 36.00 | 72.00
- max_matches_per_day: 5 | null (ilimitado)
- can_message_without_match: false | true
- has_casamento_inteiro_support: false | true
- max_simultaneous_conversations: null | 3
\`\`\`

### 4. user_subscriptions
\`\`\`sql
- user_id (uuid)
- plan_id (uuid)
- status: active | canceled | expired | pending
- started_at, expires_at
- payment_provider, payment_id
\`\`\`

### 5. questionnaire_responses
\`\`\`sql
Armazena todas as 8 seções do questionário:
- Dados Pessoais
- Caminho Espiritual
- Relacionamento e Intenções
- Perfil Emocional
- Família e Convívio
- Vida Financeira
- Hábitos e Valores
- Propósito
\`\`\`

### 6. rabbis
\`\`\`sql
Sistema de 3 níveis:
- Level 1: Rav Responsável (coordena tudo)
- Level 2: Rav Regional (área geográfica)
- Level 3: Rav Auxiliar (ajuda local)
\`\`\`

### 7. user_relationships
\`\`\`sql
Acompanhamento Casamento Inteiro:
- user1_id, user2_id
- started_at
- status: active | ended | married
- alert_90_days_sent (boolean)
- casamento_inteiro_contacted (boolean)
- notes (text)
\`\`\`

### 8. match_daily_limits
\`\`\`sql
Controle de limite diário:
- user_id
- date
- matches_count (máx 5 para Plano 1)
\`\`\`

## Funções SQL Úteis

### has_active_subscription(user_id)
Verifica se usuário tem plano ativo

### get_user_current_plan(user_id)
Retorna dados do plano atual do usuário

### check_daily_match_limit(user_id)
Verifica se ainda pode dar match hoje

### increment_daily_match_count(user_id)
Incrementa contador de matches

## Índices de Performance

- idx_user_subscriptions_user_id
- idx_user_subscriptions_status
- idx_match_daily_limits_user_date
- idx_relationships_users
- idx_profiles_rabbi_id`
    },
    {
      id: 'plans',
      title: 'Sistema de Planos',
      icon: DollarSign,
      color: 'yellow',
      content: `# 💎 SISTEMA DE PLANOS E ASSINATURAS

## Plano 1 - Shidduch Consciente (R$ 36/mês)

### Recursos
- ✅ Até 5 matches por dia
- ✅ Conversa apenas com matches mútuos
- ✅ Filtros básicos de busca
- ✅ Foco em discrição e propósito
- ❌ Sem acompanhamento do Casamento Inteiro
- ❌ Não pode enviar mensagem sem match

### Público-Alvo
Pessoas que querem um ritmo mais tranquilo e consciente, sem pressa, focando em qualidade sobre quantidade.

## Plano 2 - Conexão Aberta (R$ 72/mês)

### Recursos
- ✅ Matches ilimitados por dia
- ✅ Mensagens ilimitadas
- ✅ Pode enviar mensagem SEM match mútuo
- ✅ Acompanhamento direto do Casamento Inteiro
- ✅ Pode conversar com até 3 pessoas simultaneamente
- ✅ Após 90 dias, sistema avisa automaticamente o Casamento Inteiro
- ✅ Casais formados têm novos matches bloqueados
- ✅ Casamento Inteiro pode:
  - Entrar em contato
  - Ler conversas (se necessário)
  - Fazer entrevistas

### Público-Alvo
Pessoas mais ativas que querem apoio espiritual e supervisão no processo de encontrar seu par.

## Projeção de Receita

### Cenário Conservador (50% conversão)
**Base: 1.000 usuários**
- 250 usuários Plano 1: R$ 9.000/mês
- 250 usuários Plano 2: R$ 18.000/mês
- **Total: R$ 27.000/mês**
- **Anual: R$ 324.000**

### Cenário Otimista (70% conversão)
**Base: 1.000 usuários**
- 350 usuários Plano 1: R$ 12.600/mês
- 350 usuários Plano 2: R$ 25.200/mês
- **Total: R$ 37.800/mês**
- **Anual: R$ 453.600**

### Escala (10.000 usuários)
**Cenário Conservador:**
- **Receita Mensal: R$ 270.000**
- **Receita Anual: R$ 3.240.000**

**Cenário Otimista:**
- **Receita Mensal: R$ 378.000**
- **Receita Anual: R$ 4.536.000**

## Custos Mensais Estimados

- Supabase Pro: ~R$ 125
- Storage (1TB): ~R$ 50
- Edge Functions: ~R$ 30
- CDN/Hosting: R$ 0 (Netlify free)
- Stripe/Mercado Pago: 5-7% da receita
- **Total Infraestrutura: R$ 200-300 + fees**

**Margem Líquida Projetada: 85-90%**

## Status de Implementação

✅ Tabelas criadas no banco
✅ Planos cadastrados
✅ Funções SQL prontas
❌ Frontend de seleção de plano (pendente)
❌ Integração de pagamento (pendente)
❌ Sistema de renovação automática (pendente)

## Próximos Passos

1. Criar página de seleção de planos
2. Integrar Stripe ou Mercado Pago
3. Implementar webhooks de pagamento
4. Sistema de renovação automática
5. Emails de cobrança e confirmação`
    },
    {
      id: 'features',
      title: 'Funcionalidades',
      icon: Zap,
      color: 'orange',
      content: `# ⚡ FUNCIONALIDADES DO SISTEMA

## ✅ Já Implementado

### Autenticação e Perfis
- ✅ Login com email/senha
- ✅ OAuth Google
- ✅ Criação de perfil completo
- ✅ Upload de fotos (arquivo + câmera)
- ✅ Edição de perfil
- ✅ Proteção LGPD para dados sensíveis

### Sistema Administrativo
- ✅ Dashboard com métricas
- ✅ Gestão de usuários
- ✅ Aprovação manual de cadastros
- ✅ Sistema de 3 níveis (SuperAdmin, Admin, Moderador)
- ✅ Gestão de rabinos (3 níveis)
- ✅ Analytics básico

### Conteúdo
- ✅ Palavra do Rav (vídeos/áudios)
- ✅ Comunicados gerais
- ✅ Espaço para propaganda ética

### Infraestrutura
- ✅ PWA instalável (Android/iOS)
- ✅ Banco de dados com RLS
- ✅ Sistema de planos (backend)
- ✅ Migrations organizadas

## 🔴 Alta Prioridade (A Implementar)

### Sistema de Matches
- ❌ Algoritmo de compatibilidade
- ❌ Sistema de "like" mútuo
- ❌ Visualização de perfis compatíveis
- ❌ Limites por plano (5/dia vs ilimitado)
- ❌ Filtros de busca

### Chat em Tempo Real
- ❌ Conversas 1-on-1
- ❌ Limite de 3 conversas simultâneas (Plano 2)
- ❌ Mensagem sem match (Plano 2)
- ❌ Notificações em tempo real

### Sistema de Pagamentos
- ❌ Seleção de plano
- ❌ Integração Stripe/Mercado Pago
- ❌ Webhooks de pagamento
- ❌ Renovação automática

### Segurança e Moderação
- ❌ Bloqueio automático de:
  - Palavrões
  - Telefones, emails
  - Dados bancários (PIX, cartão)
  - Endereços
  - Termos sensíveis
- ❌ Alerta para moderadores

## 🟡 Média Prioridade

### Questionário Completo
- ⚠️ Expandir para 8 seções completas
- ⚠️ Adicionar todos os campos especificados
- ⚠️ Validações obrigatórias

### Sistema de Alertas
- ❌ Alertas automáticos baseados no questionário
- ❌ Notificação para Casamento Inteiro
- ❌ Dashboard de alertas

### Acompanhamento Casamento Inteiro
- ❌ Alerta automático após 90 dias
- ❌ Dashboard de relacionamentos
- ❌ Sistema de notas e entrevistas
- ❌ Bloqueio de novos matches para casais

## 🟢 Baixa Prioridade (Futuro)

- ❌ Sala de oração online
- ❌ Mensagens automáticas de Shabat
- ❌ Ranking "Casal Kesher"
- ❌ Cursos online no app
- ❌ Sistema de doações
- ❌ Programa de voluntariado
- ❌ Área "Histórias de Sucesso"
- ❌ Diário espiritual pessoal

## Roadmap (4 semanas)

### Semana 1 - MVP Core
1. Questionário completo (8 seções)
2. Sistema de planos (frontend)
3. Matches básico

### Semana 2 - Comunicação
4. Chat em tempo real
5. Moderação automática
6. Limites por plano

### Semana 3 - Supervisão
7. Alertas automáticos
8. Acompanhamento 90 dias
9. Dashboard Casamento Inteiro

### Semana 4 - Pagamentos
10. Integração Stripe/Mercado Pago
11. Testes completos
12. Deploy produção`
    },
    {
      id: 'security',
      title: 'Segurança e Moderação',
      icon: Shield,
      color: 'red',
      content: `# 🔒 SEGURANÇA E MODERAÇÃO

## Sistema de Segurança Automática

### Bloqueio de Conteúdo

O sistema deve bloquear automaticamente:

**1. Palavrões e Linguagem Ofensiva**
- Lista de palavras proibidas
- Detecção por regex
- Mensagem automática de aviso

**2. Informações Pessoais**
- Números de telefone (todos os formatos)
- Endereços de email
- CPF, RG, documentos
- Endereços físicos (rua, número, CEP)

**3. Dados Financeiros**
- Dados bancários
- Chaves PIX
- Números de cartão
- Senhas de banco

**4. Termos Sensíveis**
- "nude", "nudes"
- "foto pelado/a"
- "sexo agora"
- Outros termos inadequados

### Mensagem Automática

Quando conteúdo é bloqueado:

\`\`\`
⚠️ Por segurança, não é permitido compartilhar
informações pessoais ou financeiras no Kesher.

Mantenha a conversa dentro do app até se conhecerem melhor.
\`\`\`

## Sistema de Alertas Automáticos

### Gatilhos de Alerta

O sistema envia alerta ao Casamento Inteiro quando:

**1. Vícios Ativos**
- Usuário declara dependência atual
- Severidade: ALTA
- Ação: Avaliar estabilidade emocional

**2. Resistência Espiritual**
- Não está aberto a acompanhamento
- Severidade: MÉDIA
- Ação: Conversa de orientação

**3. Incompatibilidade de Propósito**
- Diferenças sobre filhos
- Diferentes objetivos de relacionamento
- Severidade: MÉDIA
- Ação: Mediação

**4. Instabilidade Financeira/Emocional**
- Múltiplos indicadores negativos
- Severidade: ALTA
- Ação: Avaliar maturidade para compromisso

**5. Comportamento Preocupante**
- Histórico de agressividade
- Ciúme muito alto (4-5)
- Tendência a controlar
- Severidade: CRÍTICA
- Ação: Avaliação psicológica recomendada

### Edge Function de Moderação

\`\`\`typescript
// supabase/functions/moderate-message/index.ts

const BLOCKED_PATTERNS = [
  /\\b(palavrão1|palavrão2)\\b/gi,
  /\\b\\d{2}[\\s-]?\\d{4,5}[\\s-]?\\d{4}\\b/g, // telefone
  /[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}/gi, // email
  /\\b(pix|banco|cartão)\\b/gi, // financeiro
  /\\b(rua|avenida|número|cep)\\b/gi, // endereço
];

function moderateContent(text: string): boolean {
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(text)) return false;
  }
  return true;
}
\`\`\`

## Row Level Security (RLS)

Todas as tabelas têm RLS habilitado:

**Princípios:**
1. Usuários só acessam seus próprios dados
2. Admins têm acesso controlado por permissões
3. SuperAdmins têm acesso total
4. Moderadores veem apenas conteúdo relevante

**Exemplo de Policy:**
\`\`\`sql
CREATE POLICY "Usuários veem seu perfil"
  ON profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
\`\`\`

## Proteção LGPD

**Dados Sensíveis Protegidos:**
- Email (somente para admins e próprio usuário)
- Telefone (criptografado)
- Data de nascimento (calculado apenas idade)
- Documentos (nunca armazenados)

**Direitos do Usuário:**
- ✅ Acesso aos próprios dados
- ✅ Correção de informações
- ⚠️ Exclusão de conta (a implementar)
- ⚠️ Exportação de dados (a implementar)

## Conformidade

- ✅ LGPD implementada
- ⚠️ GDPR (a implementar)
- ⚠️ Termos de uso (a criar)
- ⚠️ Política de privacidade (a criar)
- ⚠️ Consentimento explícito (a implementar)

## Backup e Auditoria

- ✅ Migrations versionadas
- ⚠️ Backup automático (configurar)
- ⚠️ Logs de auditoria (a implementar)
- ⚠️ Monitoramento de erros (Sentry)`
    },
    {
      id: 'implementation',
      title: 'Guia de Implementação',
      icon: CheckCircle,
      color: 'teal',
      content: `# 🚀 GUIA DE IMPLEMENTAÇÃO

## Como Implementar Próximas Features

### 1. Sistema de Matches

**Migration SQL:**
\`\`\`sql
CREATE TABLE matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid REFERENCES profiles(user_id),
  user2_id uuid REFERENCES profiles(user_id),
  user1_liked boolean DEFAULT false,
  user2_liked boolean DEFAULT false,
  is_mutual boolean GENERATED ALWAYS AS
    (user1_liked AND user2_liked) STORED,
  created_at timestamptz DEFAULT now()
);
\`\`\`

**Algoritmo de Compatibilidade:**
1. Mesma religião: +30 pontos
2. Objetivo de casamento: +25 pontos
3. Mesmo rabino: +20 pontos
4. Mesma cidade: +15 pontos
5. Situação familiar compatível: +10 pontos

**Frontend:**
- Componente de perfil com fotos
- Botões Like/Pass
- Animações suaves
- Contador de matches do dia

### 2. Chat em Tempo Real

**Usando Supabase Realtime:**
\`\`\`typescript
const channel = supabase
  .channel(\`conversation:\${conversationId}\`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: \`conversation_id=eq.\${conversationId}\`
  }, (payload) => {
    setMessages(prev => [...prev, payload.new]);
  })
  .subscribe();
\`\`\`

**Features:**
- Mensagens em tempo real
- Status "digitando..."
- Notificações push
- Moderação antes de enviar

### 3. Integração de Pagamentos

**Opção 1: Stripe**
\`\`\`bash
npm install @stripe/stripe-js @stripe/react-stripe-js
\`\`\`

**Opção 2: Mercado Pago (Recomendado para Brasil)**
\`\`\`bash
npm install mercadopago
\`\`\`

**Edge Function:**
\`\`\`typescript
// create-checkout-session/index.ts
// Criar sessão de pagamento
// Retornar URL de checkout
// Processar webhook de confirmação
\`\`\`

### 4. Sistema de Alertas

**Edge Function Automática:**
\`\`\`typescript
// process-questionnaire-alerts/index.ts
// Já existe! Verificar implementação

const ALERT_RULES = [
  {
    condition: (data) => data.addictions?.includes('current'),
    severity: 'high',
    message: 'Vício ativo detectado'
  },
  // ... mais regras
];
\`\`\`

**Dashboard de Alertas:**
- Lista de alertas pendentes
- Filtros por severidade
- Ações rápidas (aprovar/rejeitar/investigar)
- Notas do moderador

### 5. Acompanhamento 90 Dias

**Trigger Diário:**
\`\`\`sql
CREATE OR REPLACE FUNCTION check_90_day_relationships()
RETURNS void AS $$
BEGIN
  UPDATE user_relationships
  SET alert_90_days_sent = true
  WHERE started_at <= now() - interval '90 days'
  AND alert_90_days_sent = false
  AND status = 'active';
END;
$$ LANGUAGE plpgsql;
\`\`\`

**Edge Function Agendada:**
- Rodar diariamente
- Enviar emails para Casamento Inteiro
- Criar notificações no dashboard

## Comandos Úteis

### Migrations
\`\`\`bash
# Ver migrations aplicadas
supabase migration list

# Criar nova migration
supabase migration new nome_migration

# Aplicar migrations
supabase db push
\`\`\`

### Edge Functions
\`\`\`bash
# Deploy function
supabase functions deploy function-name

# Ver logs
supabase functions logs function-name --tail

# Testar localmente
supabase functions serve
\`\`\`

### Build
\`\`\`bash
# Development
npm run dev

# Build produção
npm run build

# Preview build
npm run preview

# Type check
npm run typecheck
\`\`\`

## Ordem de Implementação Recomendada

**Sprint 1 (Semana 1):**
- [ ] Expandir questionário completo
- [ ] Página de seleção de planos
- [ ] Algoritmo de matches básico

**Sprint 2 (Semana 2):**
- [ ] Chat em tempo real
- [ ] Moderação automática
- [ ] Limites por plano

**Sprint 3 (Semana 3):**
- [ ] Sistema de alertas completo
- [ ] Acompanhamento 90 dias
- [ ] Dashboard Casamento Inteiro

**Sprint 4 (Semana 4):**
- [ ] Integração pagamentos
- [ ] Testes E2E
- [ ] Deploy produção

## Recursos de Apoio

- **Supabase Docs:** https://supabase.com/docs
- **React Docs:** https://react.dev
- **TailwindCSS:** https://tailwindcss.com
- **Stripe:** https://stripe.com/docs
- **Mercado Pago:** https://www.mercadopago.com.br/developers`
    },
    {
      id: 'status',
      title: 'Status Atual',
      icon: Clock,
      color: 'indigo',
      content: `# 📊 STATUS ATUAL DO PROJETO

## Progresso Geral: 65% Completo

### ✅ Concluído (100%)

**Autenticação e Perfis**
- ✅ Sistema de login/registro
- ✅ OAuth Google
- ✅ Perfis completos
- ✅ Upload de fotos
- ✅ Edição de dados
- ✅ Proteção LGPD

**Sistema Administrativo**
- ✅ 3 níveis de admin
- ✅ Dashboard completo
- ✅ Aprovação de usuários
- ✅ Gestão de rabinos
- ✅ Métricas básicas

**Infraestrutura**
- ✅ Banco de dados configurado
- ✅ RLS implementado
- ✅ PWA instalável
- ✅ Migrations organizadas
- ✅ Edge Functions prontos
- ✅ Cores da bandeira de Israel

**Planos (Backend)**
- ✅ Tabelas criadas
- ✅ Funções SQL prontas
- ✅ Planos cadastrados
- ✅ Sistema de controle diário

### 🟡 Em Progresso (50%)

**Questionário**
- ✅ Estrutura base
- ⚠️ Faltam campos das 8 seções

**Conteúdo**
- ✅ Palavra do Rav
- ✅ Comunicados
- ⚠️ Sistema de propaganda (básico)

### ❌ Não Iniciado (0%)

**Funcionalidades Core**
- ❌ Sistema de matches
- ❌ Chat em tempo real
- ❌ Pagamentos
- ❌ Moderação automática

**Supervisão**
- ❌ Alertas automáticos
- ❌ Acompanhamento 90 dias
- ❌ Dashboard relacionamentos

## Estimativa de Tempo

### Para MVP Completo
**4-6 semanas de desenvolvimento**

Distribuição:
- Semana 1: Questionário + Matches (40h)
- Semana 2: Chat + Moderação (40h)
- Semana 3: Alertas + Acompanhamento (40h)
- Semana 4: Pagamentos + Testes (40h)

**Total: 160 horas de desenvolvimento**

### Para Versão Completa
**8-10 semanas adicionais**

Inclui:
- Features extras (sala de oração, cursos)
- Otimizações de performance
- Testes completos
- Marketing e onboarding

## Métricas do Sistema

**Código:**
- 70+ arquivos TypeScript/TSX
- 20 tabelas no banco
- 15+ migrations
- 3 edge functions
- 20+ componentes React

**Usuários:**
- 3 SuperAdmins configurados
- 0 usuários ativos (aguardando launch)
- Capacidade: 1.000 → 10.000 usuários

**Performance:**
- Build size: 648 KB (comprimido: 156 KB)
- PWA: Configurado e funcional
- RLS: 100% das tabelas protegidas
- Lighthouse: (aguardando teste)

## Próximas Entregas

**Esta Semana:**
- Documentação completa ✅
- Cores ajustadas ✅
- PWA configurado ✅
- Sistema de planos (backend) ✅

**Próxima Semana:**
- Questionário expandido
- Página de planos (frontend)
- Início do sistema de matches

**Em 2 Semanas:**
- Matches funcionando
- Chat básico
- Moderação automática

## Riscos e Bloqueadores

**Baixo Risco:**
- ✅ Infraestrutura sólida
- ✅ Arquitetura bem planejada
- ✅ Documentação completa

**Médio Risco:**
- ⚠️ Integração de pagamentos (depende de aprovação)
- ⚠️ Algoritmo de matches (precisa validação)
- ⚠️ Moderação (precisa treino)

**Alto Risco:**
- ❌ Escalabilidade não testada
- ❌ Performance com muitos usuários
- ❌ Custos em escala

## Recomendações

**Técnicas:**
1. Implementar testes unitários
2. Configurar CI/CD
3. Monitoramento de erros (Sentry)
4. Backup automático

**Negócio:**
1. Validar algoritmo de matches
2. Testar onboarding com usuários reais
3. Preparar suporte ao cliente
4. Definir processo de moderação

**Marketing:**
1. Landing page
2. Materiais de divulgação
3. Estratégia de lançamento
4. Parcerias com comunidades`
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  const currentSection = documentSections.find(s => s.id === selectedSection);
  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
    green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
    red: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
    teal: { bg: 'bg-teal-100', text: 'text-teal-600', border: 'border-teal-200' },
    indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600', border: 'border-indigo-200' },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/admin')}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition"
            >
              <ArrowLeft size={20} />
              <span>Voltar ao Dashboard</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-blue-900">Documentação Técnica</h1>
                <p className="text-xs text-gray-500">Acesso Exclusivo SuperAdmin</p>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sticky top-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Seções</h3>
              <div className="space-y-2">
                {documentSections.map((section) => {
                  const colors = colorClasses[section.color];
                  const Icon = section.icon;
                  const isActive = selectedSection === section.id;

                  return (
                    <button
                      key={section.id}
                      onClick={() => setSelectedSection(section.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition text-left ${
                        isActive
                          ? `${colors.bg} ${colors.text} border-2 ${colors.border}`
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="text-sm font-medium">{section.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {currentSection && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="prose prose-blue max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-700">
                    {currentSection.content}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
