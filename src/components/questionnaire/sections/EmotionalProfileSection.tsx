"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function EmotionalProfileSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Já fez ou faz terapia?
        </label>
        <select
          value={data.has_therapy ? 'yes' : 'no'}
          onChange={(e) => updateData({ has_therapy: e.target.value === 'yes' })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="no">Não</option>
          <option value="yes">Sim</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Você tem ou teve vícios?
        </label>
        <select
          value={data.has_addictions || 'no'}
          onChange={(e) => updateData({ has_addictions: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="no">Não</option>
          <option value="past">Sim, no passado</option>
          <option value="current">Sim, atualmente</option>
        </select>
      </div>

      {data.has_addictions && data.has_addictions !== 'no' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Por favor, explique (opcional)
          </label>
          <textarea
            rows={3}
            value={data.addiction_details || ''}
            onChange={(e) => updateData({ addiction_details: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Avalie seu equilíbrio emocional (1-5)
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={data.emotional_balance || 3}
          onChange={(e) => updateData({ emotional_balance: parseInt(e.target.value) })}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Baixo</span>
          <span className="font-medium text-blue-600">{data.emotional_balance || 3}</span>
          <span>Alto</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          É uma pessoa ciumenta? (1-5)
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={data.jealousy_level || 3}
          onChange={(e) => updateData({ jealousy_level: parseInt(e.target.value) })}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Nada</span>
          <span className="font-medium text-blue-600">{data.jealousy_level || 3}</span>
          <span>Muito</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Consegue perdoar com facilidade? (1-5)
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={data.forgiveness_ease || 3}
          onChange={(e) => updateData({ forgiveness_ease: parseInt(e.target.value) })}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Difícil</span>
          <span className="font-medium text-blue-600">{data.forgiveness_ease || 3}</span>
          <span>Fácil</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Lida bem com críticas? (1-5)
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={data.handles_criticism || 3}
          onChange={(e) => updateData({ handles_criticism: parseInt(e.target.value) })}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Mal</span>
          <span className="font-medium text-blue-600">{data.handles_criticism || 3}</span>
          <span>Bem</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Em situações de estresse, você:
        </label>
        <select
          value={data.stress_response || ''}
          onChange={(e) => updateData({ stress_response: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="talks">Conversa e resolve</option>
          <option value="silence">Fica em silêncio</option>
          <option value="isolates">Se isola</option>
          <option value="intense">Reage de forma intensa</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tem tendencia a controlar ou querer mudar o outro?
        </label>
        <select
          value={data.tendency_to_control || 'no'}
          onChange={(e) => updateData({ tendency_to_control: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="no">Nao</option>
          <option value="sometimes">As vezes</option>
          <option value="yes">Sim</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tem histórico de comportamento agressivo?
        </label>
        <select
          value={data.aggressive_history || 'no'}
          onChange={(e) => updateData({ aggressive_history: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="no">Não</option>
          <option value="changed">Já tive, mas mudei</option>
          <option value="yes">Sim</option>
        </select>
      </div>

      {data.aggressive_history === 'yes' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Por favor, explique
          </label>
          <textarea
            rows={3}
            value={data.aggressive_explanation || ''}
            onChange={(e) => updateData({ aggressive_explanation: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>
      )}
    </div>
  );
}
