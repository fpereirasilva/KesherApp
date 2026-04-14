"use client";

﻿import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import {
  Home, Map, Globe, Lock, Shield, Users, Database,
  FolderTree, Server, Code, Cpu, Layout, Search,
  FileText, ChevronDown, ChevronRight, ExternalLink,
  CheckCircle, AlertTriangle, Activity, Layers,
  GitBranch, Zap, Eye, Settings, BookOpen, Star
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';

type TabType = 'routes' | 'components' | 'database' | 'files' | 'tech';

// === ROUTES ===
const publicRoutes = [
  { path: '/', component: 'LandingPage', description: 'Landing page com apresentacao do app, 15 secoes, botoes de acesso' },
  { path: '/auth', component: 'AuthPage', description: 'Login e autenticacao de usuarios' },
  { path: '/signup', component: 'SignupPage', description: 'Cadastro de novos usuarios' },
  { path: '/privacy-policy', component: 'PrivacyPolicyPage', description: 'Politica de Privacidade LGPD/GDPR completa' },
  { path: '/terms', component: 'TermsOfServicePage', description: 'Termos de Servico e Uso' },
  { path: '/privacy', component: 'Redirect -> /privacy-policy', description: 'Redirecionamento para politica de privacidade' },
];

const userRoutes = [
  { path: '/dashboard', component: 'DashboardPage', description: 'Painel principal do usuario com acesso a todas funcionalidades' },
  { path: '/questionnaire', component: 'QuestionnaireForm', description: 'Questionario A/B Data-Driven: 11 secoes, ~86 perguntas binarias com branching e pesos' },
  { path: '/complete-questionnaire', component: 'CompleteQuestionnairePage', description: 'Redireciona para /questionnaire (legado)' },
  { path: '/profile', component: 'ProfilePage', description: 'Perfil do usuario estilo Facebook: capa, avatar, tabs, stats, info espiritual' },
  { path: '/profile/:userId', component: 'ViewProfilePage', description: 'Visualizacao do perfil de outro usuario' },
  { path: '/browse', component: 'BrowseProfilesPage', description: 'Navegacao e busca de perfis compativeis' },
  { path: '/matches', component: 'MatchesPage', description: 'Lista de matches e compatibilidades' },
  { path: '/conversations', component: 'ConversationsPage', description: 'Mensagens e conversas entre usuarios' },
  { path: '/feed', component: 'SocialFeedPage', description: 'Feed social com publicacoes da comunidade' },
  { path: '/advertisements', component: 'AdvertisementsPage', description: 'Classificados: 10 categorias, busca, destaque, criacao de anuncios' },
  { path: '/announcements', component: 'AnnouncementsPage', description: 'Comunicados e avisos da comunidade' },
  { path: '/palavra-do-rav', component: 'PalavraDoRavPage', description: 'Conteudo do Rav: YouTube embed, gravacao de video, shiurim por categoria' },
  { path: '/plans', component: 'PlansPage', description: 'Planos e assinaturas (integracao Asaas)' },
  { path: '/settings', component: 'SettingsPage', description: 'Configuracoes: privacidade, LGPD, notificacoes, conta' },
  { path: '/rabbi-application', component: 'RabbiApplicationPage', description: 'Formulario de aplicacao para rabinos' },
  { path: '/rabbi/dashboard', component: 'RabbiDashboard', description: 'Painel do rabino: aprovar perfis, orientar casais' },
];

const adminRoutes = [
  { path: '/admin', component: 'AdminLoginPage', description: 'Login administrativo' },
  { path: '/admin/dashboard', component: 'AdminDashboard', description: 'Dashboard admin: metricas, graficos, visao geral do sistema' },
  { path: '/admin/users', component: 'UsersManagement', description: 'Gerenciamento de usuarios: listagem, edicao, bloqueio' },
  { path: '/admin/users/create', component: 'CreateUserPage', description: 'Criacao manual de usuarios pelo admin' },
  { path: '/admin/user-approval', component: 'UserApprovalManagement', description: 'Aprovacao de novos cadastros de usuarios' },
  { path: '/admin/rabbis', component: 'RabbiManagement', description: 'Gerenciamento de rabinos e orientadores' },
  { path: '/admin/conversations', component: 'ConversationsMonitoring', description: 'Monitoramento de conversas entre usuarios' },
  { path: '/admin/moderation', component: 'ContentModeration', description: 'Moderacao de conteudo e denuncias' },
  { path: '/admin/announcements', component: 'AnnouncementsManagement', description: 'Gerenciamento de comunicados' },
  { path: '/admin/advertisements', component: 'AdvertisementsApproval', description: 'Aprovacao e gerenciamento de anuncios classificados' },
  { path: '/admin/administrators', component: 'AdminUsersManagement', description: 'Gerenciamento de administradores do sistema' },
  { path: '/admin/analytics', component: 'AnalyticsDashboard', description: 'Dashboard de analytics e metricas avancadas' },
  { path: '/admin/settings', component: 'SystemSettings', description: 'Configuracoes gerais do sistema' },
  { path: '/admin/export', component: 'DataExport', description: 'Exportacao de dados (CSV, JSON, LGPD)' },
  { path: '/admin/palavras', component: 'PalavrasManagement', description: 'Gerenciamento de conteudo do Rav' },
  { path: '/admin/documentation', component: 'SystemDocumentationPage', description: 'Documentacao tecnica do sistema' },
  { path: '/admin/dataflow', component: 'DataFlowPage', description: 'Fluxo de dados e integracao entre componentes' },
  { path: '/admin/architecture', component: 'ArchitecturePage', description: 'Arquitetura tecnica do sistema' },
  { path: '/admin/app-map', component: 'AppMapPage', description: 'Mapa completo do aplicativo (esta pagina)' },
  { path: '/admin/alerts', component: 'AlertsManagement', description: 'Gerenciamento de alertas e notificacoes do sistema' },
];

// === COMPONENTS ===
const components = [
  {
    category: 'Questionario (Data-Driven)',
    items: [
      { name: 'QuestionnaireForm.tsx', path: 'components/questionnaire/', description: 'Motor A/B: renderiza perguntas binarias com branching, importa questionnaireData.ts' },
      { name: 'questionnaireData.ts', path: 'data/', description: '11 secoes, ~86 perguntas, pesos, branching logic' },
    ]
  },
  {
    category: 'Questionario (Secoes Legado)',
    items: [
      { name: 'PersonalDataSection.tsx', path: 'components/questionnaire/sections/', description: 'Dados pessoais (legado)' },
      { name: 'SpiritualPathSection.tsx', path: 'components/questionnaire/sections/', description: 'Caminho espiritual (legado)' },
      { name: 'RelationshipSection.tsx', path: 'components/questionnaire/sections/', description: 'Relacionamento (legado)' },
      { name: 'FamilySection.tsx', path: 'components/questionnaire/sections/', description: 'Familia (legado)' },
      { name: 'HabitsValuesSection.tsx', path: 'components/questionnaire/sections/', description: 'Habitos e valores (legado)' },
      { name: 'FinancialSection.tsx', path: 'components/questionnaire/sections/', description: 'Financeiro (legado)' },
      { name: 'EmotionalProfileSection.tsx', path: 'components/questionnaire/sections/', description: 'Perfil emocional (legado)' },
      { name: 'PurposeSection.tsx', path: 'components/questionnaire/sections/', description: 'Proposito (legado)' },
    ]
  },
  {
    category: 'Componentes Globais',
    items: [
      { name: 'KesherBot.tsx', path: 'components/', description: 'Chatbot flutuante de assistencia ao usuario' },
      { name: 'PrivacyNotice.tsx', path: 'components/', description: 'Banner de consentimento LGPD/cookies' },
      { name: 'FeedSection.tsx', path: 'components/', description: 'Componente de feed social reutilizavel' },
      { name: 'RabbiLocationSelector.tsx', path: 'components/', description: 'Seletor de localizacao de rabinos com busca' },
    ]
  },
  {
    category: 'Contextos e State',
    items: [
      { name: 'AuthContext.tsx', path: 'contexts/', description: 'Autenticacao, sessao, TEST_MODE, provider global' },
    ]
  },
  {
    category: 'Bibliotecas e Utils',
    items: [
      { name: 'supabase.ts', path: 'lib/', description: 'Cliente Supabase configurado' },
      { name: 'lgpd.ts', path: 'lib/', description: 'Funcoes LGPD: consentimento, anonimizacao, direitos do titular' },
      { name: 'asaas.ts', path: 'lib/', description: 'Integracao com gateway de pagamento Asaas' },
      { name: 'database.types.ts', path: 'lib/', description: 'Tipos TypeScript gerados do Supabase' },
      { name: 'mockAuth.ts', path: 'lib/', description: 'Autenticacao mock para modo de teste' },
    ]
  },
  {
    category: 'Configuracao',
    items: [
      { name: 'superAdmins.ts', path: 'config/', description: 'Lista de super administradores (bypassa restricoes)' },
      { name: 'config.ts', path: '', description: 'Configuracao geral do app (URLs, feature flags)' },
      { name: 'mockProfiles.ts', path: 'data/', description: 'Perfis mock para modo de desenvolvimento/teste' },
    ]
  },
];

// === DATABASE TABLES ===
const databaseTables = [
  { name: 'profiles', description: 'Perfis de usuarios completos', rls: true },
  { name: 'questionnaire_responses', description: 'Respostas do questionario A/B', rls: true },
  { name: 'matches', description: 'Matches entre usuarios', rls: true },
  { name: 'conversations', description: 'Conversas entre usuarios', rls: true },
  { name: 'messages', description: 'Mensagens individuais dentro das conversas', rls: true },
  { name: 'posts', description: 'Publicacoes do feed social', rls: true },
  { name: 'post_likes', description: 'Curtidas em publicacoes', rls: true },
  { name: 'post_comments', description: 'Comentarios em publicacoes', rls: true },
  { name: 'announcements', description: 'Comunicados oficiais da comunidade', rls: true },
  { name: 'advertisements', description: 'Anuncios classificados da comunidade', rls: true },
  { name: 'rabbis', description: 'Cadastro de rabinos e orientadores', rls: true },
  { name: 'rabbi_applications', description: 'Aplicacoes para se tornar rabino', rls: true },
  { name: 'user_approval_status', description: 'Status de aprovacao de usuarios', rls: true },
  { name: 'reports', description: 'Denuncias de conteudo e usuarios', rls: true },
  { name: 'notifications', description: 'Notificacoes push e in-app', rls: true },
  { name: 'user_blocks', description: 'Bloqueios entre usuarios', rls: true },
  { name: 'palavra_do_rav', description: 'Conteudo do Rav (videos, audios, textos)', rls: true },
  { name: 'subscriptions', description: 'Assinaturas e planos (Asaas)', rls: true },
  { name: 'payments', description: 'Historico de pagamentos', rls: true },
  { name: 'consent_logs', description: 'Registros de consentimento LGPD', rls: true },
  { name: 'admin_audit_log', description: 'Log de acoes administrativas', rls: false },
];

// === FILE STRUCTURE ===
const fileStructure = [
  { folder: 'src/', files: ['App.tsx', 'main.tsx', 'config.ts', 'vite-env.d.ts'], description: 'Raiz do source' },
  { folder: 'src/pages/', files: ['LandingPage.tsx', 'DashboardPage.tsx', 'ProfilePage.tsx', 'AuthPage.tsx', 'SignupPage.tsx', 'MatchesPage.tsx', 'ConversationsPage.tsx', 'BrowseProfilesPage.tsx', 'ViewProfilePage.tsx', 'SocialFeedPage.tsx', 'AdvertisementsPage.tsx', 'AnnouncementsPage.tsx', 'PalavraDoRavPage.tsx', 'PlansPage.tsx', 'SettingsPage.tsx', 'RabbiApplicationPage.tsx', 'CompleteQuestionnairePage.tsx', 'PrivacyPolicyPage.tsx', 'TermsOfServicePage.tsx', 'PendingApprovalPage.tsx', 'ProfileSetupPage.tsx'], description: 'Paginas do usuario (21 arquivos)' },
  { folder: 'src/pages/admin/', files: ['AdminDashboard.tsx', 'AdminLoginPage.tsx', 'AdminUsersManagement.tsx', 'AdvertisementsApproval.tsx', 'AlertsManagement.tsx', 'AnalyticsDashboard.tsx', 'AnnouncementsManagement.tsx', 'AppMapPage.tsx', 'ArchitecturePage.tsx', 'ContentModeration.tsx', 'ConversationsMonitoring.tsx', 'CreateUserPage.tsx', 'DataExport.tsx', 'DataFlowPage.tsx', 'PalavrasManagement.tsx', 'RabbiManagement.tsx', 'SystemDocumentationPage.tsx', 'SystemSettings.tsx', 'UserApprovalManagement.tsx', 'UsersManagement.tsx'], description: 'Paginas administrativas (20 arquivos)' },
  { folder: 'src/pages/rabbi/', files: ['RabbiDashboard.tsx'], description: 'Painel do Rabino (1 arquivo)' },
  { folder: 'src/components/', files: ['FeedSection.tsx', 'KesherBot.tsx', 'PrivacyNotice.tsx', 'RabbiLocationSelector.tsx'], description: 'Componentes globais (4 arquivos)' },
  { folder: 'src/components/questionnaire/', files: ['QuestionnaireForm.tsx'], description: 'Motor do questionario A/B' },
  { folder: 'src/components/questionnaire/sections/', files: ['PersonalDataSection.tsx', 'SpiritualPathSection.tsx', 'RelationshipSection.tsx', 'FamilySection.tsx', 'HabitsValuesSection.tsx', 'FinancialSection.tsx', 'EmotionalProfileSection.tsx', 'PurposeSection.tsx'], description: 'Secoes do questionario (legado, 8 arquivos)' },
  { folder: 'src/contexts/', files: ['AuthContext.tsx'], description: 'Context providers React' },
  { folder: 'src/data/', files: ['questionnaireData.ts', 'mockProfiles.ts'], description: 'Dados e mocks (2 arquivos)' },
  { folder: 'src/lib/', files: ['supabase.ts', 'lgpd.ts', 'asaas.ts', 'database.types.ts', 'mockAuth.ts'], description: 'Bibliotecas e utilidades (5 arquivos)' },
  { folder: 'src/config/', files: ['superAdmins.ts'], description: 'Configuracao do sistema' },
  { folder: 'src/styles/', files: ['App.css', 'index.css'], description: 'Estilos CSS' },
];

// === TECH STACK ===
const techStack = [
  { name: 'React 18', category: 'Frontend', description: 'Biblioteca de UI com hooks e functional components', icon: '⚛️' },
  { name: 'TypeScript', category: 'Linguagem', description: 'Tipagem estatica para JavaScript', icon: '🔷' },
  { name: 'Vite', category: 'Build', description: 'Bundler ultra-rapido com HMR', icon: '⚡' },
  { name: 'Tailwind CSS', category: 'Estilo', description: 'Framework CSS utility-first', icon: '🎨' },
  { name: 'React Router v7', category: 'Roteamento', description: 'Navegacao SPA com rotas aninhadas', icon: '🧭' },
  { name: 'Supabase', category: 'Backend', description: 'Auth, PostgreSQL, Storage, Realtime, Edge Functions', icon: '🟢' },
  { name: 'Lucide React', category: 'Icones', description: 'Biblioteca de icones SVG com 1500+ icones', icon: '✨' },
  { name: 'Vercel', category: 'Hosting', description: 'Deploy automatico, CDN global, HTTPS', icon: '▲' },
  { name: 'Asaas', category: 'Pagamentos', description: 'Gateway de pagamento brasileiro (PIX, boleto, cartao)', icon: '💳' },
  { name: 'PWA', category: 'Mobile', description: 'Progressive Web App via vite-plugin-pwa', icon: '📱' },
  { name: 'MediaRecorder API', category: 'Media', description: 'Gravacao de video ao vivo no navegador', icon: '🎥' },
  { name: 'YouTube Embed', category: 'Video', description: 'Integracao com iframe do YouTube para shiurim', icon: '▶️' },
];

// === EDGE FUNCTIONS ===
const edgeFunctions = [
  { name: 'process-payment', description: 'Processa pagamentos via Asaas API', method: 'POST' },
  { name: 'send-notification', description: 'Envia notificacoes push e email', method: 'POST' },
  { name: 'calculate-compatibility', description: 'Calcula score de compatibilidade entre perfis', method: 'POST' },
  { name: 'export-user-data', description: 'Exporta dados do usuario (LGPD)', method: 'GET' },
];

export default function AppMapPage() {
  const supabase = createClient();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('routes');
  const [searchTerm, setSearchTerm] = useState('');
  const [tableCounts, setTableCounts] = useState<Record<string, number>>({});
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (TEST_MODE) return;
    loadTableCounts();
  }, []);

  const loadTableCounts = async () => {
    const counts: Record<string, number> = {};
    for (const table of databaseTables) {
      try {
        const { count } = await supabase.from(table.name).select('*', { count: 'exact', head: true });
        counts[table.name] = count || 0;
      } catch { counts[table.name] = 0; }
    }
    setTableCounts(counts);
  };

  const toggleFolder = (folder: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      next.has(folder) ? next.delete(folder) : next.add(folder);
      return next;
    });
  };

  const tabs = [
    { id: 'routes' as TabType, label: 'Rotas', icon: Globe, count: publicRoutes.length + userRoutes.length + adminRoutes.length },
    { id: 'components' as TabType, label: 'Componentes', icon: Layers, count: components.reduce((s, c) => s + c.items.length, 0) },
    { id: 'database' as TabType, label: 'Banco de Dados', icon: Database, count: databaseTables.length },
    { id: 'files' as TabType, label: 'Estrutura', icon: FolderTree, count: fileStructure.reduce((s, f) => s + f.files.length, 0) },
    { id: 'tech' as TabType, label: 'Tecnologias', icon: Cpu, count: techStack.length },
  ];

  const RouteCard = ({ route, color }: { route: { path: string; component: string; description: string }, color: string }) => {
    if (searchTerm && !route.path.toLowerCase().includes(searchTerm.toLowerCase()) && !route.component.toLowerCase().includes(searchTerm.toLowerCase()) && !route.description.toLowerCase().includes(searchTerm.toLowerCase())) return null;
    return (
      <div className={`p-3 bg-white rounded-xl border-l-4 ${color} shadow-sm hover:shadow-md transition`}>
        <div className="flex items-center justify-between mb-1">
          <code className="text-sm font-mono font-bold text-gray-800">{route.path}</code>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{route.component}</span>
        </div>
        <p className="text-xs text-gray-500">{route.description}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.push('/admin/dashboard')} className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition">
            <Home className="w-5 h-5" /><span className="hidden sm:inline">Admin</span>
          </button>
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-2 justify-center"><Map className="text-blue-600" />Mapa do Aplicativo</h1>
            <p className="text-sm text-gray-500">Arquitetura completa do Kesher App</p>
          </div>
          <div className="text-right text-xs text-gray-400">
            <div>v2.0</div>
            <div>{new Date().toLocaleDateString('pt-BR')}</div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`p-4 rounded-xl text-center transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-white text-gray-700 shadow-sm hover:shadow-md border border-gray-100'}`}>
                <Icon className="w-6 h-6 mx-auto mb-1" />
                <div className="text-2xl font-bold">{tab.count}</div>
                <div className="text-xs opacity-80">{tab.label}</div>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Buscar rotas, componentes, tabelas..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-lg text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'routes' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Globe size={20} className="text-green-600" />Rotas Publicas ({publicRoutes.length})</h2>
              <div className="space-y-2">{publicRoutes.map(r => <RouteCard key={r.path} route={r} color="border-green-500" />)}</div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Lock size={20} className="text-blue-600" />Rotas de Usuario ({userRoutes.length})</h2>
              <div className="space-y-2">{userRoutes.map(r => <RouteCard key={r.path} route={r} color="border-blue-500" />)}</div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Shield size={20} className="text-red-600" />Rotas Admin ({adminRoutes.length})</h2>
              <div className="space-y-2">{adminRoutes.map(r => <RouteCard key={r.path} route={r} color="border-red-500" />)}</div>
            </div>
          </div>
        )}

        {activeTab === 'components' && (
          <div className="space-y-6">
            {components.filter(cat => !searchTerm || cat.category.toLowerCase().includes(searchTerm.toLowerCase()) || cat.items.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.description.toLowerCase().includes(searchTerm.toLowerCase()))).map(cat => (
              <div key={cat.category}>
                <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Code size={20} className="text-purple-600" />{cat.category} ({cat.items.length})</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {cat.items.filter(i => !searchTerm || i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.description.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                    <div key={item.name} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText size={16} className="text-purple-500" />
                        <span className="font-mono text-sm font-bold text-gray-800">{item.name}</span>
                      </div>
                      <div className="text-xs text-gray-400 mb-1">{item.path}{item.name}</div>
                      <p className="text-xs text-gray-500">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'database' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Database size={20} className="text-orange-600" />Tabelas PostgreSQL ({databaseTables.length})</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {databaseTables.filter(t => !searchTerm || t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.description.toLowerCase().includes(searchTerm.toLowerCase())).map(table => (
                <div key={table.name} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold text-gray-800">{table.name}</span>
                    {tableCounts[table.name] !== undefined && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{tableCounts[table.name]} registros</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{table.description}</p>
                  <div className="flex items-center gap-2">
                    {table.rls ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1"><Lock size={10} />RLS Ativo</span>
                    ) : (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle size={10} />Sem RLS</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Edge Functions */}
            <h2 className="text-lg font-bold text-gray-800 mt-8 flex items-center gap-2"><Zap size={20} className="text-yellow-600" />Edge Functions ({edgeFunctions.length})</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {edgeFunctions.map(fn => (
                <div key={fn.name} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded">{fn.method}</span>
                    <span className="font-mono text-sm font-bold text-gray-800">{fn.name}</span>
                  </div>
                  <p className="text-xs text-gray-500">{fn.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><FolderTree size={20} className="text-teal-600" />Estrutura de Arquivos</h2>
            {fileStructure.map(folder => {
              const isExpanded = expandedFolders.has(folder.folder);
              const filtered = searchTerm ? folder.files.filter(f => f.toLowerCase().includes(searchTerm.toLowerCase())) : folder.files;
              if (searchTerm && filtered.length === 0) return null;
              return (
                <div key={folder.folder} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <button onClick={() => toggleFolder(folder.folder)} className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition text-left">
                    {isExpanded ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                    <FolderTree size={18} className="text-amber-500" />
                    <span className="font-mono text-sm font-bold text-gray-800 flex-1">{folder.folder}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{folder.files.length} arquivos</span>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-gray-100 p-4 pt-2 bg-gray-50">
                      <p className="text-xs text-gray-500 mb-2">{folder.description}</p>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                        {(searchTerm ? filtered : folder.files).map(file => (
                          <div key={file} className="flex items-center gap-2 p-2 bg-white rounded-lg text-xs font-mono text-gray-700">
                            <FileText size={12} className="text-gray-400" />{file}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'tech' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Cpu size={20} className="text-indigo-600" />Stack Tecnologico</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {techStack.filter(t => !searchTerm || t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.category.toLowerCase().includes(searchTerm.toLowerCase())).map(tech => (
                <div key={tech.name} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{tech.icon}</span>
                    <div>
                      <div className="font-bold text-gray-800">{tech.name}</div>
                      <div className="text-xs text-blue-600 font-medium">{tech.category}</div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">{tech.description}</p>
                </div>
              ))}
            </div>

            {/* Architecture Summary */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white mt-8">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Star size={22} />Resumo da Arquitetura</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white/10 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold">{publicRoutes.length + userRoutes.length + adminRoutes.length}</div>
                  <div className="text-sm text-white/80">Rotas totais</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold">{fileStructure.reduce((s, f) => s + f.files.length, 0)}</div>
                  <div className="text-sm text-white/80">Arquivos fonte</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold">{databaseTables.length}</div>
                  <div className="text-sm text-white/80">Tabelas no banco</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold">{techStack.length}</div>
                  <div className="text-sm text-white/80">Tecnologias</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-400">
          <p>Kesher App — Mapa gerado automaticamente | {fileStructure.reduce((s, f) => s + f.files.length, 0)} arquivos | {databaseTables.length} tabelas | {publicRoutes.length + userRoutes.length + adminRoutes.length} rotas</p>
        </div>
      </div>
    </div>
  );
}