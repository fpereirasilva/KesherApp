"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { RabbiLocationSelector } from '@/components/RabbiLocationSelector';

export default function ProfileSetupPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: 'male',
    city: '',
    state: '',
    nationality: 'Brasileira',
    subscription_plan: 'shidduch',
    knows_rabbi: false,
    rabbi_id: '',
  });

  useEffect(() => {
    checkIfAdminAndCreateProfile();
  }, []);

  const checkIfAdminAndCreateProfile = async () => {
    if (!user) return;

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (adminUser) {
      await createAdminProfile();
    }
  };

  const createAdminProfile = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: user.id,
          full_name: 'Administrador',
          age: 30,
          gender: 'male',
          city: 'Sao Paulo',
          state: 'SP',
          country: 'Brasil',
          nationality: 'Brasileiro(a)',
          subscription_plan: 'shidduch',
          profile_completed: true,
          questionnaire_completed: true,
          is_active: true,
        });

      if (profileError) throw profileError;

      await supabase.rpc('mark_admin_profile_complete', { p_user_id: user.id });

      setLoading(false);
      router.push('/dashboard');
    } catch (err) {
      console.error('Erro ao criar perfil admin:', err);
      setError('Erro ao criar perfil de administrador');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!user) throw new Error('Usuario nao autenticado');

      if (formData.knows_rabbi && !formData.rabbi_id) {
        throw new Error('Por favor, selecione um rabino ou desmarque a opcao');
      }

      const profileData: Record<string, unknown> = {
        user_id: user.id,
        full_name: formData.full_name,
        age: parseInt(formData.age),
        gender: formData.gender as 'male' | 'female',
        city: formData.city,
        state: formData.state,
        country: 'Brasil',
        nationality: formData.nationality,
        subscription_plan: formData.subscription_plan as 'shidduch' | 'conexao',
        profile_completed: true,
        questionnaire_completed: false,
        knows_rabbi: formData.knows_rabbi,
      };

      if (formData.knows_rabbi && formData.rabbi_id) {
        profileData.rabbi_id = formData.rabbi_id;
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .insert(profileData);

      if (profileError) throw profileError;

      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Complete seu Perfil</h1>
          <p className="text-gray-600 mb-8">Vamos começar com algumas informações básicas</p>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idade *
                </label>
                <input
                  type="number"
                  required
                  min="18"
                  max="120"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gênero *
                </label>
                <select
                  required
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cidade *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado *
                </label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nacionalidade *
              </label>
              <input
                type="text"
                required
                value={formData.nationality}
                onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Selecione seu Rabino</h3>
              <p className="text-sm text-gray-600 mb-6">
                Indicar seu rabino ajuda na aprovação do seu cadastro e fortalece os laços com sua comunidade.
                Use sua localização GPS para encontrar rabinos próximos a você!
              </p>

              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.knows_rabbi}
                    onChange={(e) => setFormData({ ...formData, knows_rabbi: e.target.checked, rabbi_id: e.target.checked ? formData.rabbi_id : '' })}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-gray-700 font-medium">Sim, quero indicar meu rabino</span>
                </label>

                {formData.knows_rabbi && (
                  <div className="mt-4">
                    <RabbiLocationSelector
                      selectedRabbiId={formData.rabbi_id}
                      onSelect={(rabbiId) => setFormData({ ...formData, rabbi_id: rabbiId })}
                      required={formData.knows_rabbi}
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plano de Assinatura *
              </label>
              <div className="space-y-4">
                <label className="flex items-start gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
                  <input
                    type="radio"
                    name="plan"
                    value="shidduch"
                    checked={formData.subscription_plan === 'shidduch'}
                    onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value })}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-semibold text-gray-800">Shidduch Consciente - R$ 36/mês</div>
                    <div className="text-sm text-gray-600">Até 5 matches por dia, conversa apenas com matches mútuos</div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
                  <input
                    type="radio"
                    name="plan"
                    value="conexao"
                    checked={formData.subscription_plan === 'conexao'}
                    onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value })}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-semibold text-gray-800">Conexão Aberta - R$ 72/mês</div>
                    <div className="text-sm text-gray-600">Matches ilimitados, mensagens sem match mútuo, acompanhamento do Casamento Inteiro</div>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Continuar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
