"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { isSuperAdmin } from '@/config/superAdmins';
import { Heart, AlertCircle, Info } from 'lucide-react';
import { KesherBot } from '@/components/KesherBot';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { signIn, signInWithGoogle, signInWithMicrosoft, user } = useAuth();

  // Redirect after successful login (auth state change fires, user is set)
  useEffect(() => {
    if (user) {
      if (isSuperAdmin(user.email)) {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    }
  }, [user, router]);

  const validateEmail = (email: string) => {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!validateEmail(email)) {
      setError('Por favor, insira um email válido.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      setLoading(false);
      return;
    }

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message === 'Invalid login credentials'
        ? 'Email ou senha incorretos.'
        : error.message);
    } else if (TEST_MODE) {
      router.push('/dashboard');
    }
    // In real mode, navigation is handled by the useEffect above
    // which fires when the user state is set by AuthContext after successful login

    setLoading(false);
  };

  const handleSocialLogin = async (provider: 'google' | 'microsoft') => {
    setSocialLoading(provider);
    setError(null);
    const { error } = provider === 'google'
      ? await signInWithGoogle()
      : await signInWithMicrosoft();
    if (error) {
      setError(error.message);
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full animate-scale-in">
        <div className="card p-8">
          {/* Header */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-soft">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
            <h1 className="text-3xl font-bold text-blue-900">Kesher</h1>
          </div>

          <h2 className="text-2xl font-semibold text-gray-800 text-center mb-6">
            Acesse sua conta
          </h2>

          {/* Informação sobre cadastro */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded-lg flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-blue-800 text-sm">
              Não tem uma conta?{' '}
              <button
                onClick={() => router.push('/signup')}
                className="font-medium underline hover:text-blue-900"
              >
                Criar conta
              </button>
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg flex items-start gap-3 animate-slide-down">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                className="input-field"
                placeholder="seu@email.com"
              />
              {email && !validateEmail(email) && (
                <p className="text-xs text-red-600 mt-1">Email inválido</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className="input-field"
                placeholder="********"
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          {/* Separador */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white text-gray-500">ou continue com</span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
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
              Continuar com Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('microsoft')}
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
              Continuar com Microsoft
            </button>
          </div>

          <div className="mt-6 text-center">
            <a
              href="/admin"
              className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
            >
              Acesso Administrativo
            </a>
          </div>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Ao acessar, você concorda com nossos
          <a href="/privacy-policy" className="text-blue-600 hover:underline ml-1">
            Termos e Política de Privacidade
          </a>
        </p>
      </div>

      <KesherBot />
    </div>
  );
}
