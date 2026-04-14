"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Plus, Trash2, Edit, Shield } from 'lucide-react';

interface BlockedTerm {
  id: string;
  term: string;
  term_type: string;
  is_regex: boolean;
  is_active: boolean;
  created_at: string;
}

export default function ContentModeration() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [terms, setTerms] = useState<BlockedTerm[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTerm, setNewTerm] = useState({
    term: '',
    term_type: 'profanity',
    is_regex: false
  });
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadTerms();
  }, [filterType]);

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

    if (!adminUser || (!adminUser.permissions?.can_moderate_content && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadTerms = async () => {
    setLoading(true);
    let query = supabase
      .from('blocked_terms')
      .select('*')
      .order('created_at', { ascending: false });

    if (filterType !== 'all') {
      query = query.eq('term_type', filterType);
    }

    const { data } = await query;
    setTerms(data || []);
    setLoading(false);
  };

  const addTerm = async () => {
    if (!newTerm.term.trim()) return;

    await supabase.from('blocked_terms').insert({
      ...newTerm,
      term: newTerm.term.trim()
    });

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'content_moderation',
      description: `Adicionou termo bloqueado: ${newTerm.term}`,
      metadata: { term_type: newTerm.term_type }
    });

    setNewTerm({ term: '', term_type: 'profanity', is_regex: false });
    setShowAddModal(false);
    loadTerms();
  };

  const toggleTermStatus = async (termId: string, currentStatus: boolean) => {
    await supabase
      .from('blocked_terms')
      .update({ is_active: !currentStatus })
      .eq('id', termId);

    loadTerms();
  };

  const deleteTerm = async (termId: string) => {
    if (!confirm('Tem certeza que deseja deletar este termo?')) return;

    await supabase.from('blocked_terms').delete().eq('id', termId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'content_moderation',
      description: 'Removeu termo bloqueado',
      metadata: { term_id: termId }
    });

    loadTerms();
  };

  const termTypes = [
    { value: 'profanity', label: 'Profanidade' },
    { value: 'phone', label: 'Telefone' },
    { value: 'email', label: 'Email' },
    { value: 'financial', label: 'Financeiro' },
    { value: 'address', label: 'Endereço' },
    { value: 'sensitive', label: 'Sensível' }
  ];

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
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800">Moderação de Conteúdo</h1>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Adicionar Termo
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterType === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
            {termTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setFilterType(type.value)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterType === type.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Carregando termos...</p>
          </div>
        ) : terms.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-600">Nenhum termo bloqueado encontrado</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Termo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Regex</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Criado em</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {terms.map((term) => (
                  <tr key={term.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{term.term}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {termTypes.find(t => t.value === term.term_type)?.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {term.is_regex ? 'Sim' : 'Não'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleTermStatus(term.id, term.is_active)}
                        className={`px-2 py-1 text-xs rounded-full ${
                          term.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {term.is_active ? 'Ativo' : 'Inativo'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(term.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => deleteTerm(term.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Adicionar Termo Bloqueado</h2>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Termo
                </label>
                <input
                  type="text"
                  value={newTerm.term}
                  onChange={(e) => setNewTerm({ ...newTerm, term: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Digite o termo a ser bloqueado"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo
                </label>
                <select
                  value={newTerm.term_type}
                  onChange={(e) => setNewTerm({ ...newTerm, term_type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {termTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newTerm.is_regex}
                    onChange={(e) => setNewTerm({ ...newTerm, is_regex: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">É uma expressão regular</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={addTerm}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Adicionar
                </button>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewTerm({ term: '', term_type: 'profanity', is_regex: false });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
