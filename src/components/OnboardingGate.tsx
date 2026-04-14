"use client";

;
import { useAuth } from '@/contexts/AuthContext';
import { useUserState } from '@/hooks/useUserState';
import { isSuperAdmin } from '@/config/superAdmins';
import { Heart } from 'lucide-react';

interface OnboardingGateProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
  requireSubscription?: boolean;
}

export function OnboardingGate({
  children,
  requireOnboarding = true,
  requireSubscription = false,
}: OnboardingGateProps) {
  const { user } = useAuth();
  const userState = useUserState();

  // Not logged in → landing page
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // SuperAdmin bypass — acesso total sem restrições
  if (isSuperAdmin(user.email)) {
    return <>{children}</>;
  }

  // Loading
  if (userState.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Verificando seu perfil...</p>
        </div>
      </div>
    );
  }

  // Suspended or banned
  if (userState.state === 'suspended' || userState.state === 'banned') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Conta Suspensa</h2>
          <p className="text-gray-700">
            Sua conta foi {userState.state === 'banned' ? 'banida' : 'suspensa'}.
            Entre em contato com o suporte para mais informações.
          </p>
        </div>
      </div>
    );
  }

  // Email not verified → redirect to verify
  if (requireOnboarding && !userState.emailVerified) {
    return <Navigate to="/signup" replace />;
  }

  // Note: Phone verification is not yet implemented (SMS system not configured).
  // Skip phone verification gate to avoid infinite redirect loop.
  // When phone verification is implemented, re-enable this check.

  // Needs onboarding
  if (requireOnboarding && !userState.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  // Needs subscription (premium content)
  if (requireSubscription && !userState.hasSubscription) {
    return <Navigate to="/plans" replace />;
  }

  return <>{children}</>;
}
