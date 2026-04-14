"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function PurposeSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tres palavras que te definem
        </label>
        <input
          type="text"
          value={(data.three_defining_words || []).join(', ')}
          onChange={(e) => updateData({ three_defining_words: e.target.value.split(',').map(w => w.trim()).filter(w => w.length > 0) })}
          placeholder="Ex: Responsavel, Alegre, Determinado"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que você busca oferecer em um relacionamento?
        </label>
        <textarea
          rows={4}
          value={data.what_to_offer || ''}
          onChange={(e) => updateData({ what_to_offer: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que espera receber?
        </label>
        <textarea
          rows={4}
          value={data.what_expects_to_receive || ''}
          onChange={(e) => updateData({ what_expects_to_receive: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que o casamento significa espiritualmente para você?
        </label>
        <textarea
          rows={4}
          value={data.marriage_spiritual_meaning || ''}
          onChange={(e) => updateData({ marriage_spiritual_meaning: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          O que aprendeu com seus relacionamentos anteriores?
        </label>
        <textarea
          rows={4}
          value={data.lessons_from_past_relationships || ''}
          onChange={(e) => updateData({ lessons_from_past_relationships: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Como sabe que está pronto(a) para casar?
        </label>
        <textarea
          rows={4}
          value={data.readiness_for_marriage || ''}
          onChange={(e) => updateData({ readiness_for_marriage: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Qual o maior valor da sua vida?
        </label>
        <textarea
          rows={4}
          value={data.greatest_life_value || ''}
          onChange={(e) => updateData({ greatest_life_value: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Escreva sua resposta..."
        />
      </div>
    </div>
  );
}
