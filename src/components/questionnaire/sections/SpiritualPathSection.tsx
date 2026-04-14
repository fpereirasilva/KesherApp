"use client";

interface SectionProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
}

const RABBIS = [
  'Rabino Yacov Gerenstadt',
  'Rabino Dor Lion Attar',
  'Rabino Michel Tabacinik',
  'Rabino Shimon Brand',
  'Rabino Pessach Kaufman',
  'Rabino Yossi Beuthner',
  'Rabino Eliyahu Hasky',
  'Rabino Rony Gurwicz',
  'Outro',
];

export function SpiritualPathSection({ data, updateData }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Religião ou crença espiritual *
          </label>
          <select
            required
            value={data.religion || ''}
            onChange={(e) => updateData({ religion: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="judeu">Judeu</option>
            <option value="bnei_noach">Bnei Noach</option>
            <option value="cristao">Cristão</option>
            <option value="matriz_africana">Religiões de matriz africana</option>
            <option value="outro">Outro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Há quanto tempo segue essa fé?
          </label>
          <select
            value={data.religion_duration || ''}
            onChange={(e) => updateData({ religion_duration: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            <option value="menos_1">Menos de 1 ano</option>
            <option value="1_3">1-3 anos</option>
            <option value="3_5">3-5 anos</option>
            <option value="mais_5">Mais de 5 anos</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nome do rabino/líder espiritual
        </label>
        <select
          value={data.rabbi_name || ''}
          onChange={(e) => updateData({ rabbi_name: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          {RABBIS.map((rabbi) => (
            <option key={rabbi} value={rabbi}>{rabbi}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Frequência de estudos espirituais
        </label>
        <select
          value={data.study_frequency || ''}
          onChange={(e) => updateData({ study_frequency: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecione...</option>
          <option value="diaria">Diária</option>
          <option value="semanal">Semanal</option>
          <option value="ocasional">Ocasional</option>
          <option value="rara">Rara</option>
        </select>
      </div>

      <div className="space-y-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.follows_noahide_laws || false}
            onChange={(e) => updateData({ follows_noahide_laws: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Segue os 7 Mandamentos de Noé</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.strengthen_faith_together || false}
            onChange={(e) => updateData({ strengthen_faith_together: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Disposto(a) a fortalecer fé junto ao parceiro(a)</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.participates_community || false}
            onChange={(e) => updateData({ participates_community: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <span className="text-gray-700">Participa de comunidade religiosa</span>
        </label>
      </div>
    </div>
  );
}
