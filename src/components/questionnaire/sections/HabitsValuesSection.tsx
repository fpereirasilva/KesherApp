"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function HabitsValuesSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rotina diária
        </label>
        <textarea
          rows={3}
          value={data.daily_routine || ''}
          onChange={(e) => updateData({ daily_routine: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Descreva sua rotina típica..."
        />
      </div>

      <div className="space-y-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.practices_physical_activity || false}
            onChange={(e) => updateData({ practices_physical_activity: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Pratica atividade física</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.has_prayer_meditation_habits || false}
            onChange={(e) => updateData({ has_prayer_meditation_habits: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Tem hábitos de oração/meditação</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.accepts_post_marriage_guidance || false}
            onChange={(e) => updateData({ accepts_post_marriage_guidance: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Disposto(a) a acompanhamento após o casamento</span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que é mais importante num relacionamento?
        </label>
        <select
          value={data.most_important_in_relationship || ''}
          onChange={(e) => updateData({ most_important_in_relationship: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="faith">Fé</option>
          <option value="love">Amor</option>
          <option value="stability">Estabilidade</option>
          <option value="companionship">Companheirismo</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que você não tolera? (selecione múltiplas opções)
        </label>
        <div className="space-y-2">
          {['Mentira', 'Falta de fé', 'Desrespeito', 'Egoísmo', 'Violência'].map((item) => (
            <label key={item} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={(data.cannot_tolerate || []).includes(item)}
                onChange={(e) => {
                  const current = data.cannot_tolerate || [];
                  if (e.target.checked) {
                    updateData({ cannot_tolerate: [...current, item] });
                  } else {
                    updateData({ cannot_tolerate: current.filter((i: string) => i !== item) });
                  }
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-gray-700">{item}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
