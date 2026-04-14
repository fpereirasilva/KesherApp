"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function RelationshipSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado civil atual *
          </label>
          <select
            required
            value={data.marital_status || ''}
            onChange={(e) => updateData({ marital_status: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="single">Solteiro(a)</option>
            <option value="divorced">Divorciado(a)</option>
            <option value="widowed">Viúvo(a)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tem filhos?
          </label>
          <select
            value={data.has_children ? 'yes' : 'no'}
            onChange={(e) => {
              const hasChildren = e.target.value === 'yes';
              updateData({ has_children: hasChildren });
              if (!hasChildren) {
                updateData({ children_count: 0, children_living_arrangement: '' });
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="no">Não</option>
            <option value="yes">Sim</option>
          </select>
        </div>
      </div>

      {data.has_children && (
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantos filhos?
            </label>
            <input
              type="number"
              min="1"
              value={data.children_count || ''}
              onChange={(e) => updateData({ children_count: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Onde moram?
            </label>
            <select
              value={data.children_living_arrangement || ''}
              onChange={(e) => updateData({ children_living_arrangement: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecione...</option>
              <option value="with_me">Moram comigo</option>
              <option value="not_with_me">Não moram comigo</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pretende ter (mais) filhos?
          </label>
          <select
            value={data.wants_children || ''}
            onChange={(e) => updateData({ wants_children: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="yes">Sim</option>
            <option value="no">Não</option>
            <option value="depends">Depende</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Aceitaria alguém que já tem filhos?
          </label>
          <select
            value={data.accepts_partner_with_children || ''}
            onChange={(e) => updateData({ accepts_partner_with_children: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="yes">Sim</option>
            <option value="maybe">Talvez</option>
            <option value="no">Não</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que você busca no Kesher? *
        </label>
        <select
          required
          value={data.relationship_goal || ''}
          onChange={(e) => updateData({ relationship_goal: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="marriage">Casamento</option>
          <option value="conscious_dating">Namoro consciente</option>
          <option value="spiritual_friendship">Amizade espiritual</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que significa "casamento consciente" para você?
        </label>
        <textarea
          rows={4}
          value={data.conscious_marriage_meaning || ''}
          onChange={(e) => updateData({ conscious_marriage_meaning: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Está disposto(a) a acompanhamento espiritual pelo Casamento Inteiro?
        </label>
        <select
          value={data.accepts_spiritual_guidance || ''}
          onChange={(e) => updateData({ accepts_spiritual_guidance: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="yes">Sim</option>
          <option value="if_needed">Apenas se necessário</option>
          <option value="no">Não</option>
        </select>
      </div>
    </div>
  );
}
