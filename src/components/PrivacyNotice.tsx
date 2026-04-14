"use client";

import { useState, useEffect } from 'react';
import { Shield, ChevronDown, ChevronUp } from 'lucide-react';

export interface CookieConsent {
  essential: boolean;     // Always true - cannot be disabled
  functional: boolean;
  analytics: boolean;
  acceptedAt: string;     // ISO timestamp
  version: string;        // Policy version for audit trail
}

const CONSENT_KEY = 'kesher_cookie_consent';
const CONSENT_VERSION = '1.0.0';

export function getStoredConsent(): CookieConsent | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as CookieConsent;
  } catch {
    return null;
  }
}

export function PrivacyNotice() {
  const [show, setShow] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [functional, setFunctional] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const consent = getStoredConsent();
    if (!consent || consent.version !== CONSENT_VERSION) {
      setShow(true);
    }
  }, []);

  const saveConsent = (acceptAll: boolean) => {
    const consent: CookieConsent = {
      essential: true,
      functional: acceptAll ? true : functional,
      analytics: acceptAll ? true : analytics,
      acceptedAt: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    setShow(false);
  };

  const handleAcceptAll = () => saveConsent(true);
  const handleAcceptSelected = () => saveConsent(false);
  const handleRejectOptional = () => {
    setFunctional(false);
    setAnalytics(false);
    const consent: CookieConsent = {
      essential: true,
      functional: false,
      analytics: false,
      acceptedAt: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-blue-600 shadow-2xl z-50 p-4 md:p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 hidden sm:block">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              🍪 Cookies e Proteção de Dados
            </h3>

            <p className="text-sm text-gray-700 mb-3">
              A Kesher utiliza cookies e tecnologias similares para garantir o funcionamento da plataforma 
              e melhorar sua experiência. Seus dados são protegidos conforme a{' '}
              <strong>LGPD</strong> e o <strong>GDPR</strong>.{' '}
              <a href="/privacy-policy" className="text-blue-600 hover:underline font-medium">
                Leia nossa Política de Privacidade
              </a>.
            </p>

            {/* Granular Cookie Preferences */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium mb-3"
            >
              {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {showDetails ? 'Ocultar detalhes' : 'Personalizar preferências'}
            </button>

            {showDetails && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-3 text-sm">
                <label className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-gray-800">Essenciais</span>
                    <p className="text-xs text-gray-500">Autenticação, sessão, segurança. Sempre ativos.</p>
                  </div>
                  <input type="checkbox" checked disabled className="w-4 h-4 text-blue-600 cursor-not-allowed" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-semibold text-gray-800">Funcionais</span>
                    <p className="text-xs text-gray-500">Preferências de interface, idioma, configurações locais.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={functional}
                    onChange={(e) => setFunctional(e.target.checked)}
                    className="w-4 h-4 text-blue-600"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-semibold text-gray-800">Analíticos</span>
                    <p className="text-xs text-gray-500">Métricas de uso e performance para melhorias.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="w-4 h-4 text-blue-600"
                  />
                </label>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleAcceptAll}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition text-sm"
              >
                Aceitar Todos
              </button>
              {showDetails && (
                <button
                  onClick={handleAcceptSelected}
                  className="px-5 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded-lg transition text-sm"
                >
                  Aceitar Selecionados
                </button>
              )}
              <button
                onClick={handleRejectOptional}
                className="px-5 py-2 border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-lg transition text-sm"
              >
                Apenas Essenciais
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
