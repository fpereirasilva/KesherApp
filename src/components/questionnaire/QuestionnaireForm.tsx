"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen, Target, Heart, MessageCircle, Home, Globe,
  Briefcase, Wallet, Leaf, Scale, Users,
  ChevronRight, ChevronLeft, Check,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  QUESTIONNAIRE_SECTIONS,
  getVisibleQuestions,
  isSectionComplete,
  type Question,
} from '@/data/questionnaireData';

// Mapeamento de ícones Lucide por nome
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen, Target, Heart, MessageCircle, Home, Globe,
  Briefcase, Wallet, Leaf, Scale, Users,
};

interface QuestionnaireFormProps {
  onComplete: () => void;
}

export function QuestionnaireForm({ onComplete }: QuestionnaireFormProps) {
  const router = useRouter();
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B'>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const totalSections = QUESTIONNAIRE_SECTIONS.length;
  const currentSection = QUESTIONNAIRE_SECTIONS[currentSectionIdx];
  const visibleQuestions = getVisibleQuestions(currentSection, answers);
  const sectionComplete = isSectionComplete(currentSection, answers);
  const progress = ((currentSectionIdx + 1) / totalSections) * 100;

  // Contar respostas totais
  const totalAnswered = Object.keys(answers).length;
  const allSectionsComplete = QUESTIONNAIRE_SECTIONS.every(s => isSectionComplete(s, answers));

  // Limpar respostas de perguntas que deixaram de ser visíveis (branching)
  useEffect(() => {
    const allVisibleIds = new Set<string>();
    QUESTIONNAIRE_SECTIONS.forEach(section => {
      getVisibleQuestions(section, answers).forEach(q => allVisibleIds.add(q.id));
    });

    const cleaned = { ...answers };
    let changed = false;
    for (const key of Object.keys(cleaned)) {
      if (!allVisibleIds.has(key)) {
        delete cleaned[key];
        changed = true;
      }
    }
    if (changed) setAnswers(cleaned);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(answers)]);

  const handleAnswer = (questionId: string, value: 'A' | 'B') => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentSectionIdx < totalSections - 1) {
      setCurrentSectionIdx(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    if (currentSectionIdx > 0) {
      setCurrentSectionIdx(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Modo sem auth — salvar localmente
        console.log('Questionário respondido (sem auth):', answers);
        setSubmitted(true);
        onComplete();
        return;
      }

      const { error: insertError } = await supabase
        .from('questionnaire_responses')
        .upsert({
          user_id: user.id,
          responses: answers,
          version: 'v2_kesher_ab',
          completed_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (insertError) throw insertError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ questionnaire_completed: true })
        .eq('user_id', user.id);

      if (profileError) throw profileError;

      setSubmitted(true);
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar questionário');
    } finally {
      setLoading(false);
    }
  };

  const SectionIcon = ICON_MAP[currentSection.icon] || BookOpen;

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Questionário Concluído!</h2>
          <p className="text-gray-600 mb-2">
            Suas {totalAnswered} respostas foram salvas com sucesso.
          </p>
          <p className="text-sm text-gray-500">
            O algoritmo de compatibilidade usará suas respostas para encontrar matches profundos e significativos.
          </p>
          <button
            onClick={() => router.push('/plans')}
            className="mt-6 w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
          >
            Escolher Plano e Acessar o App
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-6 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-900">
              Questionário de Compatibilidade
            </h1>
            <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              {currentSectionIdx + 1}/{totalSections}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Section tabs (mini) */}
          <div className="flex gap-1 mt-3 overflow-x-auto pb-1">
            {QUESTIONNAIRE_SECTIONS.map((section, idx) => {
              const complete = isSectionComplete(section, answers);
              const Icon = ICON_MAP[section.icon] || BookOpen;
              return (
                <button
                  key={section.id}
                  onClick={() => setCurrentSectionIdx(idx)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    idx === currentSectionIdx
                      ? 'bg-blue-600 text-white shadow-sm'
                      : complete
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                  title={section.title}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{section.title}</span>
                  {complete && idx !== currentSectionIdx && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          {/* Section header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <SectionIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{currentSection.title}</h2>
                <p className="text-blue-100 text-sm">{currentSection.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="p-6 space-y-6">
            {visibleQuestions.map((question, qIdx) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={qIdx + 1}
                answer={answers[question.id]}
                onAnswer={(value) => handleAnswer(question.id, value)}
              />
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentSectionIdx === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gray-100 hover:bg-gray-200 text-gray-700"
          >
            <ChevronLeft size={18} />
            Anterior
          </button>

          <div className="text-xs text-gray-400">
            {totalAnswered} respostas
          </div>

          {currentSectionIdx < totalSections - 1 ? (
            <button
              onClick={handleNext}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
                sectionComplete
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
              }`}
            >
              Próximo
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading || !allSectionsComplete}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Concluir
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// QuestionCard — componente A/B individual
// ─────────────────────────────────────────────────────────────────────────

interface QuestionCardProps {
  question: Question;
  index: number;
  answer?: 'A' | 'B';
  onAnswer: (value: 'A' | 'B') => void;
}

function QuestionCard({ question, index, answer, onAnswer }: QuestionCardProps) {
  return (
    <div className="border border-gray-100 rounded-xl p-5 hover:border-blue-200 transition-colors">
      <p className="text-sm font-semibold text-gray-800 mb-4 flex items-start gap-2">
        <span className="text-blue-500 font-bold min-w-[28px]">{String(index).padStart(2, '0')}.</span>
        {question.prompt}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <OptionButton
          label="A"
          text={question.a}
          selected={answer === 'A'}
          onClick={() => onAnswer('A')}
        />
        <OptionButton
          label="B"
          text={question.b}
          selected={answer === 'B'}
          onClick={() => onAnswer('B')}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// OptionButton — botão A ou B
// ─────────────────────────────────────────────────────────────────────────

interface OptionButtonProps {
  label: string;
  text: string;
  selected: boolean;
  onClick: () => void;
}

function OptionButton({ label, text, selected, onClick }: OptionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 group ${
        selected
          ? 'border-blue-500 bg-blue-50 shadow-sm'
          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-colors ${
          selected
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600'
        }`}>
          {label}
        </div>
        <span className={`text-sm leading-relaxed pt-1 ${selected ? 'text-blue-800 font-medium' : 'text-gray-600'}`}>
          {text}
        </span>
      </div>
    </button>
  );
}
