"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';
import { UserCog, CheckCircle, XCircle, Clock, Eye, ArrowLeft } from 'lucide-react';

interface RabbiApplication {
  id: string;
  user_id: string;
  full_name: string;
  synagogue_name: string;
  city: string;
  state: string;
  country: string;
  email: string;
  phone: string;
  application_reason: string;
  approval_status: string;
  created_at: string;
  approved_at: string | null;
}

export default function RabbiManagement() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(!TEST_MODE);
  const [applications, setApplications] = useState<RabbiApplication[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedApplication, setSelectedApplication] = useState<RabbiApplication | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (TEST_MODE) return;
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('rabbis')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (err) {
      console.error('Erro ao carregar candidaturas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (rabbiId: string, newStatus: 'approved' | 'rejected') => {
    setActionLoading(rabbiId);

    try {
      const updateData: any = {
        approval_status: newStatus,
        updated_at: new Date().toISOString(),
      };

      if (newStatus === 'approved') {
        updateData.approved_at = new Date().toISOString();
        updateData.is_active = true;
        updateData.can_approve_users = true;
        updateData.can_manage_users = true;
      } else {
        updateData.is_active = false;
        updateData.can_approve_users = false;
        updateData.can_manage_users = false;
      }

      const { error } = await supabase
        .from('rabbis')
        .update(updateData)
        .eq('id', rabbiId);

      if (error) throw error;

      await loadApplications();
      setSelectedApplication(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao processar aprovação');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredApplications = applications.filter((app) => {
    if (filter === 'all') return true;
    return app.approval_status === filter;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.approval_status === 'pending').length,
    approved: applications.filter((a) => a.approval_status === 'approved').length,
    rejected: applications.filter((a) => a.approval_status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando candidaturas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar ao Admin
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <UserCog className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Gestão de Rabinos</h1>
          </div>

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-600">Total</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-amber-900">{stats.pending}</p>
              <p className="text-sm text-gray-600">Pendentes</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-green-900">{stats.approved}</p>
              <p className="text-sm text-gray-600">Aprovados</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-red-900">{stats.rejected}</p>
              <p className="text-sm text-gray-600">Recusados</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos ({stats.total})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === 'pending'
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pendentes ({stats.pending})
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === 'approved'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Aprovados ({stats.approved})
            </button>
            <button
              onClick={() => setFilter('rejected')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === 'rejected'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Recusados ({stats.rejected})
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nome
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Sinagoga
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Localização
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Data
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      Nenhuma candidatura encontrada
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{app.full_name}</div>
                        <div className="text-sm text-gray-500">{app.email}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{app.synagogue_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {app.city}/{app.state}
                      </td>
                      <td className="px-6 py-4">
                        {app.approval_status === 'pending' && (
                          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Pendente
                          </span>
                        )}
                        {app.approval_status === 'approved' && (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Aprovado
                          </span>
                        )}
                        {app.approval_status === 'rejected' && (
                          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            Recusado
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(app.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedApplication(app)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Ver Detalhes"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {app.approval_status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApproval(app.id, 'approved')}
                                disabled={actionLoading === app.id}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all disabled:opacity-50"
                                title="Aprovar"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleApproval(app.id, 'rejected')}
                                disabled={actionLoading === app.id}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                title="Recusar"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Detalhes da Candidatura</h2>
              <button
                onClick={() => setSelectedApplication(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Nome Completo</label>
                <p className="text-gray-900">{selectedApplication.full_name}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Sinagoga/Comunidade</label>
                <p className="text-gray-900">{selectedApplication.synagogue_name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Cidade</label>
                  <p className="text-gray-900">{selectedApplication.city}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Estado</label>
                  <p className="text-gray-900">{selectedApplication.state}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{selectedApplication.email}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Telefone</label>
                <p className="text-gray-900">{selectedApplication.phone}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">
                  Por que deseja se tornar rabino?
                </label>
                <p className="text-gray-900 whitespace-pre-wrap">
                  {selectedApplication.application_reason}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Data da Candidatura</label>
                <p className="text-gray-900">
                  {new Date(selectedApplication.created_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {selectedApplication.approval_status === 'pending' && (
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      handleApproval(selectedApplication.id, 'approved');
                    }}
                    disabled={actionLoading === selectedApplication.id}
                    className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
                  >
                    Aprovar Candidatura
                  </button>
                  <button
                    onClick={() => {
                      handleApproval(selectedApplication.id, 'rejected');
                    }}
                    disabled={actionLoading === selectedApplication.id}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
                  >
                    Recusar Candidatura
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
