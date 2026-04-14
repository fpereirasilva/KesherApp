"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Search, UserX, UserCheck, Eye, Trash2, RefreshCw, UserPlus } from 'lucide-react';

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  subscription_plan: string;
  is_verified: boolean;
  is_active: boolean;
  profile_completed: boolean;
  questionnaire_completed: boolean;
  active_matches_count: number;
  created_at: string;
  last_active: string;
}

export default function UsersManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadUsers();
  }, [filterActive, searchTerm]);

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

    if (!adminUser || (!adminUser.permissions?.can_manage_users && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    let query = supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (filterActive === 'active') {
      query = query.eq('is_active', true);
    } else if (filterActive === 'inactive') {
      query = query.eq('is_active', false);
    }

    if (searchTerm) {
      query = query.or(`full_name.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%`);
    }

    const { data } = await query;
    setUsers(data || []);
    setLoading(false);
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    await supabase
      .from('profiles')
      .update({ is_active: !currentStatus })
      .eq('user_id', userId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: currentStatus ? 'user_deactivated' : 'user_activated',
      target_user_id: userId,
      description: `${currentStatus ? 'Desativou' : 'Ativou'} usuário`
    });

    loadUsers();
    setSelectedUser(null);
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Tem certeza que deseja deletar este usuário? Esta ação não pode ser desfeita.')) {
      return;
    }

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'user_deleted',
      target_user_id: userId,
      description: 'Deletou usuário'
    });

    await supabase.from('profiles').delete().eq('user_id', userId);

    loadUsers();
    setSelectedUser(null);
  };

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
            <h1 className="text-3xl font-bold text-gray-800">Gerenciamento de Usuários</h1>
            <button
              onClick={() => router.push('/admin/users/create')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <UserPlus size={20} />
              Criar Usuário
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar por nome ou cidade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'active', 'inactive'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFilterActive(filter)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    filterActive === filter
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter === 'all' ? 'Todos' : filter === 'active' ? 'Ativos' : 'Inativos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Carregando usuários...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-600">Nenhum usuário encontrado</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Idade</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Local</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plano</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Perfil</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((userProfile) => (
                  <tr key={userProfile.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{userProfile.full_name}</div>
                      <div className="text-sm text-gray-500">{userProfile.gender === 'male' ? 'Masculino' : 'Feminino'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userProfile.age}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {userProfile.city}, {userProfile.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        userProfile.subscription_plan === 'conexao'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {userProfile.subscription_plan === 'conexao' ? 'Conexão' : 'Shidduch'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        userProfile.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {userProfile.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-1">
                        {userProfile.profile_completed && (
                          <span className="text-green-600" title="Perfil completo">✓</span>
                        )}
                        {userProfile.questionnaire_completed && (
                          <span className="text-blue-600" title="Questionário completo">✓</span>
                        )}
                        {userProfile.is_verified && (
                          <span className="text-purple-600" title="Verificado">✓</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setSelectedUser(userProfile)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Detalhes do Usuário</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-gray-600">Nome Completo</label>
                  <p className="text-gray-800">{selectedUser.full_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Idade</label>
                  <p className="text-gray-800">{selectedUser.age} anos</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Gênero</label>
                  <p className="text-gray-800">{selectedUser.gender === 'male' ? 'Masculino' : 'Feminino'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Localização</label>
                  <p className="text-gray-800">{selectedUser.city}, {selectedUser.state}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Plano</label>
                  <p className="text-gray-800 capitalize">{selectedUser.subscription_plan}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Matches Ativos</label>
                  <p className="text-gray-800">{selectedUser.active_matches_count}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Cadastrado em</label>
                  <p className="text-gray-800">
                    {new Date(selectedUser.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Última atividade</label>
                  <p className="text-gray-800">
                    {new Date(selectedUser.last_active).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => toggleUserStatus(selectedUser.user_id, selectedUser.is_active)}
                  className={`flex-1 px-4 py-3 rounded-lg transition flex items-center justify-center gap-2 ${
                    selectedUser.is_active
                      ? 'bg-orange-600 text-white hover:bg-orange-700'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {selectedUser.is_active ? (
                    <>
                      <UserX size={18} />
                      Desativar
                    </>
                  ) : (
                    <>
                      <UserCheck size={18} />
                      Ativar
                    </>
                  )}
                </button>
                <button
                  onClick={() => deleteUser(selectedUser.user_id)}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  Deletar Usuário
                </button>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
