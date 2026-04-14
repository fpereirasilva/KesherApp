"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, CheckCircle, XCircle, Eye, Image as ImageIcon } from 'lucide-react';

interface Advertisement {
  id: string;
  title: string;
  description: string;
  ad_type: string;
  image_url: string | null;
  link_url: string | null;
  is_approved: boolean;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export default function AdvertisementsApproval() {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [loading, setLoading] = useState(!TEST_MODE);

  useEffect(() => {
    if (TEST_MODE) return;
    checkAccess();
  }, [user]);

  useEffect(() => {
    loadAdvertisements();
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

    if (!adminUser || (!adminUser.permissions?.can_approve_ads && !adminUser.permissions?.full_access)) {
      router.push('/admin/dashboard');
      return;
    }
  };

  const loadAdvertisements = async () => {
    setLoading(true);
    let query = supabase
      .from('advertisements')
      .select('*')
      .order('created_at', { ascending: false });

    if (filterStatus === 'pending') {
      query = query.eq('is_approved', false);
    } else if (filterStatus === 'approved') {
      query = query.eq('is_approved', true);
    }

    const { data } = await query;
    setAds(data || []);
    setLoading(false);
  };

  const approveAd = async (adId: string) => {
    await supabase
      .from('advertisements')
      .update({
        is_approved: true,
        approved_by: user?.id,
        approved_at: new Date().toISOString(),
        is_active: true
      })
      .eq('id', adId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'ad_approved',
      description: 'Aprovou anúncio publicitário',
      metadata: { ad_id: adId }
    });

    setSelectedAd(null);
    loadAdvertisements();
  };

  const rejectAd = async (adId: string) => {
    if (!confirm('Tem certeza que deseja rejeitar este anúncio?')) return;

    await supabase.from('advertisements').delete().eq('id', adId);

    await supabase.from('admin_activity_log').insert({
      admin_id: user?.id,
      action_type: 'ad_rejected',
      description: 'Rejeitou anúncio publicitário',
      metadata: { ad_id: adId }
    });

    setSelectedAd(null);
    loadAdvertisements();
  };

  const toggleAdStatus = async (adId: string, currentStatus: boolean) => {
    await supabase
      .from('advertisements')
      .update({ is_active: !currentStatus })
      .eq('id', adId);

    loadAdvertisements();
  };

  const adTypeLabels: Record<string, string> = {
    book: 'Livro',
    event: 'Evento',
    course: 'Curso',
    kosher_product: 'Produto Kosher',
    social_project: 'Projeto Social'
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
          <h1 className="text-3xl font-bold text-gray-800">Aprovação de Publicidade</h1>
        </div>

        <div className="mb-6 flex gap-2">
          {['pending', 'approved', 'all'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {status === 'pending' ? 'Pendentes' : status === 'approved' ? 'Aprovados' : 'Todos'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Carregando anúncios...</p>
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nenhum anúncio encontrado</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ads.map((ad) => (
              <div
                key={ad.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200"
              >
                {ad.image_url && (
                  <img
                    src={ad.image_url}
                    alt={ad.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{ad.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      ad.is_approved
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {ad.is_approved ? 'Aprovado' : 'Pendente'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{ad.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                      {adTypeLabels[ad.ad_type]}
                    </span>
                    <button
                      onClick={() => setSelectedAd(ad)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedAd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">Detalhes do Anúncio</h2>
            </div>
            <div className="p-6">
              {selectedAd.image_url && (
                <img
                  src={selectedAd.image_url}
                  alt={selectedAd.title}
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
              )}
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-600">Título</label>
                <p className="text-gray-800">{selectedAd.title}</p>
              </div>
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-600">Descrição</label>
                <p className="text-gray-800">{selectedAd.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Tipo</label>
                  <p className="text-gray-800">{adTypeLabels[selectedAd.ad_type]}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <p className="text-gray-800">
                    {selectedAd.is_approved ? 'Aprovado' : 'Pendente'}
                  </p>
                </div>
              </div>
              {selectedAd.link_url && (
                <div className="mb-4">
                  <label className="text-sm font-medium text-gray-600">Link</label>
                  <a
                    href={selectedAd.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline block"
                  >
                    {selectedAd.link_url}
                  </a>
                </div>
              )}

              {!selectedAd.is_approved ? (
                <div className="flex gap-3">
                  <button
                    onClick={() => approveAd(selectedAd.id)}
                    className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    Aprovar
                  </button>
                  <button
                    onClick={() => rejectAd(selectedAd.id)}
                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
                  >
                    <XCircle size={18} />
                    Rejeitar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => toggleAdStatus(selectedAd.id, selectedAd.is_active)}
                  className={`w-full px-4 py-3 rounded-lg transition ${
                    selectedAd.is_active
                      ? 'bg-orange-600 text-white hover:bg-orange-700'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {selectedAd.is_active ? 'Desativar' : 'Ativar'} Anúncio
                </button>
              )}

              <button
                onClick={() => setSelectedAd(null)}
                className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
