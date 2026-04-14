"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Plus, UserCog, Trash2 } from 'lucide-react';

interface AdminUser {
  id: string;
  email: string;
  role: string;
  is_active: boolean;
  permissions: any;
  last_login: string | null;
  created_at: string;
}

export default function AdminUsersManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', role: 'moderator' });
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadAdmins();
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

    if (!adminUser || (!adminUser.permissions?.can_manage_admins && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadAdmins = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false });

    setAdmins(data || []);
    setLoading(false);
  };

  const addAdmin = async () => {
    if (!newAdmin.email.trim()) return;

    const { data: existingUser } = await supabase
      .from('admin_users')
      .select('id')
      .eq('email', newAdmin.email)
      .maybeSingle();

    if (existingUser) {
      alert('Este usuário já é um administrador');
      return;
    }

    const permissions = newAdmin.role === 'super_admin'
      ? { full_access: true }
      : newAdmin.role === 'admin'
      ? {
          can_view_alerts: true,
          can_manage_users: true,
          can_view_conversations: true,
          can_moderate_content: true,
          can_manage_announcements: true,
          can_approve_ads: true
        }
      : {
          can_view_alerts: true,
          can_moderate_content: true
        };

    await supabase.from('admin_users').insert({
      email: newAdmin.email,
      role: newAdmin.role,
      permissions,
      is_active: true
    });

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'admin_created',
      description: `Criou novo administrador: ${newAdmin.email}`,
      metadata: { role: newAdmin.role }
    });

    setNewAdmin({ email: '', role: 'moderator' });
    setShowModal(false);
    loadAdmins();
  };

  const toggleAdminStatus = async (adminId: string, currentStatus: boolean) => {
    await supabase
      .from('admin_users')
      .update({ is_active: !currentStatus })
      .eq('id', adminId);

    loadAdmins();
  };

  const deleteAdmin = async (adminId: string) => {
    if (!confirm('Tem certeza que deseja remover este administrador?')) return;

    await supabase.from('admin_users').delete().eq('id', adminId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'admin_deleted',
      description: 'Removeu administrador'
    });

    loadAdmins();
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
            <h1 className="text-3xl font-bold text-gray-800">Gerenciamento de Administradores</h1>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Adicionar Admin
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <UserCog className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Carregando administradores...</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Função</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Último Login</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{admin.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        admin.role === 'super_admin' ? 'bg-purple-100 text-purple-800' :
                        admin.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {admin.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleAdminStatus(admin.id, admin.is_active)}
                        className={`px-2 py-1 text-xs rounded-full ${
                          admin.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {admin.is_active ? 'Ativo' : 'Inativo'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {admin.last_login ? new Date(admin.last_login).toLocaleDateString('pt-BR') : 'Nunca'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => deleteAdmin(admin.id)}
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

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Adicionar Administrador</h2>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="admin@example.com"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Função</label>
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="moderator">Moderador</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={addAdmin}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Adicionar
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setNewAdmin({ email: '', role: 'moderator' });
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
