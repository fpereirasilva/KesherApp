"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Heart, Bell, Sparkles, Book } from 'lucide-react';
import { FeedSection } from '@/components/FeedSection';

export default function DashboardPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(TEST_MODE ? { full_name: 'Usuário de Teste', subscription_plan: 'shidduch', profile_completed: true, questionnaire_completed: true, photo_url: null } : null);
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setProfile(data);
    } catch (err) {
      console.error('Erro ao carregar perfil:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-full">
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 rounded-xl p-5 mb-6 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-yellow-300" />
            <div>
              <h2 className="text-xl font-bold">Shalom, {profile?.full_name?.split(' ')[0]}!</h2>
              <p className="text-blue-100 text-sm">Bem-vindo ao seu espaço de conexões</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Feed Central */}
          <div className="lg:col-span-2">
            {/* Alerta Questionário */}
            {!profile?.questionnaire_completed && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bell className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-800">Complete seu questionário</h3>
                    <p className="text-sm text-amber-700 mb-3">
                      Para receber matches personalizados, complete o questionário de compatibilidade.
                    </p>
                    <button
                      onClick={() => router.push('/questionnaire')}
                      className="px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition text-sm"
                    >
                      Completar Agora
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Feed */}
            <FeedSection
              showCreatePost={true}
              userProfile={profile ? { full_name: profile.full_name, photo_url: profile.photo_url } : undefined}
            />
          </div>

          {/* Sidebar Direita */}
          <div className="lg:col-span-1 space-y-4">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="h-20 bg-gradient-to-r from-blue-500 to-purple-500"></div>
              <div className="px-4 pb-4 -mt-8">
                <button onClick={() => router.push('/profile')} className="block">
                  {profile?.photo_url ? (
                    <img src={profile.photo_url} alt="" className="w-16 h-16 rounded-full border-4 border-white shadow object-cover bg-white" />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full border-4 border-white shadow flex items-center justify-center text-2xl font-bold text-white">
                      {profile?.full_name?.charAt(0) || 'U'}
                    </div>
                  )}
                </button>
                <h3 className="font-bold text-gray-800 mt-2">{profile?.full_name}</h3>
                <p className="text-sm text-gray-500">Ver seu perfil</p>
              </div>
            </div>

            {/* Seu Plano */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                Seu Plano
              </h3>
              <div className="p-3 bg-blue-50 rounded-lg mb-3">
                <div className="font-semibold text-blue-700">
                  {profile?.subscription_plan === 'shidduch' ? 'Shidduch Consciente' : 'Conexão Aberta'}
                </div>
                <div className="text-xs text-blue-600">
                  {profile?.subscription_plan === 'shidduch'
                    ? 'Até 5 matches/dia com supervisão'
                    : 'Matches e mensagens ilimitadas'}
                </div>
              </div>
              <button
                onClick={() => router.push('/settings')}
                className="w-full py-2 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition text-sm"
              >
                Gerenciar Plano
              </button>
            </div>

            {/* Status */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3">Status da Conta</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Perfil</span>
                  <span className={`font-medium ${profile?.profile_completed ? 'text-green-600' : 'text-amber-600'}`}>
                    {profile?.profile_completed ? 'Completo' : 'Incompleto'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Questionário</span>
                  <span className={`font-medium ${profile?.questionnaire_completed ? 'text-green-600' : 'text-amber-600'}`}>
                    {profile?.questionnaire_completed ? 'Completo' : 'Pendente'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-gray-600">Verificação</span>
                  <span className={`font-medium ${profile?.is_verified ? 'text-green-600' : 'text-gray-500'}`}>
                    {profile?.is_verified ? 'Verificado' : 'Não verificado'}
                  </span>
                </div>
              </div>
            </div>

            {/* Sugestões */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3">Sugestões para Você</h3>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/browse')}
                  className="w-full p-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg font-medium hover:shadow-lg transition text-sm text-left"
                >
                  <div className="flex items-center gap-2">
                    <Heart size={18} />
                    <span>Encontre seu bashert</span>
                  </div>
                  <p className="text-xs text-pink-100 mt-1">Explore perfis compatíveis</p>
                </button>
                <button
                  onClick={() => router.push('/palavra-do-rav')}
                  className="w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-sm text-left"
                >
                  <div className="flex items-center gap-2 text-gray-800">
                    <Book size={18} className="text-teal-600" />
                    <span className="font-medium">Palavra do Rav</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Conteúdo espiritual diário</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
