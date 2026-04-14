// =============================================================================
// Questionário de Match Profundo (A/B) — Kesher (Bnei Noach & Bat Noach)
// Todas as perguntas são binárias (A ou B). Sem "depende/talvez".
// Branching: algumas perguntas só aparecem se a anterior teve resposta específica.
// =============================================================================

export interface Question {
  id: string;
  prompt: string;
  a: string;
  b: string;
  /** Se preenchido, esta pergunta só é exibida quando a pergunta `branchFrom` tiver a resposta `branchValue` */
  branchFrom?: string;
  branchValue?: 'A' | 'B';
}

export interface Section {
  id: string;
  title: string;
  subtitle: string;
  icon: string; // nome do ícone Lucide
  dimensionTag: string;
  /** Peso padrão no cálculo de compatibilidade (1-10) */
  weightDefault: number;
  questions: Question[];
}

export const QUESTIONNAIRE_SECTIONS: Section[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // A) Fundamento Noachida e direção espiritual (peso máximo)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'spiritual',
    title: 'Fundamento Noachida',
    subtitle: 'Direção espiritual e visão de lar',
    icon: 'BookOpen',
    dimensionTag: 'spiritual',
    weightDefault: 10,
    questions: [
      { id: 'Q01', prompt: 'As Sete Leis para você são:', a: 'Base já assumida e estável', b: 'Base que ainda estou consolidando (em prática crescente)' },
      { id: 'Q02', prompt: 'Sua vivência noachida é mais:', a: 'Disciplina (rotina, consistência)', b: 'Consciência (aprendizado, reflexão)' },
      { id: 'Q03', prompt: 'Vida espiritual ideal do lar:', a: 'Estruturada (horários/dias definidos)', b: 'Adaptável (ajusta conforme realidade)' },
      { id: 'Q04', prompt: 'Orientação rabínica (quando necessário) deve ser:', a: 'Presença mais frequente (acompanhamento)', b: 'Presença pontual (decisões-chave)' },
      { id: 'Q05', prompt: 'Em decisões importantes, você prefere:', a: 'Consultar orientação antes de decidir', b: 'Decidir como casal e consultar só em dúvida' },
      { id: 'Q06', prompt: 'Vida comunitária:', a: 'Forte (comunidade/grupo é central)', b: 'Moderada (lar é central, comunidade é apoio)' },
      { id: 'Q07', prompt: 'Conteúdo/mídia no lar:', a: 'Limites explícitos e firmes', b: 'Limites por princípios, com flexibilidade' },
      { id: 'Q08', prompt: 'Estilo de vida espiritual:', a: 'Mais tradicional', b: 'Mais flexível' },
      { id: 'Q09', prompt: 'Missão como casal tende a ser mais:', a: 'Construir um lar exemplar e estável', b: 'Servir a comunidade com mais movimento' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // B) Intenção e processo (Shidduch)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'intention',
    title: 'Intenção e Processo',
    subtitle: 'Shidduch — sem romantização, só realidade',
    icon: 'Target',
    dimensionTag: 'intention',
    weightDefault: 8,
    questions: [
      { id: 'Q10', prompt: 'Você está aqui para:', a: 'Caminho consciente rumo ao casamento', b: 'Conhecer com calma, mas com seriedade' },
      { id: 'Q11', prompt: 'Você prefere que o processo tenha:', a: 'Marcos e alinhamentos cedo', b: 'Mais tempo antes de formalizar marcos' },
      { id: 'Q12', prompt: 'Exclusividade no início:', a: 'Uma pessoa por vez', b: 'Mais de uma até haver clareza' },
      { id: 'Q13', prompt: 'Encontro presencial:', a: 'Mais cedo para discernir', b: 'Depois de bastante conversa' },
      { id: 'Q14', prompt: 'Envolver família:', a: 'Mais cedo', b: 'Mais tarde' },
      { id: 'Q15', prompt: 'Shadchan no processo:', a: 'Apoio cedo', b: 'Só depois que estiver bem encaminhado' },
      { id: 'Q16', prompt: 'Quando aparece desalinhamento:', a: 'Encerrar cedo com respeito', b: 'Tentar ajustar com diálogo e orientação' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // C) Caráter (o que sustenta um casamento)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'character',
    title: 'Caráter',
    subtitle: 'O que sustenta um casamento',
    icon: 'Heart',
    dimensionTag: 'character',
    weightDefault: 7,
    questions: [
      { id: 'Q20', prompt: 'Você demonstra compromisso mais por:', a: 'Constância diária', b: 'Intensidade em momentos-chave' },
      { id: 'Q21', prompt: 'Verdade você prefere dizer com:', a: 'Clareza direta', b: 'Delicadeza máxima' },
      { id: 'Q22', prompt: 'Seu estilo de vida tende a:', a: 'Rotina e disciplina', b: 'Flexibilidade e adaptação' },
      { id: 'Q23', prompt: 'Quando alguém falha com você:', a: 'Perdoo rápido e sigo', b: 'Preciso de tempo, mas sou leal' },
      { id: 'Q24', prompt: 'Você decide melhor com:', a: 'Planejamento e metas', b: 'Intuição e leitura do momento' },
      { id: 'Q25', prompt: 'Liderança no relacionamento:', a: 'Prefiro liderar e conduzir', b: 'Prefiro compartilhar e coconstruir' },
      { id: 'Q26', prompt: 'Emoções:', a: 'Mais reservadas', b: 'Mais expressas' },
      { id: 'Q27', prompt: 'Você é mais orientado por:', a: 'Princípios e regras', b: 'Pessoas e relações' },
      { id: 'Q28', prompt: 'Mudanças:', a: 'Me adapto rápido', b: 'Prefiro previsibilidade' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // D) Comunicação e conflito
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'communication',
    title: 'Comunicação e Conflito',
    subtitle: 'Onde quase todo casal tropeça',
    icon: 'MessageCircle',
    dimensionTag: 'communication',
    weightDefault: 7,
    questions: [
      { id: 'Q30', prompt: 'Em conflito, você prefere:', a: 'Resolver na hora', b: 'Pausar e retomar depois' },
      { id: 'Q31', prompt: 'Você resolve melhor com:', a: 'Uma conversa longa e profunda', b: 'Várias conversas curtas' },
      { id: 'Q32', prompt: 'Quando precisa de algo:', a: 'Pede com clareza', b: 'Observa e fala se persistir' },
      { id: 'Q33', prompt: 'Canal de conversa sério:', a: 'Voz/vídeo', b: 'Texto' },
      { id: 'Q34', prompt: 'Reparação após erro:', a: 'Conversa + pedido explícito', b: 'Mudança prática + atitude' },
      { id: 'Q35', prompt: 'Confiança no dia a dia:', a: 'Check-ins frequentes', b: 'Confiança com mais espaço' },
      { id: 'Q36', prompt: 'Quando discordam:', a: 'Decide e segue (eficiência)', b: 'Busca consenso (alinhamento)' },
      { id: 'Q37', prompt: 'Privacidade no casal:', a: 'Alta privacidade individual', b: 'Alta transparência' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // E) Família, filhos e estrutura do lar (peso máximo)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'family',
    title: 'Família e Filhos',
    subtitle: 'Estrutura do lar',
    icon: 'Home',
    dimensionTag: 'family',
    weightDefault: 10,
    questions: [
      { id: 'Q40', prompt: 'Filhos:', a: 'Quero ter filhos', b: 'Prefiro não ter filhos' },
      { id: 'Q41', prompt: 'Você imagina:', a: 'Poucos filhos', b: 'Muitos filhos', branchFrom: 'Q40', branchValue: 'A' },
      { id: 'Q42', prompt: 'Você já tem filhos?', a: 'Sim', b: 'Não' },
      { id: 'Q43', prompt: 'Casar com alguém que já tem filhos:', a: 'Eu aceito', b: 'Eu prefiro que não tenha' },
      { id: 'Q44', prompt: 'Papéis no lar:', a: 'Mais definidos', b: 'Mais compartilhados e flexíveis' },
      { id: 'Q45', prompt: 'Rotina doméstica:', a: 'Estruturada', b: 'Mais espontânea' },
      { id: 'Q46', prompt: 'Família extensa:', a: 'Presente e próxima', b: 'Autonomia do casal' },
      { id: 'Q47', prompt: 'Educação dos filhos (estilo):', a: 'Padrões firmes e consistentes', b: 'Mais diálogo e adaptação' },
      { id: 'Q48', prompt: 'Decisão sobre temas do lar:', a: 'Rápida e prática', b: 'Conversada e cuidadosa' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // F) Mundo inteiro (idioma, fuso, mobilidade)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'world',
    title: 'Mundo Inteiro',
    subtitle: 'Idioma, fuso horário e mobilidade',
    icon: 'Globe',
    dimensionTag: 'world',
    weightDefault: 6,
    questions: [
      { id: 'Q50', prompt: 'Você quer preferir:', a: 'Mesma região/país', b: 'Internacional (mundo inteiro)' },
      { id: 'Q51', prompt: 'Se o match for muito forte:', a: 'Considero mudar de cidade/país', b: 'Prefiro não mudar' },
      { id: 'Q52', prompt: 'Distância funciona melhor com:', a: 'Visitas raras e longas', b: 'Visitas curtas e frequentes' },
      { id: 'Q53', prompt: 'Para relação internacional, você precisa de:', a: 'Plano claro de encontro/mudança', b: 'Pode evoluir sem plano rígido no começo' },
      { id: 'Q54', prompt: 'Compatibilidade cultural:', a: 'Prefiro costumes parecidos', b: 'Gosto de mistura cultural' },
      { id: 'Q55', prompt: 'Você sustenta conversa profunda em Português?', a: 'Sim', b: 'Não' },
      { id: 'Q56', prompt: 'Você sustenta conversa profunda em Inglês?', a: 'Sim', b: 'Não' },
      { id: 'Q57', prompt: 'Você sustenta conversa profunda em Espanhol?', a: 'Sim', b: 'Não' },
      { id: 'Q58', prompt: 'Você sustenta conversa profunda em Hebraico?', a: 'Sim', b: 'Não' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // G) Profissão (árvore binária)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'profession',
    title: 'Profissão',
    subtitle: 'Área e rotina de trabalho',
    icon: 'Briefcase',
    dimensionTag: 'profession',
    weightDefault: 5,
    questions: [
      { id: 'Q60', prompt: 'Seu trabalho gira mais em torno de:', a: 'Pessoas', b: 'Sistemas/Coisas' },
      { id: 'Q61', prompt: 'Sua área é mais:', a: 'Saúde/cuidado/bem-estar', b: 'Educação/serviço/mentoria', branchFrom: 'Q60', branchValue: 'A' },
      { id: 'Q62', prompt: 'Sua área é mais:', a: 'Tecnologia/dados/engenharia', b: 'Ofícios/construção/arte/design', branchFrom: 'Q60', branchValue: 'B' },
      { id: 'Q63', prompt: 'Sua rotina de trabalho é mais:', a: 'Horários previsíveis', b: 'Horários variáveis' },
      { id: 'Q64', prompt: 'Viagens a trabalho:', a: 'Frequentes', b: 'Raras' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // H) Estabilidade financeira e maturidade
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'financial',
    title: 'Finanças',
    subtitle: 'Estabilidade e maturidade financeira',
    icon: 'Wallet',
    dimensionTag: 'financial',
    weightDefault: 6,
    questions: [
      { id: 'Q70', prompt: 'Sua fase financeira hoje é mais:', a: 'Estável (previsível)', b: 'Em construção (varia/reestrutura)' },
      { id: 'Q71', prompt: 'Sua organização financeira tende a:', a: 'Planejada (orçamento/controle)', b: 'Ajustada no fluxo (menos controle formal)' },
      { id: 'Q72', prompt: 'Seu estilo financeiro:', a: 'Conservador (segurança)', b: 'Crescimento (mais risco)' },
      { id: 'Q73', prompt: 'Estilo de vida desejado:', a: 'Simples e estável', b: 'Confortável e expansivo' },
      { id: 'Q74', prompt: 'Finanças no casamento:', a: 'Unificadas', b: 'Separadas/parciais' },
      { id: 'Q75', prompt: 'Transparência financeira no casal:', a: 'Total', b: 'Por acordos (com privacidade)' },
      { id: 'Q76', prompt: 'Em aperto financeiro, você prefere:', a: 'Cortar gastos e simplificar', b: 'Aumentar renda e manter padrão' },
      { id: 'Q77', prompt: 'Dívidas/compromissos (alinhamento):', a: 'Alinhar cedo', b: 'Alinhar só com compromisso sério' },
      { id: 'Q78', prompt: 'Se a outra pessoa estiver se reestruturando financeiramente:', a: 'Eu topo construir junto', b: 'Eu prefiro esperar estabilidade' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // I) Estilo de vida e limites
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'lifestyle',
    title: 'Estilo de Vida',
    subtitle: 'Limites e convivência',
    icon: 'Leaf',
    dimensionTag: 'lifestyle',
    weightDefault: 5,
    questions: [
      { id: 'Q80', prompt: 'Sobre álcool:', a: 'Prefiro evitar totalmente', b: 'Aceito uso social moderado' },
      { id: 'Q81', prompt: 'Sobre cigarro:', a: 'Prefiro não conviver', b: 'Aceito se for raro/ocasional' },
      { id: 'Q82', prompt: 'Vida social do casal:', a: 'Mais reservada', b: 'Mais ativa' },
      { id: 'Q83', prompt: 'Casa e ambiente:', a: 'Calma e silêncio', b: 'Energia e movimento' },
      { id: 'Q84', prompt: 'Redes sociais:', a: 'Discreta', b: 'Ativa' },
      { id: 'Q85', prompt: 'Exposição do casal:', a: 'Privacidade alta', b: 'Aberto para família/comunidade' },
      { id: 'Q86', prompt: 'Recato/modéstia (padrão do lar):', a: 'Mais estrito', b: 'Mais flexível' },
      { id: 'Q87', prompt: 'Temas íntimos (alinhamento):', a: 'Só após compromisso formal', b: 'Antes, com cuidado e limites' },
      { id: 'Q88', prompt: 'Saúde/assuntos sensíveis (alinhamento):', a: 'Prefiro clareza mais cedo', b: 'Prefiro clareza mais tarde' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // J) Priorização (anti "lista de compras") — só trade-offs
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'priorities',
    title: 'Priorização',
    subtitle: 'O que pesa mais para você — trade-offs reais',
    icon: 'Scale',
    dimensionTag: 'priorities',
    weightDefault: 8,
    questions: [
      { id: 'Q90', prompt: 'Pesa mais:', a: 'Alinhamento espiritual', b: 'Comunicação/diálogo' },
      { id: 'Q91', prompt: 'Pesa mais:', a: 'Filhos/estrutura de lar', b: 'Estabilidade financeira' },
      { id: 'Q92', prompt: 'Pesa mais:', a: 'Prontidão para compromisso', b: 'Rotina compatível' },
      { id: 'Q93', prompt: 'Pesa mais:', a: 'Proximidade geográfica', b: 'Profundidade de valores' },
      { id: 'Q94', prompt: 'Pesa mais:', a: 'Vida comunitária', b: 'Privacidade do casal' },
      { id: 'Q95', prompt: 'Pesa mais:', a: 'Disciplina e rotina', b: 'Flexibilidade e adaptação' },
      { id: 'Q96', prompt: 'Pesa mais:', a: 'Simplicidade', b: 'Crescimento material' },
      { id: 'Q97', prompt: 'Pesa mais:', a: 'Apoio do shadchan cedo', b: 'Autonomia do casal' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // K) 90 dias de conversa → shadchan
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'shadchan',
    title: 'Acompanhamento',
    subtitle: 'Regra dos 90 dias e shadchan',
    icon: 'Users',
    dimensionTag: 'shadchan',
    weightDefault: 4,
    questions: [
      { id: 'Q100', prompt: 'Se a conversa passar de 90 dias:', a: 'Quero convite automático para acompanhamento', b: 'Só quero se ambos pedirem' },
      { id: 'Q101', prompt: 'Check-in com shadchan:', a: 'Primeiro individual (separado)', b: 'Primeiro em casal' },
      { id: 'Q102', prompt: 'Acompanhamento começa por:', a: 'Temas práticos (cidade, filhos, finanças, rotina)', b: 'Temas de relacionamento (conflitos, comunicação, confiança)' },
      { id: 'Q103', prompt: 'Envolver família no acompanhamento:', a: 'Se necessário', b: 'Não envolver' },
      { id: 'Q104', prompt: 'O objetivo do acompanhamento é:', a: 'Chegar a uma decisão clara (avançar ou encerrar)', b: 'Apenas alinhar e depois o casal segue sozinho' },
    ],
  },
];

// Total de perguntas (sem branching): 84
// Com branching: 86 (Q41, Q61, Q62 são condicionais)

/**
 * Retorna as perguntas visíveis de uma seção levando em conta as respostas atuais (branching).
 */
export function getVisibleQuestions(section: Section, answers: Record<string, 'A' | 'B'>): Question[] {
  return section.questions.filter(q => {
    if (!q.branchFrom) return true;
    return answers[q.branchFrom] === q.branchValue;
  });
}

/**
 * Conta quantas perguntas visíveis existem no total considerando as respostas atuais.
 */
export function getTotalVisibleQuestions(answers: Record<string, 'A' | 'B'>): number {
  return QUESTIONNAIRE_SECTIONS.reduce((total, section) => {
    return total + getVisibleQuestions(section, answers).length;
  }, 0);
}

/**
 * Conta quantas perguntas foram respondidas no total.
 */
export function getTotalAnswered(answers: Record<string, 'A' | 'B'>): number {
  return Object.keys(answers).length;
}

/**
 * Verifica se todas as perguntas visíveis de uma seção foram respondidas.
 */
export function isSectionComplete(section: Section, answers: Record<string, 'A' | 'B'>): boolean {
  const visible = getVisibleQuestions(section, answers);
  return visible.every(q => answers[q.id] !== undefined);
}
