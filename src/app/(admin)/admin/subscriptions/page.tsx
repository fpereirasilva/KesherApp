"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft, CreditCard, Search, RefreshCw, XCircle, CheckCircle,
  Clock, AlertTriangle, DollarSign, Calendar, User, Filter,
  TrendingUp, Wallet, Receipt, ExternalLink, BarChart3, PieChart,
  ArrowUpRight, ArrowDownRight, Banknote, QrCode, FileText
} from 'lucide-react';

interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  asaas_subscription_id: string | null;
  asaas_customer_id: string | null;
  status: 'pending' | 'active' | 'cancelled' | 'expired';
  billing_type: string;
  billing_cycle: string;
  started_at: string;
  expires_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    email: string;
  };
}

interface Payment {
  id: string;
  subscription_id: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  billing_type: string;
  paid_at: string | null;
  created_at: string;
  user_name?: string;
}

const MOCK_SUBSCRIPTIONS: Subscription[] = [
  {
    id: '1',
    user_id: 'user-1',
    plan_id: 'shidduch',
    asaas_subscription_id: 'sub_123',
    asaas_customer_id: 'cus_123',
    status: 'active',
    billing_type: 'PIX',
    billing_cycle: 'monthly',
    started_at: '2026-01-15T00:00:00Z',
    expires_at: '2026-04-15T00:00:00Z',
    cancelled_at: null,
    created_at: '2026-01-15T00:00:00Z',
    profiles: { full_name: 'Sarah Cohen', email: 'sarah@example.com' }
  },
  {
    id: '2',
    user_id: 'user-2',
    plan_id: 'conexao',
    asaas_subscription_id: 'sub_456',
    asaas_customer_id: 'cus_456',
    status: 'active',
    billing_type: 'CREDIT_CARD',
    billing_cycle: 'annual',
    started_at: '2026-01-10T00:00:00Z',
    expires_at: '2027-01-10T00:00:00Z',
    cancelled_at: null,
    created_at: '2026-01-10T00:00:00Z',
    profiles: { full_name: 'David Levi', email: 'david@example.com' }
  },
  {
    id: '3',
    user_id: 'user-3',
    plan_id: 'shidduch',
    asaas_subscription_id: null,
    asaas_customer_id: null,
    status: 'pending',
    billing_type: 'BOLETO',
    billing_cycle: 'monthly',
    started_at: '2026-03-20T00:00:00Z',
    expires_at: null,
    cancelled_at: null,
    created_at: '2026-03-20T00:00:00Z',
    profiles: { full_name: 'Rachel Ben', email: 'rachel@example.com' }
  },
  {
    id: '4',
    user_id: 'user-4',
    plan_id: 'conexao',
    asaas_subscription_id: 'sub_789',
    asaas_customer_id: 'cus_789',
    status: 'active',
    billing_type: 'PIX',
    billing_cycle: 'monthly',
    started_at: '2026-02-01T00:00:00Z',
    expires_at: '2026-04-01T00:00:00Z',
    cancelled_at: null,
    created_at: '2026-02-01T00:00:00Z',
    profiles: { full_name: 'Miriam Goldstein', email: 'miriam@example.com' }
  },
  {
    id: '5',
    user_id: 'user-5',
    plan_id: 'shidduch',
    asaas_subscription_id: 'sub_101',
    asaas_customer_id: 'cus_101',
    status: 'active',
    billing_type: 'CREDIT_CARD',
    billing_cycle: 'annual',
    started_at: '2026-03-01T00:00:00Z',
    expires_at: '2027-03-01T00:00:00Z',
    cancelled_at: null,
    created_at: '2026-03-01T00:00:00Z',
    profiles: { full_name: 'Yosef Stern', email: 'yosef@example.com' }
  }
];

const MOCK_PAYMENTS: Payment[] = [
  { id: 'pay1', subscription_id: '1', amount: 36, status: 'paid', billing_type: 'PIX', paid_at: '2026-03-15T10:30:00Z', created_at: '2026-03-15T10:00:00Z', user_name: 'Sarah Cohen' },
  { id: 'pay2', subscription_id: '2', amount: 720, status: 'paid', billing_type: 'CREDIT_CARD', paid_at: '2026-01-10T14:00:00Z', created_at: '2026-01-10T14:00:00Z', user_name: 'David Levi' },
  { id: 'pay3', subscription_id: '3', amount: 36, status: 'pending', billing_type: 'BOLETO', paid_at: null, created_at: '2026-03-20T09:00:00Z', user_name: 'Rachel Ben' },
  { id: 'pay4', subscription_id: '4', amount: 72, status: 'paid', billing_type: 'PIX', paid_at: '2026-03-01T16:45:00Z', created_at: '2026-03-01T16:30:00Z', user_name: 'Miriam Goldstein' },
  { id: 'pay5', subscription_id: '5', amount: 360, status: 'paid', billing_type: 'CREDIT_CARD', paid_at: '2026-03-01T11:00:00Z', created_at: '2026-03-01T11:00:00Z', user_name: 'Yosef Stern' },
];

export default function SubscriptionsManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(TEST_MODE ? MOCK_SUBSCRIPTIONS : []);
  const [recentPayments, setRecentPayments] = useState<Payment[]>(TEST_MODE ? MOCK_PAYMENTS : []);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPlan, setFilterPlan] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'subscriptions' | 'payments' | 'analytics'>('subscriptions');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    cancelled: 0,
    mrrShidduch: 0,
    mrrConexao: 0,
    arr: 0,
    revenueThisMonth: 0,
    pendingPayments: 0,
    churnRate: 0,
    avgTicket: 0,
    paymentsByType: { pix: 0, boleto: 0, credit_card: 0 }
  });

  useEffect(() => {
    if (TEST_MODE) {
      calculateStats(MOCK_SUBSCRIPTIONS);
      return;
    }
    checkAccess();
  }, [user]);

  useEffect(() => {
    if (!TEST_MODE) {
      loadSubscriptions();
    }
  }, [filterStatus, filterPlan]);

  const checkAccess = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (!adminUser || (!adminUser.permissions?.can_manage_subscriptions && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }

    await loadSubscriptions();
  };

  const loadSubscriptions = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('user_subscriptions')
        .select(`
          *,
          profiles:user_id (full_name, email)
        `)
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      if (filterPlan !== 'all') {
        query = query.eq('plan_id', filterPlan);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao carregar assinaturas:', error);
        setSubscriptions([]);
      } else {
        setSubscriptions(data || []);
        calculateStats(data || []);
      }
    } catch (err) {
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (subs: Subscription[]) => {
    const active = subs.filter(s => s.status === 'active');
    const cancelled = subs.filter(s => s.status === 'cancelled');
    const pending = subs.filter(s => s.status === 'pending');
    const shidduchActive = active.filter(s => s.plan_id === 'shidduch');
    const conexaoActive = active.filter(s => s.plan_id === 'conexao');

    // Calcular MRR considerando ciclo mensal/anual
    const mrrShidduch = shidduchActive.reduce((sum, s) => {
      return sum + (s.billing_cycle === 'annual' ? 360 / 12 : 36);
    }, 0);

    const mrrConexao = conexaoActive.reduce((sum, s) => {
      return sum + (s.billing_cycle === 'annual' ? 720 / 12 : 72);
    }, 0);

    const totalMrr = mrrShidduch + mrrConexao;
    const arr = totalMrr * 12;

    // Revenue this month (from paid payments)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const paymentsThisMonth = recentPayments.filter(p => {
      if (!p.paid_at) return false;
      const paidDate = new Date(p.paid_at);
      return paidDate.getMonth() === currentMonth && paidDate.getFullYear() === currentYear;
    });
    const revenueThisMonth = paymentsThisMonth.reduce((sum, p) => sum + p.amount, 0);

    // Pending payments value
    const pendingPaymentsValue = recentPayments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);

    // Churn rate (cancelled / total * 100)
    const churnRate = subs.length > 0 ? (cancelled.length / subs.length) * 100 : 0;

    // Average ticket
    const paidPayments = recentPayments.filter(p => p.status === 'paid');
    const avgTicket = paidPayments.length > 0
      ? paidPayments.reduce((sum, p) => sum + p.amount, 0) / paidPayments.length
      : 0;

    // Payments by type
    const paymentsByType = {
      pix: active.filter(s => s.billing_type === 'PIX').length,
      boleto: active.filter(s => s.billing_type === 'BOLETO').length,
      credit_card: active.filter(s => s.billing_type === 'CREDIT_CARD').length
    };

    setStats({
      total: subs.length,
      active: active.length,
      pending: pending.length,
      cancelled: cancelled.length,
      mrrShidduch,
      mrrConexao,
      arr,
      revenueThisMonth,
      pendingPayments: pendingPaymentsValue,
      churnRate,
      avgTicket,
      paymentsByType
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSubscriptions();
    setTimeout(() => setRefreshing(false), 500);
  };

  const cancelSubscription = async (subscriptionId: string) => {
    if (!confirm('Tem certeza que deseja cancelar esta assinatura?')) return;

    try {
      await supabase
        .from('user_subscriptions')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString()
        })
        .eq('id', subscriptionId);

      await supabase.from('admin_activity_log').insert({
        admin_id: user?.id,
        action_type: 'subscription_cancelled',
        description: `Cancelou assinatura ${subscriptionId}`
      });

      loadSubscriptions();
    } catch (err) {
      console.error('Erro ao cancelar:', err);
      alert('Erro ao cancelar assinatura');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 flex items-center gap-1"><CheckCircle size={12} /> Ativa</span>;
      case 'pending':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 flex items-center gap-1"><Clock size={12} /> Pendente</span>;
      case 'cancelled':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 flex items-center gap-1"><XCircle size={12} /> Cancelada</span>;
      case 'expired':
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 flex items-center gap-1"><AlertTriangle size={12} /> Expirada</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  const getPlanBadge = (planId: string) => {
    return planId === 'conexao'
      ? <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">Conexão R$72</span>
      : <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">Shidduch R$36</span>;
  };

  const filteredSubscriptions = subscriptions.filter(sub => {
    if (!searchTerm) return true;
    const name = sub.profiles?.full_name?.toLowerCase() || '';
    const email = sub.profiles?.email?.toLowerCase() || '';
    return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Gestão de Assinaturas</h1>
                <p className="text-sm text-gray-500">Gerencie pagamentos e assinaturas do Asaas</p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              className={`flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition ${refreshing ? 'animate-spin' : ''}`}
            >
              <RefreshCw size={18} />
              Atualizar
            </button>
          </div>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* MRR Card */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 opacity-80" />
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">MRR</span>
            </div>
            <div className="text-3xl font-bold">R$ {(stats.mrrShidduch + stats.mrrConexao).toFixed(2)}</div>
            <div className="text-sm opacity-80">Receita Recorrente Mensal</div>
          </div>

          {/* ARR Card */}
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-8 h-8 opacity-80" />
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">ARR</span>
            </div>
            <div className="text-3xl font-bold">R$ {stats.arr.toFixed(2)}</div>
            <div className="text-sm opacity-80">Receita Recorrente Anual</div>
          </div>

          {/* Revenue This Month */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <Wallet className="w-8 h-8 opacity-80" />
              <span className="flex items-center text-xs bg-white/20 px-2 py-1 rounded-full">
                <ArrowUpRight size={12} className="mr-1" /> Março
              </span>
            </div>
            <div className="text-3xl font-bold">R$ {stats.revenueThisMonth.toFixed(2)}</div>
            <div className="text-sm opacity-80">Receita Este Mês</div>
          </div>

          {/* Pending Payments */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 opacity-80" />
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Pendente</span>
            </div>
            <div className="text-3xl font-bold">R$ {stats.pendingPayments.toFixed(2)}</div>
            <div className="text-sm opacity-80">Aguardando Pagamento</div>
          </div>
        </div>

        {/* Stats Cards Row 2 */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-green-200 p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <div className="text-xs text-gray-500">Ativas</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-yellow-200 p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-xs text-gray-500">Pendentes</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-xs text-gray-500">Canceladas</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-blue-200 p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">R${stats.mrrShidduch.toFixed(0)}</div>
            <div className="text-xs text-gray-500">MRR Shidduch</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-purple-200 p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">R${stats.mrrConexao.toFixed(0)}</div>
            <div className="text-xs text-gray-500">MRR Conexão</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-cyan-200 p-4 text-center">
            <div className="text-2xl font-bold text-cyan-600">R${stats.avgTicket.toFixed(0)}</div>
            <div className="text-xs text-gray-500">Ticket Médio</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-rose-200 p-4 text-center">
            <div className="text-2xl font-bold text-rose-600">{stats.churnRate.toFixed(1)}%</div>
            <div className="text-xs text-gray-500">Churn</div>
          </div>
        </div>

        {/* Payment Methods Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <QrCode className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.paymentsByType.pix}</div>
              <div className="text-sm text-gray-500">Pagamentos PIX</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.paymentsByType.credit_card}</div>
              <div className="text-sm text-gray-500">Cartão de Crédito</div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.paymentsByType.boleto}</div>
              <div className="text-sm text-gray-500">Boleto Bancário</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('subscriptions')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'subscriptions'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <CreditCard className="w-4 h-4 inline mr-2" />
                Assinaturas
              </button>
              <button
                onClick={() => setActiveTab('payments')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'payments'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Receipt className="w-4 h-4 inline mr-2" />
                Pagamentos Recentes
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'analytics'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <BarChart3 className="w-4 h-4 inline mr-2" />
                Analytics
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'subscriptions' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[250px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Buscar por nome ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativas</option>
                  <option value="pending">Pendentes</option>
                  <option value="cancelled">Canceladas</option>
                  <option value="expired">Expiradas</option>
                </select>

                <select
                  value={filterPlan}
                  onChange={(e) => setFilterPlan(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">Todos os Planos</option>
                  <option value="shidduch">Shidduch (R$36)</option>
                  <option value="conexao">Conexão (R$72)</option>
                </select>
              </div>
            </div>

            {/* Subscriptions Table */}
            {loading ? (
              <div className="text-center py-12">
                <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-600">Carregando assinaturas...</p>
              </div>
            ) : filteredSubscriptions.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl">
                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Nenhuma assinatura encontrada</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plano</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ciclo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pagamento</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Início</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredSubscriptions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                              <User size={16} className="text-gray-500" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {sub.profiles?.full_name || 'N/A'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {sub.profiles?.email || sub.user_id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">{getPlanBadge(sub.plan_id)}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            sub.billing_cycle === 'annual'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {sub.billing_cycle === 'annual' ? 'Anual' : 'Mensal'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{sub.billing_type || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(sub.status)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar size={14} />
                            {new Date(sub.started_at).toLocaleDateString('pt-BR')}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {sub.status === 'active' && (
                            <button
                              onClick={() => cancelSubscription(sub.id)}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Cancelar
                            </button>
                          )}
                          {sub.asaas_subscription_id && (
                            <a
                              href={`https://www.asaas.com/subscriptions/${sub.asaas_subscription_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-3 text-blue-600 hover:text-blue-800 text-sm"
                            >
                              Ver no Asaas
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Últimos Pagamentos</h3>
              <p className="text-sm text-gray-500">Histórico de transações recentes</p>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">{payment.user_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-gray-900">R$ {payment.amount.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        payment.billing_type === 'PIX' ? 'bg-green-100 text-green-800' :
                        payment.billing_type === 'CREDIT_CARD' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {payment.billing_type === 'CREDIT_CARD' ? 'Cartão' : payment.billing_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 w-fit ${
                        payment.status === 'paid' ? 'bg-green-100 text-green-800' :
                        payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {payment.status === 'paid' && <CheckCircle size={12} />}
                        {payment.status === 'pending' && <Clock size={12} />}
                        {payment.status === 'failed' && <XCircle size={12} />}
                        {payment.status === 'paid' ? 'Pago' :
                         payment.status === 'pending' ? 'Pendente' :
                         payment.status === 'failed' ? 'Falhou' : payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {payment.paid_at
                          ? new Date(payment.paid_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : new Date(payment.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                        }
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Revenue Breakdown */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Distribuição de Receita por Plano</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Shidduch Consciente</span>
                    <span className="text-sm font-bold text-blue-600">R$ {stats.mrrShidduch.toFixed(2)}/mês</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${(stats.mrrShidduch / (stats.mrrShidduch + stats.mrrConexao || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Conexão Aberta</span>
                    <span className="text-sm font-bold text-purple-600">R$ {stats.mrrConexao.toFixed(2)}/mês</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-purple-600 h-3 rounded-full transition-all"
                      style={{ width: `${(stats.mrrConexao / (stats.mrrShidduch + stats.mrrConexao || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Taxa de Conversão</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {stats.total > 0 ? ((stats.active / stats.total) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">Assinaturas ativas / total</div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Banknote className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">LTV Estimado</div>
                    <div className="text-2xl font-bold text-gray-900">
                      R$ {(stats.avgTicket * 12).toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">Ticket médio × 12 meses</div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <PieChart className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Mix Anual/Mensal</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {subscriptions.filter(s => s.billing_cycle === 'annual' && s.status === 'active').length} / {subscriptions.filter(s => s.billing_cycle === 'monthly' && s.status === 'active').length}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">Assinaturas anuais vs mensais</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Ações Rápidas</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <a
                  href="https://www.asaas.com/customerList"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <User className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Ver Clientes</span>
                  <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                </a>
                <a
                  href="https://www.asaas.com/subscriptions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Assinaturas</span>
                  <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                </a>
                <a
                  href="https://www.asaas.com/payments"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <Receipt className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Cobranças</span>
                  <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                </a>
                <a
                  href="https://www.asaas.com/financialTransactions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <Wallet className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Extrato</span>
                  <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Integração Asaas</p>
              <p>Os pagamentos são processados pelo gateway Asaas. Para gerenciar cobranças, reembolsos e detalhes financeiros, acesse o <a href="https://www.asaas.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">painel do Asaas</a>.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
