"use client";

import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Image as ImageIcon,
  Smile,
  Send,
  ThumbsUp,
  BookOpen,
  MapPin,
  Clock,
  X,
  Camera
} from 'lucide-react';

interface Post {
  id: string;
  author: {
    name: string;
    photo_url: string | null;
    location?: string;
  };
  content: string;
  image_url?: string;
  created_at: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  type: 'text' | 'photo' | 'life_update' | 'torah_thought';
}

interface FeedSectionProps {
  showCreatePost?: boolean;
  userProfile?: {
    full_name: string;
    photo_url: string | null;
  };
  posts?: Post[];
  onCreatePost?: (content: string, type: string) => void;
  compact?: boolean;
}

// Posts mock para modo de teste
const MOCK_POSTS: Post[] = [
  {
    id: '1',
    author: { name: 'Sarah Cohen', photo_url: null, location: 'São Paulo, SP' },
    content: 'Baruch Hashem! Que essa semana seja repleta de bençãos para todos. Shabat Shalom! 🕯️✨',
    created_at: '2h',
    likes: 47,
    comments: 12,
    shares: 3,
    isLiked: false,
    type: 'text'
  },
  {
    id: '2',
    author: { name: 'David Levi', photo_url: null, location: 'Rio de Janeiro, RJ' },
    content: 'Reflexão do dia: "O amor verdadeiro não é aquele que te completa, mas aquele que te inspira a ser melhor a cada dia." - Rav Kook',
    created_at: '4h',
    likes: 89,
    comments: 23,
    shares: 15,
    isLiked: true,
    type: 'torah_thought'
  },
  {
    id: '3',
    author: { name: 'Rachel Mizrahi', photo_url: null, location: 'Belo Horizonte, MG' },
    content: 'Participando do evento de Purim da comunidade! Que alegria poder celebrar juntos. Chag Sameach! 🎭🎉',
    image_url: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600',
    created_at: '6h',
    likes: 156,
    comments: 34,
    shares: 8,
    isLiked: false,
    type: 'photo'
  },
  {
    id: '4',
    author: { name: 'Moshe Goldstein', photo_url: null, location: 'Curitiba, PR' },
    content: 'Acabei de finalizar meu curso de hebraico! Após 2 anos de estudo, finalmente consigo ler a Torá no original. Nunca é tarde para aprender! 📚',
    created_at: '1d',
    likes: 234,
    comments: 45,
    shares: 12,
    isLiked: true,
    type: 'life_update'
  },
  {
    id: '5',
    author: { name: 'Miriam Asher', photo_url: null, location: 'Porto Alegre, RS' },
    content: 'Buscando alguém que valorize família, tradição e crescimento espiritual. Se você também acredita que um relacionamento deve ser construído sobre fundamentos sólidos, vamos conversar! 💙',
    created_at: '2d',
    likes: 78,
    comments: 19,
    shares: 5,
    isLiked: false,
    type: 'text'
  }
];

export function FeedSection({
  showCreatePost = true,
  userProfile,
  posts = MOCK_POSTS,
  onCreatePost,
  compact = false
}: FeedSectionProps) {
  const [newPostContent, setNewPostContent] = useState('');
  const [showPostTypes, setShowPostTypes] = useState(false);
  const [selectedPostType, setSelectedPostType] = useState<'text' | 'photo' | 'life_update' | 'torah_thought'>('text');
  const [feedPosts, setFeedPosts] = useState<Post[]>(posts);
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const handleLike = (postId: string) => {
    setFeedPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const handleCreatePost = () => {
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      author: {
        name: userProfile?.full_name || 'Você',
        photo_url: userProfile?.photo_url || null,
        location: 'Sua localização'
      },
      content: newPostContent,
      created_at: 'Agora',
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false,
      type: selectedPostType
    };

    setFeedPosts([newPost, ...feedPosts]);
    setNewPostContent('');
    setSelectedPostType('text');

    if (onCreatePost) {
      onCreatePost(newPostContent, selectedPostType);
    }
  };

  const getPostTypeLabel = (type: string) => {
    switch (type) {
      case 'torah_thought': return 'Pensamento de Torá';
      case 'life_update': return 'Atualização de Vida';
      case 'photo': return 'Foto';
      default: return '';
    }
  };

  const getPostTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'torah_thought': return 'bg-purple-100 text-purple-700';
      case 'life_update': return 'bg-green-100 text-green-700';
      case 'photo': return 'bg-blue-100 text-blue-700';
      default: return '';
    }
  };

  return (
    <div className={`space-y-4 ${compact ? 'max-w-xl' : ''}`}>
      {/* Criar Post */}
      {showCreatePost && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex gap-3">
            {userProfile?.photo_url ? (
              <img
                src={userProfile.photo_url}
                alt={userProfile.full_name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                {userProfile?.full_name?.charAt(0) || 'U'}
              </div>
            )}
            <div className="flex-1">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="O que está em sua mente?"
                className="w-full p-3 bg-gray-50 rounded-xl border-none resize-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition text-sm"
                rows={3}
              />

              {selectedPostType !== 'text' && (
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium mt-2 ${getPostTypeBadgeColor(selectedPostType)}`}>
                  {selectedPostType === 'torah_thought' && <BookOpen size={12} />}
                  {selectedPostType === 'life_update' && <Heart size={12} />}
                  {selectedPostType === 'photo' && <Camera size={12} />}
                  {getPostTypeLabel(selectedPostType)}
                  <button onClick={() => setSelectedPostType('text')} className="ml-1 hover:opacity-70">
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex gap-1">
              <button
                onClick={() => setSelectedPostType('photo')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${selectedPostType === 'photo' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <ImageIcon size={18} />
                <span className="hidden sm:inline">Foto</span>
              </button>
              <button
                onClick={() => setSelectedPostType('life_update')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${selectedPostType === 'life_update' ? 'bg-green-100 text-green-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Heart size={18} />
                <span className="hidden sm:inline">Momento</span>
              </button>
              <button
                onClick={() => setSelectedPostType('torah_thought')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${selectedPostType === 'torah_thought' ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <BookOpen size={18} />
                <span className="hidden sm:inline">Torá</span>
              </button>
            </div>
            <button
              onClick={handleCreatePost}
              disabled={!newPostContent.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              <Send size={16} />
              Publicar
            </button>
          </div>
        </div>
      )}

      {/* Lista de Posts */}
      <div className="space-y-4">
        {feedPosts.map((post) => (
          <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header do Post */}
            <div className="p-4 pb-0">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  {post.author.photo_url ? (
                    <img
                      src={post.author.photo_url}
                      alt={post.author.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                      {post.author.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{post.author.name}</span>
                      {post.type !== 'text' && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getPostTypeBadgeColor(post.type)}`}>
                          {getPostTypeLabel(post.type)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      {post.author.location && (
                        <>
                          <MapPin size={12} />
                          <span>{post.author.location}</span>
                          <span>•</span>
                        </>
                      )}
                      <Clock size={12} />
                      <span>{post.created_at}</span>
                    </div>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition">
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>

            {/* Conteúdo do Post */}
            <div className="px-4 py-3">
              <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
            </div>

            {/* Imagem do Post (se houver) */}
            {post.image_url && (
              <div className="relative">
                <img
                  src={post.image_url}
                  alt="Post"
                  className="w-full object-cover max-h-96"
                />
              </div>
            )}

            {/* Contadores */}
            <div className="px-4 py-2 flex items-center justify-between text-sm text-gray-500 border-t border-gray-100">
              <div className="flex items-center gap-1">
                <div className="flex -space-x-1">
                  <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <ThumbsUp size={10} className="text-white" />
                  </div>
                  <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                    <Heart size={10} className="text-white" fill="white" />
                  </div>
                </div>
                <span>{post.likes}</span>
              </div>
              <div className="flex gap-4">
                <span>{post.comments} comentários</span>
                <span>{post.shares} compartilhamentos</span>
              </div>
            </div>

            {/* Ações */}
            <div className="px-2 py-1 flex items-center border-t border-gray-100">
              <button
                onClick={() => handleLike(post.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium transition ${
                  post.isLiked
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <ThumbsUp size={18} fill={post.isLiked ? 'currentColor' : 'none'} />
                <span className="text-sm">Curtir</span>
              </button>
              <button
                onClick={() => setExpandedComments(expandedComments === post.id ? null : post.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition"
              >
                <MessageCircle size={18} />
                <span className="text-sm">Comentar</span>
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">
                <Share2 size={18} />
                <span className="text-sm">Compartilhar</span>
              </button>
            </div>

            {/* Seção de Comentários */}
            {expandedComments === post.id && (
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                <div className="flex gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                    {userProfile?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Escreva um comentário..."
                      className="flex-1 px-3 py-2 bg-white rounded-full border border-gray-200 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <Smile size={20} />
                    </button>
                    <button
                      disabled={!commentText.trim()}
                      className="p-2 text-blue-600 hover:text-blue-700 disabled:opacity-50"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center py-4">
        <button className="px-6 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition">
          Carregar mais publicações
        </button>
      </div>
    </div>
  );
}
