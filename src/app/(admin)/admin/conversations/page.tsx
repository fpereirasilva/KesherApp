"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, MessageCircle, Search, AlertTriangle, Flag } from 'lucide-react';

interface Conversation {
  id: string;
  user_id: string;
  partner_id: string;
  started_at: string;
  is_couple: boolean;
  ninety_day_alert_sent: boolean;
  is_active: boolean;
  last_message_at: string;
  message_count: number;
  user_profile: {
    full_name: string;
  };
  partner_profile: {
    full_name: string;
  };
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  is_filtered: boolean;
  filter_reason: string | null;
  created_at: string;
  sender: {
    full_name: string;
  };
}

export default function ConversationsMonitoring() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [filterType, searchTerm]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
    }
  }, [selectedConversation]);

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

    if (!adminUser || (!adminUser.permissions?.can_view_conversations && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadConversations = async () => {
    setLoading(true);
    let query = supabase
      .from('conversations')
      .select(`
        *,
        user_profile:user_id (full_name),
        partner_profile:partner_id (full_name)
      `)
      .order('last_message_at', { ascending: false });

    if (filterType === 'couple') {
      query = query.eq('is_couple', true);
    } else if (filterType === 'alert') {
      query = query.eq('ninety_day_alert_sent', true);
    } else if (filterType === 'active') {
      query = query.eq('is_active', true);
    }

    const { data } = await query;

    if (data) {
      const conversationsWithCount = await Promise.all(
        data.map(async (conv) => {
          const { count } = await supabase
            .from('messages')
            .select('id', { count: 'exact', head: true })
            .eq('conversation_id', conv.id);

          return { ...conv, message_count: count || 0 };
        })
      );

      setConversations(conversationsWithCount as Conversation[]);
    }

    setLoading(false);
  };

  const loadMessages = async (conversationId: string) => {
    const { data } = await supabase
      .from('messages')
      .select(`
        *,
        sender:sender_id (full_name)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    setMessages(data || []);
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
          <h1 className="text-3xl font-bold text-gray-800">Monitoramento de Conversas</h1>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar conversas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'active', 'couple', 'alert'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFilterType(filter)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    filterType === filter
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter === 'all' ? 'Todas' :
                   filter === 'active' ? 'Ativas' :
                   filter === 'couple' ? 'Casais' : 'Com Alerta'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Conversas</h2>
            </div>
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-gray-500">Carregando...</div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">Nenhuma conversa encontrada</div>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full p-4 text-left hover:bg-gray-50 transition ${
                      selectedConversation === conv.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MessageCircle size={18} className="text-gray-400" />
                        <div className="font-medium text-gray-800">
                          {conv.user_profile?.full_name} ↔ {conv.partner_profile?.full_name}
                        </div>
                      </div>
                      {conv.ninety_day_alert_sent && (
                        <AlertTriangle size={16} className="text-orange-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{conv.message_count} mensagens</span>
                      {conv.is_couple && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">
                          Casal
                        </span>
                      )}
                      <span className="ml-auto">
                        {new Date(conv.last_message_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Mensagens</h2>
            </div>
            <div className="p-4 max-h-[600px] overflow-y-auto">
              {!selectedConversation ? (
                <div className="text-center py-12 text-gray-500">
                  Selecione uma conversa para ver as mensagens
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  Nenhuma mensagem nesta conversa
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-lg ${
                        msg.is_filtered
                          ? 'bg-red-50 border border-red-200'
                          : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium text-sm text-gray-800">
                          {msg.sender?.full_name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(msg.created_at).toLocaleString('pt-BR')}
                        </div>
                      </div>
                      <p className="text-gray-700 text-sm mb-2">{msg.content}</p>
                      {msg.is_filtered && (
                        <div className="flex items-center gap-2 text-xs text-red-600">
                          <Flag size={12} />
                          <span>Filtrado: {msg.filter_reason}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
