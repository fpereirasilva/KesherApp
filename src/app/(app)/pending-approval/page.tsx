"use client";

import { useAuth } from '@/contexts/AuthContext';
import { Clock, AlertCircle, LogOut, Heart } from 'lucide-react';

export default function PendingApprovalPage() {
  const { user, signOut, approvalStatus } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  const getStatusMessage = () => {
    switch (approvalStatus) {
      case 'pending':
        return {
          title: 'Aguardando Aprovação',
          message: 'Sua conta foi criada com sucesso! No momento, ela está sendo revisada por um rabino cadastrado ou por nossa equipe de administradores. Você receberá um email assim que sua conta for aprovada.',
          icon: Clock,
          color: 'text-amber-600',
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-500'
        };
      case 'rejected':
        return {
          title: 'Acesso Negado',
          message: 'Lamentamos informar que sua solicitação de acesso foi negada. Se você acredita que isso foi um erro, entre em contato com nossa equipe de suporte.',
          icon: AlertCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-500'
        };
      default:
        return {
          title: 'Verificando Status',
          message: 'Estamos verificando o status da sua conta. Por favor, aguarde...',
          icon: Clock,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-500'
        };
    }
  };

  const status = getStatusMessage();
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full">
        <div className="card p-8 md:p-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-soft">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
            <h1 className="text-3xl font-bold text-blue-900">Kesher</h1>
          </div>

          <div className={`${status.bgColor} border-l-4 ${status.borderColor} p-6 rounded-lg mb-8 animate-slide-down`}>
            <div className="flex items-center justify-center mb-4">
              <StatusIcon className={`w-16 h-16 ${status.color}`} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{status.title}</h2>
            <p className="text-gray-700 leading-relaxed mb-4">{status.message}</p>
            {user?.email && (
              <p className="text-sm text-gray-600">
                Conta: <span className="font-semibold">{user.email}</span>
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">O que acontece agora?</h3>
              <ul className="text-sm text-blue-800 text-left space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>Nossa equipe revisará seu cadastro em até 48 horas</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>Você receberá um email de confirmação quando aprovado</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>Após a aprovação, você poderá acessar todas as funcionalidades</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:border-red-500 hover:bg-red-50 hover:text-red-700 transition-all"
            >
              <LogOut className="w-5 h-5" />
              Sair
            </button>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Precisa de ajuda?{' '}
            <a href="mailto:suporte@kesher.app" className="text-blue-600 hover:underline">
              Entre em contato conosco
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
