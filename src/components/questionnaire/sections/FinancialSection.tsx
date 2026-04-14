"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function FinancialSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Profissão ou fonte de renda
        </label>
        <input
          type="text"
          value={data.income_source || ''}
          onChange={(e) => updateData({ income_source: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Situação financeira atual
        </label>
        <select
          value={data.financial_situation || ''}
          onChange={(e) => updateData({ financial_situation: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="stable">Estável</option>
          <option value="regular">Regular</option>
          <option value="building">Em construção</option>
          <option value="unstable">Instável</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tem dívidas?
        </label>
        <select
          value={data.has_debts || ''}
          onChange={(e) => updateData({ has_debts: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="no">Não</option>
          <option value="few">Poucas</option>
          <option value="many">Muitas</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          É organizado(a) financeiramente? (1-5)
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={data.financial_organization || 3}
          onChange={(e) => updateData({ financial_organization: parseInt(e.target.value) })}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Nada</span>
          <span className="font-medium text-blue-600">{data.financial_organization || 3}</span>
          <span>Muito</span>
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={data.shares_financial_responsibility || false}
          onChange={(e) => updateData({ shares_financial_responsibility: e.target.checked })}
          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
        />
        <span className="text-gray-700">Aberto(a) a dividir responsabilidades financeiras</span>
      </label>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Considera o dinheiro essencial para um casamento?
        </label>
        <textarea
          rows={3}
          value={data.money_importance_in_marriage || ''}
          onChange={(e) => updateData({ money_importance_in_marriage: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={data.relocate_for_financial_opportunity || false}
          onChange={(e) => updateData({ relocate_for_financial_opportunity: e.target.checked })}
          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
        />
        <span className="text-gray-700">Disposto(a) a mudar de cidade por oportunidade financeira</span>
      </label>
    </div>
  );
}
