"use client";

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Clock, AlertCircle, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';

interface Conversation {
  id: string;
  match_id: string;
  other_user_name: string;
  other_user_photo?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
}

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

// Dados mock para modo de teste — conversas ativas
const MOCK_CONVERSATIONS: Conversation[] = [
  { id: '1', match_id: 'm1', other_user_name: 'Ana Silva', other_user_photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', last_message: 'Olá, tudo bem?', last_message_at: new Date(Date.now() - 10 * 60000).toISOString(), unread_count: 2 },
  { id: '2', match_id: 'm2', other_user_name: 'Maria Santos', other_user_photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', last_message: 'Shalom! Shabat Shalom!', last_message_at: new Date(Date.now() - 60 * 60000).toISOString(), unread_count: 0 },
  { id: '3', match_id: 'm3', other_user_name: 'Rachel Goldberg', other_user_photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', last_message: 'Você viu o shiur do Rav?', last_message_at: new Date(Date.now() - 120 * 60000).toISOString(), unread_count: 1 },
  { id: '4', match_id: 'm4', other_user_name: 'Julia Costa', other_user_photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', last_message: 'Adorei conhecer sua família!', last_message_at: new Date(Date.now() - 3 * 3600000).toISOString(), unread_count: 0 },
  { id: '5', match_id: 'm5', other_user_name: 'Sarah Levy', other_user_photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', last_message: 'Quando podemos nos encontrar?', last_message_at: new Date(Date.now() - 24 * 3600000).toISOString(), unread_count: 3 },
];

// Mensagens pré-existentes para cada conversa mock
const MOCK_MESSAGES: Record<string, Message[]> = {
  '1': [
    { id: 'msg1', sender_id: 'other-1', content: 'Shalom! Vi seu perfil e achei muito interessante 😊', created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
    { id: 'msg2', sender_id: 'test-user-id-12345', content: 'Shalom! Obrigado! Seu perfil também me chamou atenção', created_at: new Date(Date.now() - 2.5 * 3600000).toISOString() },
    { id: 'msg3', sender_id: 'other-1', content: 'Que bom! De qual comunidade você faz parte?', created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
    { id: 'msg4', sender_id: 'test-user-id-12345', content: 'Faço parte da comunidade Beit Yaakov em São Paulo', created_at: new Date(Date.now() - 1.5 * 3600000).toISOString() },
    { id: 'msg5', sender_id: 'other-1', content: 'Conheço! É uma comunidade ótima', created_at: new Date(Date.now() - 30 * 60000).toISOString() },
    { id: 'msg6', sender_id: 'other-1', content: 'Olá, tudo bem?', created_at: new Date(Date.now() - 10 * 60000).toISOString() },
  ],
  '2': [
    { id: 'msg7', sender_id: 'test-user-id-12345', content: 'Shalom Maria! Como vai?', created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
    { id: 'msg8', sender_id: 'other-2', content: 'Baruch Hashem! Tudo ótimo, e você?', created_at: new Date(Date.now() - 4 * 3600000).toISOString() },
    { id: 'msg9', sender_id: 'test-user-id-12345', content: 'Muito bem! Preparando para o Shabat', created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
    { id: 'msg10', sender_id: 'other-2', content: 'Shalom! Shabat Shalom!', created_at: new Date(Date.now() - 60 * 60000).toISOString() },
  ],
  '3': [
    { id: 'msg11', sender_id: 'other-3', content: 'Oi! Assistiu o shiur de ontem?', created_at: new Date(Date.now() - 6 * 3600000).toISOString() },
    { id: 'msg12', sender_id: 'test-user-id-12345', content: 'Ainda não, qual foi o tema?', created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
    { id: 'msg13', sender_id: 'other-3', content: 'Sobre shidduchim e compatibilidade segundo a Torá', created_at: new Date(Date.now() - 4 * 3600000).toISOString() },
    { id: 'msg14', sender_id: 'other-3', content: 'Você viu o shiur do Rav?', created_at: new Date(Date.now() - 120 * 60000).toISOString() },
  ],
  '4': [
    { id: 'msg15', sender_id: 'other-4', content: 'Foi tão bom conhecer sua família no Shabat!', created_at: new Date(Date.now() - 8 * 3600000).toISOString() },
    { id: 'msg16', sender_id: 'test-user-id-12345', content: 'Eles adoraram você! Minha mãe não parou de falar 😄', created_at: new Date(Date.now() - 7 * 3600000).toISOString() },
    { id: 'msg17', sender_id: 'other-4', content: 'Adorei conhecer sua família!', created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
  ],
  '5': [
    { id: 'msg18', sender_id: 'other-5', content: 'Shalom! Gostei muito da nossa conversa no evento', created_at: new Date(Date.now() - 48 * 3600000).toISOString() },
    { id: 'msg19', sender_id: 'test-user-id-12345', content: 'Eu também! Foi muito agradável', created_at: new Date(Date.now() - 36 * 3600000).toISOString() },
    { id: 'msg20', sender_id: 'other-5', content: 'Quando podemos nos encontrar?', created_at: new Date(Date.now() - 24 * 3600000).toISOString() },
  ],
};

// Respostas automáticas para simular chat em tempo real
const AUTO_REPLIES = [
  'Que interessante! Me conte mais 😊',
  'Baruch Hashem! 🙏',
  'Com certeza! Vamos marcar',
  'Achei muito bonito o que você disse',
  'Concordo totalmente!',
  'Shabat Shalom! 🕯️',
  'Que maravilha! Estou muito feliz',
  'Sim, isso é muito importante',
  'Adorei a ideia!',
  'Vou pensar com carinho nisso ❤️',
  'Como é sua rotina no Shabat?',
  'Você costuma ir a qual sinagoga?',
  'Que lindo! Me identifiquei muito',
];

export default function ConversationsPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>(TEST_MODE ? MOCK_CONVERSATIONS : []);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(!TEST_MODE);
  const [conversationLimit, setConversationLimit] = useState(999);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (TEST_MODE) return;
    loadConversations();
    loadConversationLimit();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedConversation) {
      if (TEST_MODE) {
        // Carregar mensagens mock
        setMessages(MOCK_MESSAGES[selectedConversation] || []);
        // Limpar unread
        setConversations(prev => prev.map(c =>
          c.id === selectedConversation ? { ...c, unread_count: 0 } : c
        ));
        return;
      }
      loadMessages(selectedConversation);
      const channel = supabase
        .channel(`conversation:${selectedConversation}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedConversation}`
        }, (payload) => {
          setMessages(prev => [...prev, payload.new as Message]);
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [selectedConversation]);

  const loadConversationLimit = async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profile?.subscription_tier === 'premium') {
        setConversationLimit(999);
      } else {
        setConversationLimit(3);
      }
    } catch (err) {
      console.error('Erro ao carregar limite de conversas:', err);
    }
  };

  const loadConversations = async () => {
    if (!user) return;

    try {
      const { data: matches, error } = await supabase
        .from('matches')
        .select(`
          id,
          user1_id,
          user2_id,
          profiles!matches_user1_id_fkey(full_name),
          profiles!matches_user2_id_fkey(full_name)
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .eq('is_active', true);

      if (error) {
        console.error('Erro ao carregar conversas:', error);
        setLoading(false);
        return;
      }

      const matchIds = (matches || []).map(m => m.id);
      let lastMessages: Record<string, { content: string; created_at: string }> = {};

      if (matchIds.length > 0) {
        const { data: allMessages } = await supabase
          .from('messages')
          .select('match_id, content, created_at')
          .in('match_id', matchIds)
          .order('created_at', { ascending: false });

        for (const msg of allMessages || []) {
          if (!lastMessages[msg.match_id]) {
            lastMessages[msg.match_id] = { content: msg.content, created_at: msg.created_at };
          }
        }
      }

      const conversationsList: Conversation[] = (matches || []).map(match => {
        const isUser1 = match.user1_id === user.id;
        const otherProfile = isUser1
          ? (match as any)['profiles!matches_user2_id_fkey']
          : (match as any)['profiles!matches_user1_id_fkey'];
        const otherUserName = otherProfile?.full_name || 'Usuário';
        const lastMsg = lastMessages[match.id];

        return {
          id: match.id,
          match_id: match.id,
          other_user_name: otherUserName,
          last_message: lastMsg?.content,
          last_message_at: lastMsg?.created_at,
          unread_count: 0
        };
      });

      setConversations(conversationsList);
    } catch (err) {
      console.error('Erro ao carregar conversas:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', conversationId)
        .order('created_at', { ascending: true });

      setMessages(data || []);
    } catch (err) {
      console.error('Erro ao carregar mensagens:', err);
    }
  };

  const sendMessage = async () => {
    if (!user || !selectedConversation || !newMessage.trim()) return;

    const msgContent = newMessage.trim();

    if (TEST_MODE) {
      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        sender_id: user.id,
        content: msgContent,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, newMsg]);
      setConversations(prev => prev.map(c =>
        c.id === selectedConversation ? { ...c, last_message: msgContent, last_message_at: newMsg.created_at } : c
      ));
      setNewMessage('');

      // Simular resposta automática após 1-3 segundos
      const delay = 1000 + Math.random() * 2000;
      const convId = selectedConversation;
      setTimeout(() => {
        const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
        const replyMsg: Message = {
          id: `msg-reply-${Date.now()}`,
          sender_id: `other-${convId}`,
          content: reply,
          created_at: new Date().toISOString(),
        };
        setMessages(prev => [...prev, replyMsg]);
        setConversations(prev => prev.map(c =>
          c.id === convId ? { ...c, last_message: reply, last_message_at: replyMsg.created_at } : c
        ));
      }, delay);
      return;
    }

    try {
      await supabase.from('messages').insert({
        match_id: selectedConversation,
        sender_id: user.id,
        content: msgContent,
      });

      setNewMessage('');
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Carregando conversas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {conversations.length > conversationLimit && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-yellow-800">
                Você atingiu o limite de {conversationLimit} conversas simultâneas do plano Conexão.
                Faça upgrade para Premium para conversas ilimitadas.
              </p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white rounded-lg shadow-lg p-4">
            <h2 className="font-semibold text-gray-800 mb-4">Matches ({conversations.length})</h2>
            {conversations.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhuma conversa ainda</p>
                <p className="text-xs text-gray-400 mt-1">Dê match para começar a conversar</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${
                      selectedConversation === conv.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      {conv.other_user_photo ? (
                        <img src={conv.other_user_photo} alt="" className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800 truncate">{conv.other_user_name}</span>
                        {conv.unread_count > 0 && (
                          <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                      {conv.last_message && (
                        <div className="text-sm text-gray-500 truncate">{conv.last_message}</div>
                      )}
                      {conv.last_message_at && (
                        <div className="text-xs text-gray-400">
                          {new Date(conv.last_message_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2 bg-white rounded-lg shadow-lg flex flex-col h-[600px]">
            {!selectedConversation ? (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium">Selecione uma conversa para começar</p>
                  <p className="text-sm text-gray-400 mt-1">Suas mensagens aparecerão aqui</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b flex items-center gap-3 bg-gray-50">
                  {(() => {
                    const conv = conversations.find(c => c.id === selectedConversation);
                    return conv ? (
                      <>
                        <div className="relative">
                          {conv.other_user_photo ? (
                            <img src={conv.other_user_photo} alt="" className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          )}
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{conv.other_user_name}</h3>
                          <p className="text-xs text-green-600">Online agora</p>
                        </div>
                      </>
                    ) : null;
                  })()}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs px-4 py-2 rounded-2xl ${
                          msg.sender_id === user?.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <div className={`text-xs mt-1 flex items-center gap-1 ${
                          msg.sender_id === user?.id ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {new Date(msg.created_at).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                      placeholder="Digite sua mensagem..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim()}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
