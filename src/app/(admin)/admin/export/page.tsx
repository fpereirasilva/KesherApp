"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Download, FileText, Users, MessageCircle, Heart } from 'lucide-react';

export default function DataExport() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  const checkAccess = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (!adminUser || (!adminUser.permissions?.can_export_data && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const exportData = async (dataType: string) => {
    setExporting(dataType);

    try {
      let data: any[] = [];
      let filename = '';

      switch (dataType) {
        case 'users':
          const { data: users } = await supabase.from('profiles').select('*');
          data = users || [];
          filename = 'usuarios.csv';
          break;
        case 'matches':
          const { data: matches } = await supabase.from('matches').select('*');
          data = matches || [];
          filename = 'matches.csv';
          break;
        case 'conversations':
          const { data: conversations } = await supabase.from('conversations').select('*');
          data = conversations || [];
          filename = 'conversas.csv';
          break;
        case 'alerts':
          const { data: alerts } = await supabase.from('alerts').select('*');
          data = alerts || [];
          filename = 'alertas.csv';
          break;
      }

      if (data.length === 0) {
        alert('Não há dados para exportar');
        setExporting(null);
        return;
      }

      const csv = convertToCSV(data);
      downloadCSV(csv, filename);

      await supabase.from('admin_activity_log').insert({
        admin_id: user?.id,
        action_type: 'data_exported',
        description: `Exportou dados de ${dataType}`,
        metadata: { data_type: dataType, record_count: data.length }
      });
    } catch (error) {
      console.error('Erro ao exportar:', error);
      alert('Erro ao exportar dados');
    }

    setExporting(null);
  };

  const convertToCSV = (data: any[]): string => {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [];

    csvRows.push(headers.join(','));

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value).replace(/"/g, '""');
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportOptions = [
    {
      id: 'users',
      title: 'Usuários',
      description: 'Exportar todos os perfis de usuários',
      icon: Users,
      color: 'blue'
    },
    {
      id: 'matches',
      title: 'Matches',
      description: 'Exportar dados de matches',
      icon: Heart,
      color: 'red'
    },
    {
      id: 'conversations',
      title: 'Conversas',
      description: 'Exportar dados de conversas',
      icon: MessageCircle,
      color: 'green'
    },
    {
      id: 'alerts',
      title: 'Alertas',
      description: 'Exportar alertas do sistema',
      icon: FileText,
      color: 'orange'
    }
  ];

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    red: 'bg-red-100 text-red-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Exportar Dados</h1>
          <p className="text-gray-600 mt-2">
            Exporte dados do sistema em formato CSV
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {exportOptions.map((option) => {
            const Icon = option.icon;
            return (
              <div
                key={option.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
              >
                <div className={`w-12 h-12 ${colorClasses[option.color]} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon size={24} />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {option.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {option.description}
                </p>
                <button
                  onClick={() => exportData(option.id)}
                  disabled={exporting === option.id}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {exporting === option.id ? (
                    <>Exportando...</>
                  ) : (
                    <>
                      <Download size={18} />
                      Exportar CSV
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Informações sobre Exportação
          </h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Os dados são exportados no formato CSV compatível com Excel</li>
            <li>• Dados sensíveis podem estar incluídos. Mantenha os arquivos seguros</li>
            <li>• Todas as exportações são registradas no log de atividades</li>
            <li>• Os arquivos contêm todos os registros disponíveis no banco de dados</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
