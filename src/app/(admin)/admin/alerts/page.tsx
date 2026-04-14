"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { AlertTriangle, ArrowLeft, CheckCircle, XCircle, Eye, Clock } from 'lucide-react';

interface Alert {
  id: string;
  user_id: string;
  alert_type: string;
  alert_reason: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  questionnaire_data: any;
  admin_notes: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

export default function AlertsManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [loading, setLoading] = useState(!TEST_MODE);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadAlerts();
  }, [filterStatus]);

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

    if (!adminUser || (!adminUser.permissions?.can_view_alerts && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadAlerts = async () => {
    setLoading(true);
    const query = supabase
      .from('alerts')
      .select(`
        *,
        profiles:user_id (
          full_name,
          email:user_id (email)
        )
      `)
      .order('created_at', { ascending: false });

    if (filterStatus !== 'all') {
      query.eq('status', filterStatus);
    }

    const { data } = await query;
    setAlerts(data || []);
    setLoading(false);
  };

  const updateAlertStatus = async (alertId: string, newStatus: string) => {
    await supabase
      .from('alerts')
      .update({
        status: newStatus,
        reviewed_by: user?.id,
        reviewed_at: new Date().toISOString(),
        admin_notes: adminNotes || null
      })
      .eq('id', alertId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'alert_review',
      target_user_id: selectedAlert?.user_id,
      description: `Alterou status do alerta para ${newStatus}`,
      metadata: { alert_id: alertId, new_status: newStatus }
    });

    setSelectedAlert(null);
    setAdminNotes('');
    loadAlerts();
  };

  const severityColors = {
    low: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    medium: 'bg-orange-100 text-orange-800 border-orange-300',
    high: 'bg-red-100 text-red-800 border-red-300'
  };

  const statusColors = {
    pending: 'bg-blue-100 text-blue-800',
    reviewed: 'bg-purple-100 text-purple-800',
    resolved: 'bg-green-100 text-green-800',
    dismissed: 'bg-gray-100 text-gray-800'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar ao Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Gerenciamento de Alertas</h1>
        </div>

        <div className="mb-6 flex gap-2">
          {['all', 'pending', 'reviewed', 'resolved', 'dismissed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {status === 'all' ? 'Todos' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Carregando alertas...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nenhum alerta encontrado</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${
                  alert.severity === 'high' ? 'border-red-500' :
                  alert.severity === 'medium' ? 'border-orange-500' :
                  'border-yellow-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${severityColors[alert.severity]}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[alert.status]}`}>
                        {alert.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(alert.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      {alert.alert_type}
                    </h3>
                    <p className="text-gray-600 mb-2">{alert.alert_reason}</p>
                    <p className="text-sm text-gray-500">
                      Usuário: {alert.profiles?.full_name}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedAlert(alert);
                      setAdminNotes(alert.admin_notes || '');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                  >
                    <Eye size={16} />
                    Ver Detalhes
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Detalhes do Alerta</h2>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Tipo</label>
                    <p className="text-gray-800">{selectedAlert.alert_type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Severidade</label>
                    <p className="text-gray-800 capitalize">{selectedAlert.severity}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <p className="text-gray-800 capitalize">{selectedAlert.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Data</label>
                    <p className="text-gray-800">
                      {new Date(selectedAlert.created_at).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="text-sm font-medium text-gray-600">Motivo</label>
                  <p className="text-gray-800">{selectedAlert.alert_reason}</p>
                </div>
                {selectedAlert.questionnaire_data && (
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-600">Dados do Questionário</label>
                    <pre className="bg-gray-50 p-4 rounded-lg text-xs overflow-auto">
                      {JSON.stringify(selectedAlert.questionnaire_data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas do Administrador
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                  placeholder="Adicione notas sobre este alerta..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => updateAlertStatus(selectedAlert.id, 'reviewed')}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2"
                >
                  <Eye size={18} />
                  Marcar como Revisado
                </button>
                <button
                  onClick={() => updateAlertStatus(selectedAlert.id, 'resolved')}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle size={18} />
                  Resolver
                </button>
                <button
                  onClick={() => updateAlertStatus(selectedAlert.id, 'dismissed')}
                  className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2"
                >
                  <XCircle size={18} />
                  Descartar
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedAlert(null);
                  setAdminNotes('');
                }}
                className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
