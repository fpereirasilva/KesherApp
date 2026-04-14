"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Settings, Lock, Bell, Shield, LogOut, Trash2, CreditCard, Download, FileText, ToggleLeft, ToggleRight, AlertTriangle, CheckCircle, X, User, Camera, Ban, Search, Sliders, Heart } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { exportUserData, downloadDataAsJson, deleteAllUserData, revokeConsent, logConsent } from '@/lib/lgpd';
import { getStoredConsent, type CookieConsent } from '@/components/PrivacyNotice';

export default function SettingsPage() {
  const supabase = createClient();
  const { user, signOut } = useAuth();
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [profile, setProfile] = useState<any>(TEST_MODE ? { full_name: 'Usuário de Teste', subscription_plan: 'shidduch' } : null);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [cookieConsent, setCookieConsent] = useState<CookieConsent | null>(null);
  const [dataUseConsent, setDataUseConsent] = useState(true);
  const [showRevokeWarning, setShowRevokeWarning] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [searchPrefs, setSearchPrefs] = useState({
    ageMin: 18,
    ageMax: 45,
    state: '',
    religiousLevel: '',
    goal: 'Casamento',
  });

  useEffect(() => {
    if (TEST_MODE) return;
    loadProfile();
    const consent = getStoredConsent();
    setCookieConsent(consent);
  }, []);

  useEffect(() => {
    if (profile) {
      setDataUseConsent(!!profile.data_use_consent_at);
    }
  }, [profile]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    setProfile(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  const handleExportData = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const data = await exportUserData(user.id, user.email || '');
      downloadDataAsJson(data);
      setExportSuccess(true);
      setNotification({ type: 'success', message: 'Seus dados foram exportados com sucesso!' });
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      console.error('Export error:', err);
      setNotification({ type: 'error', message: 'Erro ao exportar dados. Tente novamente.' });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || deleteConfirmText !== 'EXCLUIR') return;
    setDeleting(true);

    try {
      // Log the deletion consent event for audit
      await logConsent(user.id, [{
        consent_type: 'terms',
        granted: false,
        version: '1.0.0',
      }]);

      const result = await deleteAllUserData(user.id);
      if (result.errors.length > 0) {
        console.warn('Deletion had some errors:', result.errors);
      }

      // Clear local storage
      localStorage.removeItem('kesher_cookie_consent');
      localStorage.removeItem('kesher_session_cache');
      
      router.push('/');
    } catch (err) {
      console.error('Deletion error:', err);
      setNotification({ type: 'error', message: 'Erro ao excluir conta. Entre em contato com privacidade@kesher.app' });
      setDeleting(false);
    }
  };

  const handleRevokeDataUse = async () => {
    if (!user) return;
    try {
      await revokeConsent(user.id, 'data_use');
      setDataUseConsent(false);
      setShowRevokeWarning(false);
      setNotification({ type: 'success', message: 'Consentimento de uso de dados revogado. O sistema de match será desativado.' });
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      console.error('Revoke error:', err);
      setNotification({ type: 'error', message: 'Erro ao revogar consentimento.' });
    }
  };

  const handleRestoreDataUse = async () => {
    if (!user) return;
    try {
      const timestamp = new Date().toISOString();
      await supabase.from('profiles').update({ data_use_consent_at: timestamp }).eq('user_id', user.id);
      await logConsent(user.id, [{
        consent_type: 'data_use',
        granted: true,
        version: '1.0.0',
      }]);
      setDataUseConsent(true);
      setNotification({ type: 'success', message: 'Consentimento restaurado. O sistema de match está ativo novamente.' });
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      console.error('Restore error:', err);
    }
  };

  const handleUpdateCookiePreferences = () => {
    // Clear stored consent to re-show the banner
    localStorage.removeItem('kesher_cookie_consent');
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transition-all animate-slide-down ${
          notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-600" />
          )}
          <p className={`text-sm ${notification.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
            {notification.message}
          </p>
          <button onClick={() => setNotification(null)}>
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-4">
          {/* Plano */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Plano</h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Plano atual</p>
                <p className="text-lg font-semibold text-gray-800 capitalize">
                  {profile?.subscription_tier === 'premium' ? 'Premium' : 'Conexão'}
                </p>
              </div>
              {profile?.subscription_tier !== 'premium' && (
                <button className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors">
                  Fazer Upgrade
                </button>
              )}
            </div>
          </div>

          {/* Notificações */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Notificações</h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Novas mensagens</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Novos matches</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Comunicados importantes</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600" />
              </label>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* LGPD / GDPR - Privacidade e Dados */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Privacidade e Dados</h2>
                <p className="text-xs text-gray-500">LGPD (Lei 13.709/2018) · GDPR (Reg. UE 2016/679)</p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Consent Status */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">Status dos Consentimentos</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Termos de Uso e Política de Privacidade</span>
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Aceito
                      {profile?.terms_accepted_at && (
                        <span className="text-gray-400 text-xs ml-1">
                          ({new Date(profile.terms_accepted_at).toLocaleDateString('pt-BR')})
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Uso de dados para sistema de match</span>
                    {dataUseConsent ? (
                      <button
                        onClick={() => setShowRevokeWarning(true)}
                        className="text-green-600 font-medium flex items-center gap-1 hover:text-amber-600 transition-colors"
                      >
                        <ToggleRight className="w-5 h-5" /> Ativo
                      </button>
                    ) : (
                      <button
                        onClick={handleRestoreDataUse}
                        className="text-gray-400 font-medium flex items-center gap-1 hover:text-green-600 transition-colors"
                      >
                        <ToggleLeft className="w-5 h-5" /> Revogado
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Cookies essenciais</span>
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Sempre ativo
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Cookies funcionais</span>
                    <span className={`font-medium ${cookieConsent?.functional ? 'text-green-600' : 'text-gray-400'}`}>
                      {cookieConsent?.functional ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Cookies analíticos</span>
                    <span className={`font-medium ${cookieConsent?.analytics ? 'text-green-600' : 'text-gray-400'}`}>
                      {cookieConsent?.analytics ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleUpdateCookiePreferences}
                  className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium hover:underline"
                >
                  Alterar preferências de cookies
                </button>
              </div>

              {/* Revoke Warning Modal */}
              {showRevokeWarning && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-amber-800 font-semibold text-sm">Revogar consentimento de uso de dados?</p>
                      <p className="text-amber-700 text-sm mt-1">
                        Ao revogar, o sistema de match e compatibilidade será desativado para você. 
                        Você não receberá mais sugestões de matches. Pode restaurar a qualquer momento.
                      </p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={handleRevokeDataUse}
                          className="px-4 py-1.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700"
                        >
                          Sim, revogar
                        </button>
                        <button
                          onClick={() => setShowRevokeWarning(false)}
                          className="px-4 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Data Export */}
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-800 mb-2 text-sm flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Exportar Meus Dados (Portabilidade)
                </h3>
                <p className="text-xs text-gray-500 mb-3">
                  Conforme LGPD Art. 18, V e GDPR Art. 20, você tem direito de receber todos os seus 
                  dados pessoais em formato estruturado (JSON).
                </p>
                <button
                  onClick={handleExportData}
                  disabled={exporting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? 'Exportando...' : 'Baixar Meus Dados (JSON)'}
                </button>
                {exportSuccess && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Arquivo salvo com sucesso
                  </p>
                )}
              </div>

              {/* Links */}
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Documentos Legais
                </h3>
                <div className="space-y-2">
                  <a
                    href="/privacy-policy"
                    className="block text-sm text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    → Política de Privacidade
                  </a>
                  <a
                    href="/terms"
                    className="block text-sm text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    → Termos de Uso
                  </a>
                  <a
                    href="mailto:privacidade@kesher.app"
                    className="block text-sm text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    → Contatar Encarregado de Dados (DPO): privacidade@kesher.app
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Segurança */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Segurança</h2>
            </div>
            <button className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
              Alterar senha
            </button>
          </div>

          {/* Editar Perfil & Fotos */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Meu Perfil</h2>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => router.push('/profile')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <User className="w-5 h-5 text-gray-500" />
                <span>Editar perfil</span>
              </button>
              <button
                onClick={() => router.push('/photos')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Camera className="w-5 h-5 text-gray-500" />
                <span>Alterar fotos</span>
              </button>
            </div>
          </div>

          {/* Preferências de Busca */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Search className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Preferências de Busca</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Faixa etária</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={18}
                    max={99}
                    value={searchPrefs.ageMin}
                    onChange={(e) => setSearchPrefs(p => ({ ...p, ageMin: Number(e.target.value) }))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center"
                  />
                  <span className="text-gray-500">a</span>
                  <input
                    type="number"
                    min={18}
                    max={99}
                    value={searchPrefs.ageMax}
                    onChange={(e) => setSearchPrefs(p => ({ ...p, ageMax: Number(e.target.value) }))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center"
                  />
                  <span className="text-gray-500">anos</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={searchPrefs.state}
                  onChange={(e) => setSearchPrefs(p => ({ ...p, state: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Todos os estados</option>
                  {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nível religioso</label>
                <select
                  value={searchPrefs.religiousLevel}
                  onChange={(e) => setSearchPrefs(p => ({ ...p, religiousLevel: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Qualquer</option>
                  <option value="orthodox">Ortodoxo</option>
                  <option value="conservative">Conservador</option>
                  <option value="reform">Reformista</option>
                  <option value="secular">Secular</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Objetivo</label>
                <select
                  value={searchPrefs.goal}
                  onChange={(e) => setSearchPrefs(p => ({ ...p, goal: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="Casamento">Casamento</option>
                  <option value="Namoro sério">Namoro sério</option>
                  <option value="Conhecer pessoas">Conhecer pessoas</option>
                </select>
              </div>
              <button
                onClick={() => {
                  setNotification({ type: 'success', message: 'Preferências salvas!' });
                  setTimeout(() => setNotification(null), 3000);
                }}
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
              >
                Salvar preferências
              </button>
            </div>
          </div>

          {/* Bloqueados */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Ban className="w-6 h-6 text-red-500" />
              <h2 className="text-xl font-semibold text-gray-800">Usuários Bloqueados</h2>
            </div>
            <p className="text-sm text-gray-500 mb-3">
              Gerencie os perfis que você bloqueou. Estes usuários não podem ver seu perfil.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 text-center text-sm text-gray-400">
              Nenhum usuário bloqueado
            </div>
          </div>

          {/* Conta */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Conta</h2>
            </div>
            <div className="space-y-3">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sair da conta</span>
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
                <span>Excluir conta e todos os dados (Direito ao Esquecimento)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal - LGPD Compliant */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <h3 className="text-xl font-bold text-gray-800">
                  Excluir conta permanentemente?
                </h3>
              </div>
              
              <div className="space-y-3 text-sm text-gray-600 mb-4">
                <p>
                  Conforme LGPD Art. 18, VI e GDPR Art. 17 (Direito ao Esquecimento), todos os seus 
                  dados serão permanentemente excluídos:
                </p>
                <ul className="list-disc list-inside ml-2 space-y-1">
                  <li>Perfil e dados pessoais</li>
                  <li>Respostas ao questionário</li>
                  <li>Matches e conexões</li>
                  <li>Conversas e mensagens</li>
                  <li>Posts e interações sociais</li>
                </ul>
                <p className="text-amber-700 bg-amber-50 p-3 rounded-lg">
                  <strong>⚠️ Antes de excluir:</strong> Recomendamos exportar seus dados usando o botão 
                  "Baixar Meus Dados" na seção Privacidade e Dados acima.
                </p>
                <p className="font-semibold text-gray-700">
                  Digite <span className="text-red-600 font-mono">EXCLUIR</span> para confirmar:
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Digite EXCLUIR"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmText !== 'EXCLUIR' || deleting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deleting ? 'Excluindo...' : 'Excluir conta'}
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-3 text-center">
                Registros de consentimento serão mantidos por 5 anos conforme obrigação legal.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
