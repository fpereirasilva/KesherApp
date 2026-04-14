"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Save, Settings as SettingsIcon, AlertCircle, CheckCircle } from 'lucide-react';

interface Setting {
  id: string;
  setting_key: string;
  setting_value: string;
  category: string;
  description: string;
}

export default function SystemSettings() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(!TEST_MODE);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
    loadSettings();
  }, [user]);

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

    if (!adminUser || (!adminUser.permissions?.can_manage_settings && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .order('category', { ascending: true });

      if (error) throw error;

      const settingsMap: Record<string, string> = {};
      data?.forEach((setting: Setting) => {
        settingsMap[setting.setting_key] = JSON.parse(setting.setting_value);
      });

      setSettings(settingsMap);
    } catch (err: any) {
      setError('Erro ao carregar configurações: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (key: string, value: string | boolean | number) => {
    setSettings({ ...settings, [key]: String(value) });
    setSaved(false);
  };

  const saveSettings = async () => {
    setSaving(true);
    setError('');

    try {
      for (const [key, value] of Object.entries(settings)) {
        const { error } = await supabase
          .from('system_settings')
          .update({
            setting_value: JSON.stringify(value),
            updated_by: user?.id,
            updated_at: new Date().toISOString()
          })
          .eq('setting_key', key);

        if (error) throw error;
      }

      await supabase.from('admin_activity_log').insert({
        admin_id: user?.id,
        action_type: 'settings_updated',
        description: 'Atualizou configurações do sistema',
        metadata: settings
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError('Erro ao salvar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition"
          >
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">Configurações do Sistema</h1>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-medium text-red-800">Erro</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-medium text-green-800">Sucesso</p>
              <p className="text-sm text-green-600">Configurações salvas com sucesso!</p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Matching Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              💑 Algoritmo de Matching
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Diferença Máxima de Idade
                </label>
                <input
                  type="number"
                  value={settings.matching_min_age_diff || '5'}
                  onChange={(e) => updateSetting('matching_min_age_diff', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  max="30"
                />
                <p className="text-xs text-gray-500 mt-1">Anos de diferença permitidos entre matches</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distância Máxima (km)
                </label>
                <input
                  type="number"
                  value={settings.matching_max_distance || '100'}
                  onChange={(e) => updateSetting('matching_max_distance', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="10"
                  max="1000"
                />
                <p className="text-xs text-gray-500 mt-1">Raio de busca para matches</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Compatibilidade Mínima (%)
                </label>
                <input
                  type="number"
                  value={settings.matching_min_compatibility || '70'}
                  onChange={(e) => updateSetting('matching_min_compatibility', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  max="100"
                />
                <p className="text-xs text-gray-500 mt-1">Score mínimo de compatibilidade (0-100)</p>
              </div>
            </div>
          </div>

          {/* Moderation Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🛡️ Moderação de Conteúdo
            </h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.moderation_auto_flag === 'true'}
                  onChange={(e) => updateSetting('moderation_auto_flag', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 mt-1"
                />
                <div>
                  <div className="font-medium text-gray-800">Auto-Flag de Conteúdo Suspeito</div>
                  <div className="text-sm text-gray-600">
                    Marcar automaticamente mensagens com conteúdo potencialmente inapropriado
                  </div>
                </div>
              </label>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sensibilidade do Filtro
                </label>
                <select
                  value={settings.moderation_sensitivity || 'medium'}
                  onChange={(e) => updateSetting('moderation_sensitivity', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="low">Baixa - Menos restritivo</option>
                  <option value="medium">Média - Balanceado</option>
                  <option value="high">Alta - Mais restritivo</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Nível de rigor na moderação de conteúdo</p>
              </div>
            </div>
          </div>

          {/* Limits Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              ⚡ Limites do Sistema
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensagens por Dia (por usuário)
                </label>
                <input
                  type="number"
                  value={settings.messages_max_per_day || '500'}
                  onChange={(e) => updateSetting('messages_max_per_day', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="10"
                  max="10000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Caracteres por Mensagem
                </label>
                <input
                  type="number"
                  value={settings.messages_max_chars || '2000'}
                  onChange={(e) => updateSetting('messages_max_chars', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="100"
                  max="10000"
                />
              </div>
            </div>
          </div>

          {/* Profile Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              👤 Perfis de Usuário
            </h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.profiles_require_photo === 'true'}
                  onChange={(e) => updateSetting('profiles_require_photo', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 mt-1"
                />
                <div>
                  <div className="font-medium text-gray-800">Exigir Foto de Perfil</div>
                  <div className="text-sm text-gray-600">
                    Usuários devem fazer upload de foto antes de acessar matches
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.profiles_require_verification === 'true'}
                  onChange={(e) => updateSetting('profiles_require_verification', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 mt-1"
                />
                <div>
                  <div className="font-medium text-gray-800">Exigir Verificação de Identidade</div>
                  <div className="text-sm text-gray-600">
                    Usuários devem verificar identidade antes de interagir
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Notifications Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🔔 Notificações
            </h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.notifications_email_enabled === 'true'}
                  onChange={(e) => updateSetting('notifications_email_enabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 mt-1"
                />
                <div>
                  <div className="font-medium text-gray-800">Notificações por Email</div>
                  <div className="text-sm text-gray-600">
                    Enviar notificações importantes por email
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.notifications_push_enabled === 'true'}
                  onChange={(e) => updateSetting('notifications_push_enabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 mt-1"
                />
                <div>
                  <div className="font-medium text-gray-800">Notificações Push</div>
                  <div className="text-sm text-gray-600">
                    Enviar notificações push no navegador/app
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Subscriptions Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              💎 Planos e Assinaturas
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Matches Grátis (Plano Básico)
                </label>
                <input
                  type="number"
                  value={settings.subscriptions_free_matches || '10'}
                  onChange={(e) => updateSetting('subscriptions_free_matches', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  max="50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Matches Premium
                </label>
                <input
                  type="text"
                  value={settings.subscriptions_premium_matches || 'unlimited'}
                  onChange={(e) => updateSetting('subscriptions_premium_matches', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="unlimited ou número"
                />
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🔒 Segurança
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Máximo de Tentativas de Login
                </label>
                <input
                  type="number"
                  value={settings.security_max_login_attempts || '5'}
                  onChange={(e) => updateSetting('security_max_login_attempts', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="3"
                  max="10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duração do Bloqueio (minutos)
                </label>
                <input
                  type="number"
                  value={settings.security_lockout_duration || '30'}
                  onChange={(e) => updateSetting('security_lockout_duration', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="5"
                  max="1440"
                />
              </div>
            </div>
          </div>

          {/* Analytics Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              📊 Analytics
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Retenção de Dados (dias)
              </label>
              <input
                type="number"
                value={settings.analytics_retention_days || '90'}
                onChange={(e) => updateSetting('analytics_retention_days', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="30"
                max="365"
              />
              <p className="text-xs text-gray-500 mt-1">Dias para manter dados de analytics antes de arquivar</p>
            </div>
          </div>

          {/* Save Button */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Todas as alterações serão aplicadas imediatamente no sistema
              </div>
              <button
                onClick={saveSettings}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Salvar Todas as Configurações
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
