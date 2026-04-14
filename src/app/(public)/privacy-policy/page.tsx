"use client";

import { useRouter } from 'next/navigation';

import { ArrowLeft, Shield, Mail, MapPin, Phone } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          {/* Title */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Política de Privacidade</h1>
              <p className="text-gray-500">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          <div className="prose prose-blue max-w-none text-gray-700 space-y-8">
            {/* 1. Introdução */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">1. Introdução</h2>
              <p>
                A Kesher ("nós", "nosso" ou "plataforma") é uma plataforma de conexões conscientes voltada à 
                comunidade judaica, que opera em conformidade com a <strong>Lei Geral de Proteção de Dados Pessoais 
                (LGPD - Lei nº 13.709/2018)</strong> do Brasil e o <strong>Regulamento Geral sobre a Proteção de 
                Dados (GDPR - Regulamento (UE) 2016/679)</strong> da União Europeia.
              </p>
              <p>
                Esta Política de Privacidade descreve como coletamos, usamos, armazenamos, compartilhamos e 
                protegemos seus dados pessoais, bem como os direitos que você possui em relação a esses dados.
              </p>
            </section>

            {/* 2. Controlador de Dados e DPO */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">2. Controlador de Dados e Encarregado (DPO)</h2>
              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <p><strong>Controlador de Dados:</strong> Kesher - Conexões Conscientes</p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <strong>Encarregado de Proteção de Dados (DPO):</strong>{' '}
                  <a href="mailto:privacidade@kesher.app" className="text-blue-600 hover:underline">
                    privacidade@kesher.app
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <strong>Telefone:</strong> Disponível mediante solicitação ao e-mail acima
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <strong>Endereço:</strong> Brasil - Disponível mediante solicitação formal
                </p>
              </div>
              <p>
                O Encarregado de Proteção de Dados (DPO) é responsável por receber reclamações, 
                comunicar-se com a Autoridade Nacional de Proteção de Dados (ANPD) e orientar 
                funcionários e contratados da entidade sobre as práticas de proteção de dados.
              </p>
            </section>

            {/* 3. Dados Coletados */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">3. Dados Pessoais Coletados</h2>
              <p>Coletamos os seguintes dados pessoais, respeitando o princípio da <strong>minimização de dados</strong>:</p>
              
              <h3 className="text-lg font-semibold text-gray-800 mt-4">3.1 Dados fornecidos diretamente pelo titular:</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Dados de identificação:</strong> Nome completo, nome de exibição, e-mail, telefone/WhatsApp</li>
                <li><strong>Dados demográficos:</strong> Data de nascimento, idade, gênero, localização (cidade/estado)</li>
                <li><strong>Dados religiosos e culturais:</strong> Nível de observância religiosa, comunidade, sinagoga, tradições</li>
                <li><strong>Dados de perfil:</strong> Fotos, biografia, preferências de relacionamento, valores pessoais</li>
                <li><strong>Respostas ao questionário:</strong> Preferências e características para o sistema de compatibilidade</li>
                <li><strong>Dados de pagamento:</strong> Informações de plano e assinatura (processados pelo Asaas)</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-800 mt-4">3.2 Dados coletados automaticamente:</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Dados de uso:</strong> Logs de acesso, páginas visitadas, funcionalidades utilizadas</li>
                <li><strong>Dados técnicos:</strong> Endereço IP, tipo de navegador, sistema operacional, resolução de tela</li>
                <li><strong>Cookies e tecnologias similares:</strong> Cookies de sessão e funcionais (detalhados na Seção 10)</li>
              </ul>

              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mt-4">
                <p className="font-semibold text-amber-800">⚠️ Dados Sensíveis (Art. 11, LGPD / Art. 9, GDPR)</p>
                <p className="text-amber-700 text-sm mt-1">
                  Dados sobre convicção religiosa são considerados dados pessoais sensíveis. O tratamento 
                  desses dados é realizado exclusivamente com base no seu <strong>consentimento explícito</strong> (Art. 11, II, "a", LGPD) 
                  e é estritamente necessário para oferecer o serviço de conexões dentro da comunidade judaica.
                </p>
              </div>
            </section>

            {/* 4. Finalidades e Base Legal */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">4. Finalidades e Base Legal do Tratamento</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse border border-gray-200 mt-4">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 p-3 text-left">Finalidade</th>
                      <th className="border border-gray-200 p-3 text-left">Base Legal (LGPD)</th>
                      <th className="border border-gray-200 p-3 text-left">Base Legal (GDPR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 p-3">Criação e gestão de conta</td>
                      <td className="border border-gray-200 p-3">Execução de contrato (Art. 7º, V)</td>
                      <td className="border border-gray-200 p-3">Execução de contrato (Art. 6(1)(b))</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Sistema de match e compatibilidade</td>
                      <td className="border border-gray-200 p-3">Consentimento explícito (Art. 11, II, "a")</td>
                      <td className="border border-gray-200 p-3">Consentimento explícito (Art. 9(2)(a))</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3">Processamento de dados religiosos</td>
                      <td className="border border-gray-200 p-3">Consentimento explícito (Art. 11, II, "a")</td>
                      <td className="border border-gray-200 p-3">Consentimento explícito (Art. 9(2)(a))</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Comunicações e notificações</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 7º, IX)</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 6(1)(f))</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3">Processamento de pagamentos</td>
                      <td className="border border-gray-200 p-3">Execução de contrato (Art. 7º, V)</td>
                      <td className="border border-gray-200 p-3">Execução de contrato (Art. 6(1)(b))</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Segurança e prevenção de fraudes</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 7º, IX)</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 6(1)(f))</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3">Cumprimento de obrigações legais</td>
                      <td className="border border-gray-200 p-3">Obrigação legal (Art. 7º, II)</td>
                      <td className="border border-gray-200 p-3">Obrigação legal (Art. 6(1)(c))</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Análises e melhorias do serviço</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 7º, IX)</td>
                      <td className="border border-gray-200 p-3">Legítimo interesse (Art. 6(1)(f))</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* 5. Tomada de Decisão Automatizada */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">5. Tomada de Decisão Automatizada e Profiling</h2>
              <p>
                A Kesher utiliza um <strong>sistema automatizado de compatibilidade (match)</strong> que analisa 
                suas respostas ao questionário para sugerir conexões compatíveis. Este processo envolve:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Análise de compatibilidade baseada em valores, preferências e estilo de vida</li>
                <li>Pontuação de afinidade entre perfis (score de compatibilidade)</li>
                <li>Sugestões personalizadas de potenciais conexões</li>
              </ul>
              <div className="bg-blue-50 rounded-lg p-4 mt-4">
                <p className="font-semibold text-blue-800">Seus direitos sobre decisões automatizadas:</p>
                <ul className="list-disc list-inside space-y-1 ml-4 text-blue-700 text-sm mt-2">
                  <li>Solicitar revisão humana de qualquer decisão automatizada</li>
                  <li>Contestar pontuações ou resultados de compatibilidade</li>
                  <li>Solicitar explicação sobre os critérios utilizados no match</li>
                  <li>Optar por não participar do sistema automatizado de match</li>
                </ul>
                <p className="text-sm text-blue-600 mt-2">
                  Para exercer esses direitos, entre em contato com nosso DPO: privacidade@kesher.app
                </p>
              </div>
            </section>

            {/* 6. Compartilhamento */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">6. Compartilhamento de Dados</h2>
              <p>Seus dados podem ser compartilhados com:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Outros usuários da plataforma:</strong> Informações do seu perfil público 
                  (nome de exibição, fotos, biografia) são visíveis para outros membros aprovados, 
                  conforme suas configurações de privacidade.
                </li>
                <li>
                  <strong>Processadores de pagamento (Asaas):</strong> Dados necessários para processar 
                  pagamentos de assinaturas (nome, e-mail, CPF). O Asaas possui sua própria política de privacidade.
                </li>
                <li>
                  <strong>Provedores de infraestrutura:</strong>
                  <ul className="list-disc list-inside ml-6 mt-1 space-y-1 text-sm">
                    <li>Supabase (banco de dados e autenticação) - servidores nos EUA</li>
                    <li>Vercel (hospedagem e CDN) - servidores globais</li>
                  </ul>
                </li>
                <li>
                  <strong>Autoridades públicas:</strong> Quando exigido por lei, decisão judicial ou 
                  requisição da ANPD (Autoridade Nacional de Proteção de Dados).
                </li>
              </ul>
              <p className="mt-4 font-semibold text-gray-900">
                ❌ Nunca vendemos, alugamos ou compartilhamos seus dados pessoais com terceiros 
                para fins de marketing sem seu consentimento explícito.
              </p>
            </section>

            {/* 7. Transferência Internacional */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">7. Transferência Internacional de Dados</h2>
              <p>
                Para fornecer nossos serviços, seus dados podem ser transferidos e processados em 
                servidores localizados fora do Brasil e/ou da União Europeia, especificamente:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Estados Unidos:</strong> Supabase (banco de dados), Vercel (hospedagem)</li>
              </ul>
              <p className="mt-4">
                Essas transferências são realizadas com base nas seguintes salvaguardas:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Cláusulas contratuais padrão aprovadas pela Comissão Europeia (Art. 46(2)(c), GDPR)</li>
                <li>Verificação de nível adequado de proteção conforme Art. 33, LGPD</li>
                <li>Consentimento específico do titular para a transferência internacional (Art. 33, II, LGPD)</li>
                <li>Implementação de medidas técnicas e organizacionais de segurança</li>
              </ul>
            </section>

            {/* 8. Retenção */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">8. Retenção e Eliminação de Dados</h2>
              <p>
                Mantemos seus dados pessoais apenas pelo tempo necessário para cumprir as finalidades 
                para as quais foram coletados:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse border border-gray-200 mt-4">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 p-3 text-left">Tipo de Dado</th>
                      <th className="border border-gray-200 p-3 text-left">Período de Retenção</th>
                      <th className="border border-gray-200 p-3 text-left">Justificativa</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 p-3">Dados de conta</td>
                      <td className="border border-gray-200 p-3">Enquanto a conta estiver ativa</td>
                      <td className="border border-gray-200 p-3">Execução do contrato</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Dados de perfil e questionário</td>
                      <td className="border border-gray-200 p-3">Enquanto a conta estiver ativa + 30 dias</td>
                      <td className="border border-gray-200 p-3">Período de recuperação da conta</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3">Mensagens e conversas</td>
                      <td className="border border-gray-200 p-3">Enquanto a conta estiver ativa + 30 dias</td>
                      <td className="border border-gray-200 p-3">Segurança e moderação</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Dados de pagamento</td>
                      <td className="border border-gray-200 p-3">5 anos após a última transação</td>
                      <td className="border border-gray-200 p-3">Obrigação fiscal (Art. 174, CTN)</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3">Logs de acesso</td>
                      <td className="border border-gray-200 p-3">6 meses</td>
                      <td className="border border-gray-200 p-3">Marco Civil da Internet (Art. 15)</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3">Registros de consentimento</td>
                      <td className="border border-gray-200 p-3">5 anos após revogação</td>
                      <td className="border border-gray-200 p-3">Comprovação de conformidade</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm">
                Após o período de retenção, os dados são permanentemente eliminados ou anonimizados 
                de forma irreversível. Você pode solicitar a exclusão antecipada a qualquer momento 
                (veja Seção 9).
              </p>
            </section>

            {/* 9. Direitos do Titular */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">9. Seus Direitos (LGPD Art. 18 / GDPR Art. 12-22)</h2>
              <p>Você possui os seguintes direitos em relação aos seus dados pessoais:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Acesso</h4>
                  <p className="text-sm text-green-700">Solicitar uma cópia de todos os dados pessoais que mantemos sobre você.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Correção</h4>
                  <p className="text-sm text-green-700">Corrigir dados incompletos, inexatos ou desatualizados.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Exclusão (Direito ao Esquecimento)</h4>
                  <p className="text-sm text-green-700">Solicitar a eliminação de dados pessoais desnecessários ou tratados em desconformidade.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Portabilidade</h4>
                  <p className="text-sm text-green-700">Receber seus dados em formato estruturado (JSON) para transferência a outro serviço.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Revogação de Consentimento</h4>
                  <p className="text-sm text-green-700">Revogar o consentimento a qualquer momento de forma gratuita e facilitada.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Oposição</h4>
                  <p className="text-sm text-green-700">Opor-se ao tratamento baseado em legítimo interesse.</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Limitação do Tratamento</h4>
                  <p className="text-sm text-green-700">Restringir o tratamento dos seus dados em determinadas circunstâncias (Art. 18, GDPR).</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Informação sobre Compartilhamento</h4>
                  <p className="text-sm text-green-700">Saber com quais entidades seus dados foram compartilhados.</p>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mt-4">
                <p className="font-semibold text-blue-800">Como exercer seus direitos:</p>
                <ul className="list-disc list-inside space-y-1 ml-4 text-blue-700 text-sm mt-2">
                  <li>Na plataforma: Acesse <strong>Configurações → Privacidade e Dados</strong></li>
                  <li>Por e-mail: <a href="mailto:privacidade@kesher.app" className="underline">privacidade@kesher.app</a></li>
                  <li>Prazo de resposta: Até 15 dias (LGPD) / 30 dias (GDPR)</li>
                </ul>
              </div>

              <p className="mt-4 text-sm">
                Caso considere que o tratamento dos seus dados viola a legislação, você pode apresentar 
                reclamação perante a <strong>ANPD</strong> (Autoridade Nacional de Proteção de Dados) no Brasil 
                ou perante a autoridade supervisora do seu país na União Europeia.
              </p>
            </section>

            {/* 10. Cookies */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">10. Cookies e Tecnologias Similares</h2>
              <p>Utilizamos as seguintes categorias de cookies:</p>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse border border-gray-200 mt-4">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 p-3 text-left">Categoria</th>
                      <th className="border border-gray-200 p-3 text-left">Finalidade</th>
                      <th className="border border-gray-200 p-3 text-left">Duração</th>
                      <th className="border border-gray-200 p-3 text-left">Obrigatório?</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-200 p-3 font-semibold">Essenciais</td>
                      <td className="border border-gray-200 p-3">Autenticação, sessão do usuário, token de acesso</td>
                      <td className="border border-gray-200 p-3">Sessão / 7 dias</td>
                      <td className="border border-gray-200 p-3">Sim</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="border border-gray-200 p-3 font-semibold">Funcionais</td>
                      <td className="border border-gray-200 p-3">Preferências de interface, idioma, modo de exibição</td>
                      <td className="border border-gray-200 p-3">1 ano</td>
                      <td className="border border-gray-200 p-3">Não</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 p-3 font-semibold">Analíticos</td>
                      <td className="border border-gray-200 p-3">Métricas de uso, performance, páginas visitadas</td>
                      <td className="border border-gray-200 p-3">2 anos</td>
                      <td className="border border-gray-200 p-3">Não</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-4 text-sm">
                Cookies não essenciais só são ativados após seu consentimento explícito via o banner 
                de cookies exibido na primeira visita. Você pode gerenciar suas preferências de cookies 
                a qualquer momento em <strong>Configurações → Privacidade e Dados</strong>.
              </p>
            </section>

            {/* 11. Segurança */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">11. Medidas de Segurança</h2>
              <p>
                Implementamos medidas técnicas e organizacionais adequadas para proteger seus dados pessoais contra 
                acesso não autorizado, alteração, divulgação ou destruição:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Criptografia TLS/SSL em todas as comunicações</li>
                <li>Criptografia de senhas com bcrypt/argon2</li>
                <li>Row Level Security (RLS) no banco de dados</li>
                <li>Autenticação com PKCE (Proof Key for Code Exchange)</li>
                <li>Controle de acesso baseado em funções (RBAC)</li>
                <li>Monitoramento contínuo e alertas de segurança</li>
                <li>Backups criptografados e redundantes</li>
                <li>Revisão periódica de políticas de segurança</li>
              </ul>
            </section>

            {/* 12. Incidentes */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">12. Incidentes de Segurança (Data Breach)</h2>
              <p>
                Em caso de incidente de segurança que possa acarretar risco ou dano relevante aos titulares, 
                a Kesher compromete-se a:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Comunicar a <strong>ANPD</strong> em até <strong>72 horas</strong> após tomar conhecimento do incidente (conforme GDPR Art. 33)</li>
                <li>Comunicar os <strong>titulares afetados</strong> sem demora injustificada</li>
                <li>Descrever a natureza dos dados afetados, medidas tomadas e recomendações</li>
                <li>Documentar todos os incidentes e medidas corretivas adotadas</li>
              </ul>
            </section>

            {/* 13. Menores */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">13. Proteção de Menores</h2>
              <p>
                A Kesher é destinada exclusivamente a maiores de 18 anos. Não coletamos intencionalmente 
                dados de menores de idade. Caso identifiquemos que dados de um menor foram coletados, 
                eles serão imediatamente excluídos. Se você acredita que um menor forneceu dados na 
                plataforma, entre em contato conosco imediatamente.
              </p>
            </section>

            {/* 14. Alterações */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">14. Alterações nesta Política</h2>
              <p>
                Esta Política de Privacidade pode ser atualizada periodicamente. Alterações substanciais 
                serão comunicadas por:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Notificação na plataforma (banner ou push notification)</li>
                <li>E-mail para o endereço cadastrado</li>
                <li>Destaque na página inicial do aplicativo</li>
              </ul>
              <p className="mt-2">
                A versão mais atualizada estará sempre disponível nesta página, com a data da última 
                atualização no topo. Recomendamos que revise esta página periodicamente.
              </p>
            </section>

            {/* 15. Legislação Aplicável */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">15. Legislação Aplicável e Foro</h2>
              <p>
                Esta Política de Privacidade é regida pelas leis da República Federativa do Brasil, 
                em especial:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)</li>
                <li>Marco Civil da Internet (Lei nº 12.965/2014)</li>
                <li>Código de Defesa do Consumidor (Lei nº 8.078/1990)</li>
              </ul>
              <p className="mt-2">
                Para titulares na União Europeia, aplica-se adicionalmente o Regulamento Geral sobre 
                a Proteção de Dados (GDPR - Regulamento (UE) 2016/679).
              </p>
              <p className="mt-2">
                Fica eleito o foro da comarca do domicílio do titular para dirimir questões oriundas 
                desta Política, nos termos do Art. 101, I, do CDC.
              </p>
            </section>

            {/* Contato Final */}
            <section className="bg-gray-50 rounded-lg p-6 mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contato</h2>
              <p>Para dúvidas, solicitações ou reclamações sobre esta Política de Privacidade:</p>
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <strong>DPO / Encarregado:</strong>{' '}
                  <a href="mailto:privacidade@kesher.app" className="text-blue-600 hover:underline">
                    privacidade@kesher.app
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <strong>Suporte Geral:</strong>{' '}
                  <a href="mailto:contato@kesher.app" className="text-blue-600 hover:underline">
                    contato@kesher.app
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <strong>ANPD:</strong>{' '}
                  <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    www.gov.br/anpd
                  </a>
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
