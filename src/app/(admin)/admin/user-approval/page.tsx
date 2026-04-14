"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

import { ArrowLeft, Check, X, Clock, User, Mail, Calendar, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';

interface PendingUser {
  user_id: string;
  status: string;
  created_at: string;
  email?: string;
  auth_provider?: string;
}

export default function UserApprovalManagement() {
  const supabase = createClient();
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    if (TEST_MODE) return;
    loadPendingUsers();
  }, [filter]);

  const loadPendingUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('user_approval_status')
        .select('user_id, status, created_at')
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data: approvalData, error: approvalError } = await query;

      if (approvalError) throw approvalError;

      const usersWithDetails = await Promise.all(
        (approvalData || []).map(async (approval) => {
          try {
            const { data: userData, error: emailError } = await supabase
              .rpc('get_user_email', { user_id: approval.user_id });

            if (emailError) {
              console.error('Erro ao buscar email:', emailError);
            }

            return {
              ...approval,
              email: (userData && userData !== '') ? userData : 'Email nao disponivel',
              auth_provider: 'email'
            };
          } catch {
            return {
              ...approval,
              email: 'Email nao disponivel',
              auth_provider: 'email'
            };
          }
        })
      );

      setPendingUsers(usersWithDetails);
    } catch (err) {
      console.error('Error loading users:', err);
      setError('Erro ao carregar usuários pendentes');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId: string) => {
    setActionLoading(userId);
    setError(null);
    setSuccess(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Você precisa estar autenticado');
      }

      const { data, error } = await supabase.rpc('approve_user', {
        p_user_id: userId,
        p_admin_id: user.id
      });

      if (error) throw error;

      const result = data as { success: boolean; message: string };

      if (!result.success) {
        throw new Error(result.message);
      }

      setSuccess('Usuário aprovado com sucesso!');
      await loadPendingUsers();
    } catch (err: any) {
      console.error('Error approving user:', err);
      setError(err.message || 'Erro ao aprovar usuário');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (userId: string, reason: string = 'Não especificado') => {
    const confirmReject = window.confirm(
      'Tem certeza que deseja rejeitar este usuário? Esta ação não pode ser desfeita.'
    );

    if (!confirmReject) return;

    setActionLoading(userId);
    setError(null);
    setSuccess(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Você precisa estar autenticado');
      }

      const { data, error } = await supabase.rpc('reject_user', {
        p_user_id: userId,
        p_admin_id: user.id,
        p_rejection_reason: reason
      });

      if (error) throw error;

      const result = data as { success: boolean; message: string };

      if (!result.success) {
        throw new Error(result.message);
      }

      setSuccess('Usuário rejeitado.');
      await loadPendingUsers();
    } catch (err: any) {
      console.error('Error rejecting user:', err);
      setError(err.message || 'Erro ao rejeitar usuário');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { label: 'Pendente', color: 'bg-amber-100 text-amber-800 border-amber-300' },
      approved: { label: 'Aprovado', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
      rejected: { label: 'Rejeitado', color: 'bg-red-100 text-red-800 border-red-300' }
    };

    const badge = badges[status as keyof typeof badges] || badges.pending;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard"
              className="p-2 hover:bg-white rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Aprovação de Usuários</h1>
              <p className="text-slate-600 mt-1">Gerencie solicitações de acesso à plataforma</p>
            </div>
          </div>
          <button
            onClick={loadPendingUsers}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg flex items-start gap-3 animate-slide-down">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-6 rounded-lg flex items-start gap-3 animate-slide-down">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-emerald-800 text-sm">{success}</p>
          </div>
        )}

        <div className="card p-6 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-amber-100 text-amber-800 border-2 border-amber-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pendentes
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'approved'
                  ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Aprovados
            </button>
            <button
              onClick={() => setFilter('rejected')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'rejected'
                  ? 'bg-red-100 text-red-800 border-2 border-red-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Rejeitados
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-100 text-blue-800 border-2 border-blue-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card p-12 text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Carregando usuários...</p>
          </div>
        ) : pendingUsers.length === 0 ? (
          <div className="card p-12 text-center">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Nenhum usuário encontrado</h3>
            <p className="text-gray-600">
              {filter === 'pending'
                ? 'Não há usuários aguardando aprovação no momento.'
                : `Não há usuários com status "${filter}".`}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pendingUsers.map((user) => (
              <div key={user.user_id} className="card p-6 card-hover">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{user.email}</h3>
                        {getStatusBadge(user.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {user.auth_provider === 'google' ? 'Google' : 'Email/Senha'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(user.created_at).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  {user.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(user.user_id)}
                        disabled={actionLoading === user.user_id}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {actionLoading === user.user_id ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Check className="w-5 h-5" />
                            <span>Aprovar</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleReject(user.user_id)}
                        disabled={actionLoading === user.user_id}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <X className="w-5 h-5" />
                        <span>Rejeitar</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
