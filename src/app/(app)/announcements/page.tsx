"use client";

import { useState, useEffect } from 'react';
import { Megaphone, Calendar, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';

interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  published_at: string;
  expires_at?: string;
}

// Dados mock para modo de teste
const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: 'Bem-vindo ao Kesher', content: 'Sua jornada para encontrar seu bashert começa aqui! Complete seu perfil, responda o questionário de compatibilidade e comece a receber matches personalizados. Estamos aqui para ajudá-lo nessa jornada especial.', priority: 'high', category: 'Geral', published_at: new Date().toISOString() },
  { id: '2', title: 'Evento de Shabat — Encontro da Comunidade', content: 'Participe do nosso evento especial de Shabat na comunidade! Será uma oportunidade incrível de conhecer outros membros em um ambiente acolhedor. Data: próximo sábado às 18h. Local: Sinagoga Beth Israel.', priority: 'medium', category: 'Eventos', published_at: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: '3', title: 'Nova Funcionalidade: Chat em Tempo Real', content: 'Agora você pode conversar em tempo real com seus matches! Acesse a aba "Conversas" no menu para iniciar uma conversa. Lembre-se de manter sempre o respeito e os valores da Torá em suas interações.', priority: 'high', category: 'Novidades', published_at: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: '4', title: 'Dica: Complete Seu Questionário', content: 'Perfis com questionário completo recebem 3x mais matches! Reserve 10 minutos para responder as perguntas de compatibilidade e aumentar suas chances de encontrar seu bashert.', priority: 'low', category: 'Dicas', published_at: new Date(Date.now() - 7 * 86400000).toISOString() },
  { id: '5', title: 'Shiur Especial com Rav Yosef Azulay', content: 'Nesta quinta-feira às 20h, teremos um shiur ao vivo sobre "Preparação Espiritual para o Casamento" com o Rav Yosef Azulay. Acesse a aba "Palavra do Rav" para assistir.', priority: 'medium', category: 'Eventos', published_at: new Date(Date.now() - 10 * 86400000).toISOString() },
  { id: '6', title: 'Mazal Tov! Novo Casal Formado', content: 'Com muita alegria, anunciamos que mais um casal se conheceu através do Kesher e estão noivos! Sarah e Daniel se conheceram há 6 meses e agora estão planejando o casamento. Que HaShem abençoe essa união!', priority: 'low', category: 'Celebrações', published_at: new Date(Date.now() - 14 * 86400000).toISOString() },
];

export default function AnnouncementsPage() {
  const supabase = createClient();
  const [announcements, setAnnouncements] = useState<Announcement[]>(TEST_MODE ? MOCK_ANNOUNCEMENTS : []);
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      setAnnouncements(data || []);
    } catch (err) {
      console.error('Erro ao carregar comunicados:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 border-red-200 text-red-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'low':
        return 'bg-blue-100 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-200 text-gray-800';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-5 h-5" />;
      case 'medium':
        return <Info className="w-5 h-5" />;
      case 'low':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Urgente';
      case 'medium':
        return 'Importante';
      case 'low':
        return 'Informativo';
      default:
        return 'Info';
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
          <p className="text-gray-600">Carregando comunicados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {announcements.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Nenhum comunicado no momento
            </h2>
            <p className="text-gray-600">
              Você será notificado quando houver novidades importantes.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map(announcement => (
              <div
                key={announcement.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className={`px-4 py-3 border-l-4 ${getPriorityColor(announcement.priority)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getPriorityIcon(announcement.priority)}
                      <span className="text-sm font-semibold">
                        {getPriorityLabel(announcement.priority)}
                      </span>
                      <span className="text-sm">• {announcement.category}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      {new Date(announcement.published_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-3">
                    {announcement.title}
                  </h2>
                  <div className="prose prose-blue max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                  </div>

                  {announcement.expires_at && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-500">
                        Este comunicado expira em{' '}
                        {new Date(announcement.expires_at).toLocaleDateString('pt-BR')}
                      </p>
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
