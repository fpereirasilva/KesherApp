"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  Shield,
  Users,
  MessageCircle,
  AlertTriangle,
  Megaphone,
  Image,
  UserCog,
  BarChart3,
  Settings,
  Download,
  Book,
  LogOut,
  Heart,
  GitBranch,
  Map,
  UserCheck,
  TrendingUp,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  Bell,
  Zap,
  Globe,
  Home,
  ChevronRight,
  RefreshCw,
  Calendar,
  Server
} from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  pendingApprovals: number;
  pendingAlerts: number;
  totalConversations: number;
  pendingAds: number;
  totalAnnouncements: number;
  totalMatches: number;
  totalMessages: number;
  totalPalavras: number;
}

interface RecentActivity {
  id: string;
  type: 'user_registered' | 'match_created' | 'alert_generated' | 'message_sent' | 'approval_pending';
  description: string;
  timestamp: string;
  icon: any;
  color: string;
}

export default function AdminDashboard() {
  const supabase = createClient();
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminData, setAdminData] = useState<any>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    pendingApprovals: 0,
    pendingAlerts: 0,
    totalConversations: 0,
    pendingAds: 0,
    totalAnnouncements: 0,
    totalMatches: 0,
    totalMessages: 0,
    totalPalavras: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [systemStatus] = useState({
    database: 'online',
    auth: 'online',
    storage: 'online',
    functions: 'online'
  });

  useEffect(() => {
    if (TEST_MODE) {
      setIsAdmin(true);
      setLoading(false);
      loadStats();
      return;
    }
    // Wait for auth to finish loading before checking access
    if (authLoading) return;
    checkAdminAccess();
  }, [user, authLoading]);

  const checkAdminAccess = async () => {
    if (!user) {
      router.push('/admin');
      return;
    }

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (!adminUser) {
      router.push('/dashboard');
      return;
    }

    setAdminData(adminUser);
    setIsAdmin(true);
    await loadStats();
    setLoading(false);
  };

  const loadStats = async () => {
    try {
      const [users, activeUsers, pendingApprovals, alerts, conversations, ads, announcements, matches, messages, palavras] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('user_approval_status').select('user_id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('alerts').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('conversations').select('id', { count: 'exact', head: true }),
        supabase.from('advertisements').select('id', { count: 'exact', head: true }).eq('is_approved', false),
        supabase.from('announcements').select('id', { count: 'exact', head: true }),
        supabase.from('matches').select('id', { count: 'exact', head: true }),
        supabase.from('messages').select('id', { count: 'exact', head: true }),
        supabase.from('content_palavras').select('id', { count: 'exact', head: true })
      ]);

      setStats({
        totalUsers: users.count || 0,
        activeUsers: activeUsers.count || 0,
        pendingApprovals: pendingApprovals.count || 0,
        pendingAlerts: alerts.count || 0,
        totalConversations: conversations.count || 0,
        pendingAds: ads.count || 0,
        totalAnnouncements: announcements.count || 0,
        totalMatches: matches.count || 0,
        totalMessages: messages.count || 0,
        totalPalavras: palavras.count || 0
      });
    } catch (err) {
      console.error('Erro ao carregar estatísticas:', err);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setTimeout(() => setRefreshing(false), 500);
  };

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

  if (!isAdmin) {
    return null;
  }

  const quickActions = [
    { title: 'Aprovar Usuários', icon: UserCheck, color: 'green', path: '/admin/user-approval', count: stats.pendingApprovals, urgent: stats.pendingApprovals > 0 },
    { title: 'Ver Alertas', icon: AlertTriangle, color: 'red', path: '/admin/alerts', count: stats.pendingAlerts, urgent: stats.pendingAlerts > 0 },
    { title: 'Aprovar Anúncios', icon: Image, color: 'pink', path: '/admin/advertisements', count: stats.pendingAds, urgent: stats.pendingAds > 0 },
    { title: 'Ver Analytics', icon: BarChart3, color: 'teal', path: '/admin/analytics' },
  ];

  const adminModules = [
    { title: 'Usuários', description: 'Gerenciar usuários', icon: Users, color: 'blue', path: '/admin/users', count: stats.totalUsers },
    { title: 'Aprovações', description: 'Aprovar novos cadastros', icon: UserCheck, color: 'amber', path: '/admin/user-approval', count: stats.pendingApprovals },
    { title: 'Alertas', description: 'Alertas de moderação', icon: AlertTriangle, color: 'red', path: '/admin/alerts', count: stats.pendingAlerts },
    { title: 'Rabinos', description: 'Gerenciar rabinos', icon: UserCog, color: 'teal', path: '/admin/rabbis' },
    { title: 'Conversas', description: 'Monitorar chats', icon: MessageCircle, color: 'green', path: '/admin/conversations', count: stats.totalConversations },
    { title: 'Moderação', description: 'Palavras bloqueadas', icon: Shield, color: 'purple', path: '/admin/moderation' },
    { title: 'Comunicados', description: 'Gerenciar anúncios', icon: Megaphone, color: 'orange', path: '/admin/announcements', count: stats.totalAnnouncements },
    { title: 'Publicidade', description: 'Aprovar ads', icon: Image, color: 'pink', path: '/admin/advertisements', count: stats.pendingAds },
    { title: 'Palavra do Rav', description: 'Conteúdo espiritual', icon: Book, color: 'indigo', path: '/admin/palavras', count: stats.totalPalavras },
    { title: 'Administradores', description: 'Gerenciar admins', icon: UserCog, color: 'gray', path: '/admin/administrators' },
    { title: 'Assinaturas', description: 'Pagamentos Asaas', icon: Zap, color: 'green', path: '/admin/subscriptions' },
    { title: 'Analytics', description: 'Estatísticas', icon: BarChart3, color: 'teal', path: '/admin/analytics' },
    { title: 'Configurações', description: 'Config. do sistema', icon: Settings, color: 'slate', path: '/admin/settings' },
    { title: 'Exportar Dados', description: 'Exportar dados', icon: Download, color: 'cyan', path: '/admin/export' },
    { title: 'Documentação', description: 'Docs técnicos', icon: Book, color: 'violet', path: '/admin/documentation' },
    { title: 'Fluxo de Dados', description: 'Arquitetura', icon: GitBranch, color: 'blue', path: '/admin/dataflow' },
    { title: 'Mapa do App', description: 'Visão completa', icon: Map, color: 'emerald', path: '/admin/app-map' }
  ];

  const siteMap = {
    public: [
      { name: 'Landing Page', path: '/' },
      { name: 'Autenticação', path: '/auth' },
      { name: 'Planos', path: '/plans' },
    ],
    user: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'Meu Perfil', path: '/profile' },
      { name: 'Buscar Perfis', path: '/browse' },
      { name: 'Matches', path: '/matches' },
      { name: 'Conversas', path: '/conversations' },
      { name: 'Configurações', path: '/settings' },
    ],
    admin: [
      { name: 'Login Admin', path: '/admin' },
      { name: 'Dashboard Admin', path: '/admin/dashboard' },
      { name: 'Gestão Usuários', path: '/admin/users' },
      { name: 'Alertas', path: '/admin/alerts' },
      { name: 'Analytics', path: '/admin/analytics' },
    ]
  };

  const colorClasses: Record<string, { bg: string; text: string; border: string; light: string }> = {
    red: { bg: 'bg-red-500', text: 'text-red-600', border: 'border-red-200', light: 'bg-red-50' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-200', light: 'bg-blue-50' },
    green: { bg: 'bg-green-500', text: 'text-green-600', border: 'border-green-200', light: 'bg-green-50' },
    purple: { bg: 'bg-purple-500', text: 'text-purple-600', border: 'border-purple-200', light: 'bg-purple-50' },
    orange: { bg: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-200', light: 'bg-orange-50' },
    pink: { bg: 'bg-pink-500', text: 'text-pink-600', border: 'border-pink-200', light: 'bg-pink-50' },
    indigo: { bg: 'bg-indigo-500', text: 'text-indigo-600', border: 'border-indigo-200', light: 'bg-indigo-50' },
    violet: { bg: 'bg-violet-500', text: 'text-violet-600', border: 'border-violet-200', light: 'bg-violet-50' },
    gray: { bg: 'bg-gray-500', text: 'text-gray-600', border: 'border-gray-200', light: 'bg-gray-50' },
    teal: { bg: 'bg-teal-500', text: 'text-teal-600', border: 'border-teal-200', light: 'bg-teal-50' },
    slate: { bg: 'bg-slate-500', text: 'text-slate-600', border: 'border-slate-200', light: 'bg-slate-50' },
    cyan: { bg: 'bg-cyan-500', text: 'text-cyan-600', border: 'border-cyan-200', light: 'bg-cyan-50' },
    amber: { bg: 'bg-amber-500', text: 'text-amber-600', border: 'border-amber-200', light: 'bg-amber-50' },
    emerald: { bg: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-200', light: 'bg-emerald-50' }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-blue-900">Kesher Admin</h1>
                <p className="text-xs text-gray-500">Painel Administrativo</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleRefresh}
                className={`p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition ${refreshing ? 'animate-spin' : ''}`}
                title="Atualizar dados"
              >
                <RefreshCw size={20} />
              </button>
              <div className="text-right hidden md:block">
                <div className="text-sm font-medium text-gray-900">{adminData?.email}</div>
                <div className="text-xs text-gray-500 capitalize">{adminData?.role?.replace('_', ' ')}</div>
              </div>
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                <Home size={18} />
                <span className="text-sm hidden sm:inline">App</span>
              </button>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 rounded-2xl p-6 mb-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-1">Bem-vindo ao Painel Administrativo</h2>
              <p className="text-blue-100">Gerencie todos os aspectos do sistema Kesher</p>
            </div>
            <div className="flex items-center gap-2 bg-white/20 rounded-lg px-4 py-2">
              <Calendar size={18} />
              <span className="text-sm">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions - Urgent Items */}
        {(stats.pendingApprovals > 0 || stats.pendingAlerts > 0 || stats.pendingAds > 0) && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-500" />
              Ações Urgentes
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.filter(a => a.urgent || !a.count).map((action) => {
                const colors = colorClasses[action.color];
                const Icon = action.icon;
                return (
                  <button
                    key={action.path}
                    onClick={() => router.push(action.path)}
                    className={`${colors.light} ${colors.border} border-2 rounded-xl p-4 hover:shadow-md transition group text-left`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`w-10 h-10 ${colors.bg} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      {action.count !== undefined && action.count > 0 && (
                        <span className={`${colors.bg} text-white text-sm font-bold px-3 py-1 rounded-full`}>
                          {action.count}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-gray-800">{action.title}</div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition mt-1" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-gray-600">Usuários</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</div>
            <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp size={12} />
              <span>{stats.activeUsers} ativos</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-pink-600" />
              </div>
              <span className="text-sm text-gray-600">Matches</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalMatches.toLocaleString()}</div>
            <div className="text-xs text-pink-600 flex items-center gap-1 mt-1">
              <Zap size={12} />
              <span>Conexões criadas</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-sm text-gray-600">Mensagens</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalMessages.toLocaleString()}</div>
            <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <Activity size={12} />
              <span>{stats.totalConversations} conversas</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-sm text-gray-600">Pendentes</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.pendingApprovals}</div>
            <div className="text-xs text-amber-600 flex items-center gap-1 mt-1">
              <UserCheck size={12} />
              <span>Aguardando aprovação</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <span className="text-sm text-gray-600">Alertas</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats.pendingAlerts}</div>
            <div className="text-xs text-red-600 flex items-center gap-1 mt-1">
              <Shield size={12} />
              <span>Requerem atenção</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Atividades Recentes
                </h3>
                <button className="text-sm text-blue-600 hover:text-blue-700">Ver todas</button>
              </div>
              <div className="space-y-4">
                {recentActivities.map((activity) => {
                  const Icon = activity.icon;
                  const colors = colorClasses[activity.color];
                  return (
                    <div key={activity.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition">
                      <div className={`w-10 h-10 ${colors.light} rounded-full flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${colors.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800">{activity.description}</p>
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* System Status & Site Map */}
          <div className="space-y-6">
            {/* System Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <Server className="w-5 h-5 text-green-600" />
                Status do Sistema
              </h3>
              <div className="space-y-3">
                {Object.entries(systemStatus).map(([key, status]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 capitalize">{key}</span>
                    <div className="flex items-center gap-2">
                      {status === 'online' ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-600">Online</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-600">Offline</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Site Map */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Map className="w-5 h-5 text-emerald-600" />
                  Mapa do Site
                </h3>
                <button
                  onClick={() => router.push('/admin/app-map')}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Ver completo
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase">Público</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {siteMap.public.map(route => (
                      <span key={route.path} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded">
                        {route.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase">Usuário</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {siteMap.user.map(route => (
                      <span key={route.path} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        {route.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-semibold text-gray-500 uppercase">Admin</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {siteMap.admin.map(route => (
                      <span key={route.path} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                        {route.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Modules Grid */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Módulos Administrativos</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {adminModules.map((module) => {
              const colors = colorClasses[module.color];
              const Icon = module.icon;

              return (
                <button
                  key={module.path}
                  onClick={() => router.push(module.path)}
                  className={`bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition border ${colors.border} text-left relative group`}
                >
                  {module.count !== undefined && module.count > 0 && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {module.count}
                    </div>
                  )}
                  <div className={`w-10 h-10 ${colors.light} rounded-lg flex items-center justify-center mb-3 group-hover:scale-105 transition`}>
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm">{module.title}</h4>
                  <p className="text-xs text-gray-500">{module.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Stats Bar */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 text-white">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <div className="text-xs text-gray-400">Usuários</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.totalMatches}</div>
              <div className="text-xs text-gray-400">Matches</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.totalMessages}</div>
              <div className="text-xs text-gray-400">Mensagens</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.totalConversations}</div>
              <div className="text-xs text-gray-400">Conversas</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.totalAnnouncements}</div>
              <div className="text-xs text-gray-400">Comunicados</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.totalPalavras}</div>
              <div className="text-xs text-gray-400">Palavras do Rav</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
