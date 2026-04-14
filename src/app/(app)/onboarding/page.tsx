"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { useUserState, saveTestOnboardingState } from '@/hooks/useUserState';
import { createClient } from '@/lib/supabase/client';
import { validateCpf, formatCpf, getCpfError, encryptCpf, hashCpf, cleanCpf } from '@/lib/cpf';
import {
  Heart, ChevronRight, ChevronLeft, Check, Camera, Upload, X,
  User, Users, BookOpen, Sparkles, ClipboardList, MapPin, Star,
  Image, MessageCircle, GripVertical, Plus, Trash2, Shield, Eye, AlertCircle
} from 'lucide-react';

const STEP_LABELS = [
  { label: 'Identidade', icon: User, description: 'Dados pessoais' },
  { label: 'Comunidade', icon: Users, description: 'Sua comunidade e rabino' },
  { label: 'Fotos', icon: Camera, description: 'Mínimo 3 fotos' },
  { label: 'Perfil', icon: MessageCircle, description: 'Conte sobre você' },
  { label: 'Questionário', icon: ClipboardList, description: 'Compatibilidade' },
];

const COMMUNITIES = [
  'Ortodoxa', 'Conservadora', 'Reform', 'Reconstrucionista',
  'Bnei Noach', 'Lubavitch', 'Sefardi', 'Ashkenazi', 'Outra'
];

const OBSERVANCE_LEVELS = [
  'Observante estrito', 'Observante moderado', 'Tradicional',
  'Em transição', 'Secular com tradições', 'Explorando'
];

const PROFILE_PROMPTS = [
  { id: 'what_i_seek', label: 'O que você busca no Kesher?', placeholder: 'O que você espera encontrar aqui...' },
  { id: 'marriage_meaning', label: 'O que significa casamento para você?', placeholder: 'Qual sua visão de casamento...' },
  { id: 'non_negotiable_values', label: 'Valores inegociáveis', placeholder: 'Quais valores são absolutos para você...' },
  { id: 'daily_spirituality', label: 'Espiritualidade no dia a dia', placeholder: 'Como você vive sua espiritualidade...' },
  { id: 'conflict_resolution', label: 'Como você resolve conflitos?', placeholder: 'Sua abordagem diante de desentendimentos...' },
  { id: 'about_me', label: 'Sobre mim', placeholder: 'Conte um pouco sobre quem você é...' },
];

const BRAZILIAN_STATES = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'
];

export default function OnboardingPage() {
  const supabase = createClient();
  const { user } = useAuth();
  const userState = useUserState();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Step 1: Identity
  const [gender, setGender] = useState('');
  const [genderOfInterest, setGenderOfInterest] = useState('');
  const [cpf, setCpf] = useState('');
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [cpfTouched, setCpfTouched] = useState(false);
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [height, setHeight] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [hasChildren, setHasChildren] = useState(false);
  const [childrenCount, setChildrenCount] = useState('');
  const [occupation, setOccupation] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [addressStreet, setAddressStreet] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [addressNeighborhood, setAddressNeighborhood] = useState('');
  const [addressCep, setAddressCep] = useState('');

  // Step 2: Community
  const [community, setCommunity] = useState('');
  const [communityOther, setCommunityOther] = useState('');
  const [observanceLevel, setObservanceLevel] = useState('');
  const [rabbiName, setRabbiName] = useState('');
  const [rabbiOther, setRabbiOther] = useState('');
  const [communityParticipation, setCommunityParticipation] = useState('');
  const [accept90DayFollowup, setAccept90DayFollowup] = useState(true);
  const [spiritualLevel, setSpiritualLevel] = useState('');
  const [relationshipGoal, setRelationshipGoal] = useState('Casamento');

  // Step 3: Photos
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 4: Profile Prompts
  const [prompts, setPrompts] = useState<Record<string, string>>({});

  // Step 5: Questionnaire is handled by redirect

  // Profile ready screen
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    if (!userState.loading && userState.onboardingComplete) {
      router.push('/dashboard', { replace: true });
    }
    // Start at the step they need
    if (!userState.loading) {
      setCurrentStep(Math.min(userState.onboardingStep, 4));
    }
  }, [userState.loading, userState.onboardingComplete]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const maxPhotos = 6;
    const remaining = maxPhotos - photos.length;
    const toAdd = Array.from(files).slice(0, remaining);

    const newPhotos = toAdd.map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setPhotos(prev => [...prev, ...newPhotos]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const movePhoto = (from: number, to: number) => {
    if (to < 0 || to >= photos.length) return;
    setPhotos(prev => {
      const updated = [...prev];
      const [moved] = updated.splice(from, 1);
      updated.splice(to, 0, moved);
      return updated;
    });
  };

  const saveStep = async (step: number) => {
    setSaving(true);

    try {
      if (TEST_MODE) {
        // Save to localStorage in TEST_MODE
        const updates: Record<string, unknown> = {};

        switch (step) {
          case 0:
            updates.identity_completed = true;
            break;
          case 1:
            updates.community_completed = true;
            break;
          case 2:
            updates.photos_count = photos.length;
            break;
          case 3:
            updates.prompts_completed = true;
            break;
          case 4:
            updates.questionnaire_completed = true;
            break;
        }

        const newOnboardingStep = step + 1;
        const onboardingComplete = newOnboardingStep >= 5;

        saveTestOnboardingState({
          onboardingStep: newOnboardingStep,
          onboardingComplete,
          photosCount: step === 2 ? photos.length : undefined,
          questionnaireComplete: step === 4 ? true : undefined,
          profileComplete: onboardingComplete,
          state: onboardingComplete ? 'active_free' : 'verified_profile_incomplete',
        });

        setSaving(false);
        return true;
      }

      // Real Supabase saves
      if (!user) return false;

      switch (step) {
        case 0: {
          // Validar CPF antes de salvar
          const cpfValidationError = getCpfError(cpf);
          if (cpfValidationError) {
            setCpfError(cpfValidationError);
            setSaving(false);
            return false;
          }

          // Gerar hash e criptografar CPF
          const cpfDigits = cleanCpf(cpf);
          const cpfHashValue = await hashCpf(cpfDigits);
          const cpfEncrypted = encryptCpf(cpfDigits);

          // Verificar unicidade do CPF
          const { data: existingCpf } = await supabase
            .from('profiles')
            .select('user_id')
            .eq('cpf_hash', cpfHashValue)
            .neq('user_id', user.id)
            .maybeSingle();

          if (existingCpf) {
            setCpfError('Este CPF já está cadastrado em outra conta.');
            setSaving(false);
            return false;
          }

          await supabase.from('profiles').update({
            cpf_encrypted: cpfEncrypted,
            cpf_hash: cpfHashValue,
            gender,
            gender_of_interest: genderOfInterest,
            city,
            state,
            height: height ? parseInt(height) : null,
            marital_status: maritalStatus,
            has_children: hasChildren,
            children_count: hasChildren ? parseInt(childrenCount) || 0 : 0,
            occupation,
            education_level: educationLevel,
            address_street: addressStreet || null,
            address_number: addressNumber || null,
            address_neighborhood: addressNeighborhood || null,
            address_cep: addressCep.replace(/\D/g, '') || null,
            identity_completed: true,
          }).eq('user_id', user.id);
          break;
        }
        case 1: {
          await supabase.from('profiles').update({
            community: community === 'Outra' ? communityOther : community,
            community_custom: community === 'Outra' ? communityOther : null,
            observance_level: observanceLevel,
            rabbi_name: rabbiName === 'Outro' ? rabbiOther : rabbiName,
            rabbi_custom: rabbiName === 'Outro' ? rabbiOther : null,
            community_participation: communityParticipation,
            accept_90day_followup: accept90DayFollowup,
            spiritual_level: spiritualLevel,
            relationship_goal: relationshipGoal,
            community_completed: true,
          }).eq('user_id', user.id);
          break;
        }
        case 2: {
          // Upload photos to Supabase Storage
          for (let i = 0; i < photos.length; i++) {
            const photo = photos[i];
            const ext = photo.file.name.split('.').pop();
            const path = `${user.id}/photo_${i}_${Date.now()}.${ext}`;

            await supabase.storage.from('profile-photos').upload(path, photo.file, {
              cacheControl: '3600',
              upsert: true,
            });
          }

          await supabase.from('profiles').update({
            photos_count: photos.length,
          }).eq('user_id', user.id);
          break;
        }
        case 3: {
          await supabase.from('profiles').update({
            profile_prompts: prompts,
            prompts_completed: true,
            bio: prompts.about_me || '',
          }).eq('user_id', user.id);
          break;
        }
        case 4: {
          // Questionnaire is handled by the QuestionnaireForm component
          break;
        }
      }

      setSaving(false);
      return true;
    } catch (error) {
      console.error('Error saving step:', error);
      setSaving(false);
      return false;
    }
  };

  const handleNext = async () => {
    const success = await saveStep(currentStep);
    if (!success) return;

    if (currentStep === 4) {
      // Last step → navigate to questionnaire page
      router.push('/questionnaire');
      return;
    }

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (profileReady) {
      setProfileReady(false);
      return;
    }
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return gender && genderOfInterest && validateCpf(cpf) && city && state;
      case 1: return community && observanceLevel;
      case 2: return photos.length >= 3;
      case 3: {
        const filledPrompts = Object.values(prompts).filter(v => v.trim().length > 10);
        return filledPrompts.length >= 3;
      }
      case 4: return true; // questionnaire page handles validation
      default: return false;
    }
  };

  const renderProgressBar = () => (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-gray-800">Completar Perfil</h1>
          <span className="text-sm text-gray-500">{currentStep + 1} de {STEP_LABELS.length}</span>
        </div>
        <div className="flex gap-1">
          {STEP_LABELS.map((step, i) => (
            <div key={i} className="flex-1">
              <div
                className={`h-2 rounded-full transition-all ${
                  i < currentStep ? 'bg-green-500' :
                  i === currentStep ? 'bg-blue-600' :
                  'bg-gray-200'
                }`}
              />
              <div className="flex items-center gap-1 mt-1">
                <step.icon className={`w-3 h-3 ${
                  i <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`} />
                <span className={`text-xs hidden sm:block ${
                  i <= currentStep ? 'text-blue-600 font-medium' : 'text-gray-400'
                }`}>
                  {step.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep0Identity = () => (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <User className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Complete seu cadastro</h2>
        <p className="text-gray-600 mt-1">Informações obrigatórias para seu perfil</p>
      </div>

      {/* CPF com validação */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          CPF *
          <span className="text-xs text-gray-400 ml-1">(dado protegido por criptografia)</span>
        </label>
        <div className="relative">
          <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          <input
            type="text"
            value={cpf}
            onChange={e => {
              const formatted = formatCpf(e.target.value);
              setCpf(formatted);
              if (cpfTouched) {
                setCpfError(getCpfError(formatted));
              }
            }}
            onBlur={() => {
              setCpfTouched(true);
              setCpfError(getCpfError(cpf));
            }}
            className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              cpfTouched && cpfError ? 'border-red-400 bg-red-50' :
              cpfTouched && !cpfError && cleanCpf(cpf).length === 11 ? 'border-green-400 bg-green-50' :
              'border-gray-300'
            }`}
            placeholder="000.000.000-00"
            maxLength={14}
          />
          {cpfTouched && cleanCpf(cpf).length === 11 && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {cpfError ? (
                <AlertCircle className="w-5 h-5 text-red-500" />
              ) : (
                <Check className="w-5 h-5 text-green-500" />
              )}
            </div>
          )}
        </div>
        {cpfTouched && cpfError && (
          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {cpfError}
          </p>
        )}
        {cpfTouched && !cpfError && cleanCpf(cpf).length === 11 && (
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
            <Shield className="w-3 h-3" /> CPF válido — será armazenado criptografado
          </p>
        )}
        {!cpfTouched && (
          <p className="text-xs text-gray-400 mt-1">
            Obrigatório para validação de identidade
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Gênero *</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'male', label: 'Masculino' },
            { value: 'female', label: 'Feminino' },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGender(opt.value)}
              className={`p-3 rounded-lg border-2 text-center font-medium transition ${
                gender === opt.value
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-blue-300 text-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Gênero de interesse *</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'male', label: 'Masculino' },
            { value: 'female', label: 'Feminino' },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGenderOfInterest(opt.value)}
              className={`p-3 rounded-lg border-2 text-center font-medium transition ${
                genderOfInterest === opt.value
                  ? 'border-pink-600 bg-pink-50 text-pink-700'
                  : 'border-gray-200 hover:border-pink-300 text-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Cidade *</label>
          <input
            type="text"
            value={city}
            onChange={e => setCity(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Sua cidade"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
          <select
            value={state}
            onChange={e => setState(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione</option>
            {BRAZILIAN_STATES.map(uf => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Altura (cm)</label>
          <input
            type="number"
            value={height}
            onChange={e => setHeight(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="170"
            min="120"
            max="220"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado Civil</label>
          <select
            value={maritalStatus}
            onChange={e => setMaritalStatus(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione</option>
            <option value="Solteiro(a)">Solteiro(a)</option>
            <option value="Divorciado(a)">Divorciado(a)</option>
            <option value="Viúvo(a)">Viúvo(a)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tem filhos?</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setHasChildren(false)}
            className={`flex-1 p-3 rounded-lg border-2 text-center font-medium transition ${
              !hasChildren ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-700'
            }`}
          >
            Não
          </button>
          <button
            type="button"
            onClick={() => setHasChildren(true)}
            className={`flex-1 p-3 rounded-lg border-2 text-center font-medium transition ${
              hasChildren ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-700'
            }`}
          >
            Sim
          </button>
        </div>
        {hasChildren && (
          <input
            type="number"
            value={childrenCount}
            onChange={e => setChildrenCount(e.target.value)}
            className="w-full mt-3 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Quantos filhos?"
            min="1"
            max="20"
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Profissão</label>
          <input
            type="text"
            value={occupation}
            onChange={e => setOccupation(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Sua profissão"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Escolaridade</label>
          <select
            value={educationLevel}
            onChange={e => setEducationLevel(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione</option>
            <option value="Ensino Médio">Ensino Médio</option>
            <option value="Superior Incompleto">Superior Incompleto</option>
            <option value="Superior Completo">Superior Completo</option>
            <option value="Pós-graduação">Pós-graduação</option>
            <option value="Mestrado">Mestrado</option>
            <option value="Doutorado">Doutorado</option>
          </select>
        </div>
      </div>

      {/* Endereço */}
      <div className="border-t border-gray-200 pt-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-500" /> Endereço
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1">Rua</label>
              <input
                type="text"
                value={addressStreet}
                onChange={e => setAddressStreet(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nome da rua"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Número</label>
              <input
                type="text"
                value={addressNumber}
                onChange={e => setAddressNumber(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nº"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Bairro</label>
              <input
                type="text"
                value={addressNeighborhood}
                onChange={e => setAddressNeighborhood(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Bairro"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">CEP</label>
              <input
                type="text"
                value={addressCep}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 8);
                  const formatted = v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v;
                  setAddressCep(formatted);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="00000-000"
                maxLength={9}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep1Community = () => (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Users className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Comunidade</h2>
        <p className="text-gray-600 mt-1">Sua conexão espiritual</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Comunidade/Sinagoga *</label>
        <div className="grid grid-cols-3 gap-2">
          {COMMUNITIES.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => { setCommunity(c); if (c !== 'Outra') setCommunityOther(''); }}
              className={`p-2 rounded-lg border-2 text-sm font-medium text-center transition ${
                community === c
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-green-300 text-gray-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        {community === 'Outra' && (
          <div className="mt-3">
            <input
              type="text"
              value={communityOther}
              onChange={e => setCommunityOther(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Nome da comunidade + cidade"
            />
            <p className="text-xs text-gray-400 mt-1">
              Será enviada para aprovação do administrador
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nível de Observância *</label>
        <div className="grid grid-cols-2 gap-2">
          {OBSERVANCE_LEVELS.map(level => (
            <button
              key={level}
              type="button"
              onClick={() => setObservanceLevel(level)}
              className={`p-3 rounded-lg border-2 text-sm font-medium text-center transition ${
                observanceLevel === level
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-green-300 text-gray-700'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Quem é seu rabino?</label>
        <select
          value={rabbiName}
          onChange={e => { setRabbiName(e.target.value); if (e.target.value !== 'Outro') setRabbiOther(''); }}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="">Selecione (opcional)</option>
          <option value="Rav David Cohen">Rav David Cohen</option>
          <option value="Rav Moshe Levi">Rav Moshe Levi</option>
          <option value="Rav Yosef Pereira">Rav Yosef Pereira</option>
          <option value="Rav Shmuel Goldstein">Rav Shmuel Goldstein</option>
          <option value="Outro">Outro</option>
        </select>
        {rabbiName === 'Outro' && (
          <div className="mt-3">
            <input
              type="text"
              value={rabbiOther}
              onChange={e => setRabbiOther(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Nome do rabino + cidade"
            />
            <p className="text-xs text-gray-400 mt-1">
              Será enviado para aprovação antes de aparecer na lista pública
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Participação comunitária</label>
        <select
          value={communityParticipation}
          onChange={e => setCommunityParticipation(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="">Selecione</option>
          <option value="Muito ativa">Muito ativa — participo toda semana</option>
          <option value="Regular">Regular — participo quando posso</option>
          <option value="Ocasional">Ocasional — em datas especiais</option>
          <option value="Pouca">Pouca — quero me conectar mais</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Objetivo do Relacionamento</label>
        <div className="grid grid-cols-2 gap-3">
          {['Casamento', 'Relacionamento sério'].map(goal => (
            <button
              key={goal}
              type="button"
              onClick={() => setRelationshipGoal(goal)}
              className={`p-3 rounded-lg border-2 text-center font-medium transition ${
                relationshipGoal === goal
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-green-300 text-gray-700'
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nível Espiritual</label>
        <select
          value={spiritualLevel}
          onChange={e => setSpiritualLevel(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione (opcional)</option>
          <option value="Iniciante">Iniciante</option>
          <option value="Intermediário">Intermediário</option>
          <option value="Avançado">Avançado</option>
          <option value="Observante">Observante</option>
        </select>
      </div>

      {/* 90-day matchmaker consent */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={accept90DayFollowup}
            onChange={e => setAccept90DayFollowup(e.target.checked)}
            className="mt-1 w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
          />
          <div>
            <span className="text-sm font-semibold text-gray-800">
              Aceitar acompanhamento do casamenteiro após 90 dias
            </span>
            <p className="text-xs text-gray-600 mt-1">
              Após 90 dias de match ativo, um casamenteiro poderá entrar em
              contato para oferecer apoio e orientação ao casal. Você pode
              optar por não participar a qualquer momento.
            </p>
          </div>
        </label>
      </div>
    </div>
  );

  const renderStep2Photos = () => (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Camera className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Suas Fotos</h2>
        <p className="text-gray-600 mt-1">
          Mínimo <strong>3 fotos</strong> (recomendado 5-6)
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p className="font-semibold mb-1">📸 Dicas para boas fotos:</p>
        <ul className="list-disc list-inside space-y-1 text-blue-700">
          <li>Use fotos recentes, claras e bem iluminadas</li>
          <li>A primeira foto será sua foto principal</li>
          <li>Mostre seu rosto claramente em pelo menos 2 fotos</li>
          <li>Evite fotos com outras pessoas</li>
        </ul>
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-3 gap-3">
        {photos.map((photo, index) => (
          <div key={index} className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 group">
            <img
              src={photo.preview}
              alt={`Foto ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {index === 0 && (
              <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                Principal
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
              {index > 0 && (
                <button
                  onClick={() => movePhoto(index, index - 1)}
                  className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-200"
                  title="Mover para esquerda"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => removePhoto(index)}
                className="p-1 bg-red-500 rounded-full text-white hover:bg-red-600"
                title="Remover"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              {index < photos.length - 1 && (
                <button
                  onClick={() => movePhoto(index, index + 1)}
                  className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-200"
                  title="Mover para direita"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Add Photo Button */}
        {photos.length < 6 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition"
          >
            <Plus className="w-8 h-8" />
            <span className="text-xs font-medium">Adicionar</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Status */}
      <div className={`text-center text-sm font-medium ${
        photos.length >= 3 ? 'text-green-600' : 'text-amber-600'
      }`}>
        {photos.length < 3
          ? `${3 - photos.length} foto(s) restante(s) (mínimo obrigatório)`
          : `✓ ${photos.length} foto(s) adicionada(s)`}
      </div>
    </div>
  );

  const renderStep3Prompts = () => (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-8 h-8 text-pink-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Perfil Profundo</h2>
        <p className="text-gray-600 mt-1">
          Responda pelo menos <strong>3 perguntas</strong> — outros podem curtir suas respostas individuais como &quot;quebra-gelo&quot;
        </p>
      </div>

      <div className="space-y-4">
        {PROFILE_PROMPTS.map(prompt => (
          <div key={prompt.id} className="bg-white border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              {prompt.label}
            </label>
            <textarea
              value={prompts[prompt.id] || ''}
              onChange={e => setPrompts(prev => ({ ...prev, [prompt.id]: e.target.value }))}
              placeholder={prompt.placeholder}
              maxLength={300}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" /> Outros podem curtir esta resposta
              </span>
              <span>{(prompts[prompt.id] || '').length}/300</span>
            </div>
          </div>
        ))}
      </div>

      <div className={`text-center text-sm font-medium ${
        Object.values(prompts).filter(v => v.trim().length > 10).length >= 3
          ? 'text-green-600'
          : 'text-amber-600'
      }`}>
        {Object.values(prompts).filter(v => v.trim().length > 10).length < 3
          ? `Preencha pelo menos ${3 - Object.values(prompts).filter(v => v.trim().length > 10).length} pergunta(s) mais`
          : '✓ Perguntas preenchidas!'}
      </div>
    </div>
  );

  const renderStep4Questionnaire = () => (
    <div className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <ClipboardList className="w-8 h-8 text-amber-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Questionário de Compatibilidade</h2>
        <p className="text-gray-600 mt-1">O último passo para ativar seu perfil!</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
        <Sparkles className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Pronto para encontrar seu bashert?
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          Nosso questionário usa perguntas cuidadosamente selecionadas para encontrar
          alguém verdadeiramente compatível com seus valores e visão de vida.
          Leva cerca de 10-15 minutos.
        </p>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <ClipboardList className="w-4 h-4" />
            <span>~86 perguntas</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4" />
            <span>11 dimensões</span>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 text-center">
        Clique em "Iniciar Questionário" para ser direcionado ao questionário completo.
      </p>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderStep0Identity();
      case 1: return renderStep1Community();
      case 2: return renderStep2Photos();
      case 3: return renderStep3Prompts();
      case 4: return renderStep4Questionnaire();
      default: return null;
    }
  };

  if (userState.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // Profile Ready Screen — shown after questionnaire completion
  if (profileReady || (userState.onboardingComplete && !userState.loading)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Check className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-3">
              Perfil Pronto! ✨
            </h2>
            <p className="text-gray-600 mb-6">
              Seu perfil está completo e ativo. Você já pode começar a descobrir
              perfis compatíveis e encontrar seu bashert.
            </p>

            {/* Profile Preview Card */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6 text-left">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.user_metadata?.display_name?.charAt(0) || user?.email?.charAt(0) || '?'}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">
                    {user?.user_metadata?.display_name || 'Seu nome'}
                  </h3>
                  <p className="text-sm text-gray-500">{city}, {state}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-blue-600">{photos.length}</p>
                  <p className="text-xs text-gray-500">Fotos</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-green-600">
                    {Object.values(prompts).filter(v => v.trim().length > 10).length}
                  </p>
                  <p className="text-xs text-gray-500">Respostas</p>
                </div>
                <div className="bg-white rounded-lg p-2">
                  <p className="text-lg font-bold text-purple-600">✓</p>
                  <p className="text-xs text-gray-500">Questionário</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Começar a Descobrir
              </button>
              <button
                onClick={() => router.push('/profile')}
                className="w-full py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Ver meu perfil
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {renderProgressBar()}

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {renderCurrentStep()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
              currentStep === 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            Voltar
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canProceed() || saving}
            className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition ${
              canProceed() && !saving
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Salvando...
              </>
            ) : currentStep === 4 ? (
              <>
                Iniciar Questionário
                <ChevronRight className="w-5 h-5" />
              </>
            ) : (
              <>
                Próximo
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
