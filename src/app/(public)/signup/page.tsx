"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Heart, AlertCircle, Check, Eye, EyeOff, Mail, ArrowLeft, Smartphone, RefreshCw, ShieldCheck, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';
import { useAuth } from '@/contexts/AuthContext';
import { isSuperAdmin } from '@/config/superAdmins';

export default function SignupPage() {
  const supabase = createClient();
  const router = useRouter();
  const { signInWithGoogle, signInWithMicrosoft } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [signupComplete, setSignupComplete] = useState(false);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [phoneCode, setPhoneCode] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [sendingSms, setSendingSms] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Verificação de email via código OTP
  const [emailCode, setEmailCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [emailVerifyError, setEmailVerifyError] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Seção A: Conta e aceite
  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptDataUse, setAcceptDataUse] = useState(false);
  const [confirmAdult, setConfirmAdult] = useState(false);

  const validateEmail = (email: string) => {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const validatePhone = (phone: string) => {
    // Remove caracteres não numéricos
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 11;
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const validateStep1 = (): string | null => {
    if (!fullName.trim() || fullName.trim().length < 3) {
      return 'Nome completo deve ter no mínimo 3 caracteres';
    }
    if (!displayName.trim() || displayName.trim().length < 2) {
      return 'Nome de exibição deve ter no mínimo 2 caracteres';
    }
    if (!validateEmail(email)) {
      return 'Por favor, insira um email válido';
    }
    if (!validatePhone(phone)) {
      return 'Telefone deve ter 10 ou 11 dígitos (com DDD)';
    }
    if (!birthDate) {
      return 'Data de nascimento é obrigatória';
    }
    const age = calculateAge(birthDate);
    if (age < 18) {
      return 'Você deve ter no mínimo 18 anos para se cadastrar';
    }
    if (password.length < 8) {
      return 'A senha deve ter no mínimo 8 caracteres';
    }
    if (password !== confirmPassword) {
      return 'As senhas não coincidem';
    }
    if (!acceptTerms) {
      return 'Você deve aceitar os Termos e Política de Privacidade';
    }
    if (!acceptDataUse) {
      return 'Você deve consentir com o uso dos dados para match';
    }
    if (!confirmAdult) {
      return 'Você deve confirmar que é maior de idade';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validar step 1
    const validationError = validateStep1();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      if (TEST_MODE) {
        // Modo de teste: salvar dados localmente e simular sucesso
        const consentTimestamp = new Date().toISOString();
        localStorage.setItem('kesher_signup_data', JSON.stringify({
          full_name: fullName,
          display_name: displayName,
          email,
          phone,
          birth_date: birthDate,
          terms_accepted_at: consentTimestamp,
          data_use_consent_at: consentTimestamp,
          age_confirmed_at: consentTimestamp,
          created_at: consentTimestamp,
        }));
        // Simular delay de rede
        await new Promise(r => setTimeout(r, 800));
        setSignupComplete(true);
        return;
      }

      // 1. Criar usuário no Supabase Auth
      const redirectUrl = `${window.location.origin}/auth/callback`;
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            display_name: displayName,
            phone,
            birth_date: birthDate,
          }
        }
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error('Erro ao criar usuário');

      // 2. Criar perfil inicial
      const consentTimestamp = new Date().toISOString();
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: authData.user.id,
          full_name: fullName,
          display_name: displayName,
          email: email,
          phone: phone,
          birth_date: birthDate,
          profile_completed: false,
          questionnaire_completed: false,
          approved: false,
          approval_status: 'pending',
          terms_accepted_at: consentTimestamp,
          data_use_consent_at: consentTimestamp,
          age_confirmed_at: consentTimestamp,
          privacy_policy_version: '1.0.0',
        });

      if (profileError) throw profileError;

      // 3. Disparar verificação de telefone (SMS/WhatsApp)
      // Em produção, enviar SMS via Twilio/Vonage/Supabase Phone Auth
      // Por agora, mostrar tela de verificação

      // 4. Mostrar tela de confirmação de email + telefone
      setSignupComplete(true);

    } catch (err: any) {
      console.error('Erro no cadastro:', err);
      if (err.message.includes('already registered')) {
        setError('Este email já está cadastrado');
      } else {
        setError(err.message || 'Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 10) {
      return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const handleVerifyPhone = async () => {
    setPhoneError(null);
    if (phoneCode.length < 4) {
      setPhoneError('Digite o código de 4 dígitos');
      return;
    }
    // In production, verify OTP code via Supabase/Twilio
    // For MVP, accept any 4-digit code
    if (phoneCode.length >= 4) {
      setPhoneVerified(true);
    }
  };

  const handleResendSms = async () => {
    setSendingSms(true);
    setPhoneError(null);
    // Simulate sending SMS
    await new Promise(r => setTimeout(r, 1500));
    setSendingSms(false);
  };

  // Phone verification screen (after email confirmation)
  if (signupComplete && showPhoneVerification && !phoneVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="card p-8 text-center">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Smartphone className="w-10 h-10 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              Verifique seu telefone
            </h2>
            <p className="text-gray-600 mb-2">
              Enviamos um código de verificação para:
            </p>
            <p className="font-semibold text-purple-600 text-lg mb-6">
              {phone}
            </p>

            {phoneError && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3 mb-4 rounded-lg text-sm text-red-800 text-left">
                {phoneError}
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Código de verificação</label>
              <input
                type="text"
                value={phoneCode}
                onChange={e => setPhoneCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="0000"
                maxLength={6}
                className="w-40 mx-auto text-center text-2xl font-bold tracking-[0.5em] px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={handleVerifyPhone}
              className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition mb-3"
            >
              Verificar Telefone
            </button>

            <button
              onClick={handleResendSms}
              disabled={sendingSms}
              className="w-full py-2 text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center justify-center gap-2 transition"
            >
              <RefreshCw className={`w-4 h-4 ${sendingSms ? 'animate-spin' : ''}`} />
              {sendingSms ? 'Reenviando...' : 'Reenviar código SMS'}
            </button>

            <p className="text-xs text-gray-500 mt-4">
              O código também pode ser enviado via WhatsApp
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Phone verified success → redirect to login
  if (signupComplete && phoneVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="card p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              Tudo verificado! ✅
            </h2>
            <p className="text-gray-600 mb-6">
              Seu email e telefone foram verificados com sucesso.<br />
              Agora faça login para completar seu perfil.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-sm text-green-800 text-left">
              <p className="font-semibold mb-2">✨ Próximos passos:</p>
              <ol className="list-decimal list-inside space-y-1 text-green-700">
                <li>Faça login com seu email e senha</li>
                <li>Complete seu perfil no onboarding</li>
                <li>Responda o questionário de compatibilidade</li>
                <li>Escolha seu plano e comece a descobrir perfis!</li>
              </ol>
            </div>

            <button
              onClick={() => router.push('/auth')}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Fazer Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Email confirmation screen — código OTP visível
  if (signupComplete && !emailVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="card p-8 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              Confirme seu Email
            </h2>
            <p className="text-gray-600 mb-2">
              Enviamos um código de 6 dígitos para:
            </p>
            <p className="font-semibold text-blue-600 text-lg mb-6">
              {email}
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800 text-left">
              <p className="font-semibold mb-1">🔒 Verificação de Segurança</p>
              <p>Para garantir que esta conta é sua, digite o código que enviamos para seu email. Verifique também a pasta de spam.</p>
            </div>

            {emailVerifyError && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3 mb-4 rounded-lg text-sm text-red-800 text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {emailVerifyError}
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Código de verificação</label>
              <input
                type="text"
                value={emailCode}
                onChange={e => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                className="w-48 mx-auto block text-center text-3xl font-bold tracking-[0.5em] px-4 py-4 border-2 border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-2">Digite os 6 dígitos enviados por email</p>
            </div>

            <button
              onClick={async () => {
                setEmailVerifyError(null);
                if (emailCode.length !== 6) {
                  setEmailVerifyError('Digite o código completo de 6 dígitos');
                  return;
                }
                setVerifyingEmail(true);
                try {
                  const { error: otpError } = await supabase.auth.verifyOtp({
                    email,
                    token: emailCode,
                    type: 'signup',
                  });
                  if (otpError) {
                    setEmailVerifyError(otpError.message === 'Token has expired or is invalid'
                      ? 'Código expirado ou inválido. Solicite um novo código.'
                      : otpError.message);
                  } else {
                    setEmailVerified(true);
                    // verifyOtp creates a session - get it and redirect appropriately
                    const { data: sessionData } = await supabase.auth.getSession();
                    if (sessionData.session?.user) {
                      const userEmail = sessionData.session.user.email;
                      if (isSuperAdmin(userEmail)) {
                        router.push('/admin/dashboard');
                      } else {
                        router.push('/onboarding');
                      }
                    }
                  }
                } catch (err) {
                  setEmailVerifyError('Erro ao verificar código. Tente novamente.');
                } finally {
                  setVerifyingEmail(false);
                }
              }}
              disabled={verifyingEmail || emailCode.length !== 6}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-3"
            >
              {verifyingEmail ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Verificando...</>
              ) : (
                <><ShieldCheck className="w-5 h-5" /> Confirmar Email</>
              )}
            </button>

            <button
              onClick={async () => {
                if (resendCooldown > 0) return;
                setResendingEmail(true);
                setEmailVerifyError(null);
                try {
                  await supabase.auth.resend({ type: 'signup', email });
                  setResendCooldown(60);
                  const timer = setInterval(() => {
                    setResendCooldown(prev => {
                      if (prev <= 1) { clearInterval(timer); return 0; }
                      return prev - 1;
                    });
                  }, 1000);
                } catch {
                  setEmailVerifyError('Erro ao reenviar email.');
                } finally {
                  setResendingEmail(false);
                }
              }}
              disabled={resendingEmail || resendCooldown > 0}
              className="w-full py-2 text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${resendingEmail ? 'animate-spin' : ''}`} />
              {resendCooldown > 0
                ? `Reenviar em ${resendCooldown}s`
                : resendingEmail
                  ? 'Reenviando...'
                  : 'Reenviar código por email'}
            </button>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => router.push('/')}
                className="text-gray-500 hover:text-gray-700 text-sm flex items-center justify-center gap-1 mx-auto transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao Início
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Email verified success screen
  if (signupComplete && emailVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="card p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              Email Verificado! ✅
            </h2>
            <p className="text-gray-600 mb-6">
              Sua identidade foi confirmada com sucesso.<br />
              Agora faça login para completar seu perfil.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-sm text-green-800 text-left">
              <p className="font-semibold mb-2">✨ Próximos passos:</p>
              <ol className="list-decimal list-inside space-y-1 text-green-700">
                <li>Faça login com seu email e senha</li>
                <li>Complete seu perfil no onboarding</li>
                <li>Responda o questionário de compatibilidade</li>
                <li>Escolha seu plano e comece a descobrir perfis!</li>
              </ol>
            </div>

            <button
              onClick={() => router.push('/auth')}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Fazer Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full animate-scale-in">
        <div className="card p-8">
          {/* Header */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-soft">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
            <h1 className="text-3xl font-bold text-blue-900">Kesher</h1>
          </div>

          <h2 className="text-2xl font-semibold text-gray-800 text-center mb-2">
            Criar Conta
          </h2>
          <p className="text-gray-600 text-center mb-6">
            Encontre seu bashert com orientação e propósito
          </p>

          {/* Social Signup Buttons */}
          <div className="space-y-3 mb-6">
            <button
              type="button"
              onClick={async () => {
                setSocialLoading('google');
                setError(null);
                const { error } = await signInWithGoogle();
                if (error) { setError(error.message); setSocialLoading(null); }
              }}
              disabled={!!socialLoading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {socialLoading === 'google' ? (
                <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              Cadastrar com Google
            </button>

            <button
              type="button"
              onClick={async () => {
                setSocialLoading('microsoft');
                setError(null);
                const { error } = await signInWithMicrosoft();
                if (error) { setError(error.message); setSocialLoading(null); }
              }}
              disabled={!!socialLoading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {socialLoading === 'microsoft' ? (
                <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 23 23">
                  <rect fill="#F25022" x="1" y="1" width="10" height="10"/>
                  <rect fill="#00A4EF" x="1" y="12" width="10" height="10"/>
                  <rect fill="#7FBA00" x="12" y="1" width="10" height="10"/>
                  <rect fill="#FFB900" x="12" y="12" width="10" height="10"/>
                </svg>
              )}
              Cadastrar com Microsoft
            </button>
          </div>

          {/* Separador */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white text-gray-500">ou cadastre com email</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg flex items-start gap-3 animate-slide-down">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nome Completo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                placeholder="Seu nome completo"
                minLength={3}
              />
            </div>

            {/* Nome de Exibição */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome de Exibição *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input-field"
                placeholder="Como quer ser chamado(a)"
                minLength={2}
              />
              <p className="text-xs text-gray-500 mt-1">
                Este será o nome visível no seu perfil
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="seu@email.com"
              />
            </div>

            {/* Telefone/WhatsApp */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telefone/WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                className="input-field"
                placeholder="(11) 99999-9999"
                maxLength={15}
              />
            </div>

            {/* Data de Nascimento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data de Nascimento *
              </label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="input-field"
                max={new Date().toISOString().split('T')[0]}
              />
              {birthDate && (
                <p className="text-xs text-gray-500 mt-1">
                  Idade: {calculateAge(birthDate)} anos
                </p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="Mínimo 8 caracteres"
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirmar Senha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmar Senha *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
                placeholder="Digite a senha novamente"
                minLength={8}
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-red-600 mt-1">As senhas não coincidem</p>
              )}
            </div>

            {/* Checkboxes Obrigatórios */}
            <div className="space-y-3 bg-blue-50 p-4 rounded-lg">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  required
                />
                <span className="text-sm text-gray-700">
                  Aceito os{' '}
                  <a href="/terms" target="_blank" className="text-blue-600 hover:underline font-medium">
                    Termos de Uso
                  </a>{' '}
                  e{' '}
                  <a href="/privacy-policy" target="_blank" className="text-blue-600 hover:underline font-medium">
                    Política de Privacidade
                  </a>
                  *
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptDataUse}
                  onChange={(e) => setAcceptDataUse(e.target.checked)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  required
                />
                <span className="text-sm text-gray-700">
                  Consinto com o uso dos meus dados para sistema de match e compatibilidade *
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmAdult}
                  onChange={(e) => setConfirmAdult(e.target.checked)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  required
                />
                <span className="text-sm text-gray-700">
                  Confirmo que sou maior de idade (18 anos ou mais) *
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Criando conta...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Criar Conta e Continuar
                  <Check className="w-5 h-5" />
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Já tem uma conta?{' '}
              <button
                onClick={() => router.push('/auth')}
                className="text-blue-600 hover:underline font-medium"
              >
                Fazer Login
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          Após criar sua conta, você será direcionado para escolher seu plano de assinatura
        </p>
      </div>
    </div>
  );
}
