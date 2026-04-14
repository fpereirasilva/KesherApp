"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Users, MessageCircle, Heart, TrendingUp, Calendar } from 'lucide-react';

interface Analytics {
  totalUsers: number;
  activeUsers: number;
  maleUsers: number;
  femaleUsers: number;
  totalMatches: number;
  mutualMatches: number;
  totalConversations: number;
  totalMessages: number;
  shidduchPlans: number;
  conexaoPlans: number;
  verifiedUsers: number;
  completedQuestionnaires: number;
  newUsersThisMonth: number;
  newUsersLastMonth: number;
}

export default function AnalyticsDashboard() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadAnalytics();
  }, []);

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

    if (!adminUser || (!adminUser.permissions?.can_view_analytics && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadAnalytics = async () => {
    setLoading(true);

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

    const [
      totalUsers,
      activeUsers,
      maleUsers,
      femaleUsers,
      totalMatches,
      mutualMatches,
      totalConversations,
      totalMessages,
      shidduchPlans,
      conexaoPlans,
      verifiedUsers,
      completedQuestionnaires,
      newUsersThisMonth,
      newUsersLastMonth
    ] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('gender', 'male'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('gender', 'female'),
      supabase.from('matches').select('id', { count: 'exact', head: true }),
      supabase.from('matches').select('id', { count: 'exact', head: true }).eq('is_mutual', true),
      supabase.from('conversations').select('id', { count: 'exact', head: true }),
      supabase.from('messages').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('subscription_plan', 'shidduch'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('subscription_plan', 'conexao'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_verified', true),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('questionnaire_completed', true),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', thisMonthStart),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', lastMonthStart).lt('created_at', thisMonthStart)
    ]);

    setAnalytics({
      totalUsers: totalUsers.count || 0,
      activeUsers: activeUsers.count || 0,
      maleUsers: maleUsers.count || 0,
      femaleUsers: femaleUsers.count || 0,
      totalMatches: totalMatches.count || 0,
      mutualMatches: mutualMatches.count || 0,
      totalConversations: totalConversations.count || 0,
      totalMessages: totalMessages.count || 0,
      shidduchPlans: shidduchPlans.count || 0,
      conexaoPlans: conexaoPlans.count || 0,
      verifiedUsers: verifiedUsers.count || 0,
      completedQuestionnaires: completedQuestionnaires.count || 0,
      newUsersThisMonth: newUsersThisMonth.count || 0,
      newUsersLastMonth: newUsersLastMonth.count || 0
    });

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <TrendingUp className="w-12 h-12 text-gray-400 animate-pulse" />
      </div>
    );
  }

  if (!analytics) return null;

  const growthRate = analytics.newUsersLastMonth > 0
    ? ((analytics.newUsersThisMonth - analytics.newUsersLastMonth) / analytics.newUsersLastMonth * 100).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-600" />
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{analytics.totalUsers}</div>
            <div className="text-sm text-gray-600">Usuários Cadastrados</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-green-600" />
              <span className="text-sm text-gray-500">Ativos</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{analytics.activeUsers}</div>
            <div className="text-sm text-gray-600">Usuários Ativos</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Heart className="w-8 h-8 text-red-600" />
              <span className="text-sm text-gray-500">Matches</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{analytics.mutualMatches}</div>
            <div className="text-sm text-gray-600">Matches Mútuos</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <MessageCircle className="w-8 h-8 text-purple-600" />
              <span className="text-sm text-gray-500">Conversas</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{analytics.totalConversations}</div>
            <div className="text-sm text-gray-600">Conversas Ativas</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribuição por Gênero</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Masculino</span>
                  <span className="text-sm font-medium text-gray-800">{analytics.maleUsers}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(analytics.maleUsers / analytics.totalUsers * 100).toFixed(0)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Feminino</span>
                  <span className="text-sm font-medium text-gray-800">{analytics.femaleUsers}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-pink-600 h-2 rounded-full"
                    style={{ width: `${(analytics.femaleUsers / analytics.totalUsers * 100).toFixed(0)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Planos de Assinatura</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Shidduch Consciente</span>
                  <span className="text-sm font-medium text-gray-800">{analytics.shidduchPlans}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(analytics.shidduchPlans / analytics.totalUsers * 100).toFixed(0)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Conexão Aberta</span>
                  <span className="text-sm font-medium text-gray-800">{analytics.conexaoPlans}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${(analytics.conexaoPlans / analytics.totalUsers * 100).toFixed(0)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-800">Crescimento</h3>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-1">
              {growthRate}%
            </div>
            <div className="text-sm text-gray-600">
              {analytics.newUsersThisMonth} novos este mês
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-600 mb-2">Usuários Verificados</div>
            <div className="text-3xl font-bold text-gray-800 mb-1">{analytics.verifiedUsers}</div>
            <div className="text-sm text-gray-500">
              {((analytics.verifiedUsers / analytics.totalUsers) * 100).toFixed(1)}% do total
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-600 mb-2">Questionários Completos</div>
            <div className="text-3xl font-bold text-gray-800 mb-1">{analytics.completedQuestionnaires}</div>
            <div className="text-sm text-gray-500">
              {((analytics.completedQuestionnaires / analytics.totalUsers) * 100).toFixed(1)}% do total
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
