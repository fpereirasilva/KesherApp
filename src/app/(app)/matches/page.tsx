"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Heart, X, MapPin, Briefcase, GraduationCap, Star } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';

interface Match {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  city: string;
  state: string;
  occupation?: string;
  education_level?: string;
  bio?: string;
  interests?: string[];
  profile_picture?: string;
}

// Dados mock para modo de teste — perfis ricos
const MOCK_MATCHES: Match[] = [
  { id: '1', user_id: 'u1', full_name: 'Ana Silva', age: 28, city: 'São Paulo', state: 'SP', occupation: 'Advogada', education_level: 'Pós-graduação', bio: 'Apaixonada por música, viagens e estudo de Torá. Busco alguém que compartilhe valores judaicos e goste de aventuras.', interests: ['Torá', 'Música', 'Viagens', 'Culinária'], profile_picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400' },
  { id: '2', user_id: 'u2', full_name: 'Maria Santos', age: 26, city: 'Rio de Janeiro', state: 'RJ', occupation: 'Médica', education_level: 'Doutorado', bio: 'Amo ler, praticar yoga e frequentar a sinagoga. Procuro alguém genuíno e de bom coração.', interests: ['Leitura', 'Yoga', 'Shabat', 'Voluntariado'], profile_picture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400' },
  { id: '3', user_id: 'u3', full_name: 'Julia Costa', age: 30, city: 'Curitiba', state: 'PR', occupation: 'Engenheira de Software', education_level: 'Mestrado', bio: 'Adoro natureza, tecnologia e um bom shiur. Buscando meu bashert com fé e alegria.', interests: ['Tecnologia', 'Natureza', 'Shiurim', 'Corrida'], profile_picture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400' },
  { id: '4', user_id: 'u4', full_name: 'Rachel Goldberg', age: 27, city: 'São Paulo', state: 'SP', occupation: 'Designer', education_level: 'Graduação', bio: 'Criativa, alegre e conectada com minhas raízes. Amo arte, café e conversas profundas.', interests: ['Arte', 'Design', 'Café', 'Filosofia Judaica'], profile_picture: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400' },
  { id: '5', user_id: 'u5', full_name: 'Sarah Levy', age: 25, city: 'Belo Horizonte', state: 'MG', occupation: 'Professora', education_level: 'Graduação', bio: 'Educadora apaixonada por ensinar crianças. Busco um parceiro que valorize família e educação.', interests: ['Educação', 'Crianças', 'Shabat', 'Música'], profile_picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400' },
  { id: '6', user_id: 'u6', full_name: 'Daniela Cohen', age: 29, city: 'Porto Alegre', state: 'RS', occupation: 'Psicóloga', education_level: 'Mestrado', bio: 'Busco conexões genuínas e verdadeiras. Amo cozinhar pratos tradicionais e receber para Shabat.', interests: ['Psicologia', 'Culinária Judaica', 'Shabat', 'Viagens'], profile_picture: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400' },
  { id: '7', user_id: 'u7', full_name: 'Miriam Azulay', age: 24, city: 'Recife', state: 'PE', occupation: 'Estudante de Medicina', education_level: 'Graduação (cursando)', bio: 'Futura médica com alma de artista. Toco violino e sonho com um lar cheio de amor e Torá.', interests: ['Medicina', 'Violino', 'Torá', 'Dança'], profile_picture: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400' },
  { id: '8', user_id: 'u8', full_name: 'Tamar Pereira', age: 31, city: 'Brasília', state: 'DF', occupation: 'Advogada', education_level: 'Pós-graduação', bio: 'Determinada e carinhosa. Valorizo integridade, fé e bom humor. Shomer Shabat e feliz!', interests: ['Direito', 'Leitura', 'Chessed', 'Natureza'], profile_picture: 'https://images.unsplash.com/photo-1502767089025-6572583495f9?w=400' },
];

export default function MatchesPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>(TEST_MODE ? MOCK_MATCHES : []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    loadMatches();
  }, []);

  const loadMatches = async () => {
    if (!user) return;

    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('gender, looking_for_gender')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profileData) {
        setLoading(false);
        return;
      }

      const { data: likesData } = await supabase
        .from('likes')
        .select('liked_user_id')
        .eq('user_id', user.id);

      const likedIds = likesData?.map(l => l.liked_user_id).filter(Boolean) || [];
      const excludeIds = [user.id, ...likedIds];

      let query = supabase
        .from('profiles')
        .select('*')
        .eq('gender', profileData.looking_for_gender)
        .eq('looking_for_gender', profileData.gender)
        .eq('profile_completed', true)
        .eq('questionnaire_completed', true)
        .not('user_id', 'in', `(${excludeIds.join(',')})`)
        .limit(20);

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao carregar matches:', error);
      }

      setMatches(data || []);
    } catch (err) {
      console.error('Erro ao carregar matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user || currentIndex >= matches.length) return;

    const match = matches[currentIndex];

    if (TEST_MODE) {
      // Simular match mútuo com 40% de chance
      if (Math.random() < 0.4) {
        alert(`💕 É um Match! Você e ${match.full_name} se curtiram! Vá para Conversas para conversar.`);
      }
      setCurrentIndex(prev => prev + 1);
      return;
    }

    try {
      const matchUserId = (match as any).user_id || match.id;

      await supabase.from('likes').insert({
        user_id: user.id,
        liked_user_id: matchUserId
      });

      const { data: mutualLike } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', matchUserId)
        .eq('liked_user_id', user.id)
        .maybeSingle();

      if (mutualLike) {
        await supabase.from('matches').insert({
          user1_id: user.id,
          user2_id: matchUserId,
          matched_at: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error('Erro ao processar like:', err);
    }

    setCurrentIndex(prev => prev + 1);
  };

  const handlePass = () => {
    setCurrentIndex(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Carregando perfis...</p>
        </div>
      </div>
    );
  }

  const currentMatch = matches[currentIndex];

  return (
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-full">
      <div className="max-w-2xl mx-auto px-4 py-6">

        {!currentMatch ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Acabaram os perfis!</h2>
            <p className="text-gray-600 mb-6">
              Volte mais tarde para ver novos perfis.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Voltar ao Dashboard
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="relative h-96 bg-gradient-to-br from-blue-100 to-purple-100">
              {currentMatch.profile_picture ? (
                <img
                  src={currentMatch.profile_picture}
                  alt={currentMatch.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-6xl text-blue-300">
                    {currentMatch.full_name.charAt(0)}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {currentMatch.full_name}, {currentMatch.age}
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{currentMatch.city}, {currentMatch.state}</span>
                </div>

                {currentMatch.occupation && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="w-5 h-5" />
                    <span>{currentMatch.occupation}</span>
                  </div>
                )}

                {currentMatch.education_level && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <GraduationCap className="w-5 h-5" />
                    <span>{currentMatch.education_level}</span>
                  </div>
                )}
              </div>

              {currentMatch.bio && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Sobre mim</h3>
                  <p className="text-gray-600">{currentMatch.bio}</p>
                </div>
              )}

              {currentMatch.interests && currentMatch.interests.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">Interesses</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMatch.interests.map((interest, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 justify-center mt-8">
                <button
                  onClick={handlePass}
                  className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                  aria-label="Passar"
                >
                  <X className="w-8 h-8 text-gray-600" />
                </button>
                <button
                  onClick={handleLike}
                  className="w-16 h-16 rounded-full bg-pink-500 hover:bg-pink-600 flex items-center justify-center transition-colors"
                  aria-label="Curtir"
                >
                  <Heart className="w-8 h-8 text-white" />
                </button>
              </div>

              <p className="text-center text-sm text-gray-500 mt-4">
                {matches.length - currentIndex} perfis restantes
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
