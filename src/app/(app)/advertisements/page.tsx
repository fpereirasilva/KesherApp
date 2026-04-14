"use client";

﻿import { useState, useEffect } from 'react';
import {
  Tag, Calendar, ExternalLink, MapPin, Search, Star,
  X, Phone, Mail, Globe, Heart,
  Briefcase, UtensilsCrossed, Camera, Music, BookOpen, Gift,
  Users, Building2, Sparkles, Eye, MessageCircle,
  Share2, Bookmark, Award
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TEST_MODE } from '@/contexts/AuthContext';

interface Advertisement {
  id: string;
  title: string;
  description: string;
  category: string;
  contact_info?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_whatsapp?: string;
  location?: string;
  image_url?: string;
  external_link?: string;
  created_at: string;
  expires_at?: string;
  is_featured?: boolean;
  price?: string;
  rating?: number;
  views?: number;
  rabbi_name?: string;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Buffet & Gastronomia': UtensilsCrossed,
  'Fotografia & Vídeo': Camera,
  'Música & Entretenimento': Music,
  'Educação & Cursos': BookOpen,
  'Presentes & Judaica': Gift,
  'Serviços Profissionais': Briefcase,
  'Eventos & Celebrações': Star,
  'Comunidade': Users,
  'Imóveis': Building2,
  'Saúde & Bem-estar': Heart,
};

const MOCK_ADVERTISEMENTS: Advertisement[] = [
  {
    id: '1', title: 'Buffet Kosher Shalom', description: 'O melhor buffet kosher para casamentos, bar/bat mitzvá e eventos corporativos. Cardápio supervisionado por mashgiach, com opções ashkenazi e sefaradi. Atendemos todo o estado de São Paulo com equipe própria de garçons e decoração temática.', category: 'Buffet & Gastronomia',
    location: 'São Paulo, SP', contact_phone: '(11) 99999-1234', contact_email: 'contato@buffetshalom.com.br', contact_whatsapp: '5511999991234',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(), is_featured: true, price: 'A partir de R$ 150/pessoa', rating: 4.9, views: 342,
    image_url: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=600&h=400&fit=crop'
  },
  {
    id: '2', title: 'Fotógrafo David Cohen', description: 'Fotografia profissional para casamentos judaicos, ensaios pré-nupciais e eventos da comunidade. Mais de 15 anos de experiência capturando momentos únicos com sensibilidade e arte. Pacotes especiais para Shabat e feriados.', category: 'Fotografia & Vídeo',
    location: 'Rio de Janeiro, RJ', contact_phone: '(21) 98888-5678', contact_email: 'david@cohenphoto.com.br',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(), is_featured: true, price: 'Pacotes a partir de R$ 3.500', rating: 4.8, views: 215,
    image_url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=600&h=400&fit=crop'
  },
  {
    id: '3', title: 'Banda Simcha Musical', description: 'Banda especializada em música judaica para casamentos e eventos. Repertório variado incluindo klezmer, israelense, sertanejo e pop. Equipamento de som e iluminação profissional incluso.', category: 'Música & Entretenimento',
    location: 'São Paulo, SP', contact_phone: '(11) 97777-4321', contact_whatsapp: '5511977774321',
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(), price: 'A partir de R$ 5.000', rating: 4.7, views: 189,
    image_url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&h=400&fit=crop'
  },
  {
    id: '4', title: 'Curso de Noivos — Bnei Noach', description: 'Preparação completa para casais em fase de noivado. 8 encontros semanais abordando: construção do lar, comunicação, finanças, intimidade segundo a Torá e as 7 Leis de Noach. Ministrado por casal rabínico com 20 anos de experiência.', category: 'Educação & Cursos',
    location: 'Online (Zoom)', contact_email: 'cursonoivos@kesher.com', rabbi_name: 'Rav Yosef e Rabbanit Sara',
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(), is_featured: true, price: 'R$ 480 (casal)', rating: 5.0, views: 567,
    image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=600&h=400&fit=crop'
  },
  {
    id: '5', title: 'Judaica Lev — Presentes', description: 'Loja especializada em artigos judaicos: mezuzot, chanukiot, kippot personalizadas, ketubbot artísticas, talit e muito mais. Entrega para todo o Brasil. Desconto especial para casais Kesher!', category: 'Presentes & Judaica',
    location: 'Curitiba, PR', contact_phone: '(41) 99666-7890', external_link: 'https://judaicalev.com.br',
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(), price: 'Diversos', rating: 4.6, views: 98,
    image_url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=600&h=400&fit=crop'
  },
  {
    id: '6', title: 'Assessoria Jurídica Familiar', description: 'Escritório especializado em direito de família com sensibilidade para a comunidade judaica. Contratos pré-nupciais, planejamento patrimonial, assessoria para conversão de documentos internacionais.', category: 'Serviços Profissionais',
    location: 'São Paulo, SP', contact_phone: '(11) 3333-4444', contact_email: 'familia@advocacia.com.br',
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(), price: 'Consulta: R$ 300', rating: 4.5, views: 76
  },
  {
    id: '7', title: 'Espaço para Eventos — Salão Bereshit', description: 'Salão de festas com capacidade para 300 convidados. Cozinha industrial kosher, estacionamento, acessibilidade completa. Localização privilegiada na zona sul. Ideal para casamentos, bar/bat mitzvá e eventos comunitários.', category: 'Eventos & Celebrações',
    location: 'São Paulo, SP', contact_phone: '(11) 2222-5555',
    created_at: new Date(Date.now() - 8 * 86400000).toISOString(), is_featured: false, price: 'A partir de R$ 8.000', rating: 4.4, views: 134,
    image_url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&h=400&fit=crop'
  },
  {
    id: '8', title: 'Nutricionista Kosher — Dra. Miriam', description: 'Acompanhamento nutricional personalizado respeitando as leis de kashrut. Planos alimentares para noivos, gestantes e famílias. Atendimento presencial e online.', category: 'Saúde & Bem-estar',
    location: 'Belo Horizonte, MG', contact_email: 'dra.miriam@nutrikosher.com.br', contact_whatsapp: '5531988887777',
    created_at: new Date(Date.now() - 12 * 86400000).toISOString(), price: 'Consulta: R$ 250', rating: 4.8, views: 145
  },
];

export default function AdvertisementsPage() {
  const supabase = createClient();
  const [advertisements, setAdvertisements] = useState<Advertisement[]>(TEST_MODE ? MOCK_ADVERTISEMENTS : []);
  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories] = useState<string[]>(Object.keys(CATEGORY_ICONS));
  const [loading, setLoading] = useState(!TEST_MODE);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);
  const [savedAds, setSavedAds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (TEST_MODE) return;
    loadAdvertisements();
  }, [filter]);

  const loadAdvertisements = async () => {
    try {
      let query = supabase
        .from('advertisements')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false });
      if (filter !== 'all') query = query.eq('category', filter);
      const { data } = await query;
      setAdvertisements(data || []);
    } catch (err) {
      console.error('Erro ao carregar anúncios:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = advertisements.filter(ad => {
    const matchesSearch = !searchTerm || ad.title.toLowerCase().includes(searchTerm.toLowerCase()) || ad.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filter === 'all' || ad.category === filter;
    return matchesSearch && matchesCategory;
  });

  const featured = filtered.filter(ad => ad.is_featured);
  const regular = filtered.filter(ad => !ad.is_featured);

  const toggleSave = (id: string) => {
    setSavedAds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4"><div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div><div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>
          <p className="text-gray-600">Carregando anúncios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search + Stats */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Buscar anúncios..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200" />
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 px-2">
              <span className="flex items-center gap-1"><Tag size={14} />{filtered.length} anúncios</span>
              <span className="flex items-center gap-1"><Star size={14} className="text-amber-500" />{featured.length} destaques</span>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-6 overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-max">
            <button onClick={() => setFilter('all')}
              className={`px-4 py-2.5 rounded-xl transition-all text-sm font-medium whitespace-nowrap ${filter === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'}`}>
              <span className="flex items-center gap-2"><Sparkles size={16} />Todos</span>
            </button>
            {categories.map(cat => {
              const Icon = CATEGORY_ICONS[cat] || Tag;
              return (
                <button key={cat} onClick={() => setFilter(cat)}
                  className={`px-4 py-2.5 rounded-xl transition-all text-sm font-medium whitespace-nowrap ${filter === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'}`}>
                  <span className="flex items-center gap-2"><Icon size={16} />{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Ads */}
        {featured.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />Anúncios em Destaque
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {featured.map(ad => (
                <div key={ad.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-amber-200 hover:border-amber-400 transition-all group cursor-pointer" onClick={() => setSelectedAd(ad)}>
                  <div className="relative">
                    {ad.image_url ? (
                      <div className="aspect-[2/1] bg-gray-200"><img src={ad.image_url} alt={ad.title} className="w-full h-full object-cover" /></div>
                    ) : (
                      <div className="aspect-[2/1] bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                        {(() => { const Icon = CATEGORY_ICONS[ad.category] || Tag; return <Icon className="w-16 h-16 text-amber-400" />; })()}
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-amber-500 text-white rounded-full text-xs font-bold">
                      <Star size={12} fill="white" />Destaque
                    </div>
                    {ad.rating && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 bg-white/90 rounded-full text-xs font-bold text-gray-800">
                        <Star size={12} className="text-amber-500" fill="#f59e0b" />{ad.rating}
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      {(() => { const Icon = CATEGORY_ICONS[ad.category] || Tag; return <Icon className="w-4 h-4 text-blue-600" />; })()}
                      <span className="text-xs text-blue-600 font-semibold">{ad.category}</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition">{ad.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{ad.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        {ad.location && <span className="flex items-center gap-1"><MapPin size={12} />{ad.location}</span>}
                        {ad.views && <span className="flex items-center gap-1"><Eye size={12} />{ad.views}</span>}
                      </div>
                      {ad.price && <span className="text-sm font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-lg">{ad.price}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regular Ads Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Nenhum anúncio encontrado</h2>
            <p className="text-gray-600 mb-4">Tente ajustar sua busca ou filtros.</p>
            <button onClick={() => { setFilter('all'); setSearchTerm(''); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm">Limpar filtros</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(featured.length > 0 ? regular : filtered).map(ad => (
              <div key={ad.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group cursor-pointer" onClick={() => setSelectedAd(ad)}>
                {ad.image_url ? (
                  <div className="aspect-video bg-gray-200"><img src={ad.image_url} alt={ad.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /></div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
                    {(() => { const Icon = CATEGORY_ICONS[ad.category] || Tag; return <Icon className="w-12 h-12 text-gray-300" />; })()}
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {(() => { const Icon = CATEGORY_ICONS[ad.category] || Tag; return <Icon className="w-3.5 h-3.5 text-blue-600" />; })()}
                      <span className="text-xs text-blue-600 font-semibold">{ad.category}</span>
                    </div>
                    {ad.rating && (
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        <Star size={12} className="text-amber-500" fill="#f59e0b" />{ad.rating}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition">{ad.title}</h3>
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{ad.description}</p>
                  {ad.location && <div className="flex items-center gap-1 text-xs text-gray-500 mb-2"><MapPin size={12} />{ad.location}</div>}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    {ad.price ? <span className="text-sm font-semibold text-green-700">{ad.price}</span> : <span />}
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar size={12} />{new Date(ad.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-10 bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 text-white">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-xl font-bold mb-1">Anuncie na Comunidade Kesher</h3>
              <p className="text-blue-100 text-sm">Todos os anúncios são supervisionados e seguem nossos valores éticos. Alcance famílias e casais da comunidade Bnei Noach em todo o Brasil.</p>
            </div>
            <button onClick={() => setShowCreateForm(true)} className="px-6 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition whitespace-nowrap">
              Criar Anúncio
            </button>
          </div>
        </div>
      </div>

      {/* Ad Detail Modal */}
      {selectedAd && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setSelectedAd(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {selectedAd.image_url && (
              <div className="aspect-video bg-gray-200 relative">
                <img src={selectedAd.image_url} alt={selectedAd.title} className="w-full h-full object-cover rounded-t-2xl" />
                <button onClick={() => setSelectedAd(null)} className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition"><X size={18} /></button>
              </div>
            )}
            <div className="p-6">
              {!selectedAd.image_url && (
                <div className="flex justify-end mb-2"><button onClick={() => setSelectedAd(null)} className="p-1 hover:bg-gray-100 rounded-full"><X size={20} /></button></div>
              )}
              <div className="flex items-center gap-2 mb-3">
                {(() => { const Icon = CATEGORY_ICONS[selectedAd.category] || Tag; return <Icon className="w-5 h-5 text-blue-600" />; })()}
                <span className="text-sm text-blue-600 font-semibold">{selectedAd.category}</span>
                {selectedAd.is_featured && <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold"><Star size={10} fill="#b45309" />Destaque</span>}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedAd.title}</h2>
              <p className="text-gray-600 leading-relaxed mb-4">{selectedAd.description}</p>

              {selectedAd.price && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4">
                  <span className="text-lg font-bold text-green-700">{selectedAd.price}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                {selectedAd.location && <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-sm"><MapPin size={16} className="text-gray-400" /><span>{selectedAd.location}</span></div>}
                {selectedAd.rabbi_name && <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-xl text-sm"><BookOpen size={16} className="text-purple-500" /><span>{selectedAd.rabbi_name}</span></div>}
                {selectedAd.rating && <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl text-sm"><Star size={16} className="text-amber-500" fill="#f59e0b" /><span>{selectedAd.rating} — Avaliação</span></div>}
                {selectedAd.views && <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl text-sm"><Eye size={16} className="text-blue-500" /><span>{selectedAd.views} visualizações</span></div>}
              </div>

              {/* Contact Info */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-semibold text-gray-800 mb-3">Contato</h4>
                <div className="space-y-2">
                  {selectedAd.contact_phone && (
                    <a href={'tel:' + selectedAd.contact_phone} className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition text-sm">
                      <Phone size={16} className="text-green-600" /><span>{selectedAd.contact_phone}</span>
                    </a>
                  )}
                  {selectedAd.contact_email && (
                    <a href={'mailto:' + selectedAd.contact_email} className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition text-sm">
                      <Mail size={16} className="text-blue-600" /><span>{selectedAd.contact_email}</span>
                    </a>
                  )}
                  {selectedAd.contact_whatsapp && (
                    <a href={'https://wa.me/' + selectedAd.contact_whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-xl transition text-sm">
                      <MessageCircle size={16} className="text-green-600" /><span>WhatsApp</span>
                    </a>
                  )}
                  {selectedAd.external_link && (
                    <a href={selectedAd.external_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition text-sm">
                      <Globe size={16} className="text-blue-600" /><span>Visitar Site</span><ExternalLink size={14} className="ml-auto text-gray-400" />
                    </a>
                  )}
                  {selectedAd.contact_info && (
                    <div className="p-3 bg-gray-50 rounded-xl text-sm text-gray-700">{selectedAd.contact_info}</div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button onClick={() => toggleSave(selectedAd.id)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition ${savedAds.has(selectedAd.id) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  <Bookmark size={16} fill={savedAds.has(selectedAd.id) ? 'currentColor' : 'none'} />{savedAds.has(selectedAd.id) ? 'Salvo' : 'Salvar'}
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium text-sm transition">
                  <Share2 size={16} />Compartilhar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Ad Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowCreateForm(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-xl font-bold text-gray-800">Criar Anúncio</h3>
              <button onClick={() => setShowCreateForm(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="Ex: Buffet Kosher para eventos" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
                <textarea className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" rows={4} placeholder="Descreva seu serviço ou produto..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço</label>
                  <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="Ex: R$ 150/pessoa" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Localização</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="Ex: São Paulo, SP" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input type="tel" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="(11) 99999-9999" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                  <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="contato@email.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="5511999999999" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link externo (site)</label>
                <input type="url" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="https://..." />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                <strong>Nota:</strong> Todos os anúncios passam por aprovação antes de serem publicados.
              </div>
            </div>
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
              <button onClick={() => setShowCreateForm(false)} className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition">Cancelar</button>
              <button className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-medium">Enviar para Aprovação</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}