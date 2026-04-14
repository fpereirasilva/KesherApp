"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import {
  User, MapPin, Edit2, Briefcase, GraduationCap,
  Heart, Camera, Upload, X, Languages, Users, Lock,
  CheckCircle, Search, MessageCircle,
  Image as ImageIcon, MoreHorizontal,
  Star, Award, Shield, BookOpen, Eye, TrendingUp,
  Activity, Calendar, Flag, Sparkles, Clock
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { maskCpfSafe, decryptCpf } from '@/lib/cpf';
import { FeedSection } from '@/components/FeedSection';

interface ProfileData {
  full_name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  country: string;
  nationality: string;
  photo_url: string | null;
  cover_url?: string | null;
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
  cpf_encrypted: string | null;
  // Enhanced fields
  spiritual_level?: string;
  noachide_laws_acceptance?: boolean;
  observance_level?: string;
  community?: string;
  rabbi_name?: string;
  compatibility_score?: number;
  profile_views?: number;
  matches_count?: number;
  likes_received?: number;
  questionnaire_completed?: boolean;
  member_since?: string;
  last_active?: string;
  verified?: boolean;
  values?: string[];
}

const MOCK_PROFILE: ProfileData = {
  full_name: 'Usuário de Teste',
  age: 28,
  gender: 'masculino',
  city: 'São Paulo',
  state: 'SP',
  country: 'Brasil',
  nationality: 'Brasileiro',
  photo_url: null,
  cover_url: null,
  birth_date: '1996-01-15',
  phone: '(11) 99999-9999',
  height: 175,
  marital_status: 'solteiro',
  has_children: false,
  children_count: null,
  languages: ['Português', 'Inglês', 'Hebraico'],
  bio: 'Apaixonado por aprendizado, tradição e conexões significativas. Buscando alguém especial para construir uma vida juntos, baseada em valores e respeito mútuo.',
  occupation: 'Desenvolvedor de Software',
  education_level: 'Superior Completo',
  relationship_goal: 'Casamento',
  rabbi_approved: true,
  spiritual_level: 'Bnei Noach — Comprometido',
  noachide_laws_acceptance: true,
  observance_level: 'Praticante ativo',
  community: 'Comunidade Bnei Noach São Paulo',
  rabbi_name: 'Rav Yosef Azulay',
  compatibility_score: 87,
  profile_views: 342,
  matches_count: 12,
  likes_received: 28,
  questionnaire_completed: true,
  member_since: '2024-03-15',
  last_active: new Date().toISOString(),
  verified: true,
  values: ['Família', 'Torá', 'Chesed', 'Emet', 'Shalom Bait'],
};

type TabType = 'posts' | 'about' | 'photos';

export default function ProfilePage() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [profile, setProfile] = useState<ProfileData | null>(TEST_MODE ? MOCK_PROFILE : null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [formData, setFormData] = useState<Partial<ProfileData>>({});
  const [activeTab, setActiveTab] = useState<TabType>('posts');

  useEffect(() => {
    if (TEST_MODE) return;
    loadProfile();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data as ProfileData);
      setFormData(data);
    }
    setLoading(false);
  };

  const handleInputChange = (field: keyof ProfileData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(formData)
        .eq('user_id', user.id);

      if (error) throw error;

      await loadProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      alert('Erro ao salvar perfil. Tente novamente.');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'cover' = 'profile') => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione uma imagem.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB.');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${type}-${Date.now()}.${fileExt}`;
      const filePath = `${type}-photos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const updateField = type === 'profile' ? 'photo_url' : 'cover_url';
      await supabase
        .from('profiles')
        .update({ [updateField]: publicUrl })
        .eq('user_id', user.id);

      await loadProfile();
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload da foto. Tente novamente.');
    } finally {
      setUploading(false);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });
      setStream(mediaStream);
      setShowCamera(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Erro ao acessar câmera:', error);
      alert('Não foi possível acessar a câmera. Verifique as permissões.');
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current || !user) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      setUploading(true);
      try {
        const fileName = `${user.id}-${Date.now()}.jpg`;
        const filePath = `profile-photos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, blob);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        await supabase
          .from('profiles')
          .update({ photo_url: publicUrl })
          .eq('user_id', user.id);

        await loadProfile();
        stopCamera();
      } catch (error) {
        console.error('Erro ao salvar foto:', error);
        alert('Erro ao salvar foto. Tente novamente.');
      } finally {
        setUploading(false);
      }
    }, 'image/jpeg', 0.9);
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gray-100 flex items-center justify-center">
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

  const canSeePrivateInfo = profile?.rabbi_approved;

  const tabs = [
    { id: 'posts' as TabType, label: 'Publicações', icon: MessageCircle },
    { id: 'about' as TabType, label: 'Sobre', icon: User },
    { id: 'photos' as TabType, label: 'Fotos', icon: ImageIcon },
  ];

  const statsItems = [
    { label: 'Visualizações', value: profile?.profile_views || 0, icon: Eye, color: 'text-blue-600 bg-blue-100' },
    { label: 'Matches', value: profile?.matches_count || 0, icon: Heart, color: 'text-pink-600 bg-pink-100' },
    { label: 'Curtidas', value: profile?.likes_received || 0, icon: Star, color: 'text-amber-600 bg-amber-100' },
    { label: 'Compatibilidade', value: `${profile?.compatibility_score || 0}%`, icon: TrendingUp, color: 'text-green-600 bg-green-100' },
  ];

  return (
    <div className="bg-gray-100 min-h-full">
      {/* Cover e Avatar */}
      <div className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto">
          {/* Cover Photo */}
          <div className="relative h-48 sm:h-64 md:h-80 bg-gradient-to-r from-blue-400 via-blue-500 to-purple-500 rounded-b-lg overflow-hidden">
            {profile?.cover_url && (
              <img src={profile.cover_url} alt="Cover" className="w-full h-full object-cover" />
            )}
            <button
              onClick={() => coverInputRef.current?.click()}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white rounded-lg shadow text-sm font-medium text-gray-700 transition"
            >
              <Camera size={16} />
              <span className="hidden sm:inline">Editar capa</span>
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'cover')}
              className="hidden"
            />
          </div>

          {/* Profile Info Header */}
          <div className="px-4 pb-4 -mt-16 sm:-mt-20 relative">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* Avatar */}
              <div className="relative">
                {profile?.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt={profile.full_name}
                    className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-white shadow-lg object-cover bg-white"
                  />
                ) : (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-5xl font-bold text-white">
                    {profile?.full_name?.charAt(0) || 'U'}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute bottom-2 right-2 w-9 h-9 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center shadow transition disabled:opacity-50"
                >
                  <Camera size={18} className="text-gray-700" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'profile')}
                  className="hidden"
                />
              </div>

              {/* Name and Info */}
              <div className="flex-1 sm:pb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{profile?.full_name}</h1>
                <p className="text-gray-600">{profile?.bio?.substring(0, 100)}{profile?.bio && profile.bio.length > 100 ? '...' : ''}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {profile?.city}, {profile?.state}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase size={14} />
                    {profile?.occupation}
                  </span>
                  {profile?.verified && (
                    <span className="flex items-center gap-1 text-blue-600">
                      <CheckCircle size={14} fill="currentColor" className="text-blue-600" />
                      Verificado
                    </span>
                  )}
                  {profile?.questionnaire_completed && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                      <Award size={12} />
                      Questionário Completo
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 sm:pb-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  <Edit2 size={16} />
                  <span>Editar perfil</span>
                </button>
                <button className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition">
                  <MoreHorizontal size={20} className="text-gray-700" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-4 border-t border-gray-200 pt-1 flex gap-1 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm rounded-lg transition whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Sidebar - Info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Stats Card */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Activity size={18} className="text-blue-600" />Estatísticas</h3>
              <div className="grid grid-cols-2 gap-3">
                {statsItems.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="text-center p-3 bg-gray-50 rounded-xl">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 ${stat.color}`}>
                        <Icon size={18} />
                      </div>
                      <div className="text-lg font-bold text-gray-900">{stat.value}</div>
                      <div className="text-xs text-gray-500">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
              {profile?.member_since && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
                  <Calendar size={12} />Membro desde {new Date(profile.member_since).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </div>
              )}
            </div>

            {/* Spiritual Info Card */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><BookOpen size={18} className="text-purple-600" />Caminho Espiritual</h3>
              <div className="space-y-3">
                {profile?.spiritual_level && (
                  <div className="flex items-center gap-2 text-sm"><Shield size={16} className="text-purple-400" /><span>{profile.spiritual_level}</span></div>
                )}
                {profile?.observance_level && (
                  <div className="flex items-center gap-2 text-sm"><Star size={16} className="text-amber-400" /><span>{profile.observance_level}</span></div>
                )}
                {profile?.community && (
                  <div className="flex items-center gap-2 text-sm"><Users size={16} className="text-blue-400" /><span>{profile.community}</span></div>
                )}
                {profile?.rabbi_name && (
                  <div className="flex items-center gap-2 text-sm"><User size={16} className="text-green-400" /><span>Orientação: {profile.rabbi_name}</span></div>
                )}
                {profile?.noachide_laws_acceptance && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-700">
                    <CheckCircle size={14} />Aceita as 7 Leis de Noach
                  </div>
                )}
                {profile?.values && profile.values.length > 0 && (
                  <div className="mt-2">
                    <div className="text-xs text-gray-500 mb-1.5">Valores</div>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.values.map((v, i) => (
                        <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded-full">{v}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Compatibility Card */}
            {profile?.compatibility_score && (
              <div className="bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl shadow-sm p-4 text-white">
                <h3 className="font-bold mb-3 flex items-center gap-2"><Sparkles size={18} />Compatibilidade</h3>
                <div className="text-center py-4">
                  <div className="relative w-24 h-24 mx-auto mb-3">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="none" />
                      <circle cx="50" cy="50" r="45" stroke="white" strokeWidth="8" fill="none"
                        strokeDasharray={`${profile.compatibility_score * 2.83} 283`} strokeLinecap="round"
                        transform="rotate(-90 50 50)" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold">{profile.compatibility_score}%</div>
                  </div>
                  <p className="text-sm text-white/80">Score baseado no questionário e valores compartilhados</p>
                </div>
              </div>
            )}

            {/* Intro Card */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3">Introdução</h3>

              <div className="space-y-3">
                {profile?.bio && (
                  <p className="text-gray-600 text-sm">{profile.bio}</p>
                )}

                {profile?.occupation && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Briefcase size={16} className="text-gray-400" />
                    <span>Trabalha como <strong>{profile.occupation}</strong></span>
                  </div>
                )}

                {profile?.education_level && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <GraduationCap size={16} className="text-gray-400" />
                    <span>{profile.education_level}</span>
                  </div>
                )}

                {profile?.city && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <MapPin size={16} className="text-gray-400" />
                    <span>Mora em <strong>{profile.city}, {profile.state}</strong></span>
                  </div>
                )}

                {profile?.relationship_goal && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Heart size={16} className="text-gray-400" />
                    <span>Busca: <strong>{profile.relationship_goal}</strong></span>
                  </div>
                )}

                {profile?.marital_status && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Users size={16} className="text-gray-400" />
                    <span>{profile.marital_status}</span>
                  </div>
                )}

                {profile?.languages && profile.languages.length > 0 && (
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Languages size={16} className="text-gray-400" />
                    <span>Fala {profile.languages.join(', ')}</span>
                  </div>
                )}

                <button
                  onClick={() => setActiveTab('about')}
                  className="w-full mt-2 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition"
                >
                  Ver mais detalhes
                </button>
              </div>
            </div>

            {/* Photos Preview */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-800">Fotos</h3>
                <button
                  onClick={() => setActiveTab('photos')}
                  className="text-blue-600 text-sm hover:underline"
                >
                  Ver todas
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-square bg-gray-200 hover:opacity-90 cursor-pointer">
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <ImageIcon size={24} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-gray-800 mb-3">Ações Rápidas</h3>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/browse')}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition text-left"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Search size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">Buscar Perfis</div>
                    <div className="text-xs text-gray-500">Encontre pessoas compatíveis</div>
                  </div>
                </button>
                <button
                  onClick={() => router.push('/matches')}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition text-left"
                >
                  <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                    <Heart size={18} className="text-pink-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">Meus Matches</div>
                    <div className="text-xs text-gray-500">Veja suas compatibilidades</div>
                  </div>
                </button>
                <button
                  onClick={() => router.push('/conversations')}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition text-left"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <MessageCircle size={18} className="text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">Conversas</div>
                    <div className="text-xs text-gray-500">Suas mensagens</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {activeTab === 'posts' && (
              <FeedSection
                showCreatePost={true}
                userProfile={profile ? { full_name: profile.full_name, photo_url: profile.photo_url } : undefined}
              />
            )}

            {activeTab === 'about' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Sobre {profile?.full_name?.split(' ')[0]}</h3>

                <div className="space-y-6">
                  {/* Informações Básicas */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <User size={18} className="text-blue-600" />
                      Informações Básicas
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Idade</div>
                        <div className="font-medium">{profile?.age} anos</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Gênero</div>
                        <div className="font-medium">{profile?.gender === 'male' ? 'Masculino' : 'Feminino'}</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Altura</div>
                        <div className="font-medium">{profile?.height} cm</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Estado Civil</div>
                        <div className="font-medium">{profile?.marital_status}</div>
                      </div>
                      {profile?.cpf_encrypted && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                            <Shield size={12} className="text-green-500" /> CPF
                          </div>
                          <div className="font-medium font-mono text-sm">{maskCpfSafe(decryptCpf(profile.cpf_encrypted))}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Localização */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <MapPin size={18} className="text-blue-600" />
                      Localização
                    </h4>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium">{profile?.city}, {profile?.state}</div>
                      <div className="text-sm text-gray-500">{profile?.country}</div>
                    </div>
                  </div>

                  {/* Profissional */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Briefcase size={18} className="text-blue-600" />
                      Trabalho e Educação
                    </h4>
                    <div className="space-y-3">
                      {profile?.occupation && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Profissão</div>
                          <div className="font-medium">{profile.occupation}</div>
                        </div>
                      )}
                      {profile?.education_level && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Escolaridade</div>
                          <div className="font-medium">{profile.education_level}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Relacionamento */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Heart size={18} className="text-blue-600" />
                      Relacionamento
                    </h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Objetivo</div>
                        <div className="font-medium">{profile?.relationship_goal}</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Filhos</div>
                        <div className="font-medium">{profile?.has_children ? `Sim (${profile.children_count})` : 'Não'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Informações Protegidas */}
                  {canSeePrivateInfo && (
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <Lock size={18} className="text-green-600" />
                        Informações de Contato
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Aprovado pelo Rabino</span>
                      </h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="text-xs text-gray-500 mb-1">Email</div>
                          <div className="font-medium">{user?.email}</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="text-xs text-gray-500 mb-1">Telefone</div>
                          <div className="font-medium">{profile?.phone}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Caminho Espiritual */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <BookOpen size={18} className="text-purple-600" />
                      Caminho Espiritual
                    </h4>
                    <div className="space-y-3">
                      {profile?.spiritual_level && (
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Nível Espiritual</div>
                          <div className="font-medium">{profile.spiritual_level}</div>
                        </div>
                      )}
                      {profile?.observance_level && (
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Nível de Observância</div>
                          <div className="font-medium">{profile.observance_level}</div>
                        </div>
                      )}
                      {profile?.community && (
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Comunidade</div>
                          <div className="font-medium">{profile.community}</div>
                        </div>
                      )}
                      {profile?.rabbi_name && (
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-1">Rabino / Orientador</div>
                          <div className="font-medium">{profile.rabbi_name}</div>
                        </div>
                      )}
                      {profile?.noachide_laws_acceptance && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2">
                          <CheckCircle size={16} className="text-green-600" />
                          <span className="font-medium text-green-700">Aceita as 7 Leis de Noach</span>
                        </div>
                      )}
                      {profile?.values && profile.values.length > 0 && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-2">Valores Pessoais</div>
                          <div className="flex flex-wrap gap-2">
                            {profile.values.map((v, i) => (
                              <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full font-medium">{v}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'photos' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800">Fotos</h3>
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition text-sm">
                    <Upload size={16} />
                    Adicionar Fotos
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <div key={i} className="aspect-square bg-gray-100 rounded-lg hover:opacity-90 cursor-pointer flex items-center justify-center">
                      <ImageIcon size={32} className="text-gray-300" />
                    </div>
                  ))}
                </div>
                <p className="text-center text-gray-500 text-sm mt-4">
                  Adicione fotos para mostrar mais sobre você
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Edição */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Editar Perfil</h3>
              <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Nome */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
                <input
                  type="text"
                  value={formData.full_name || ''}
                  onChange={(e) => handleInputChange('full_name', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sobre mim</label>
                <textarea
                  value={formData.bio || ''}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder="Conte um pouco sobre você..."
                />
              </div>

              {/* Grid de campos */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cidade</label>
                  <input
                    type="text"
                    value={formData.city || ''}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
                  <input
                    type="text"
                    value={formData.state || ''}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    maxLength={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Profissão</label>
                  <input
                    type="text"
                    value={formData.occupation || ''}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Escolaridade</label>
                  <select
                    value={formData.education_level || ''}
                    onChange={(e) => handleInputChange('education_level', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione...</option>
                    <option value="Ensino Médio">Ensino Médio</option>
                    <option value="Superior Cursando">Superior Cursando</option>
                    <option value="Superior Completo">Superior Completo</option>
                    <option value="Pós-graduação">Pós-graduação</option>
                    <option value="Mestrado">Mestrado</option>
                    <option value="Doutorado">Doutorado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Objetivo</label>
                  <select
                    value={formData.relationship_goal || ''}
                    onChange={(e) => handleInputChange('relationship_goal', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione...</option>
                    <option value="Casamento sério">Casamento sério</option>
                    <option value="Conhecer melhor">Conhecer melhor</option>
                    <option value="Amizade primeiro">Amizade primeiro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado Civil</label>
                  <select
                    value={formData.marital_status || ''}
                    onChange={(e) => handleInputChange('marital_status', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione...</option>
                    <option value="Solteiro">Solteiro(a)</option>
                    <option value="Divorciado">Divorciado(a)</option>
                    <option value="Viúvo">Viúvo(a)</option>
                  </select>
                </div>
              </div>

              {/* Idiomas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Idiomas</label>
                <input
                  type="text"
                  value={formData.languages?.join(', ') || ''}
                  onChange={(e) => handleInputChange('languages', e.target.value.split(',').map(l => l.trim()))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Português, Inglês, Hebraico"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData(profile || {});
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
              >
                <CheckCircle size={18} />
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      {showCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Tirar Foto</h3>
              <button onClick={stopCamera} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="relative">
              <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg" />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <div className="mt-4 flex justify-center gap-3">
              <button
                onClick={capturePhoto}
                disabled={uploading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
              >
                <Camera className="w-5 h-5" />
                {uploading ? 'Salvando...' : 'Capturar Foto'}
              </button>
              <button
                onClick={stopCamera}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
