"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import {
  CreditCard, Receipt, QrCode, Check, X, Heart, Users,
  Shield, Sparkles, ArrowRight, Home
} from 'lucide-react';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  asaas,
  getOrCreateAsaasCustomer,
  createShidduchSubscription,
  createConexaoSubscription
} from '@/lib/asaas';

interface Plan {
  id: string;
  name: string;
  priceMonthly: number;
  priceAnnual: number;
  description: string;
  features: string[];
  icon: typeof Heart;
  color: string;
  popular?: boolean;
}

// Plano anual = 10 meses pelo preço de 12 (economia de 2 meses)
const PLANS: Plan[] = [
  {
    id: 'gratuito',
    name: 'Gratuito',
    priceMonthly: 0,
    priceAnnual: 0,
    description: 'Conheça a plataforma e explore funcionalidades básicas',
    features: [
      'Criar perfil completo',
      'Responder questionário de compatibilidade',
      'Visualizar até 3 perfis por dia',
      'Acesso à Palavra do Rav (conteúdo limitado)',
      'Receber até 1 match por dia',
      'Suporte via email'
    ],
    icon: Users,
    color: 'from-gray-400 to-gray-500'
  },
  {
    id: 'shidduch',
    name: 'Shidduch Consciente',
    priceMonthly: 36,
    priceAnnual: 360, // 10 meses = R$360 (economia de R$72)
    description: 'Para quem busca conexões com supervisão rabínica',
    features: [
      'Até 5 matches por dia',
      'Supervisão rabínica obrigatória',
      'Conversa apenas com matches mútuos',
      'Filtros básicos de busca',
      'Acesso a conteúdo espiritual',
      'Suporte via chat'
    ],
    icon: Heart,
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'conexao',
    name: 'Conexão Aberta',
    priceMonthly: 72,
    priceAnnual: 720, // 10 meses = R$720 (economia de R$144)
    description: 'Liberdade total com acompanhamento preferencial',
    features: [
      'Matches e mensagens ILIMITADAS',
      'Supervisão rabínica opcional',
      'Pode iniciar conversa sem match mútuo',
      'Conversa com até 3 pessoas simultaneamente',
      'Acompanhamento preferencial',
      'Sistema de alerta aos 90 dias',
      'Filtros avançados de busca',
      'Suporte prioritário'
    ],
    icon: Sparkles,
    color: 'from-blue-500 to-cyan-500',
    popular: true
  }
];

type PaymentMethod = 'PIX' | 'BOLETO' | 'CREDIT_CARD';
type BillingCycle = 'monthly' | 'annual';

export default function PlansPage() {
  const supabase = createClient();
  const router = useRouter();
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    if (!TEST_MODE && user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    setProfileData(data);
  };

  const handleSelectPlan = (plan: Plan) => {
    if (plan.id === 'gratuito') {
      router.push('/signup');
      return;
    }
    setSelectedPlan(plan);
    setError('');
  };

  const handleSubscribe = async () => {
    if (!selectedPlan || !user) return;

    try {
      setLoading(true);
      setError('');

      if (TEST_MODE) {
        // Modo de teste - simula sucesso
        await new Promise(resolve => setTimeout(resolve, 2000));
        alert(`✅ Assinatura ${selectedPlan.name} criada com sucesso (MODO TESTE)!`);
        router.push('/dashboard');
        return;
      }

      // 1. Cria/busca cliente no Asaas
      const asaasCustomer = await getOrCreateAsaasCustomer({
        id: user.id,
        full_name: profileData?.full_name || user.email?.split('@')[0] || 'Usuário',
        email: user.email!,
        phone: profileData?.phone,
        city: profileData?.city,
        state: profileData?.state
      });

      // 2. Cria assinatura no Asaas
      let subscription;
      if (selectedPlan.id === 'shidduch') {
        subscription = await createShidduchSubscription(
          asaasCustomer.id!,
          user.id,
          paymentMethod,
          billingCycle
        );
      } else {
        subscription = await createConexaoSubscription(
          asaasCustomer.id!,
          user.id,
          paymentMethod,
          billingCycle
        );
      }

      // 3. Salva assinatura no banco
      await supabase.from('user_subscriptions').insert({
        user_id: user.id,
        plan_id: selectedPlan.id,
        asaas_subscription_id: subscription.id,
        asaas_customer_id: asaasCustomer.id,
        status: 'pending', // Será atualizado pelo webhook
        started_at: new Date().toISOString(),
        billing_type: paymentMethod,
        billing_cycle: billingCycle,
      });

      // 4. Busca primeira cobrança (se PIX , mostrar QR Code)
      if (paymentMethod === 'PIX' && subscription.id) {
        // Buscar pagamento criado automaticamente pela assinatura
        const subscriptionDetails = await asaas.getSubscription(subscription.id);

        if (subscriptionDetails.payments?.[0]) {
          const pixQrCode = await asaas.getPixQrCode(subscriptionDetails.payments[0].id!);

          // Mostrar QR Code PIX
          showPixModal(pixQrCode, selectedPlan);
          return;
        }
      }

      // 5. Redireciona para dashboard
      alert(`✅ Assinatura ${selectedPlan.name} criada! Pagamento pendente.`);
      router.push('/dashboard');

    } catch (err: any) {
      console.error('Erro ao criar assinatura:', err);
      setError(err.message || 'Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const showPixModal = (pixData: any, plan: Plan) => {
    // TODO: Criar modal bonito com QR Code
    const copyPix = () => {
      navigator.clipboard.writeText(pixData.payload);
      alert('✅ Código PIX copiado!');
    };

    const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
    if (confirm(`QR Code PIX gerado!\n\nValor: R$ ${price},00\n\nDeseja copiar código PIX?`)) {
      copyPix();
    }

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <Home className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Escolha seu Plano</h1>
                <p className="text-sm text-gray-600">Selecione o plano ideal para sua jornada</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Billing Cycle Toggle */}
        {!selectedPlan && (
          <div className="flex justify-center mb-10">
            <div className="bg-gray-100 p-1 rounded-xl inline-flex">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-lg font-semibold text-sm transition ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Mensal
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-6 py-2 rounded-lg font-semibold text-sm transition flex items-center gap-2 ${
                  billingCycle === 'annual'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Anual
                <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                  -17%
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        {!selectedPlan ? (
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
              const monthlyEquivalent = billingCycle === 'annual' && plan.priceAnnual > 0
                ? Math.round(plan.priceAnnual / 12)
                : plan.priceMonthly;
              const savings = plan.priceMonthly * 12 - plan.priceAnnual;
              return (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-2xl shadow-xl overflow-hidden transition-all hover:scale-105 ${
                    plan.popular ? 'ring-4 ring-blue-500' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-1 text-sm font-semibold rounded-bl-lg">
                      Mais Popular
                    </div>
                  )}

                  <div className={`h-32 bg-gradient-to-r ${plan.color} flex items-center justify-center`}>
                    <Icon className="w-16 h-16 text-white" />
                  </div>

                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                    <p className="text-gray-600 mb-6">{plan.description}</p>

                    <div className="mb-6">
                      <div className="flex items-baseline">
                        {price === 0 ? (
                          <span className="text-4xl font-bold text-gray-900">Grátis</span>
                        ) : billingCycle === 'monthly' ? (
                          <>
                            <span className="text-4xl font-bold text-gray-900">R$ {price}</span>
                            <span className="text-gray-600 ml-2">/mês</span>
                          </>
                        ) : (
                          <>
                            <span className="text-4xl font-bold text-gray-900">R$ {price}</span>
                            <span className="text-gray-600 ml-2">/ano</span>
                          </>
                        )}
                      </div>
                      {price > 0 && billingCycle === 'annual' && (
                        <div className="mt-2 space-y-1">
                          <span className="text-sm text-gray-500">
                            = R$ {monthlyEquivalent}/mês
                          </span>
                          <div className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full ml-2">
                            Economia de R$ {savings}
                          </div>
                        </div>
                      )}
                      {price > 0 && billingCycle === 'monthly' && (
                        <div className="mt-1">
                          <span className="text-sm text-blue-600 font-medium">
                            ou R$ {plan.priceAnnual}/ano (economia de R$ {savings})
                          </span>
                        </div>
                      )}
                    </div>

                    <ul className="space-y-3 mb-8">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start space-x-3">
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => handleSelectPlan(plan)}
                      className={`w-full py-3 rounded-lg font-semibold transition flex items-center justify-center space-x-2 ${
                        plan.popular
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600'
                          : 'bg-gray-900 text-white hover:bg-gray-800'
                      }`}
                    >
                      <span>{plan.id === 'gratuito' ? 'Começar Grátis' : 'Assinar Agora'}</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Payment Method Selection */
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setSelectedPlan(null)}
              className="mb-6 text-blue-600 hover:text-blue-700 flex items-center space-x-2"
            >
              <X className="w-5 h-5" />
              <span>Voltar aos planos</span>
            </button>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Finalizar Assinatura
                </h2>
                <p className="text-gray-600">Plano: {selectedPlan.name}</p>
                {billingCycle === 'monthly' ? (
                  <p className="text-3xl font-bold text-blue-600 mt-4">
                    R$ {selectedPlan.priceMonthly},00/mês
                    <span className="block text-sm font-normal text-gray-500 mt-1">
                      Cobrança mensal recorrente
                    </span>
                  </p>
                ) : (
                  <p className="text-3xl font-bold text-blue-600 mt-4">
                    R$ {selectedPlan.priceAnnual},00/ano
                    <span className="block text-sm font-normal text-green-600 mt-1">
                      Economia de R$ {selectedPlan.priceMonthly * 12 - selectedPlan.priceAnnual} (17% de desconto)
                    </span>
                  </p>
                )}
              </div>

              <div className="mb-8">
                <h3 className="font-semibold text-gray-900 mb-4">Forma de Pagamento</h3>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => setPaymentMethod('PIX')}
                    className={`p-4 rounded-lg border-2 transition flex flex-col items-center space-y-2 ${
                      paymentMethod === 'PIX'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <QrCode className="w-8 h-8 text-blue-600" />
                    <span className="font-medium text-sm">PIX</span>
                    <span className="text-xs text-gray-600">Instantâneo</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('BOLETO')}
                    className={`p-4 rounded-lg border-2 transition flex flex-col items-center space-y-2 ${
                      paymentMethod === 'BOLETO'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Receipt className="w-8 h-8 text-blue-600" />
                    <span className="font-medium text-sm">Boleto</span>
                    <span className="text-xs text-gray-600">1-3 dias</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('CREDIT_CARD')}
                    className={`p-4 rounded-lg border-2 transition flex flex-col items-center space-y-2 ${
                      paymentMethod === 'CREDIT_CARD'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <CreditCard className="w-8 h-8 text-blue-600" />
                    <span className="font-medium text-sm">Cartão</span>
                    <span className="text-xs text-gray-600">Aprovação rápida</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processando...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    <span>Confirmar Assinatura</span>
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-600 mt-4">
                Pagamento seguro processado pelo Asaas
              </p>
            </div>
          </div>
        )}

        {/* Features Comparison */}
        {!selectedPlan && (
          <div className="mt-16 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Compare os Planos
            </h2>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Funcionalidade
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                      Shidduch
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">
                      Conexão
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Matches por dia</td>
                    <td className="px-6 py-4 text-center text-sm">5</td>
                    <td className="px-6 py-4 text-center text-sm font-semibold text-blue-600">Ilimitado</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Conversas simultâneas</td>
                    <td className="px-6 py-4 text-center text-sm">1</td>
                    <td className="px-6 py-4 text-center text-sm font-semibold text-blue-600">3</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Supervisão rabínica</td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                    <td className="px-6 py-4 text-center text-sm">Opcional</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Iniciar conversa sem match</td>
                    <td className="px-6 py-4 text-center"><X className="w-5 h-5 text-gray-400 mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Alerta aos 90 dias</td>
                    <td className="px-6 py-4 text-center"><X className="w-5 h-5 text-gray-400 mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Filtros avançados</td>
                    <td className="px-6 py-4 text-center"><X className="w-5 h-5 text-gray-400 mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-700">Suporte prioritário</td>
                    <td className="px-6 py-4 text-center"><X className="w-5 h-5 text-gray-400 mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Skip to free tier */}
            <div className="text-center mt-8">
              <button
                onClick={() => router.push('/onboarding')}
                className="text-gray-500 hover:text-gray-700 text-sm underline transition"
              >
                Continuar com plano gratuito (funcionalidades limitadas)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
