"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Plus, Eye, Edit, Trash2, Megaphone } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  announcement_type: string;
  priority: string;
  is_published: boolean;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export default function AnnouncementsManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    announcement_type: 'update',
    priority: 'normal',
    expires_at: ''
  });
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadAnnouncements();
  }, []);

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

    if (!adminUser || (!adminUser.permissions?.can_manage_announcements && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadAnnouncements = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    setAnnouncements(data || []);
    setLoading(false);
  };

  const saveAnnouncement = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return;

    const announcementData = {
      ...formData,
      expires_at: formData.expires_at || null,
      created_by: user?.id
    };

    if (editingAnnouncement) {
      await supabase
        .from('announcements')
        .update(announcementData)
        .eq('id', editingAnnouncement.id);
    } else {
      await supabase.from('announcements').insert(announcementData);
    }

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: editingAnnouncement ? 'announcement_updated' : 'announcement_created',
      description: `${editingAnnouncement ? 'Atualizou' : 'Criou'} anúncio: ${formData.title}`,
      metadata: { announcement_type: formData.announcement_type }
    });

    resetForm();
    loadAnnouncements();
  };

  const togglePublish = async (announcementId: string, currentStatus: boolean) => {
    await supabase
      .from('announcements')
      .update({
        is_published: !currentStatus,
        published_at: !currentStatus ? new Date().toISOString() : null
      })
      .eq('id', announcementId);

    loadAnnouncements();
  };

  const deleteAnnouncement = async (announcementId: string) => {
    if (!confirm('Tem certeza que deseja deletar este anúncio?')) return;

    await supabase.from('announcements').delete().eq('id', announcementId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'announcement_deleted',
      description: 'Deletou anúncio'
    });

    loadAnnouncements();
  };

  const editAnnouncement = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      announcement_type: announcement.announcement_type,
      priority: announcement.priority,
      expires_at: announcement.expires_at ? announcement.expires_at.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      announcement_type: 'update',
      priority: 'normal',
      expires_at: ''
    });
    setEditingAnnouncement(null);
    setShowModal(false);
  };

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    normal: 'bg-green-100 text-green-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800'
  };

  const typeColors = {
    event: 'bg-purple-100 text-purple-800',
    update: 'bg-blue-100 text-blue-800',
    alert: 'bg-red-100 text-red-800',
    news: 'bg-green-100 text-green-800'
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
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800">Gerenciamento de Anúncios</h1>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Novo Anúncio
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Megaphone className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Carregando anúncios...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Megaphone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nenhum anúncio criado</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {announcement.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${typeColors[announcement.announcement_type as keyof typeof typeColors]}`}>
                        {announcement.announcement_type}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${priorityColors[announcement.priority as keyof typeof priorityColors]}`}>
                        {announcement.priority}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        announcement.is_published
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {announcement.is_published ? 'Publicado' : 'Rascunho'}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{announcement.content}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        Criado: {new Date(announcement.created_at).toLocaleDateString('pt-BR')}
                      </span>
                      {announcement.expires_at && (
                        <span>
                          Expira: {new Date(announcement.expires_at).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => togglePublish(announcement.id, announcement.is_published)}
                      className={`px-3 py-1.5 rounded-lg transition ${
                        announcement.is_published
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {announcement.is_published ? 'Despublicar' : 'Publicar'}
                    </button>
                    <button
                      onClick={() => editAnnouncement(announcement)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => deleteAnnouncement(announcement.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingAnnouncement ? 'Editar Anúncio' : 'Novo Anúncio'}
              </h2>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Título do anúncio"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Conteúdo
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={5}
                  placeholder="Conteúdo do anúncio"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo
                  </label>
                  <select
                    value={formData.announcement_type}
                    onChange={(e) => setFormData({ ...formData, announcement_type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="event">Evento</option>
                    <option value="update">Atualização</option>
                    <option value="alert">Alerta</option>
                    <option value="news">Notícia</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prioridade
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Baixa</option>
                    <option value="normal">Normal</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data de Expiração (opcional)
                </label>
                <input
                  type="date"
                  value={formData.expires_at}
                  onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={saveAnnouncement}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingAnnouncement ? 'Atualizar' : 'Criar'} Anúncio
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
