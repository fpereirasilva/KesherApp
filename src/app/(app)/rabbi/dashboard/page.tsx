"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Users, CheckCircle, XCircle, Clock, UserCog } from 'lucide-react';

interface CommunityMember {
  user_id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  email: string;
  status: string;
  created_at: string;
}

export default function RabbiDashboard() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [rabbiInfo, setRabbiInfo] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (TEST_MODE) {
      setLoading(false);
      return;
    }
    checkRabbiAccess();
  }, [user]);

  const checkRabbiAccess = async () => {
    if (!user) {
      router.push('/dashboard');
      return;
    }

    try {
      const { data: rabbiData, error: rabbiError } = await supabase
        .from('rabbis')
        .select('*')
        .eq('user_id', user.id)
        .eq('approval_status', 'approved')
        .maybeSingle();

      if (rabbiError) throw rabbiError;

      if (!rabbiData) {
        router.push('/dashboard');
        return;
      }

      setRabbiInfo(rabbiData);
      await loadCommunityMembers(rabbiData.id);
    } catch (err) {
      console.error('Erro ao verificar acesso:', err);
      router.push('/dashboard');
    }
  };

  const loadCommunityMembers = async (rabbiId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          user_id,
          full_name,
          age,
          gender,
          city,
          state,
          created_at,
          user_approval_status (
            status,
            approved_at
          )
        `)
        .eq('rabbi_id', rabbiId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const membersWithEmails = await Promise.all(
        (data || []).map(async (member: any) => {
          const { data: emailData } = await supabase.rpc('get_user_email', {
            p_user_id: member.user_id,
          });

          return {
            user_id: member.user_id,
            full_name: member.full_name,
            age: member.age,
            gender: member.gender,
            city: member.city,
            state: member.state,
            email: emailData || 'Email não disponível',
            status: member.user_approval_status?.[0]?.status || 'pending',
            created_at: member.created_at,
          };
        })
      );

      setMembers(membersWithEmails);

      const stats = {
        total: membersWithEmails.length,
        pending: membersWithEmails.filter((m) => m.status === 'pending').length,
        approved: membersWithEmails.filter((m) => m.status === 'approved').length,
        rejected: membersWithEmails.filter((m) => m.status === 'rejected').length,
      };

      setStats(stats);
    } catch (err) {
      console.error('Erro ao carregar membros:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (userId: string, newStatus: 'approved' | 'rejected') => {
    setActionLoading(userId);

    try {
      const { data, error } = await supabase.rpc('rabbi_approve_member', {
        p_member_user_id: userId,
        p_new_status: newStatus,
        p_notes: newStatus === 'approved' ? 'Aprovado pelo rabino' : 'Recusado pelo rabino',
      });

      if (error) throw error;

      const result = typeof data === 'string' ? JSON.parse(data) : data;

      if (!result.success) {
        throw new Error(result.message);
      }

      if (rabbiInfo) {
        await loadCommunityMembers(rabbiInfo.id);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao processar aprovação');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando painel do rabino...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      <div className="max-w-7xl mx-auto">

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
              <UserCog className="w-9 h-9 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-900">Painel do Rabino</h1>
              {rabbiInfo && (
                <p className="text-gray-600">
                  {rabbiInfo.synagogue_name} - {rabbiInfo.city}/{rabbiInfo.state}
                </p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                  <p className="text-sm text-gray-600">Total de Membros</p>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-amber-600" />
                <div>
                  <p className="text-2xl font-bold text-amber-900">{stats.pending}</p>
                  <p className="text-sm text-gray-600">Aguardando</p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-900">{stats.approved}</p>
                  <p className="text-sm text-gray-600">Aprovados</p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold text-red-900">{stats.rejected}</p>
                  <p className="text-sm text-gray-600">Recusados</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Membros da Comunidade</h2>

          {members.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Nenhum membro indicou você como rabino ainda.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {members.map((member) => (
                <div
                  key={member.user_id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {member.full_name}
                        </h3>
                        {member.status === 'pending' && (
                          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full">
                            Aguardando Aprovação
                          </span>
                        )}
                        {member.status === 'approved' && (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                            Aprovado
                          </span>
                        )}
                        {member.status === 'rejected' && (
                          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                            Recusado
                          </span>
                        )}
                      </div>
                      <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <p>
                          <span className="font-medium">Idade:</span> {member.age} anos
                        </p>
                        <p>
                          <span className="font-medium">Gênero:</span>{' '}
                          {member.gender === 'male' ? 'Masculino' : 'Feminino'}
                        </p>
                        <p>
                          <span className="font-medium">Localização:</span> {member.city}/
                          {member.state}
                        </p>
                        <p>
                          <span className="font-medium">Email:</span> {member.email}
                        </p>
                        <p className="md:col-span-2">
                          <span className="font-medium">Cadastro:</span>{' '}
                          {new Date(member.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>

                    {member.status === 'pending' && (
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleApproval(member.user_id, 'approved')}
                          disabled={actionLoading === member.user_id}
                          className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all disabled:opacity-50"
                          title="Aprovar"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleApproval(member.user_id, 'rejected')}
                          disabled={actionLoading === member.user_id}
                          className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all disabled:opacity-50"
                          title="Recusar"
                        >
                          <XCircle className="w-5 h-5" />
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
    </div>
  );
}
