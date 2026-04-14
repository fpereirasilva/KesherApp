"use client";

import { useRouter } from 'next/navigation';

import {
  ArrowLeft, Layers, Users, CreditCard, ClipboardList, Radio,
  Database, Server, Shield, GitBranch, Workflow, Zap, Lock,
  Heart, MessageCircle, Bell, CheckCircle, XCircle, Clock,
  ArrowRight, Box, FileCode, Globe
} from 'lucide-react';
import { useState } from 'react';

export default function ArchitecturePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'flow' | 'modules' | 'security' | 'integrations'>('flow');

  const tabs = [
    { id: 'flow', label: 'Fluxo do Usuário', icon: Workflow },
    { id: 'modules', label: 'Módulos', icon: Box },
    { id: 'security', label: 'Segurança', icon: Shield },
    { id: 'integrations', label: 'Integrações', icon: Globe }
  ];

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
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Layers className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Arquitetura de Funcionalidades</h1>
              <p className="text-gray-600">Visão completa da arquitetura técnica e fluxos do sistema</p>
            </div>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            <Lock size={14} />
            Acesso exclusivo para Super Administradores
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium transition ${
                    activeTab === tab.id
                      ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50/50'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-8">
            {activeTab === 'flow' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Fluxo Completo do Usuário</h2>
                  <p className="text-gray-600 mb-6">
                    Jornada completa desde o cadastro até o uso pleno da plataforma.
                  </p>
                </div>

                {/* Fluxo Visual */}
                <div className="relative">
                  {/* Etapa 1: Landing */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                        <Globe className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div className="w-0.5 h-16 bg-emerald-200 my-2"></div>
                    </div>
                    <div className="flex-1 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-emerald-900">1. Landing Page</h3>
                        <code className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded">GET /</code>
                      </div>
                      <p className="text-sm text-emerald-700 mb-2">Página pública de apresentação do Kesher App</p>
                      <div className="text-xs text-emerald-600">
                        <div>✓ Apresentação do app</div>
                        <div>✓ Botão "Criar Conta"</div>
                        <div>✓ Link para login</div>
                      </div>
                    </div>
                  </div>

                  {/* Etapa 2: Cadastro */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="w-0.5 h-16 bg-green-200 my-2"></div>
                    </div>
                    <div className="flex-1 bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-green-900">2. Cadastro Público</h3>
                        <code className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">POST /signup</code>
                      </div>
                      <p className="text-sm text-green-700 mb-2">Formulário de cadastro self-service</p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-green-600">
                        <div>✓ Nome completo + nome de exibição</div>
                        <div>✓ Email + telefone</div>
                        <div>✓ Data nascimento (18+)</div>
                        <div>✓ Senha (8+ caracteres)</div>
                        <div>✓ Aceite de termos</div>
                        <div>✓ Consentimento LGPD</div>
                      </div>
                      <div className="mt-3 p-2 bg-green-100 rounded text-xs">
                        <strong>→ Ação:</strong> Cria usuário no Supabase Auth + registro inicial em profiles
                      </div>
                    </div>
                  </div>

                  {/* Etapa 3: Pagamento */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-amber-600" />
                      </div>
                      <div className="w-0.5 h-16 bg-amber-200 my-2"></div>
                    </div>
                    <div className="flex-1 bg-amber-50 border border-amber-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-amber-900">3. Escolha de Plano</h3>
                        <code className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">GET /plans</code>
                      </div>
                      <p className="text-sm text-amber-700 mb-2">Seleção e pagamento de assinatura mensal</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded p-2 border border-amber-200">
                          <div className="font-semibold text-amber-900 text-sm">Shidduch Consciente</div>
                          <div className="text-2xl font-bold text-amber-600">R$ 36<span className="text-sm">/mês</span></div>
                          <div className="text-xs text-amber-600 mt-1">5 matches/dia, supervisão obrigatória</div>
                        </div>
                        <div className="bg-white rounded p-2 border border-amber-200">
                          <div className="font-semibold text-amber-900 text-sm">Conexão Aberta</div>
                          <div className="text-2xl font-bold text-amber-600">R$ 72<span className="text-sm">/mês</span></div>
                          <div className="text-xs text-amber-600 mt-1">Ilimitado, supervisão opcional</div>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <div className="flex-1 bg-white p-2 rounded border border-amber-200 text-xs text-center">
                          <div className="text-green-600 font-semibold">💚 PIX</div>
                          <div className="text-gray-600">Instantâneo</div>
                        </div>
                        <div className="flex-1 bg-white p-2 rounded border border-amber-200 text-xs text-center">
                          <div className="text-blue-600 font-semibold">📄 Boleto</div>
                          <div className="text-gray-600">1-3 dias</div>
                        </div>
                        <div className="flex-1 bg-white p-2 rounded border border-amber-200 text-xs text-center">
                          <div className="text-purple-600 font-semibold">💳 Cartão</div>
                          <div className="text-gray-600">Recorrente</div>
                        </div>
                      </div>
                      <div className="mt-3 p-2 bg-amber-100 rounded text-xs">
                        <strong>→ Ação:</strong> Cria cliente + assinatura no Asaas → Salva em user_subscriptions
                      </div>
                    </div>
                  </div>

                  {/* Etapa 4: Questionário */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                        <ClipboardList className="w-6 h-6 text-teal-600" />
                      </div>
                      <div className="w-0.5 h-16 bg-teal-200 my-2"></div>
                    </div>
                    <div className="flex-1 bg-teal-50 border border-teal-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-teal-900">4. Questionário Completo</h3>
                        <code className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded">GET /complete-questionnaire</code>
                      </div>
                      <p className="text-sm text-teal-700 mb-2">5 seções obrigatórias + upload de foto</p>
                      <div className="grid grid-cols-5 gap-2 mb-2">
                        <div className="bg-white p-2 rounded border border-teal-200 text-center text-xs">
                          <div className="font-semibold text-teal-900">A</div>
                          <div className="text-teal-600">Perfil Básico</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-teal-200 text-center text-xs">
                          <div className="font-semibold text-teal-900">B</div>
                          <div className="text-teal-600">Espiritual</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-teal-200 text-center text-xs">
                          <div className="font-semibold text-teal-900">C</div>
                          <div className="text-teal-600">Contexto</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-teal-200 text-center text-xs">
                          <div className="font-semibold text-teal-900">D</div>
                          <div className="text-teal-600">Preferências</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-teal-200 text-center text-xs">
                          <div className="font-semibold text-teal-900">E</div>
                          <div className="text-teal-600">Foto</div>
                        </div>
                      </div>
                      <div className="text-xs text-teal-600 space-y-1">
                        <div>✓ Gênero, interesse, localização, bio</div>
                        <div>✓ Bnei Noach, Sete Leis, nível observância</div>
                        <div>✓ Educação, profissão, estado civil, filhos</div>
                        <div>✓ Faixa etária desejada, distância</div>
                        <div>✓ Upload câmera OU galeria (obrigatório)</div>
                      </div>
                      <div className="mt-3 p-2 bg-teal-100 rounded text-xs">
                        <strong>→ Ação:</strong> Atualiza ~20 campos em profiles + upload Storage → questionnaire_completed = true
                      </div>
                    </div>
                  </div>

                  {/* Etapa 5: Feed Social */}
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center">
                        <Radio className="w-6 h-6 text-sky-600" />
                      </div>
                    </div>
                    <div className="flex-1 bg-sky-50 border border-sky-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-sky-900">5. Feed Social + App Completo</h3>
                        <code className="text-xs bg-sky-100 text-sky-800 px-2 py-1 rounded">GET /feed</code>
                      </div>
                      <p className="text-sm text-sky-700 mb-2">Acesso completo a todas funcionalidades</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-white p-2 rounded border border-sky-200">
                          <Heart className="w-4 h-4 text-pink-600 mb-1" />
                          <div className="font-semibold text-sky-900">Matches</div>
                          <div className="text-sky-600">Compatibilidade</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-sky-200">
                          <MessageCircle className="w-4 h-4 text-green-600 mb-1" />
                          <div className="font-semibold text-sky-900">Conversas</div>
                          <div className="text-sky-600">Chat privado</div>
                        </div>
                        <div className="bg-white p-2 rounded border border-sky-200">
                          <Radio className="w-4 h-4 text-blue-600 mb-1" />
                          <div className="font-semibold text-sky-900">Feed Social</div>
                          <div className="text-sky-600">Posts, likes</div>
                        </div>
                      </div>
                      <div className="mt-3 p-2 bg-sky-100 rounded text-xs">
                        <strong>→ Dashboard ativo:</strong> Usuário pode usar todo o sistema
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'modules' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Módulos do Sistema</h2>

                <div className="grid lg:grid-cols-2 gap-4">
                  {/* Módulo: Autenticação */}
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Lock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-blue-900">Autenticação & Autorização</h3>
                        <code className="text-xs text-blue-600">Supabase Auth</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-blue-800">
                      <div>• <strong>Cadastro:</strong> Email/senha com validações</div>
                      <div>• <strong>Login:</strong> Session-based auth</div>
                      <div>• <strong>RLS:</strong> Row Level Security em todas tabelas</div>
                      <div>• <strong>Roles:</strong> user, admin, super_admin, rabbi</div>
                    </div>
                  </div>

                  {/* Módulo: Pagamentos */}
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-amber-900">Sistema de Pagamentos</h3>
                        <code className="text-xs text-amber-600">Asaas Payment Gateway</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-amber-800">
                      <div>• <strong>Métodos:</strong> PIX, Boleto, Cartão</div>
                      <div>• <strong>Planos:</strong> Shidduch (R$36), Conexão (R$72)</div>
                      <div>• <strong>Recorrência:</strong> Mensal automática</div>
                      <div>• <strong>Webhook:</strong> Confirmação em tempo real</div>
                    </div>
                  </div>

                  {/* Módulo: Perfis */}
                  <div className="bg-cyan-50 border-2 border-cyan-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-cyan-600 rounded-lg flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-cyan-900">Gestão de Perfis</h3>
                        <code className="text-xs text-cyan-600">profiles table + Storage</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-cyan-800">
                      <div>• <strong>Dados:</strong> 20+ campos (pessoal, espiritual, preferências)</div>
                      <div>• <strong>Fotos:</strong> Supabase Storage bucket</div>
                      <div>• <strong>Upload:</strong> Câmera OU galeria</div>
                      <div>• <strong>Validação:</strong> Campos obrigatórios + regex</div>
                    </div>
                  </div>

                  {/* Módulo: Matches */}
                  <div className="bg-pink-50 border-2 border-pink-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center">
                        <Heart className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-pink-900">Sistema de Matches</h3>
                        <code className="text-xs text-pink-600">matches table + algoritmo</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-pink-800">
                      <div>• <strong>Algoritmo:</strong> Compatibilidade por questionário</div>
                      <div>• <strong>Filtros:</strong> Idade, localização, observância</div>
                      <div>• <strong>Limites:</strong> 5/dia (Shidduch), ilimitado (Conexão)</div>
                      <div>• <strong>Status:</strong> pending, approved, rejected</div>
                    </div>
                  </div>

                  {/* Módulo: Conversas */}
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                        <MessageCircle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-green-900">Chat Privado</h3>
                        <code className="text-xs text-green-600">conversations + messages</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-green-800">
                      <div>• <strong>Real-time:</strong> Supabase Realtime subscriptions</div>
                      <div>• <strong>Moderação:</strong> Palavras bloqueadas automáticas</div>
                      <div>• <strong>Supervisão:</strong> Rabino pode monitorar (opt-in)</div>
                      <div>• <strong>Status:</strong> read, unread, archived</div>
                    </div>
                  </div>

                  {/* Módulo: Feed Social */}
                  <div className="bg-sky-50 border-2 border-sky-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center">
                        <Radio className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sky-900">Feed Social</h3>
                        <code className="text-xs text-sky-600">social_posts + likes + comments</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-sky-800">
                      <div>• <strong>Posts:</strong> Texto (5000 chars) + mídia opcional</div>
                      <div>• <strong>Interações:</strong> Curtir, comentar, compartilhar</div>
                      <div>• <strong>Comentários:</strong> Aninhados (respostas)</div>
                      <div>• <strong>Timeline:</strong> Ordenação cronológica inversa</div>
                    </div>
                  </div>

                  {/* Módulo: Conteúdo Espiritual */}
                  <div className="bg-violet-50 border-2 border-violet-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-violet-600 rounded-lg flex items-center justify-center">
                        <FileCode className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-violet-900">Palavra do Rav</h3>
                        <code className="text-xs text-violet-600">palavras + Storage</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-violet-800">
                      <div>• <strong>Tipos:</strong> Texto, áudio, vídeo</div>
                      <div>• <strong>Categorias:</strong> Torá, mitzvot, hashkafá</div>
                      <div>• <strong>Aprovação:</strong> Admin review antes publicação</div>
                      <div>• <strong>Métricas:</strong> Visualizações, favoritos</div>
                    </div>
                  </div>

                  {/* Módulo: Moderação */}
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-red-900">Moderação & Alertas</h3>
                        <code className="text-xs text-red-600">alerts + blocked_words</code>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-red-800">
                      <div>• <strong>Automático:</strong> Detecção palavras-chave</div>
                      <div>• <strong>Edge Function:</strong> Processamento questionário</div>
                      <div>• <strong>Severidade:</strong> low, medium, high, critical</div>
                      <div>• <strong>Ação:</strong> Admin review + notas</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Camadas de Segurança</h2>

                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-blue-900 mb-2">1. Autenticação (Supabase Auth)</h3>
                        <div className="grid md:grid-cols-2 gap-3 text-sm text-blue-800">
                          <div>✓ JWT tokens (access + refresh)</div>
                          <div>✓ Session-based authentication</div>
                          <div>✓ Senha hash (bcrypt)</div>
                          <div>✓ Email verification</div>
                          <div>✓ Password reset flow</div>
                          <div>✓ Rate limiting (DoS protection)</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Lock className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-purple-900 mb-2">2. Row Level Security (RLS)</h3>
                        <div className="text-sm text-purple-800 space-y-2">
                          <div className="font-semibold">Políticas em TODAS as tabelas:</div>
                          <div className="grid md:grid-cols-2 gap-3">
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">profiles</code>
                              <div className="text-xs mt-1">Usuário vê apenas próprio perfil</div>
                            </div>
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">social_posts</code>
                              <div className="text-xs mt-1">Todos veem, só autor edita/deleta</div>
                            </div>
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">post_likes</code>
                              <div className="text-xs mt-1">Todos veem, só dono cria/deleta</div>
                            </div>
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">messages</code>
                              <div className="text-xs mt-1">Apenas participantes da conversa</div>
                            </div>
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">admin_users</code>
                              <div className="text-xs mt-1">Apenas super_admins</div>
                            </div>
                            <div>
                              <code className="text-xs bg-purple-100 px-2 py-1 rounded">user_subscriptions</code>
                              <div className="text-xs mt-1">Usuário vê própria assinatura</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Database className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-green-900 mb-2">3. Proteção de Dados (LGPD)</h3>
                        <div className="grid md:grid-cols-2 gap-3 text-sm text-green-800">
                          <div>✓ Consentimento explícito (checkbox)</div>
                          <div>✓ Criptografia em trânsito (HTTPS)</div>
                          <div>✓ Criptografia em repouso (Supabase)</div>
                          <div>✓ Dados sensíveis: hash/encrypt</div>
                          <div>✓ Logs de auditoria (activity_log)</div>
                          <div>✓ Direito ao esquecimento (soft delete)</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Bell className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-red-900 mb-2">4. Moderação Proativa</h3>
                        <div className="grid md:grid-cols-2 gap-3 text-sm text-red-800">
                          <div>✓ Lista de palavras bloqueadas</div>
                          <div>✓ Filtro automático em mensagens</div>
                          <div>✓ Alertas de risco (questionário)</div>
                          <div>✓ Monitoramento rabínico (opt-in)</div>
                          <div>✓ Review manual de conteúdo</div>
                          <div>✓ Edge Function processamento</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-amber-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Server className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-amber-900 mb-2">5. API & Backend</h3>
                        <div className="grid md:grid-cols-2 gap-3 text-sm text-amber-800">
                          <div>✓ API keys em variáveis de ambiente</div>
                          <div>✓ Service role para admin ops</div>
                          <div>✓ CORS configurado</div>
                          <div>✓ Input validation (Zod/Yup)</div>
                          <div>✓ SQL injection protection (Supabase)</div>
                          <div>✓ XSS protection (sanitização)</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Integrações Externas</h2>

                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Database className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-blue-900">Supabase</h3>
                        <div className="text-sm text-blue-700">Backend-as-a-Service</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-blue-800">
                      <div><strong>Auth:</strong> Autenticação + autorização</div>
                      <div><strong>Database:</strong> PostgreSQL gerenciado</div>
                      <div><strong>Storage:</strong> Armazenamento de arquivos</div>
                      <div><strong>Edge Functions:</strong> Serverless Deno</div>
                      <div><strong>Realtime:</strong> WebSocket subscriptions</div>
                    </div>
                    <div className="mt-3 p-2 bg-blue-200 rounded text-xs font-mono">
                      supabase.co/dashboard
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-amber-600 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-amber-900">Asaas</h3>
                        <div className="text-sm text-amber-700">Payment Gateway Brasil</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-amber-800">
                      <div><strong>Métodos:</strong> PIX, Boleto, Cartão</div>
                      <div><strong>Recorrência:</strong> Assinaturas mensais</div>
                      <div><strong>Webhook:</strong> Confirmações em tempo real</div>
                      <div><strong>API:</strong> REST com autenticação por token</div>
                      <div><strong>Sandbox:</strong> Ambiente de testes disponível</div>
                    </div>
                    <div className="mt-3 p-2 bg-amber-200 rounded text-xs font-mono">
                      API Key: $aact_prod_...
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                        <Globe className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-purple-900">Vercel</h3>
                        <div className="text-sm text-purple-700">Hosting & Deployment</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-purple-800">
                      <div><strong>Deploy:</strong> Git push automático</div>
                      <div><strong>CDN:</strong> Edge network global</div>
                      <div><strong>SSL:</strong> HTTPS automático</div>
                      <div><strong>Analytics:</strong> Web vitals monitoring</div>
                      <div><strong>Preview:</strong> Deploy de branches</div>
                    </div>
                    <div className="mt-3 p-2 bg-purple-200 rounded text-xs font-mono">
                      vercel.com/dashboard
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                        <GitBranch className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-green-900">GitHub</h3>
                        <div className="text-sm text-green-700">Version Control</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-green-800">
                      <div><strong>Versionamento:</strong> Git flow completo</div>
                      <div><strong>CI/CD:</strong> Integração com Vercel</div>
                      <div><strong>Colaboração:</strong> PRs + code review</div>
                      <div><strong>Issues:</strong> Bug tracking</div>
                      <div><strong>Actions:</strong> Automação workflows</div>
                    </div>
                    <div className="mt-3 p-2 bg-green-200 rounded text-xs font-mono">
                      github.com/repository
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-600" />
                    Fluxo de Integração: Pagamento
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Frontend:</strong> Usuário escolhe plano → Envia para Asaas API
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ArrowRight className="w-5 h-5 text-gray-400 ml-3" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Asaas:</strong> Processa pagamento → Gera QR Code/Boleto/Cobra cartão
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ArrowRight className="w-5 h-5 text-gray-400 ml-3" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">3</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Cliente paga:</strong> PIX no banco / Paga boleto / Cartão aprovado
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ArrowRight className="w-5 h-5 text-gray-400 ml-3" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">4</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Asaas Webhook:</strong> POST /asaas-webhook com evento PAYMENT_RECEIVED
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ArrowRight className="w-5 h-5 text-gray-400 ml-3" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm">5</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Edge Function:</strong> Atualiza user_subscriptions → status = 'active'
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ArrowRight className="w-5 h-5 text-gray-400 ml-3" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-sky-600 rounded-full flex items-center justify-center text-white font-bold text-sm">6</div>
                      <div className="flex-1 bg-white rounded p-2 border border-gray-200 text-sm">
                        <strong>Frontend:</strong> Usuário tem acesso liberado ao sistema completo
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
