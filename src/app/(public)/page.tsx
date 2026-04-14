"use client";

import { useState } from 'react';
import {
  Heart, Shield, Users, LogIn, CreditCard,
  MessageSquare, Star, Check, ChevronDown, ChevronUp, Mail,
  ArrowRight, BookOpen, Lock, Globe, Award,
  UserCheck, AlertTriangle, Smartphone, Bell,
  QrCode, Receipt, Video, BookMarked, Headphones
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';


export default function LandingPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const mainFeatures = [
    {
      icon: Shield,
      title: 'Seguro e Supervisionado',
      description: 'Ambiente protegido com acompanhamento do Casamento Inteiro e supervisão do Rav Yacov.',
      color: 'bg-blue-100', iconColor: 'text-blue-600'
    },
    {
      icon: Users,
      title: 'Compatibilidade Real',
      description: 'Questionário com 8 seções avaliando dados pessoais, espiritualidade, relações, perfil emocional, família, finanças, valores e propósito.',
      color: 'bg-emerald-100', iconColor: 'text-emerald-600'
    },
    {
      icon: Heart,
      title: 'Sistema de Matches',
      description: 'Algoritmo baseado em valores judaicos com likes, matches mútuos e indicação de compatibilidade por score.',
      color: 'bg-rose-100', iconColor: 'text-rose-600'
    },
    {
      icon: MessageSquare,
      title: 'Chat Seguro em Tempo Real',
      description: 'Conversas moderadas com filtros automáticos de segurança para sua proteção.',
      color: 'bg-purple-100', iconColor: 'text-purple-600'
    },
    {
      icon: BookOpen,
      title: 'Palavra do Rav',
      description: 'Conteúdo espiritual exclusivo: vídeos de orientação rabínica, áudios, shiurim, artigos e textos de Torá.',
      color: 'bg-amber-100', iconColor: 'text-amber-600'
    },
    {
      icon: UserCheck,
      title: 'Perfis Verificados',
      description: 'Sistema de aprovação de novos usuários com verificação. Todos os perfis são autênticos.',
      color: 'bg-cyan-100', iconColor: 'text-cyan-600'
    },
    {
      icon: Smartphone,
      title: 'App Instalável',
      description: 'Instale em Android e iOS com interface responsiva e funcionalidade completa.',
      color: 'bg-indigo-100', iconColor: 'text-indigo-600'
    },
    {
      icon: Bell,
      title: 'Alerta aos 90 Dias',
      description: 'Sistema de notificação automática quando uma conversa atinge 90 dias, com acompanhamento do casamenteiro.',
      color: 'bg-pink-100', iconColor: 'text-pink-600'
    }
  ];

  const questionnaireCategories = [
    { icon: '👤', title: 'Dados Pessoais e Contexto' },
    { icon: '✡️', title: 'Caminho Espiritual Judaico' },
    { icon: '💑', title: 'Relacionamento e Intenções' },
    { icon: '🧠', title: 'Perfil Emocional e Psicológico' },
    { icon: '👨‍👩‍👧‍👦', title: 'Família e Convívio' },
    { icon: '💼', title: 'Vida Financeira e Profissional' },
    { icon: '🌟', title: 'Hábitos e Valores' },
    { icon: '🎯', title: 'Propósito e Autoavaliação' },
  ];

  const steps = [
    { number: '1', title: 'Crie sua Conta', description: 'Cadastre-se via email ou redes sociais, escolha seu plano e faça o pagamento via PIX, Boleto ou Cartão.' },
    { number: '2', title: 'Complete seu Perfil', description: 'Preencha suas informações pessoais, adicione fotos e indique seu rabino de referência.' },
    { number: '3', title: 'Responda o Questionário', description: 'Questionário completo com 8 seções avaliando compatibilidade espiritual, emocional e valores fundamentais.' },
    { number: '4', title: 'Encontre Conexões', description: 'Receba matches baseados em compatibilidade real, converse com segurança e construa seu futuro.' }
  ];

  const securityBenefits = [
    { icon: Lock, text: 'Seus dados protegidos e criptografados' },
    { icon: Shield, text: 'Ambiente moderado e seguro' },
    { icon: UserCheck, text: 'Perfis verificados pela equipe' },
    { icon: Globe, text: 'Conexão segura HTTPS' },
  ];

  const contentFilters = [
    '📵 Proteção de dados pessoais',
    '🔒 Conversas privadas e seguras',
    '👥 Moderação ativa da equipe',
    '⚠️ Sistema de alertas para sua proteção',
  ];

  const testimonials = [
    { name: 'Sarah R.', text: '"O Kesher me ajudou a encontrar alguém que compartilha dos mesmos valores e propósito de vida. A supervisão rabínica traz muita segurança."', role: 'Membro desde 2025' },
    { name: 'David M.', text: '"Diferente de outros apps, aqui sinto que as conexões são genuínas. O questionário de compatibilidade faz toda a diferença."', role: 'Membro desde 2025' },
    { name: 'Miriam L.', text: '"A Palavra do Rav e o conteúdo espiritual me orientam na jornada. É muito mais que um app de relacionamentos."', role: 'Membro desde 2025' },
  ];

  const faqs = [
    { question: 'O que é o Kesher?', answer: 'Kesher (קֶשֶׁר) significa "conexão" em hebraico. É uma plataforma moderna de shidduchim (conexões matrimoniais judaicas) que une tradição e tecnologia. Facilitamos conexões conscientes baseadas em valores judaicos, compatibilidade espiritual e propósito de casamento dentro da comunidade judaica.' },
    { question: 'Como funciona a supervisão rabínica?', answer: 'O Rav Yacov é o rabino responsável pelo Kesher, oferecendo orientação espiritual e acompanhamento para os casais. A equipe do Casamento Inteiro trabalha em parceria para garantir um ambiente seguro e propício para conexões verdadeiras.' },
    { question: 'Quais são os planos disponíveis?', answer: 'Gratuito (R$ 0): perfil completo, questionário de compatibilidade, até 3 perfis por dia e 1 match por dia. Shidduch Consciente (R$ 36/mês): até 5 matches por dia, supervisão rabínica, conversa apenas com matches mútuos. Conexão Aberta (R$ 72/mês): matches ilimitados, mensagens sem match mútuo, até 3 conversas simultâneas e acompanhamento preferencial.' },
    { question: 'Quais formas de pagamento são aceitas?', answer: 'Aceitamos PIX (confirmação automática em segundos), Boleto Bancário (vencimento em 3 dias úteis) e Cartão de Crédito (recorrência mensal automática). Renovação automática, cancele a qualquer momento sem multa e reembolso proporcional em 7 dias.' },
    { question: 'Meus dados estão seguros?', answer: 'Sim! Utilizamos as melhores práticas de segurança para proteger seus dados. Seguimos LGPD e GDPR com direito ao esquecimento e exportação de dados. Suas informações pessoais são criptografadas e protegidas.' },
    { question: 'O que o questionário de compatibilidade avalia?', answer: 'São 8 seções completas: Dados Pessoais e Contexto, Caminho Espiritual Judaico, Relacionamento e Intenções, Perfil Emocional e Psicológico, Família e Convívio, Vida Financeira e Profissional, Hábitos e Valores, e Propósito e Autoavaliação.' },
    { question: 'Posso instalar em meu celular?', answer: 'Sim! O Kesher pode ser instalado em Android e iOS como um aplicativo, com interface responsiva e funcionalidade completa.' },
    { question: 'Como funciona a moderação de conversas?', answer: 'O chat possui filtros automáticos para sua segurança. Há limite de conversas por plano e sistema de alerta aos 90 dias para acompanhamento do casamenteiro. A equipe monitora para garantir um ambiente respeitoso.' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-soft">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <h1 className="text-2xl font-bold text-blue-900">Kesher</h1>
            </div>

            <div className="hidden lg:flex items-center gap-5">
              <a href="#sobre" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Sobre</a>
              <a href="#funcionalidades" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Funcionalidades</a>
              <a href="#questionario" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Questionário</a>
              <a href="#como-funciona" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Como Funciona</a>
              <a href="#planos" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Planos</a>
              <a href="#seguranca" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">Segurança</a>
              <a href="#faq" className="text-gray-600 hover:text-blue-600 transition-colors font-medium text-sm">FAQ</a>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={() => router.push('/auth')} className="flex items-center gap-2 px-3 sm:px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium text-sm">
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Entrar</span>
              </button>
              <button onClick={() => router.push('/signup')} className="flex items-center gap-2 px-4 sm:px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all font-medium shadow-sm text-sm">
                Cadastrar
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="/banner-kesher.jpg" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/70 via-blue-900/60 to-blue-950/80"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-4 mb-8 animate-fade-in">
              <div className="w-20 h-20 md:w-28 md:h-28 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform border border-white/30">
                <Heart className="w-12 h-12 md:w-16 md:h-16 text-white" fill="white" />
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <span className="text-blue-300">Kesher</span>
            </h1>
            <p className="text-2xl sm:text-3xl md:text-4xl font-semibold text-white mb-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
              Conexões Conscientes
            </p>
            <p className="text-lg md:text-xl text-blue-200 font-medium mb-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              שידוכים — Shidduchim Modernos com Tradição
            </p>

            <p className="text-lg text-blue-100/90 max-w-3xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.3s' }}>
              Plataforma moderna de shidduchim (conexões matrimoniais judaicas) que une tradição e tecnologia.
              Facilitamos conexões conscientes baseadas em valores judaicos, compatibilidade espiritual
              e propósito de casamento dentro da comunidade judaica — com supervisão rabínica.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-scale-in" style={{ animationDelay: '0.4s' }}>
              <button onClick={() => router.push('/signup')} className="w-full sm:w-auto px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2">
                Começar Minha Jornada <ArrowRight className="w-5 h-5" />
              </button>
              <button onClick={() => router.push('/plans')} className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/80 text-white text-lg font-bold rounded-2xl hover:bg-white/10 transform hover:scale-105 transition-all duration-300">
                <CreditCard className="w-5 h-5" /> Ver Planos
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 mt-12 animate-fade-in" style={{ animationDelay: '0.6s' }}>
              <div className="flex items-center gap-2 text-blue-200"><Lock className="w-4 h-4" /><span className="text-sm font-medium">Dados Protegidos</span></div>
              <div className="flex items-center gap-2 text-blue-200"><Shield className="w-4 h-4" /><span className="text-sm font-medium">Ambiente Seguro</span></div>
              <div className="flex items-center gap-2 text-blue-200"><Award className="w-4 h-4" /><span className="text-sm font-medium">Supervisão Rabínica</span></div>
              <div className="flex items-center gap-2 text-blue-200"><Smartphone className="w-4 h-4" /><span className="text-sm font-medium">App Instalável</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="sobre" className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                O que é o <span className="text-blue-600">Kesher</span>?
              </h2>
              <p className="text-lg text-gray-600 mb-5 leading-relaxed">
                <strong>Kesher</strong> (קֶשֶׁר) significa <em>"conexão"</em> em hebraico.
                É uma plataforma moderna de <strong>shidduchim</strong> (conexões matrimoniais judaicas)
                que une tradição e tecnologia para facilitar encontros significativos dentro da comunidade judaica.
              </p>
              <p className="text-lg text-gray-600 mb-5 leading-relaxed">
                Com <strong>supervisão rabínica</strong> do Rav Yacov, questionário de compatibilidade
                com <strong>8 seções abrangentes</strong>, chat seguro em tempo real com filtros de
                conteúdo e um ambiente totalmente moderado pela equipe do Casamento Inteiro.
              </p>
              <p className="text-lg text-gray-600 mb-5 leading-relaxed">
                O Kesher oferece pagamentos simples via <strong>PIX, Boleto ou Cartão</strong>,
                pode ser instalado no seu celular e funciona em qualquer dispositivo.
              </p>
              <p className="text-gray-500 italic">
                "Cada encontro é uma oportunidade de luz. O Kesher não une apenas pessoas,
                mas propósitos — para que cada casal formado seja um reflexo da bênção divina."
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-8 md:p-10">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0"><Globe className="w-6 h-6 text-blue-600" /></div>
                  <div><h3 className="font-bold text-gray-800 mb-1">Comunidade Global</h3><p className="text-gray-600 text-sm">Conectando judeus de todo o Brasil e do mundo com matches baseados em valores.</p></div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0"><Shield className="w-6 h-6 text-emerald-600" /></div>
                  <div><h3 className="font-bold text-gray-800 mb-1">Supervisão Rabínica</h3><p className="text-gray-600 text-sm">Rav Yacov como rabino responsável, oferecendo orientação espiritual.</p></div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0"><Heart className="w-6 h-6 text-amber-600" /></div>
                  <div><h3 className="font-bold text-gray-800 mb-1">Casamento Inteiro</h3><p className="text-gray-600 text-sm">Acompanhamento espiritual completo do início ao casamento com alerta aos 90 dias.</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="funcionalidades" className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Principais Funcionalidades</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Tudo o que você precisa para encontrar conexões conscientes, com segurança e supervisão completa.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mainFeatures.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-7 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                <div className={`w-13 h-13 ${feature.color} rounded-2xl flex items-center justify-center mb-4 w-14 h-14`}>
                  <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Questionnaire Section */}
      <section id="questionario" className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Questionário de Compatibilidade</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              8 seções abrangentes que avaliam a verdadeira compatibilidade entre as pessoas.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {questionnaireCategories.map((cat, i) => (
              <div key={i} className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-5 border border-blue-100 text-center hover:shadow-md transition-all">
                <span className="text-3xl mb-3 block">{cat.icon}</span>
                <h4 className="font-semibold text-gray-800 text-sm">{cat.title}</h4>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-blue-50 rounded-2xl p-8 max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">Sistema de Acompanhamento</h3>
            <p className="text-gray-600 text-center mb-6">
              A equipe do Casamento Inteiro acompanha os casais e oferece suporte em casos que precisam de atenção especial.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {['Acompanhamento personalizado', 'Orientação para relacionamentos', 'Suporte em momentos importantes', 'Mediação quando necessário', 'Aconselhamento rabínico', 'Celebração de conquistas', 'Preparação para noivado', 'Apoio contínuo'].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="como-funciona" className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Como Funciona</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Em 4 passos, você estará conectado com pessoas que compartilham seus valores.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center relative">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg">
                  {step.number}
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-blue-200"></div>
                )}
                <h3 className="text-lg font-bold text-gray-800 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section id="planos" className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Planos de Assinatura</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Três planos para cada fase da sua jornada — incluindo opção gratuita.
            </p>
          </div>

          {/* Payment methods */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-12">
            <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full border border-green-200">
              <QrCode className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-700">PIX — Confirmação instantânea</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
              <Receipt className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Boleto — 3 dias úteis</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-full border border-purple-200">
              <CreditCard className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">Cartão — Recorrência automática</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Plan 0 - Gratuito */}
            <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-gray-400 to-gray-500 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Gratuito</h3>
                  <p className="text-sm text-gray-500">Explore a plataforma</p>
                </div>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">Grátis</span>
              </div>
              <ul className="space-y-2.5 mb-8">
                {['Criar perfil completo', 'Responder questionário de compatibilidade', 'Visualizar até 3 perfis por dia', 'Acesso à Palavra do Rav (limitado)', 'Receber até 1 match por dia', 'Suporte via email'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => router.push('/signup')} className="w-full py-3 border-2 border-gray-400 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all">
                Começar Grátis
              </button>
            </div>

            {/* Plan 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" fill="white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Shidduch Consciente</h3>
                  <p className="text-sm text-gray-500">Com supervisão rabínica</p>
                </div>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">R$ 36</span>
                <span className="text-gray-500">/mês</span>
              </div>
              <ul className="space-y-2.5 mb-8">
                {['Até 5 matches por dia', 'Supervisão rabínica', 'Conversa apenas com matches mútuos', 'Filtros básicos de busca', 'Acesso a conteúdo espiritual', 'Perfil destacado na comunidade', 'Suporte via chat'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => router.push('/signup')} className="w-full py-3 border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all">
                Escolher Plano
              </button>
            </div>

            {/* Plan 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-md border-2 border-blue-600 hover:shadow-xl transition-all duration-300 relative">
              <div className="absolute -top-3 right-6 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold">Popular</div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Conexão Aberta</h3>
                  <p className="text-sm text-gray-500">Liberdade total com acompanhamento</p>
                </div>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">R$ 72</span>
                <span className="text-gray-500">/mês</span>
              </div>
              <ul className="space-y-2.5 mb-8">
                {['Matches e mensagens ILIMITADAS', 'Supervisão rabínica opcional', 'Pode iniciar conversa sem match mútuo', 'Até 3 conversas simultâneas', 'Acompanhamento preferencial da equipe', 'Alerta automático aos 90 dias', 'Filtros avançados', 'Suporte prioritário'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => router.push('/signup')} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg">
                Escolher Plano
              </button>
            </div>
          </div>

          {/* Subscription management */}
          <div className="mt-10 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
              <span>🔄 Renovação automática</span>
              <span>•</span>
              <span>❌ Cancele sem multa</span>
              <span>•</span>
              <span>💰 Reembolso em 7 dias</span>
              <span>•</span>
              <span>⬆️ Upgrade a qualquer momento</span>
            </div>
          </div>
        </div>
      </section>

      {/* Palavra do Rav Section */}
      <section className="py-16 md:py-20 bg-gradient-to-r from-amber-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Palavra do Rav</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Conteúdo espiritual exclusivo para orientar sua jornada.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-amber-100">
              <Video className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 mb-1">Vídeos</h4>
              <p className="text-gray-500 text-sm">Orientação rabínica em vídeo</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-amber-100">
              <Headphones className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 mb-1">Áudios e Shiurim</h4>
              <p className="text-gray-500 text-sm">Ouça a qualquer momento</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-amber-100">
              <BookMarked className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 mb-1">Artigos de Torá</h4>
              <p className="text-gray-500 text-sm">Textos e reflexões</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-amber-100">
              <Heart className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 mb-1">Favoritos</h4>
              <p className="text-gray-500 text-sm">Salve seu conteúdo preferido</p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="seguranca" className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Privacidade e Segurança</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Seus dados protegidos com as melhores práticas de segurança.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" /> Proteção de Dados
              </h3>
              <div className="space-y-3">
                {securityBenefits.map((feat, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <feat.icon className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span className="text-gray-600 text-sm">{feat.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-600" /> Ambiente Seguro
              </h3>
              <div className="space-y-3 mb-6">
                {contentFilters.map((filter, i) => (
                  <div key={i} className="text-gray-600 text-sm">{filter}</div>
                ))}
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <h4 className="font-semibold text-emerald-800 mb-2 text-sm">Conformidade</h4>
                <div className="space-y-1 text-sm text-emerald-700">
                  <p>- LGPD (Lei Geral de Proteção de Dados)</p>
                  <p>- Direito ao esquecimento</p>
                  <p>- Exportação de dados pessoais</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">O que dizem nossos membros</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-8 border border-gray-100">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 text-amber-400" fill="currentColor" />)}
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed italic text-sm">{t.text}</p>
                <div><p className="font-bold text-gray-800">{t.name}</p><p className="text-sm text-gray-500">{t.role}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-blue-600 to-blue-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <Heart className="w-16 h-16 mx-auto mb-8 opacity-80" fill="white" />
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Nossa Missão</h2>
          <p className="text-xl md:text-2xl leading-relaxed opacity-90 mb-8">
            "Cada encontro é uma oportunidade de luz. O Kesher não une apenas pessoas,
            mas propósitos — para que cada casal formado seja um reflexo da bênção divina."
          </p>
          <button onClick={() => router.push('/signup')} className="px-10 py-4 bg-white text-blue-600 text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
            Junte-se a Nós
          </button>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Perguntas Frequentes</h2>
            <p className="text-lg text-gray-600">Tire suas dúvidas sobre o Kesher.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors">
                  <span className="font-semibold text-gray-800 pr-4 text-sm">{faq.question}</span>
                  {openFaq === index ? <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />}
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5">
                    <p className="text-gray-600 leading-relaxed text-sm">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-400 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" fill="white" />
                </div>
                <h3 className="text-2xl font-bold">Kesher</h3>
              </div>
              <p className="text-gray-400 leading-relaxed mb-4 max-w-md text-sm">
                Plataforma moderna de shidduchim que une tradição judaica e tecnologia para
                criar conexões conscientes com propósito espiritual e supervisão rabínica.
              </p>
              <div className="space-y-2">
                <a href="mailto:contato@kesher.app" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                  <Mail className="w-4 h-4" /> contato@kesher.app
                </a>
                <a href="mailto:privacidade@kesher.app" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                  <Lock className="w-4 h-4" /> privacidade@kesher.app
                </a>
                <a href="mailto:suporte@kesher.app" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                  <MessageSquare className="w-4 h-4" /> suporte@kesher.app
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">Plataforma</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#sobre" className="text-gray-400 hover:text-white transition-colors">Sobre Nós</a></li>
                <li><a href="#funcionalidades" className="text-gray-400 hover:text-white transition-colors">Funcionalidades</a></li>
                <li><a href="#planos" className="text-gray-400 hover:text-white transition-colors">Planos</a></li>
                <li><a href="#seguranca" className="text-gray-400 hover:text-white transition-colors">Segurança</a></li>
                <li><a href="#faq" className="text-gray-400 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">Acessar</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => router.push('/auth')} className="text-gray-400 hover:text-white transition-colors">Login de Usuário</button></li>
                <li><button onClick={() => router.push('/signup')} className="text-gray-400 hover:text-white transition-colors">Criar Conta</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-xs">
              © {new Date().getFullYear()} Kesher - Conexões Conscientes. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-4 text-xs">
              <a href="/privacy-policy" className="text-gray-500 hover:text-gray-300 transition-colors">Política de Privacidade</a>
              <span className="text-gray-700">|</span>
              <a href="/terms" className="text-gray-500 hover:text-gray-300 transition-colors">Termos de Uso</a>
              <span className="text-gray-700">|</span>
              <a href="mailto:privacidade@kesher.app" className="text-gray-500 hover:text-gray-300 transition-colors">DPO: privacidade@kesher.app</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
