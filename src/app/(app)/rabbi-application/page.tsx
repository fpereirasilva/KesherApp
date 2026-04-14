"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { UserCog, AlertCircle, CheckCircle } from 'lucide-react';

export default function RabbiApplicationPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    synagogue_name: '',
    city: '',
    state: '',
    country: 'Brasil',
    email: '',
    phone: '',
    application_reason: '',
  });

  useEffect(() => {
    checkExistingApplication();
  }, [user]);

  const checkExistingApplication = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('rabbis')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setExistingApplication(data);
      }
    } catch (err) {
      console.error('Erro ao verificar candidatura:', err);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!user) throw new Error('Usuário não autenticado');

      const { error: rabbiError } = await supabase
        .from('rabbis')
        .insert({
          user_id: user.id,
          full_name: formData.full_name,
          synagogue_name: formData.synagogue_name,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          email: formData.email,
          phone: formData.phone,
          application_reason: formData.application_reason,
          approval_status: 'pending',
          is_active: false,
          can_approve_users: false,
          can_manage_users: false,
        });

      if (rabbiError) throw rabbiError;

      await checkExistingApplication();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar candidatura');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verificando candidatura...</p>
        </div>
      </div>
    );
  }

  if (existingApplication) {
    const getStatusInfo = () => {
      switch (existingApplication.approval_status) {
        case 'pending':
          return {
            icon: AlertCircle,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50',
            borderColor: 'border-amber-500',
            title: 'Candidatura em Análise',
            message: 'Sua candidatura para se tornar rabino está sendo analisada pela equipe de administradores. Você receberá um email assim que houver uma decisão.',
          };
        case 'approved':
          return {
            icon: CheckCircle,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            borderColor: 'border-green-500',
            title: 'Candidatura Aprovada',
            message: 'Parabéns! Sua candidatura foi aprovada. Agora você tem acesso ao painel de gestão de rabinos.',
          };
        case 'rejected':
          return {
            icon: AlertCircle,
            color: 'text-red-600',
            bgColor: 'bg-red-50',
            borderColor: 'border-red-500',
            title: 'Candidatura Recusada',
            message: 'Infelizmente sua candidatura não foi aprovada. Entre em contato com nossa equipe para mais informações.',
          };
        default:
          return {
            icon: AlertCircle,
            color: 'text-gray-600',
            bgColor: 'bg-gray-50',
            borderColor: 'border-gray-500',
            title: 'Status Desconhecido',
            message: 'Status da candidatura não pode ser determinado.',
          };
      }
    };

    const status = getStatusInfo();
    const StatusIcon = status.icon;

    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white py-12 px-4">
        <div className="max-w-2xl mx-auto">

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className={`${status.bgColor} border-l-4 ${status.borderColor} p-6 rounded-lg`}>
              <div className="flex items-center gap-4 mb-4">
                <StatusIcon className={`w-12 h-12 ${status.color}`} />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{status.title}</h2>
                </div>
              </div>
              <p className="text-gray-700">{status.message}</p>
            </div>

            <div className="mt-6 bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Informações da Candidatura</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Nome:</span> {existingApplication.full_name}</p>
                <p><span className="font-medium">Sinagoga:</span> {existingApplication.synagogue_name}</p>
                <p><span className="font-medium">Localização:</span> {existingApplication.city}, {existingApplication.state}</p>
                <p><span className="font-medium">Email:</span> {existingApplication.email}</p>
                <p><span className="font-medium">Telefone:</span> {existingApplication.phone}</p>
                <p><span className="font-medium">Data da Candidatura:</span> {new Date(existingApplication.created_at).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>

            {existingApplication.approval_status === 'approved' && (
              <button
                onClick={() => router.push('/rabbi/dashboard')}
                className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all"
              >
                Acessar Painel do Rabino
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
              <UserCog className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-900">Candidatura a Rabino</h1>
              <p className="text-gray-600">Preencha as informações para se candidatar</p>
            </div>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Sobre o papel de Rabino</h3>
            <p className="text-sm text-blue-800">
              Como rabino na plataforma Kesher, você terá permissão para aprovar membros de sua comunidade
              que indicarem você como rabino durante o cadastro. Você também poderá usar o aplicativo
              normalmente como usuário.
            </p>
          </div>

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
                placeholder="Rabino Yossef Cohen"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Sinagoga/Comunidade *
              </label>
              <input
                type="text"
                required
                value={formData.synagogue_name}
                onChange={(e) => setFormData({ ...formData, synagogue_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Sinagoga Beth El"
              />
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
                  placeholder="São Paulo"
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
                  placeholder="SP"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de Contato *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="rabino@sinagoga.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="(11) 98765-4321"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Por que você deseja se tornar rabino na plataforma? *
              </label>
              <textarea
                required
                rows={4}
                value={formData.application_reason}
                onChange={(e) => setFormData({ ...formData, application_reason: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descreva sua comunidade e como você pretende ajudar seus membros através desta plataforma..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Enviando...' : 'Enviar Candidatura'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
