"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Search, MapPin, Heart, X, User, Briefcase } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { MOCK_PROFILES } from '@/data/mockProfiles';

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  subscription_plan: string;
  photo_url?: string;
  height?: number;
  marital_status?: string;
  has_children?: boolean;
  children_count?: number | null;
  languages?: string[];
  bio?: string;
  occupation?: string;
  education_level?: string;
  relationship_goal?: string;
  rabbi_approved?: boolean;
}

interface QuestionnaireResponse {
  occupation?: string;
  education_level?: string;
  relationship_goal?: string;
}

interface ProfileWithQuestionnaire extends Profile {
  questionnaire?: QuestionnaireResponse;
}

const DEMO_PROFILES: ProfileWithQuestionnaire[] = MOCK_PROFILES.map(p => ({
  ...p,
  questionnaire: {
    occupation: p.occupation,
    education_level: p.education_level,
    relationship_goal: p.relationship_goal
  }
}));

export default function BrowseProfilesPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [profiles, setProfiles] = useState<ProfileWithQuestionnaire[]>(TEST_MODE ? DEMO_PROFILES : []);
  const [filteredProfiles, setFilteredProfiles] = useState<ProfileWithQuestionnaire[]>(TEST_MODE ? DEMO_PROFILES : []);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [likedProfiles, setLikedProfiles] = useState<Set<string>>(new Set());

  const brazilianStates = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
    'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
    'SP', 'SE', 'TO'
  ];

  useEffect(() => {
    if (TEST_MODE) return;
    loadProfiles();
  }, [user]);

  useEffect(() => {
    filterProfiles();
  }, [profiles, searchTerm, selectedState, selectedGender]);

  const loadProfiles = async () => {
    if (!user) return;

    try {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_active', true)
        .eq('profile_completed', true)
        .eq('questionnaire_completed', true)
        .neq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (profilesData && profilesData.length > 0) {
        const userIds = profilesData.map(p => p.user_id);
        const { data: questionnairesData } = await supabase
          .from('questionnaire_responses')
          .select('user_id, occupation, education_level, relationship_goal')
          .in('user_id', userIds);

        const profilesWithQuestionnaires = profilesData.map(profile => {
          const questionnaire = questionnairesData?.find(q => q.user_id === profile.user_id);
          return {
            ...profile,
            questionnaire
          };
        });

        setProfiles([...profilesWithQuestionnaires, ...DEMO_PROFILES]);
        setFilteredProfiles([...profilesWithQuestionnaires, ...DEMO_PROFILES]);
      } else {
        setProfiles(DEMO_PROFILES);
        setFilteredProfiles(DEMO_PROFILES);
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
      setProfiles(DEMO_PROFILES);
      setFilteredProfiles(DEMO_PROFILES);
    } finally {
      setLoading(false);
    }
  };

  const filterProfiles = () => {
    let filtered = [...profiles];

    if (searchTerm) {
      filtered = filtered.filter(profile =>
        profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.state.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedState) {
      filtered = filtered.filter(profile => profile.state === selectedState);
    }

    if (selectedGender) {
      filtered = filtered.filter(profile => profile.gender === selectedGender);
    }

    if (ageMin) {
      filtered = filtered.filter(profile => profile.age >= parseInt(ageMin));
    }
    if (ageMax) {
      filtered = filtered.filter(profile => profile.age <= parseInt(ageMax));
    }

    setFilteredProfiles(filtered);
  };

  const handleLike = async (e: React.MouseEvent, profileUserId: string) => {
    e.stopPropagation();
    setLikedProfiles(prev => new Set(prev).add(profileUserId));

    if (!TEST_MODE && user) {
      try {
        await supabase.from('likes').insert({
          from_user_id: user.id,
          to_user_id: profileUserId,
          like_type: 'profile',
        });
      } catch (error) {
        console.error('Error liking profile:', error);
      }
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedState('');
    setSelectedGender('');
    setAgeMin('');
    setAgeMax('');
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

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou localização..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gênero
                  </label>
                  <select
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    <option value="male">Masculino</option>
                    <option value="female">Feminino</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    {brazilianStates.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Idade (mín - máx)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={ageMin}
                      onChange={(e) => setAgeMin(e.target.value)}
                      placeholder="18"
                      min="18"
                      max="99"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      value={ageMax}
                      onChange={(e) => setAgeMax(e.target.value)}
                      placeholder="99"
                      min="18"
                      max="99"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Limpar Filtros
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {filteredProfiles.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Nenhum perfil encontrado
            </h3>
            <p className="text-gray-600">
              Tente ajustar seus filtros de busca ou volte mais tarde.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-600">
              Mostrando {filteredProfiles.length} {filteredProfiles.length === 1 ? 'perfil' : 'perfis'}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProfiles.map((profile) => (
                <div
                  key={profile.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => router.push(`/profile/${profile.user_id}`)}
                >
                  {profile.photo_url ? (
                    <div className="h-64 overflow-hidden">
                      <img
                        src={profile.photo_url}
                        alt={profile.full_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-64"></div>
                  )}

                  <div className="p-6">
                    <div className="flex flex-col items-center mb-4">
                      <h3 className="text-xl font-bold text-gray-800">
                        {profile.full_name}
                      </h3>
                      <p className="text-gray-600">{profile.age} anos</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm">{profile.city}, {profile.state}</span>
                      </div>

                      {profile.questionnaire?.occupation && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Briefcase className="w-4 h-4 flex-shrink-0" />
                          <span className="text-sm">{profile.questionnaire.occupation}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-gray-100">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          profile.subscription_plan === 'conexao'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {profile.subscription_plan === 'conexao' ? 'Conexão' : 'Shidduch'}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={(e) => handleLike(e, profile.user_id)}
                        disabled={likedProfiles.has(profile.user_id)}
                        className={`flex-1 px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition ${
                          likedProfiles.has(profile.user_id)
                            ? 'bg-pink-100 text-pink-600 cursor-default'
                            : 'bg-pink-500 text-white hover:bg-pink-600'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={likedProfiles.has(profile.user_id) ? 'currentColor' : 'none'} />
                        {likedProfiles.has(profile.user_id) ? 'Curtido' : 'Curtir'}
                      </button>
                      <button
                        onClick={() => router.push(`/profile/${profile.user_id}`)}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
                      >
                        <User className="w-4 h-4" />
                        Ver Perfil
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
