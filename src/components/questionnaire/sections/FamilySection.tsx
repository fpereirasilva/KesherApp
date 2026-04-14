"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function FamilySection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Como é sua relação com a família?
        </label>
        <select
          value={data.family_relationship || ''}
          onChange={(e) => updateData({ family_relationship: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="very_close">Muito próxima</option>
          <option value="good">Boa</option>
          <option value="distant">Distante</option>
          <option value="conflicted">Conflituosa</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sua família compartilha sua fé?
        </label>
        <select
          value={data.family_shares_faith || ''}
          onChange={(e) => updateData({ family_shares_faith: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="yes">Sim</option>
          <option value="partially">Parcialmente</option>
          <option value="no">Não</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Está disposto(a) a cuidar de filhos que não são seus?
        </label>
        <select
          value={data.willing_to_care_for_stepchildren || ''}
          onChange={(e) => updateData({ willing_to_care_for_stepchildren: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="yes">Sim</option>
          <option value="maybe">Talvez</option>
          <option value="no">Não</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Está disposto(a) a viver perto ou junto da família do parceiro(a)?
        </label>
        <select
          value={data.willing_to_live_near_partner_family || ''}
          onChange={(e) => updateData({ willing_to_live_near_partner_family: e.target.value })}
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
          Valoriza mais:
        </label>
        <select
          value={data.values_tradition_or_independence || ''}
          onChange={(e) => updateData({ values_tradition_or_independence: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="tradition">Tradição familiar</option>
          <option value="independence">Independência</option>
          <option value="both">Ambos</option>
        </select>
      </div>
    </div>
  );
}
