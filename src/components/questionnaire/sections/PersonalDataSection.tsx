"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

export function PersonalDataSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Idiomas que fala
          </label>
          <input
            type="text"
            placeholder="Ex: Portugues, Hebraico, Ingles"
            value={data.languages?.join(', ') || ''}
            onChange={(e) => updateData({ languages: e.target.value.split(',').map(l => l.trim()).filter(l => l.length > 0) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Escolaridade
          </label>
          <select
            value={data.education_level || ''}
            onChange={(e) => updateData({ education_level: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="fundamental">Ensino Fundamental</option>
            <option value="medio">Ensino Médio</option>
            <option value="superior">Ensino Superior</option>
            <option value="pos">Pós-graduação</option>
            <option value="mestrado">Mestrado</option>
            <option value="doutorado">Doutorado</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Profissão ou ocupação atual
        </label>
        <input
          type="text"
          value={data.occupation || ''}
          onChange={(e) => updateData({ occupation: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Está disposto(a) a mudar de cidade por um relacionamento?
        </label>
        <div className="flex gap-4">
          {['yes', 'maybe', 'no'].map((option) => (
            <label key={option} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="willing_to_relocate"
                value={option}
                checked={data.willing_to_relocate === option}
                onChange={(e) => updateData({ willing_to_relocate: e.target.value })}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">
                {option === 'yes' ? 'Sim' : option === 'maybe' ? 'Talvez' : 'Não'}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
