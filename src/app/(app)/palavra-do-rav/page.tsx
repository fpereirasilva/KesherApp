"use client";

﻿import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import {
  Home, Video, Mic, FileText, Play, Pause, Square, Circle,
  ExternalLink, Calendar, Clock, Search, Filter, X, Upload,
  Youtube, Radio, BookOpen, Heart, Share2, Eye, ChevronDown,
  Star, User, Volume2, Tv, Plus, StopCircle, Download, Trash2,
  RefreshCw, Camera
} from 'lucide-react';
import { TEST_MODE } from '@/contexts/AuthContext';

type ContentType = 'all' | 'video' | 'audio' | 'text';
type Category = 'all' | 'shidduchim' | 'tora' | 'familia' | 'halacha' | 'mussar' | 'shiurim';

interface PalavraContent {
  id: string;
  title: string;
  content_type: 'video' | 'audio' | 'text';
  content_url?: string;
  youtube_id?: string;
  text_content?: string;
  description: string;
  rabbi_name: string;
  published_at: string;
  duration?: string;
  category: string;
  views?: number;
  likes?: number;
  is_live?: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Todos',
  shidduchim: 'Shidduchim',
  tora: 'Torá & Halachá',
  familia: 'Família Judaica',
  halacha: 'Halachá Prática',
  mussar: 'Mussar',
  shiurim: 'Shiurim',
};

const CATEGORY_ICONS: Record<string, any> = {
  shidduchim: Heart,
  tora: BookOpen,
  familia: Home,
  halacha: Star,
  mussar: User,
  shiurim: Tv,
};

const MOCK_CONTENT: PalavraContent[] = [
  {
    id: '1', title: 'Encontrando Seu Bashert — Guia para Shidduchim', content_type: 'video',
    youtube_id: 'dQw4w9WgXcQ', description: 'O Rav explica os princípios da Torá sobre como encontrar o cônjuge ideal. Abordando as middot essenciais, a importância da compatibilidade espiritual e como se preparar emocionalmente para o casamento.',
    rabbi_name: 'Rav Yosef Azulay', published_at: new Date(Date.now() - 2 * 86400000).toISOString(), duration: '45:20', category: 'shidduchim', views: 1243, likes: 89
  },
  {
    id: '2', title: 'As 7 Leis de Noach e o Casamento', content_type: 'video',
    youtube_id: 'jNQXAC9IVRw', description: 'Como as Sete Leis de Noach se aplicam à vida conjugal. A importância da fidelidade, do respeito mútuo e da construção de um lar baseado em valores universais da Torá.',
    rabbi_name: 'Rav David Weitman', published_at: new Date(Date.now() - 5 * 86400000).toISOString(), duration: '32:15', category: 'tora', views: 987, likes: 124
  },
  {
    id: '3', title: 'Shalom Bait — Paz no Lar', content_type: 'audio',
    content_url: '/audio/shalom-bait.mp3', description: 'Aula sobre como manter a harmonia no lar judaico, técnicas de comunicação, resolução de conflitos e a importância do respeito mútuo entre os cônjuges.',
    rabbi_name: 'Rav Moshe Bergman', published_at: new Date(Date.now() - 8 * 86400000).toISOString(), duration: '28:45', category: 'familia', views: 654, likes: 43
  },
  {
    id: '4', title: 'Preparação Espiritual para o Casamento', content_type: 'text',
    text_content: `# Preparação Espiritual para o Casamento\n\nO casamento judaico é muito mais do que uma celebração — é a construção de um Bayit Ne\'eman b\'Israel, uma casa fiel em Israel.\n\n## Os Três Pilares\n\n1. **Chesed (Bondade):** Praticar atos de bondade diários com o cônjuge\n2. **Emet (Verdade):** Comunicação honesta e transparente\n3. **Shalom (Paz):** Buscar a harmonia acima de estar certo\n\n## Middot para Desenvolver\n\n- **Savlanut (Paciência):** Aceitar que o crescimento leva tempo\n- **Hakarat HaTov (Gratidão):** Agradecer diariamente pelo cônjuge\n- **Anavá (Humildade):** Colocar o outro antes de si mesmo\n\n## Oração\n\nReze diariamente pedindo a HaShem que guie seus passos no caminho do shidduch. A Tefilá (oração) tem o poder de abrir portões celestiais.`,
    description: 'Artigo completo sobre como se preparar espiritualmente para encontrar e construir um relacionamento duradouro segundo os ensinamentos da Torá.',
    rabbi_name: 'Rav Shlomo Pereira', published_at: new Date(Date.now() - 12 * 86400000).toISOString(), category: 'mussar', views: 432, likes: 67
  },
  {
    id: '5', title: 'Leis Práticas do Shabat para Casais', content_type: 'video',
    youtube_id: '9bZkp7q19f0', description: 'Aula prática sobre as leis do Shabat aplicadas ao dia-a-dia do casal. Como preparar o Shabat juntos, as brachot, a refeição festiva e a atmosfera espiritual.',
    rabbi_name: 'Rav Eliyahu Mendes', published_at: new Date(Date.now() - 15 * 86400000).toISOString(), duration: '55:10', category: 'halacha', views: 1567, likes: 203
  },
  {
    id: '6', title: 'Construindo uma Família Segundo a Torá', content_type: 'audio',
    content_url: '/audio/familia-tora.mp3', description: 'Shiur sobre educação dos filhos, transmissão de valores e a importância de criar um ambiente de Torá e mitzvot no lar. Tópicos incluem chinuch, exemplos pessoais e rotina espiritual.',
    rabbi_name: 'Rav Yosef Azulay', published_at: new Date(Date.now() - 20 * 86400000).toISOString(), duration: '38:30', category: 'familia', views: 876, likes: 91
  },
  {
    id: '7', title: 'Tikun HaMiddot — Corrigindo o Caráter', content_type: 'text',
    text_content: `# Tikun HaMiddot\n\nO trabalho de aperfeiçoamento do caráter é fundamental para quem busca um shidduch.\n\n## Por Que é Importante?\n\nO Rambam ensina que as middot (traços de caráter) são a base de toda a vida espiritual. Sem middot tovot (bons traços), mesmo o maior talmid chacham não consegue construir um lar em paz.\n\n## Middot para Trabalhar\n\n- **Raiva:** Aprenda a controlar impulsos. Conte até 10.\n- **Orgulho:** Pratique a humildade genuína.\n- **Ciúme:** Transforme em admiração e inspiração.\n- **Preguiça:** Estabeleça rotinas e metas claras.\n\n## Exercício Diário\n\nEscolha UMA middá por semana para focar. Anote seus progressos. Peça feedback de pessoas próximas.`,
    description: 'Guia prático baseado nos ensinamentos de Mussar para trabalhar o aperfeiçoamento do caráter como preparação para o casamento.',
    rabbi_name: 'Rav Moshe Bergman', published_at: new Date(Date.now() - 25 * 86400000).toISOString(), category: 'mussar', views: 345, likes: 52
  },
  {
    id: '8', title: 'Shiur Semanal — Parashat HaShavua e Relacionamentos', content_type: 'video',
    youtube_id: 'ZZ5LpwO-An4', description: 'Análise semanal da parashá com foco em lições sobre relacionamentos, casamento e família extraídas diretamente do texto da Torá.',
    rabbi_name: 'Rav David Weitman', published_at: new Date(Date.now() - 1 * 86400000).toISOString(), duration: '42:00', category: 'shiurim', views: 2134, likes: 312, is_live: false
  }
];

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const match = url.match(p);
    if (match) return match[1];
  }
  return null;
}

export default function PalavraDoRavPage() {
  const router = useRouter();
  const [contents] = useState<PalavraContent[]>(MOCK_CONTENT);
  const [typeFilter, setTypeFilter] = useState<ContentType>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContent, setSelectedContent] = useState<PalavraContent | null>(null);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubePreview, setYoutubePreview] = useState<string | null>(null);

  // Video Recording state
  const [showRecorder, setShowRecorder] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const filtered = contents.filter(c => {
    const matchType = typeFilter === 'all' || c.content_type === typeFilter;
    const matchCategory = categoryFilter === 'all' || c.category === categoryFilter;
    const matchSearch = !searchTerm || c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase()) || c.rabbi_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchCategory && matchSearch;
  });

  // YouTube URL preview
  useEffect(() => {
    if (youtubeUrl) {
      const id = extractYouTubeId(youtubeUrl);
      setYoutubePreview(id);
    } else {
      setYoutubePreview(null);
    }
  }, [youtubeUrl]);

  // Camera functions
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
    } catch (err: any) {
      setCameraError('Não foi possível acessar a câmera. Verifique as permissões.');
      console.error('Camera error:', err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current) { videoRef.current.srcObject = null; }
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mr = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp9,opus' });
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      setRecordedUrl(URL.createObjectURL(blob));
      stopCamera();
    };
    mr.start(1000);
    mediaRecorderRef.current = mr;
    setIsRecording(true);
    setRecordingTime(0);
    timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
  }, [stopCamera]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const openRecorder = useCallback(() => {
    setShowRecorder(true);
    setRecordedBlob(null);
    setRecordedUrl(null);
    setRecordingTime(0);
    setTimeout(startCamera, 300);
  }, [startCamera]);

  const closeRecorder = useCallback(() => {
    stopRecording();
    stopCamera();
    setShowRecorder(false);
    setRecordedBlob(null);
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
  }, [stopRecording, stopCamera, recordedUrl]);

  const downloadRecording = useCallback(() => {
    if (!recordedBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(recordedBlob);
    a.download = `gravacao-rav-${Date.now()}.webm`;
    a.click();
  }, [recordedBlob]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const typeIcons = { all: Filter, video: Video, audio: Mic, text: FileText };
  const typeLabels = { all: 'Todos', video: 'Vídeos', audio: 'Áudios', text: 'Textos' };

  return (
    <div className="min-h-full bg-gradient-to-b from-purple-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Live Banner */}
        <div className="bg-gradient-to-r from-red-600 to-red-500 rounded-2xl p-4 mb-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse"><Radio className="w-6 h-6" /></div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1"><span className="px-2 py-0.5 bg-white text-red-600 text-xs font-bold rounded-full">AO VIVO</span><h3 className="font-bold">Shiur em Breve</h3></div>
              <p className="text-red-100 text-sm">Próximo shiur ao vivo será anunciado em breve. Fique atento!</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Buscar shiurim, vídeos, artigos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-200" />
          </div>
        </div>

        {/* Type Filters */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {(Object.keys(typeLabels) as ContentType[]).map(t => {
            const Icon = typeIcons[t];
            return (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap flex items-center gap-2 transition-all ${typeFilter === t ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'}`}>
                <Icon size={16} />{typeLabels[t]}
              </button>
            );
          })}
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(Object.keys(CATEGORY_LABELS) as Category[]).map(cat => {
            const Icon = CATEGORY_ICONS[cat] || Star;
            return (
              <button key={cat} onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all ${categoryFilter === cat ? 'bg-purple-100 text-purple-700 border border-purple-300' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
                <Icon size={14} />{CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        {/* Content Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Nenhum conteúdo encontrado</h2>
            <p className="text-gray-500 text-sm">Tente ajustar seus filtros de busca.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(item => (
              <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group cursor-pointer" onClick={() => setSelectedContent(item)}>
                {/* Thumbnail */}
                {item.content_type === 'video' && item.youtube_id ? (
                  <div className="aspect-video bg-gray-900 relative">
                    <img src={`https://img.youtube.com/vi/${item.youtube_id}/hqdefault.jpg`} alt={item.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition" />
                    <div className="absolute inset-0 flex items-center justify-center"><div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"><Play className="w-6 h-6 text-white ml-1" /></div></div>
                    {item.duration && <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white text-xs rounded">{item.duration}</span>}
                    {item.is_live && <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded-full animate-pulse">AO VIVO</span>}
                  </div>
                ) : item.content_type === 'audio' ? (
                  <div className="aspect-video bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center relative">
                    <div className="w-20 h-20 bg-purple-200 rounded-full flex items-center justify-center"><Volume2 className="w-10 h-10 text-purple-600" /></div>
                    {item.duration && <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-purple-900/80 text-white text-xs rounded">{item.duration}</span>}
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
                    <FileText className="w-16 h-16 text-amber-300" />
                  </div>
                )}

                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.content_type === 'video' ? 'bg-red-100 text-red-700' : item.content_type === 'audio' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                      {item.content_type === 'video' ? 'Vídeo' : item.content_type === 'audio' ? 'Áudio' : 'Texto'}
                    </span>
                    <span className="text-xs text-gray-500">{CATEGORY_LABELS[item.category as Category] || item.category}</span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-purple-600 transition">{item.title}</h3>
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center gap-1.5"><User size={12} />{item.rabbi_name}</span>
                    <div className="flex items-center gap-3">
                      {item.views && <span className="flex items-center gap-1"><Eye size={12} />{item.views.toLocaleString()}</span>}
                      {item.likes && <span className="flex items-center gap-1"><Heart size={12} />{item.likes}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Content Detail Modal */}
      {selectedContent && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setSelectedContent(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {/* YouTube Embed */}
            {selectedContent.content_type === 'video' && selectedContent.youtube_id && (
              <div className="aspect-video bg-black rounded-t-2xl overflow-hidden">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedContent.youtube_id}?autoplay=1&rel=0`}
                  title={selectedContent.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Audio Player */}
            {selectedContent.content_type === 'audio' && (
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 rounded-t-2xl text-center text-white">
                <Volume2 className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">{selectedContent.title}</h3>
                <audio controls className="w-full max-w-md mx-auto mt-4">
                  <source src={selectedContent.content_url} />
                </audio>
              </div>
            )}

            <div className="p-6">
              {selectedContent.content_type !== 'audio' && (
                <div className="flex justify-end mb-2"><button onClick={() => setSelectedContent(null)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button></div>
              )}
              {selectedContent.content_type === 'audio' && (
                <div className="flex justify-end"><button onClick={() => setSelectedContent(null)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button></div>
              )}

              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${selectedContent.content_type === 'video' ? 'bg-red-100 text-red-700' : selectedContent.content_type === 'audio' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                  {selectedContent.content_type === 'video' ? 'Vídeo' : selectedContent.content_type === 'audio' ? 'Áudio' : 'Texto'}
                </span>
                <span className="text-sm text-gray-500">{CATEGORY_LABELS[selectedContent.category as Category] || selectedContent.category}</span>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedContent.title}</h2>

              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1"><User size={14} />{selectedContent.rabbi_name}</span>
                <span className="flex items-center gap-1"><Calendar size={14} />{new Date(selectedContent.published_at).toLocaleDateString('pt-BR')}</span>
                {selectedContent.duration && <span className="flex items-center gap-1"><Clock size={14} />{selectedContent.duration}</span>}
              </div>

              <p className="text-gray-600 leading-relaxed mb-4">{selectedContent.description}</p>

              {/* Render text content as styled paragraphs */}
              {selectedContent.content_type === 'text' && selectedContent.text_content && (
                <div className="bg-gray-50 rounded-xl p-6 prose prose-sm max-w-none">
                  {selectedContent.text_content.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h2 key={i} className="text-xl font-bold text-gray-900 mt-4 mb-2">{line.slice(2)}</h2>;
                    if (line.startsWith('## ')) return <h3 key={i} className="text-lg font-semibold text-gray-800 mt-3 mb-1">{line.slice(3)}</h3>;
                    if (line.startsWith('- **')) {
                      const match = line.match(/- \*\*(.+?)\*\*:?\s*(.*)/);
                      return match ? <p key={i} className="ml-4 mb-1"><strong className="text-gray-800">{match[1]}:</strong> {match[2]}</p> : <p key={i}>{line}</p>;
                    }
                    if (line.startsWith('1. **') || line.startsWith('2. **') || line.startsWith('3. **')) {
                      const match = line.match(/\d+\.\s*\*\*(.+?)\*\*:?\s*(.*)/);
                      return match ? <p key={i} className="ml-4 mb-1"><strong className="text-gray-800">{match[1]}:</strong> {match[2]}</p> : <p key={i}>{line}</p>;
                    }
                    if (line.trim() === '') return <br key={i} />;
                    return <p key={i} className="text-gray-700 mb-1">{line}</p>;
                  })}
                </div>
              )}

              <div className="flex items-center gap-3 mt-4 pt-4 border-t">
                <button className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition text-sm font-medium"><Heart size={16} />Curtir ({selectedContent.likes || 0})</button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition text-sm font-medium"><Share2 size={16} />Compartilhar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add YouTube Video Modal */}
      {showAddVideo && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAddVideo(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b"><h3 className="text-xl font-bold text-gray-800">Adicionar Vídeo do YouTube</h3><button onClick={() => setShowAddVideo(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button></div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL do YouTube *</label>
                <input type="url" value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500" placeholder="https://www.youtube.com/watch?v=..." />
              </div>
              {youtubePreview && (
                <div className="aspect-video bg-black rounded-xl overflow-hidden">
                  <iframe src={`https://www.youtube.com/embed/${youtubePreview}`} title="Preview" className="w-full h-full" allowFullScreen />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl" placeholder="Título do shiur" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rav / Palestrante</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl" placeholder="Nome do Rav" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl">
                  {Object.entries(CATEGORY_LABELS).filter(([k]) => k !== 'all').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowAddVideo(false)} className="px-5 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition">Cancelar</button>
              <button className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition font-medium">Adicionar Vídeo</button>
            </div>
          </div>
        </div>
      )}

      {/* Video Recorder Modal */}
      {showRecorder && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={closeRecorder}>
          <div className="bg-white rounded-2xl max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Camera className="text-purple-600" /> Gravar Vídeo Ao Vivo
                {isRecording && <span className="flex items-center gap-1 text-red-600 text-sm"><Circle size={10} fill="red" className="animate-pulse" />REC {formatTime(recordingTime)}</span>}
              </h3>
              <button onClick={closeRecorder} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
            </div>
            <div className="p-6">
              {cameraError ? (
                <div className="text-center py-8">
                  <Camera className="w-16 h-16 text-red-300 mx-auto mb-4" />
                  <p className="text-red-600 font-medium mb-4">{cameraError}</p>
                  <button onClick={startCamera} className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition text-sm"><RefreshCw size={14} className="inline mr-1" /> Tentar novamente</button>
                </div>
              ) : recordedUrl ? (
                <div>
                  <video src={recordedUrl} controls className="w-full rounded-xl bg-black aspect-video mb-4" />
                  <div className="flex gap-3">
                    <button onClick={downloadRecording} className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-medium"><Download size={18} /> Baixar Gravação</button>
                    <button onClick={() => { setRecordedBlob(null); setRecordedUrl(null); startCamera(); }} className="flex-1 flex items-center justify-center gap-2 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition font-medium"><RefreshCw size={18} /> Gravar Novamente</button>
                    <button onClick={closeRecorder} className="px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition"><Trash2 size={18} /></button>
                  </div>
                </div>
              ) : (
                <div>
                  <video ref={videoRef} muted playsInline className="w-full rounded-xl bg-black aspect-video mb-4" style={{ transform: 'scaleX(-1)' }} />
                  <div className="flex justify-center gap-4">
                    {!isRecording ? (
                      <button onClick={startRecording} className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition font-bold text-lg"><Circle size={20} fill="white" /> Iniciar Gravação</button>
                    ) : (
                      <button onClick={stopRecording} className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition font-bold text-lg"><StopCircle size={20} /> Parar ({formatTime(recordingTime)})</button>
                    )}
                  </div>
                  <p className="text-center text-gray-500 text-sm mt-3">A gravação será salva localmente. Você poderá fazer upload posteriormente.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}