"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Plus, Edit, Trash2, Book, Eye } from 'lucide-react';

interface Content {
  id: string;
  title: string;
  description: string | null;
  content_type: 'video' | 'audio';
  content_url: string;
  rabbi_name: string;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  category: string | null;
  is_published: boolean;
  view_count: number;
  created_at: string;
}

export default function PalavrasManagement() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [contents, setContents] = useState<Content[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content_type: 'video' as 'video' | 'audio',
    content_url: '',
    rabbi_name: '',
    thumbnail_url: '',
    category: ''
  });
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadContents();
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

    if (!adminUser || (!adminUser.permissions?.can_moderate_content && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadContents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('content_palavras')
      .select('*')
      .order('created_at', { ascending: false });

    setContents(data || []);
    setLoading(false);
  };

  const saveContent = async () => {
    if (!formData.title.trim() || !formData.content_url.trim() || !formData.rabbi_name.trim()) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const contentData = {
      ...formData,
      description: formData.description || null,
      thumbnail_url: formData.thumbnail_url || null,
      category: formData.category || null,
      created_by: user?.id
    };

    if (editingContent) {
      await supabase
        .from('content_palavras')
        .update(contentData)
        .eq('id', editingContent.id);
    } else {
      await supabase.from('content_palavras').insert(contentData);
    }

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: editingContent ? 'content_updated' : 'content_created',
      description: `${editingContent ? 'Atualizou' : 'Criou'} conteúdo: ${formData.title}`
    });

    resetForm();
    loadContents();
  };

  const togglePublish = async (contentId: string, currentStatus: boolean) => {
    await supabase
      .from('content_palavras')
      .update({
        is_published: !currentStatus,
        published_at: !currentStatus ? new Date().toISOString() : null
      })
      .eq('id', contentId);

    loadContents();
  };

  const deleteContent = async (contentId: string) => {
    if (!confirm('Tem certeza que deseja deletar este conteúdo?')) return;

    await supabase.from('content_palavras').delete().eq('id', contentId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'content_deleted',
      description: 'Deletou conteúdo'
    });

    loadContents();
  };

  const editContent = (content: Content) => {
    setEditingContent(content);
    setFormData({
      title: content.title,
      description: content.description || '',
      content_type: content.content_type,
      content_url: content.content_url,
      rabbi_name: content.rabbi_name,
      thumbnail_url: content.thumbnail_url || '',
      category: content.category || ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      content_type: 'video',
      content_url: '',
      rabbi_name: '',
      thumbnail_url: '',
      category: ''
    });
    setEditingContent(null);
    setShowModal(false);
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
            <h1 className="text-3xl font-bold text-gray-800">Palavra do Rav</h1>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Novo Conteúdo
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Book className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Carregando conteúdos...</p>
          </div>
        ) : contents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <Book className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nenhum conteúdo criado</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contents.map((content) => (
              <div
                key={content.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
              >
                {content.thumbnail_url && (
                  <img
                    src={content.thumbnail_url}
                    alt={content.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-1">{content.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">Rav {content.rabbi_name}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      content.is_published
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {content.is_published ? 'Publicado' : 'Rascunho'}
                    </span>
                  </div>
                  {content.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {content.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Eye size={14} />
                      {content.view_count} visualizações
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      content.content_type === 'video'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {content.content_type === 'video' ? 'Vídeo' : 'Áudio'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => togglePublish(content.id, content.is_published)}
                      className={`flex-1 px-3 py-1.5 rounded-lg text-sm transition ${
                        content.is_published
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {content.is_published ? 'Despublicar' : 'Publicar'}
                    </button>
                    <button
                      onClick={() => editContent(content)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => deleteContent(content.id)}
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
                {editingContent ? 'Editar Conteúdo' : 'Novo Conteúdo'}
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Título do conteúdo"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Descrição do conteúdo"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo *
                    </label>
                    <select
                      value={formData.content_type}
                      onChange={(e) => setFormData({ ...formData, content_type: e.target.value as 'video' | 'audio' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="video">Vídeo</option>
                      <option value="audio">Áudio</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria
                    </label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Torá, Halach á"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Rav *
                  </label>
                  <input
                    type="text"
                    value={formData.rabbi_name}
                    onChange={(e) => setFormData({ ...formData, rabbi_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nome do rabino"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL do Conteúdo *
                  </label>
                  <input
                    type="url"
                    value={formData.content_url}
                    onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL da Thumbnail
                  </label>
                  <input
                    type="url"
                    value={formData.thumbnail_url}
                    onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={saveContent}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingContent ? 'Atualizar' : 'Criar'} Conteúdo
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
