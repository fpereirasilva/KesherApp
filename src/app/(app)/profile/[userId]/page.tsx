"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

import {
  User, Mail, MapPin, Calendar, Briefcase, GraduationCap,
  Heart, Lock, CheckCircle, Ruler, Globe, Languages, Users, Baby, Phone,
  Flag, Ban, ThumbsUp, MessageCircle, Sparkles
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';

const MOCK_PROFILES: Record<string, ProfileData> = {
  'test-user-id-12345': {
    id: '1', user_id: 'test-user-id-12345', full_name: 'Usuário de Teste', age: 28,
    gender: 'male', city: 'São Paulo', state: 'SP', country: 'Brasil', nationality: 'Brasileiro',
    photo_url: null, birth_date: '1996-05-15', phone: '(11) 99999-0000', height: 175,
    marital_status: 'Solteiro', has_children: false, children_count: null,
    languages: ['Português', 'English'], bio: 'Buscando meu bashert com fé e propósito.',
    occupation: 'Desenvolvedor', education_level: 'Superior Completo',
    relationship_goal: 'Casamento', rabbi_approved: true, subscription_plan: 'shidduch',
  },
  'mock-user-2': {
    id: '2', user_id: 'mock-user-2', full_name: 'Sarah Cohen', age: 26,
    gender: 'female', city: 'Rio de Janeiro', state: 'RJ', country: 'Brasil', nationality: 'Brasileira',
    photo_url: null, birth_date: '1998-03-22', phone: '(21) 98888-0000', height: 165,
    marital_status: 'Solteira', has_children: false, children_count: null,
    languages: ['Português', 'Hebrew'], bio: 'Apaixonada pela Torá e pela vida.',
    occupation: 'Psicóloga', education_level: 'Pós-graduação',
    relationship_goal: 'Casamento', rabbi_approved: true, subscription_plan: 'conexao',
  },
  'mock-user-3': {
    id: '3', user_id: 'mock-user-3', full_name: 'David Levi', age: 31,
    gender: 'male', city: 'Curitiba', state: 'PR', country: 'Brasil', nationality: 'Brasileiro',
    photo_url: null, birth_date: '1993-11-08', phone: '(41) 97777-0000', height: 180,
    marital_status: 'Divorciado', has_children: true, children_count: 1,
    languages: ['Português', 'English', 'Hebrew'], bio: 'Buscando recomeço com quem compartilha meus valores.',
    occupation: 'Advogado', education_level: 'Superior Completo',
    relationship_goal: 'Casamento', rabbi_approved: false, subscription_plan: 'shidduch',
  },
};

interface ProfileData {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  country: string;
  nationality: string;
  photo_url: string | null;
  birth_date: string | null;
  phone: string | null;
  height: number | null;
  marital_status: string | null;
  has_children: boolean;
  children_count: number | null;
  languages: string[];
  bio: string | null;
  occupation: string | null;
  education_level: string | null;
  relationship_goal: string | null;
  rabbi_approved: boolean;
  subscription_plan: string;
}

export default function ViewProfilePage() {
  const supabase = createClient();
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likedPrompts, setLikedPrompts] = useState<Set<string>>(new Set());
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    if (userId) {
      loadProfile(userId);
    }
  }, [userId]);

  const loadProfile = async (targetUserId: string) => {
    try {
      if (TEST_MODE) {
        const mockProfile = MOCK_PROFILES[targetUserId] || MOCK_PROFILES['mock-user-2'];
        setProfile(mockProfile);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (data) {
        setProfile(data as ProfileData);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLikeProfile = async () => {
    if (!user || !profile) return;
    setLiked(true);
    if (!TEST_MODE) {
      await supabase.from('likes').insert({
        user_id: user.id,
        liked_user_id: profile.user_id,
      });
    }
  };

  const handleLikePrompt = (promptKey: string) => {
    setLikedPrompts(prev => {
      const next = new Set(prev);
      if (next.has(promptKey)) next.delete(promptKey);
      else next.add(promptKey);
      return next;
    });
  };

  const handleBlock = async () => {
    if (!user || !profile) return;
    if (!TEST_MODE) {
      await supabase.from('blocks').insert({
        user_id: user.id,
        blocked_user_id: profile.user_id,
      });
    }
    router.push('/browse');
  };

  const handleReport = async () => {
    if (!user || !profile || !reportReason.trim()) return;
    if (!TEST_MODE) {
      await supabase.from('reports').insert({
        reporter_id: user.id,
        reported_user_id: profile.user_id,
        reason: reportReason,
      });
    }
    setShowReportModal(false);
    setReportReason('');
    router.push('/browse');
  };

  // Mock prompt responses for the profile
  const profilePrompts: Record<string, { question: string; answer: string }> = {
    what_i_seek: { question: 'O que você busca no Kesher?', answer: 'Um parceiro que compartilhe dos mesmos valores e que caminhe junto na espiritualidade.' },
    marriage_meaning: { question: 'O que significa casamento para você?', answer: 'Um compromisso sagrado de construir um lar baseado no amor, respeito e na Torá.' },
    daily_spirituality: { question: 'Espiritualidade no dia a dia', answer: 'Começo cada manhã com uma oração e procuro trazer kedusha para as coisas simples.' },
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Perfil não encontrado
          </h3>
          <button
            onClick={() => router.push('/browse')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar para busca
          </button>
        </div>
      </div>
    );
  }

  const canSeePrivateInfo = profile.rabbi_approved;

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white pb-12">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="relative">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-48"></div>

            <div className="absolute -bottom-20 left-1/2 transform -translate-x-1/2">
              <div className="relative">
                {profile.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt={profile.full_name}
                    className="w-40 h-40 rounded-full border-4 border-white shadow-xl object-cover"
                  />
                ) : (
                  <div className="w-40 h-40 bg-white rounded-full border-4 border-white shadow-xl flex items-center justify-center text-5xl font-bold text-blue-600">
                    {profile.full_name.charAt(0)}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 mt-24">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">
                {profile.full_name}
              </h2>
              <p className="text-gray-600 mt-1">{profile.age} anos</p>

              <div className="mt-4 flex justify-center gap-3">
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                  profile.subscription_plan === 'conexao'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {profile.subscription_plan === 'conexao' ? 'Plano Conexão' : 'Plano Shidduch'}
                </span>
              </div>

              {!canSeePrivateInfo && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  <Lock className="w-4 h-4" />
                  <span>Informações sensíveis protegidas (aguardando aprovação do rabino)</span>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Gênero</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.gender === 'male' ? 'Masculino' : profile.gender === 'female' ? 'Feminino' : 'Não informado'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Localização</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.city}, {profile.state}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Ruler className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Altura</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.height ? `${profile.height} cm` : 'Não informado'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Estado Civil</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.marital_status || 'Não informado'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Baby className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Filhos</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.has_children ? `Sim (${profile.children_count || 0})` : 'Não'}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Languages className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-semibold text-gray-700">Idiomas</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    {profile.languages?.length ? profile.languages.join(', ') : 'Não informado'}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  {canSeePrivateInfo ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-gray-400" />
                  )}
                  <p className="text-sm font-semibold text-gray-700">Email</p>
                  {!canSeePrivateInfo && (
                    <span className="text-xs text-gray-500">(Protegido pela LGPD)</span>
                  )}
                </div>
                {canSeePrivateInfo ? (
                  <p className="font-medium text-gray-800">{profile.user_id}@example.com</p>
                ) : (
                  <p className="text-gray-500 italic">Visível após aprovação do rabino</p>
                )}
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  {canSeePrivateInfo ? (
                    <Phone className="w-5 h-5 text-green-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-gray-400" />
                  )}
                  <p className="text-sm font-semibold text-gray-700">Telefone</p>
                  {!canSeePrivateInfo && (
                    <span className="text-xs text-gray-500">(Protegido pela LGPD)</span>
                  )}
                </div>
                {canSeePrivateInfo ? (
                  <p className="font-medium text-gray-800">
                    {profile.phone || 'Não informado'}
                  </p>
                ) : (
                  <p className="text-gray-500 italic">Visível após aprovação do rabino</p>
                )}
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <p className="text-sm font-semibold text-gray-700">Profissão</p>
                </div>
                <p className="font-medium text-gray-800">
                  {profile.occupation || 'Não informado'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  <p className="text-sm font-semibold text-gray-700">Escolaridade</p>
                </div>
                <p className="font-medium text-gray-800">
                  {profile.education_level || 'Não informado'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-blue-600" />
                  <p className="text-sm font-semibold text-gray-700">Objetivo no Relacionamento</p>
                </div>
                <p className="font-medium text-gray-800">
                  {profile.relationship_goal || 'Não informado'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <p className="text-sm font-semibold text-gray-700">Sobre mim</p>
                </div>
                <p className="text-gray-800 whitespace-pre-wrap">
                  {profile.bio || 'Nenhuma descrição disponível'}
                </p>
              </div>

              {/* Perfil Profundo — Prompt Responses (ice-breaker) */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Perfil Profundo
                </h3>
                {Object.entries(profilePrompts).map(([key, { question, answer }]) => (
                  <div key={key} className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                    <p className="text-sm font-semibold text-purple-700 mb-2">{question}</p>
                    <p className="text-gray-800">{answer}</p>
                    <button
                      onClick={() => handleLikePrompt(key)}
                      className={`mt-3 flex items-center gap-1.5 text-sm transition ${
                        likedPrompts.has(key)
                          ? 'text-pink-600 font-semibold'
                          : 'text-gray-500 hover:text-pink-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${likedPrompts.has(key) ? 'fill-pink-500' : ''}`} />
                      {likedPrompts.has(key) ? 'Curtido!' : 'Curtir resposta'}
                    </button>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 pt-6 border-t border-gray-200">
                <div className="flex justify-center gap-4">
                  <button
                    onClick={handleLikeProfile}
                    disabled={liked}
                    className={`px-8 py-3 rounded-lg flex items-center gap-2 shadow-lg transition-all ${
                      liked
                        ? 'bg-green-100 text-green-700 cursor-default'
                        : 'bg-gradient-to-r from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${liked ? 'fill-green-600' : ''}`} />
                    {liked ? 'Interesse enviado ✓' : 'Enviar Interesse'}
                  </button>
                  <button
                    onClick={() => router.push('/conversations')}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center gap-2 shadow-lg"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Conversar
                  </button>
                </div>

                <div className="flex justify-center gap-4 pt-2">
                  <button
                    onClick={handleBlock}
                    className="px-4 py-2 text-sm text-gray-500 hover:text-red-600 transition flex items-center gap-1"
                  >
                    <Ban className="w-4 h-4" />
                    Bloquear
                  </button>
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="px-4 py-2 text-sm text-gray-500 hover:text-orange-600 transition flex items-center gap-1"
                  >
                    <Flag className="w-4 h-4" />
                    Denunciar
                  </button>
                </div>
              </div>

              {/* Report Modal */}
              {showReportModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-xl p-6 max-w-md w-full">
                    <h3 className="text-lg font-bold text-gray-800 mb-3">
                      Denunciar perfil
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Descreva o motivo da denúncia. Nossa equipe analisará em até 24h.
                    </p>
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-300 resize-none"
                      placeholder="Motivo da denúncia..."
                    />
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => { setShowReportModal(false); setReportReason(''); }}
                        className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleReport}
                        disabled={!reportReason.trim()}
                        className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                      >
                        Enviar denúncia
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
