"use client";

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

export function KesherBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      addBotMessage(
        'Olá! Eu sou o KesherBot 🤖\n\nEstou aqui para responder suas dúvidas sobre o Kesher. O que você gostaria de saber?'
      );
    }
  }, [isOpen]);

  const addBotMessage = (text: string) => {
    const newMessage: Message = {
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      text,
      isBot: true,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const addUserMessage = (text: string) => {
    const newMessage: Message = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      text,
      isBot: false,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const getBotResponse = (userMessage: string): string => {
    const msg = userMessage.toLowerCase();

    if (msg.includes('o que é') || msg.includes('que é o kesher') || msg.includes('kesher')) {
      return 'O Kesher é uma plataforma de conexões conscientes para pessoas que buscam relacionamentos sérios baseados em valores éticos, fé e propósito de casamento.\n\nNosso diferencial é o acompanhamento do Casamento Inteiro e um questionário completo de compatibilidade espiritual e emocional.';
    }

    if (msg.includes('como funciona') || msg.includes('funciona')) {
      return 'O Kesher funciona em 4 etapas simples:\n\n1. **Cadastro**: Crie sua conta\n2. **Perfil**: Complete seus dados básicos\n3. **Questionário**: Responda 8 seções sobre você\n4. **Matches**: Receba sugestões compatíveis!\n\nNosso algoritmo analisa compatibilidade espiritual, emocional, valores, objetivos de vida e muito mais.';
    }

    if (msg.includes('questionário') || msg.includes('pergunta')) {
      return 'O questionário do Kesher tem 8 seções principais:\n\n📋 Dados Pessoais\n✨ Caminho Espiritual\n🎯 Propósito e Valores\n👨‍👩‍👧 Família e Criação\n💑 Relacionamento Desejado\n🌱 Hábitos e Valores\n💰 Situação Financeira\n❤️ Perfil Emocional\n\nCada seção nos ajuda a entender melhor quem você é e o que busca!';
    }

    if (msg.includes('seguro') || msg.includes('segurança') || msg.includes('proteção')) {
      return 'A segurança no Kesher é prioridade máxima! 🛡️\n\n✅ Ambiente supervisionado pelo Casamento Inteiro\n✅ Filtros automáticos de conteúdo\n✅ Sistema de alertas para comportamento inadequado\n✅ Moderação ativa 24/7\n✅ Privacidade e proteção de dados\n\nVocê está em um espaço puro e ético!';
    }

    if (msg.includes('preço') || msg.includes('quanto custa') || msg.includes('plano') || msg.includes('assinatura')) {
      return 'O Kesher oferece diferentes planos de assinatura:\n\n💎 **Plano Básico**: Funcionalidades essenciais\n💎 **Plano Premium**: Recursos avançados\n💎 **Plano Conexão Aberta**: Acesso completo\n\nOs valores e detalhes são apresentados durante o cadastro. Cada plano é pensado para diferentes necessidades!';
    }

    if (msg.includes('match') || msg.includes('compatibilidade')) {
      return 'Nosso sistema de matches é único! 💫\n\n🔍 Analisamos mais de 50 critérios de compatibilidade\n📊 Algoritmo considera valores espirituais e emocionais\n🎯 Foco em propósito de casamento\n💑 Sugestões baseadas em afinidade real\n\nQuando há interesse mútuo, vocês podem começar a conversar!';
    }

    if (msg.includes('conversa') || msg.includes('mensagem') || msg.includes('chat')) {
      return 'O chat no Kesher é supervisionado e seguro:\n\n💬 Conversas liberadas após match confirmado\n🛡️ Filtros automáticos de conteúdo\n👀 Monitoramento ético (plano Conexão Aberta)\n🚫 Sistema bloqueia linguagem inadequada\n\nTudo para garantir respeito e seriedade!';
    }

    if (msg.includes('palavra do rav') || msg.includes('conteúdo') || msg.includes('espiritual')) {
      return '✨ A seção "Palavra do Rav" oferece:\n\n📖 Conteúdo espiritual regular\n🎥 Vídeos e áudios inspiradores\n💡 Orientações sobre relacionamentos\n🙏 Ensinamentos baseados na fé\n\nÉ um espaço de crescimento espiritual contínuo!';
    }

    if (msg.includes('casamento inteiro') || msg.includes('acompanhamento')) {
      return 'O Casamento Inteiro é nosso parceiro de supervisão! 🤝\n\n✅ Acompanhamento profissional\n✅ Ambiente ético e puro\n✅ Orientação baseada em valores\n✅ Suporte em todo o processo\n\nGarantimos que cada conexão seja séria e respeitosa!';
    }

    if (msg.includes('cadastr') || msg.includes('criar conta') || msg.includes('registr')) {
      return 'Criar sua conta é rápido e fácil! 🚀\n\n1. Clique em "Começar Jornada"\n2. Informe email e senha\n3. Complete seu perfil\n4. Responda o questionário\n5. Pronto! Comece a receber matches\n\nTodo o processo leva cerca de 15 minutos!';
    }

    if (msg.includes('idade') || msg.includes('requisito') || msg.includes('pode usar')) {
      return 'Para usar o Kesher:\n\n✅ Ter 18 anos ou mais\n✅ Buscar relacionamento sério\n✅ Ter intenção de casamento\n✅ Respeitar valores éticos e espirituais\n\nO Kesher é para quem busca conexões verdadeiras!';
    }

    if (msg.includes('diferente') || msg.includes('diferencial') || msg.includes('único')) {
      return 'O Kesher se destaca por:\n\n🎯 Foco em casamento, não namoro casual\n✨ Questionário profundo de compatibilidade\n🛡️ Ambiente supervisionado e seguro\n💫 Valores espirituais e éticos\n🤝 Acompanhamento do Casamento Inteiro\n❤️ Comunidade de pessoas sérias\n\nConexões conscientes, propósito divino!';
    }

    if (msg.includes('obrigad') || msg.includes('valeu') || msg.includes('thanks')) {
      return 'Por nada! 😊 Fico feliz em ajudar!\n\nSe tiver mais dúvidas, estou aqui. Quando estiver pronto, clique em "Começar Jornada" e encontre sua conexão verdadeira! 💫';
    }

    if (msg.includes('olá') || msg.includes('oi') || msg.includes('hey')) {
      return 'Olá! 👋 Como posso te ajudar a conhecer melhor o Kesher?\n\nPode me perguntar sobre:\n• O que é o Kesher\n• Como funciona\n• Segurança\n• Questionário\n• Planos\n• E muito mais!';
    }

    return 'Interessante pergunta! 🤔\n\nPosso te ajudar com informações sobre:\n\n• O que é o Kesher\n• Como funciona a plataforma\n• Questionário de compatibilidade\n• Segurança e privacidade\n• Planos e valores\n• Sistema de matches\n• Palavra do Rav\n\nO que você gostaria de saber?';
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    addUserMessage(inputValue);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const response = getBotResponse(inputValue);
      setIsTyping(false);
      addBotMessage(response);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    'O que é o Kesher?',
    'Como funciona?',
    'É seguro?',
    'Quais os planos?'
  ];

  const handleSuggestedQuestion = (question: string) => {
    setInputValue(question);
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-full shadow-2xl hover:scale-110 transition-transform z-50 flex items-center justify-center group"
        >
          <MessageCircle className="w-7 h-7" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse"></span>
          <div className="absolute bottom-20 right-0 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Tire suas dúvidas! 💬
          </div>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200">
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold">KesherBot</h3>
                <p className="text-xs text-blue-100">Estou online agora</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-blue-700 p-2 rounded-lg transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.isBot
                      ? 'bg-white text-gray-800 shadow-sm border border-gray-100'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line leading-relaxed">{message.text}</p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  </div>
                </div>
              </div>
            )}

            {messages.length === 1 && !isTyping && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 text-center mb-2">Perguntas sugeridas:</p>
                <div className="grid grid-cols-2 gap-2">
                  {suggestedQuestions.map((question, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestedQuestion(question)}
                      className="text-xs bg-white border border-blue-200 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-50 transition"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Digite sua pergunta..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
