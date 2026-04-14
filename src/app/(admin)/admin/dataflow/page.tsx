"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft,
  Database,
  Users,
  MessageCircle,
  Heart,
  Shield,
  AlertTriangle,
  Megaphone,
  Image,
  Book,
  Activity,
  GitBranch,
  ArrowRight
} from 'lucide-react';

export default function DataFlowPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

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

    if (!adminUser) {
      router.push('/admin/dashboard');
      return;
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Database className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const dataFlow = [
    {
      title: 'Entrada de Usuários',
      icon: Users,
      color: 'blue',
      steps: [
        { label: 'Landing Page', desc: 'Usuário acessa o site', next: true },
        { label: 'Cadastro/Login', desc: 'Cria conta ou faz login', next: true },
        { label: 'Setup Perfil', desc: 'Completa dados básicos', next: true },
        { label: 'Questionário', desc: '8 seções de compatibilidade', next: true },
        { label: 'Dashboard', desc: 'Acesso completo ao sistema', next: false }
      ]
    },
    {
      title: 'Sistema de Matches',
      icon: Heart,
      color: 'pink',
      steps: [
        { label: 'Algoritmo', desc: 'Calcula compatibilidade baseado em questionário', next: true },
        { label: 'Sugestões', desc: 'Exibe matches mais compatíveis', next: true },
        { label: 'Interesse', desc: 'Usuário demonstra interesse', next: true },
        { label: 'Match', desc: 'Interesse mútuo = match confirmado', next: true },
        { label: 'Conversa', desc: 'Chat liberado entre o casal', next: false }
      ]
    },
    {
      title: 'Moderação de Conteúdo',
      icon: Shield,
      color: 'green',
      steps: [
        { label: 'Filtros Automáticos', desc: 'Sistema bloqueia palavras proibidas', next: true },
        { label: 'Alertas', desc: 'Edge Function gera alertas em tempo real', next: true },
        { label: 'Painel Admin', desc: 'Administrador revisa alertas', next: true },
        { label: 'Ação', desc: 'Resolve, descarta ou bloqueia usuário', next: false }
      ]
    },
    {
      title: 'Sistema de Comunicação',
      icon: MessageCircle,
      color: 'indigo',
      steps: [
        { label: 'Match Confirmado', desc: 'Chat privado é criado', next: true },
        { label: 'Mensagens', desc: 'Usuários trocam mensagens', next: true },
        { label: 'Filtro', desc: 'Conteúdo passa por filtros', next: true },
        { label: 'Notificações', desc: 'Push/email para nova mensagem', next: true },
        { label: 'Histórico', desc: 'Armazenado no banco de dados', next: false }
      ]
    },
    {
      title: 'Conteúdo e Engajamento',
      icon: Book,
      color: 'purple',
      steps: [
        { label: 'Palavra do Rav', desc: 'Admin publica conteúdo espiritual', next: true },
        { label: 'Feed', desc: 'Usuários visualizam no dashboard', next: true },
        { label: 'Interação', desc: 'Curtidas, comentários, compartilhar', next: true },
        { label: 'Analytics', desc: 'Métricas de engajamento', next: false }
      ]
    },
    {
      title: 'Sistema Administrativo',
      icon: Activity,
      color: 'orange',
      steps: [
        { label: 'Login Admin', desc: 'Acesso com permissões', next: true },
        { label: 'Dashboard', desc: 'Visão geral do sistema', next: true },
        { label: 'Módulos', desc: '12 áreas de gestão', next: true },
        { label: 'Ações', desc: 'Moderação, aprovações, configurações', next: true },
        { label: 'Logs', desc: 'Registro de todas as ações', next: false }
      ]
    }
  ];

  const databases = [
    { name: 'profiles', desc: 'Dados dos usuários', icon: Users, records: '~1000' },
    { name: 'questionnaires', desc: 'Respostas do questionário', icon: Database, records: '~1000' },
    { name: 'matches', desc: 'Relacionamentos e compatibilidade', icon: Heart, records: '~5000' },
    { name: 'conversations', desc: 'Chats entre usuários', icon: MessageCircle, records: '~500' },
    { name: 'messages', desc: 'Histórico de mensagens', icon: MessageCircle, records: '~50000' },
    { name: 'alerts', desc: 'Alertas de moderação', icon: AlertTriangle, records: '~200' },
    { name: 'announcements', desc: 'Anúncios do sistema', icon: Megaphone, records: '~50' },
    { name: 'advertisements', desc: 'Publicidade aprovada', icon: Image, records: '~30' },
    { name: 'palavras', desc: 'Conteúdo Palavra do Rav', icon: Book, records: '~100' },
    { name: 'admin_users', desc: 'Administradores', icon: Shield, records: '~10' }
  ];

  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
    pink: { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200' },
    green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => router.push('/admin/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft size={20} />
          Voltar ao Dashboard
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <GitBranch className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Fluxo de Dados e Mapeamento</h1>
          </div>
          <p className="text-gray-600">Arquitetura e fluxo de informações do sistema Kesher</p>
        </div>

        <div className="grid gap-6 mb-8">
          {dataFlow.map((flow, idx) => {
            const colors = colorMap[flow.color];
            const Icon = flow.icon;

            return (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${colors.text}`} />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{flow.title}</h2>
                </div>

                <div className="flex items-center gap-4 overflow-x-auto pb-2">
                  {flow.steps.map((step, stepIdx) => (
                    <div key={stepIdx} className="flex items-center gap-4 flex-shrink-0">
                      <div className={`${colors.bg} ${colors.border} border-2 rounded-lg p-4 min-w-[200px]`}>
                        <div className={`font-semibold ${colors.text} mb-1`}>{step.label}</div>
                        <div className="text-sm text-gray-600">{step.desc}</div>
                      </div>
                      {step.next && <ArrowRight className={`${colors.text} flex-shrink-0`} size={24} />}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <Database className="w-8 h-8 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">Estrutura do Banco de Dados</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {databases.map((db, idx) => {
              const Icon = db.icon;
              return (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-sm font-semibold text-gray-900 mb-1">{db.name}</div>
                      <div className="text-sm text-gray-600 mb-2">{db.desc}</div>
                      <div className="text-xs text-gray-500">~{db.records} registros</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-400 rounded-xl p-6 text-white">
          <h3 className="text-xl font-bold mb-3">Tecnologias Utilizadas</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-semibold mb-2">Frontend</div>
              <ul className="space-y-1 opacity-90">
                <li>• React + TypeScript</li>
                <li>• Vite</li>
                <li>• Tailwind CSS</li>
                <li>• React Router</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Backend</div>
              <ul className="space-y-1 opacity-90">
                <li>• Supabase (PostgreSQL)</li>
                <li>• Edge Functions (Deno)</li>
                <li>• Row Level Security</li>
                <li>• Real-time subscriptions</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Segurança</div>
              <ul className="space-y-1 opacity-90">
                <li>• Autenticação JWT</li>
                <li>• RLS Policies</li>
                <li>• Filtros de conteúdo</li>
                <li>• Sistema de alertas</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
