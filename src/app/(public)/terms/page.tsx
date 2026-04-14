"use client";

import { useRouter } from 'next/navigation';

import { ArrowLeft, FileText, Mail } from 'lucide-react';

export default function TermsOfServicePage() {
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
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Termos de Uso</h1>
              <p className="text-gray-500">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          <div className="prose prose-blue max-w-none text-gray-700 space-y-8">
            {/* 1. Aceitação */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">1. Aceitação dos Termos</h2>
              <p>
                Ao acessar, criar uma conta ou utilizar a plataforma Kesher ("Serviço"), você declara que 
                leu, compreendeu e concorda com estes Termos de Uso e com a nossa{' '}
                <a href="/privacy-policy" className="text-blue-600 hover:underline">Política de Privacidade</a>.
              </p>
              <p>
                Caso não concorde com qualquer disposição destes Termos, você não deve utilizar o Serviço. 
                O uso continuado da plataforma após a publicação de alterações constitui aceitação das 
                novas condições.
              </p>
            </section>

            {/* 2. Descrição */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">2. Descrição do Serviço</h2>
              <p>
                A Kesher é uma plataforma digital de <strong>conexões conscientes</strong> voltada à comunidade 
                judaica, que oferece:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Sistema de match baseado em compatibilidade de valores, religiosidade e estilo de vida</li>
                <li>Questionário detalhado de 8 categorias para análise de compatibilidade</li>
                <li>Sistema de mensagens entre matches aprovados</li>
                <li>Acompanhamento opcional por Rabanato (Casamento Inteiro)</li>
                <li>Feed social da comunidade</li>
                <li>Orientação espiritual via "Palavra do Rav"</li>
              </ul>
            </section>

            {/* 3. Elegibilidade */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">3. Elegibilidade</h2>
              <p>Para utilizar a Kesher, você deve:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Ter no mínimo <strong>18 (dezoito) anos</strong> de idade</li>
                <li>Ser legalmente capaz de celebrar contratos vinculativos</li>
                <li>Não ter sido previamente suspenso ou removido da plataforma</li>
                <li>Fornecer informações verdadeiras e precisas durante o cadastro</li>
              </ul>
            </section>

            {/* 4. Cadastro */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">4. Cadastro e Conta</h2>
              <p>Ao criar uma conta, você se compromete a:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fornecer informações verdadeiras, atuais e completas</li>
                <li>Manter seus dados atualizados</li>
                <li>Manter a confidencialidade de sua senha</li>
                <li>Notificar imediatamente qualquer uso não autorizado da sua conta</li>
                <li>Não criar mais de uma conta por pessoa</li>
                <li>Não utilizar identidade falsa ou se passar por outra pessoa</li>
              </ul>
              <p className="mt-2">
                A conta é pessoal e intransferível. Você é responsável por todas as atividades 
                realizadas em sua conta.
              </p>
              <p>
                O cadastro está sujeito a <strong>aprovação</strong> pela equipe administrativa da Kesher.
                A aprovação pode ser negada sem necessidade de justificativa.
              </p>
            </section>

            {/* 5. Planos */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">5. Planos e Pagamentos</h2>
              
              <h3 className="text-lg font-semibold text-gray-800 mt-4">5.1 Planos Disponíveis</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Plano Shidduch:</strong> R$ 36,00/mês - Acesso ao sistema de match</li>
                <li><strong>Plano Conexão Aberta:</strong> R$ 72,00/mês - Acesso completo com acompanhamento do Casamento Inteiro</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-800 mt-4">5.2 Formas de Pagamento</h3>
              <p>Aceitamos pagamentos via:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>PIX (pagamento instantâneo)</li>
                <li>Boleto bancário</li>
                <li>Cartão de crédito</li>
              </ul>
              <p className="mt-2 text-sm">
                Os pagamentos são processados pela plataforma <strong>Asaas</strong>, que possui sua 
                própria política de privacidade e termos de uso.
              </p>

              <h3 className="text-lg font-semibold text-gray-800 mt-4">5.3 Renovação e Cancelamento</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>As assinaturas são renovadas automaticamente ao final de cada período</li>
                <li>O cancelamento pode ser realizado a qualquer momento nas Configurações da conta</li>
                <li>Após o cancelamento, o acesso permanece até o fim do período já pago</li>
                <li>Não há reembolso proporcional por cancelamento antecipado, exceto nos casos previstos pelo CDC</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-800 mt-4">5.4 Direito de Arrependimento</h3>
              <p>
                Conforme o Art. 49 do Código de Defesa do Consumidor, você pode desistir da contratação 
                no prazo de <strong>7 (sete) dias</strong> a contar da assinatura, com direito ao reembolso 
                integral dos valores pagos.
              </p>
            </section>

            {/* 6. Condutas Proibidas */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">6. Condutas Proibidas</h2>
              <p>É expressamente proibido:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Utilizar a plataforma para fins ilícitos ou contrários aos bons costumes</li>
                <li>Publicar conteúdo ofensivo, discriminatório, difamatório ou ilegal</li>
                <li>Assediar, ameaçar ou intimidar outros usuários</li>
                <li>Enviar spam, mensagens em massa não solicitadas ou links maliciosos</li>
                <li>Coletar dados de outros usuários sem autorização</li>
                <li>Utilizar bots, scripts ou ferramentas automatizadas na plataforma</li>
                <li>Criar perfis falsos ou se passar por outra pessoa</li>
                <li>Compartilhar conteúdo sexualmente explícito ou pornográfico</li>
                <li>Solicitar dinheiro ou informações financeiras de outros usuários</li>
                <li>Violar a propriedade intelectual da Kesher ou de terceiros</li>
                <li>Tentar acessar áreas restritas ou contornar medidas de segurança</li>
              </ul>
              <p className="mt-2">
                A violação destas regras pode resultar em suspensão ou exclusão da conta, 
                sem prejuízo de outras medidas legais cabíveis.
              </p>
            </section>

            {/* 7. Conteúdo */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">7. Conteúdo do Usuário</h2>
              <p>
                Ao publicar conteúdo na Kesher (textos, fotos, respostas ao questionário), você:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Declara ser titular dos direitos sobre o conteúdo publicado</li>
                <li>Concede à Kesher licença não exclusiva para exibir o conteúdo na plataforma</li>
                <li>Concorda que o conteúdo poderá ser visualizado por outros usuários aprovados</li>
                <li>Entende que a Kesher pode moderar ou remover conteúdo que viole estes Termos</li>
              </ul>
              <p className="mt-2">
                Você mantém todos os direitos sobre seu conteúdo original e pode solicitar 
                sua remoção a qualquer momento.
              </p>
            </section>

            {/* 8. Moderação */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">8. Moderação e Monitoramento</h2>
              <p>
                A Kesher reserva-se o direito de monitorar conversas e conteúdos para fins de:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Segurança dos usuários</li>
                <li>Prevenção de fraudes e abusos</li>
                <li>Cumprimento destes Termos de Uso</li>
                <li>Conformidade com a legislação aplicável</li>
              </ul>
              <p className="mt-2">
                As conversas podem ser revisadas por administradores autorizados em caso de 
                denúncia ou suspeita de violação.
              </p>
            </section>

            {/* 9. Responsabilidades */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">9. Limitação de Responsabilidade</h2>
              <p>A Kesher não se responsabiliza por:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Condutas de outros usuários dentro ou fora da plataforma</li>
                <li>Veracidade das informações fornecidas por outros usuários</li>
                <li>Resultado de encontros ou relacionamentos iniciados na plataforma</li>
                <li>Interrupções temporárias do serviço por manutenção ou força maior</li>
                <li>Danos indiretos, incidentais ou consequenciais decorrentes do uso do serviço</li>
              </ul>
              <p className="mt-2">
                A Kesher empenha-se em manter um ambiente seguro, mas recomenda cautela nos 
                encontros presenciais, como marcar encontros em locais públicos.
              </p>
            </section>

            {/* 10. Propriedade Intelectual */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">10. Propriedade Intelectual</h2>
              <p>
                Todo o conteúdo da plataforma Kesher — incluindo, mas não limitado a, logotipos, 
                design, textos, gráficos, código-fonte, algoritmos e marca — é de propriedade 
                exclusiva da Kesher e protegido pela legislação de propriedade intelectual.
              </p>
              <p className="mt-2">
                É proibida a reprodução, distribuição, modificação ou utilização comercial de 
                qualquer conteúdo da plataforma sem autorização prévia e por escrito.
              </p>
            </section>

            {/* 11. Suspensão e Encerramento */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">11. Suspensão e Encerramento</h2>
              <p>A Kesher pode suspender ou encerrar sua conta se:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Houver violação destes Termos de Uso</li>
                <li>Houver suspeita de fraude ou atividade maliciosa</li>
                <li>Houver denúncias verificadas de outros usuários</li>
                <li>Houver inatividade prolongada (após notificação prévia)</li>
                <li>For necessário por razões legais ou de segurança</li>
              </ul>
              <p className="mt-2">
                Você pode solicitar o encerramento da sua conta a qualquer momento em Configurações 
                ou pelo e-mail contato@kesher.app. Ao encerrar a conta, seus dados serão tratados 
                conforme nossa{' '}
                <a href="/privacy-policy" className="text-blue-600 hover:underline">Política de Privacidade</a> 
                {' '}e a política de retenção de dados.
              </p>
            </section>

            {/* 12. Dados */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">12. Proteção de Dados</h2>
              <p>
                O tratamento de dados pessoais é regido integralmente pela nossa{' '}
                <a href="/privacy-policy" className="text-blue-600 hover:underline">Política de Privacidade</a>, 
                em conformidade com a LGPD e o GDPR.
              </p>
              <p className="mt-2">
                Ao utilizar a Kesher e aceitar estes Termos, você consente com o tratamento dos seus 
                dados conforme descrito na Política de Privacidade, incluindo:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Coleta e processamento de dados pessoais para prestação do serviço</li>
                <li>Uso de dados religiosos/culturais para o sistema de match (consentimento explícito)</li>
                <li>Transferência internacional de dados para provedores de infraestrutura</li>
                <li>Tomada de decisão automatizada pelo sistema de compatibilidade</li>
              </ul>
            </section>

            {/* 13. Alterações */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">13. Alterações nos Termos</h2>
              <p>
                A Kesher reserva-se o direito de alterar estes Termos de Uso a qualquer momento. 
                Alterações substanciais serão comunicadas com antecedência razoável por meio de 
                notificação na plataforma e/ou por e-mail.
              </p>
              <p className="mt-2">
                O uso continuado da plataforma após a publicação das alterações constitui aceitação 
                dos novos termos. Caso não concorde com as alterações, você deve cessar o uso e 
                solicitar o encerramento da sua conta.
              </p>
            </section>

            {/* 14. Legislação */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">14. Legislação Aplicável e Foro</h2>
              <p>
                Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil, 
                em especial:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Código Civil (Lei nº 10.406/2002)</li>
                <li>Código de Defesa do Consumidor (Lei nº 8.078/1990)</li>
                <li>Marco Civil da Internet (Lei nº 12.965/2014)</li>
                <li>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</li>
              </ul>
              <p className="mt-2">
                Fica eleito o foro da comarca do domicílio do consumidor para dirimir quaisquer 
                controvérsias oriundas destes Termos, nos termos do Art. 101, I, do CDC.
              </p>
            </section>

            {/* 15. Disposições Gerais */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2">15. Disposições Gerais</h2>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Independência das cláusulas:</strong> Se qualquer disposição destes Termos 
                  for considerada inválida, as demais permanecem em pleno vigor e efeito.
                </li>
                <li>
                  <strong>Não renúncia:</strong> A falha da Kesher em exercer qualquer direito 
                  previsto nestes Termos não constitui renúncia a esse direito.
                </li>
                <li>
                  <strong>Integralidade:</strong> Estes Termos, juntamente com a Política de 
                  Privacidade, constituem o acordo integral entre você e a Kesher.
                </li>
              </ul>
            </section>

            {/* Contato Final */}
            <section className="bg-gray-50 rounded-lg p-6 mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contato</h2>
              <p>Para dúvidas sobre estes Termos de Uso:</p>
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <strong>E-mail:</strong>{' '}
                  <a href="mailto:contato@kesher.app" className="text-blue-600 hover:underline">
                    contato@kesher.app
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <strong>Privacidade:</strong>{' '}
                  <a href="mailto:privacidade@kesher.app" className="text-blue-600 hover:underline">
                    privacidade@kesher.app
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
