"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin } from '@/config/superAdmins';
import { Heart, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function AuthCallbackPage() {
  const supabase = createClient();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Try PKCE code exchange first (works for both email verification and OAuth)
        const { data, error } = await supabase.auth.exchangeCodeForSession(
          window.location.href
        );

        if (error) {
          // If exchangeCode fails, try getSession (OAuth with detectSessionInUrl may have already set it)
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session?.user) {
            setStatus('success');
            const userEmail = sessionData.session.user.email;
            setTimeout(() => {
              if (isSuperAdmin(userEmail)) {
                router.push('/admin/dashboard');
              } else {
                router.push('/onboarding');
              }
            }, 2000);
            return;
          }
          throw error;
        }

        if (data.session?.user) {
          setStatus('success');
          const userEmail = data.session.user.email;
          setTimeout(() => {
            if (isSuperAdmin(userEmail)) {
              router.push('/admin/dashboard');
            } else {
              router.push('/onboarding');
            }
          }, 2000);
        } else {
          setStatus('success');
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erro ao processar autenticação';
        console.error('Auth callback error:', err);
        // Last resort: check if user was already authenticated
        const { data: session } = await supabase.auth.getSession();
        if (session.session?.user) {
          setStatus('success');
          const userEmail = session.session.user.email;
          setTimeout(() => {
            if (isSuperAdmin(userEmail)) {
              router.push('/admin/dashboard');
            } else {
              router.push('/onboarding');
            }
          }, 2000);
        } else {
          setStatus('error');
          setErrorMessage(message);
        }
      }
    };

    handleCallback();
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Processando autenticação...</h2>
          <p className="text-gray-600">Aguarde enquanto confirmamos sua conta.</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Erro na Verificação</h2>
            <p className="text-gray-600 mb-6">
              {errorMessage || 'Não foi possível confirmar seu email. O link pode ter expirado.'}
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => router.push('/signup')}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Tentar Novamente
              </button>
              <button
                onClick={() => router.push('/auth')}
                className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Ir para Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="w-6 h-6 text-blue-600" fill="currentColor" />
            <span className="text-xl font-bold text-blue-900">Kesher</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">
            Email Verificado! ✅
          </h2>
          <p className="text-gray-600 mb-6">
            Sua conta foi confirmada com sucesso.<br />
            Agora você pode acessar o Kesher e completar seu perfil.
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
