"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import {
  Heart, MessageCircle, Share2, MoreHorizontal, Send,
  ThumbsUp, Image, Video, X, User,
  Calendar
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Post {
  id: string;
  author_id: string;
  author_name: string;
  author_photo: string;
  content: string;
  media_url?: string;
  media_type?: 'image' | 'video';
  created_at: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  liked_by_user: boolean;
}

interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_photo: string;
  content: string;
  created_at: string;
}

// Mock data para teste
const MOCK_POSTS: Post[] = [
  {
    id: '1',
    author_id: 'user1',
    author_name: 'Sarah Cohen',
    author_photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    content: 'Baruch Hashem! Hoje foi um dia maravilhoso no estudo de Torá. Aprendemos sobre compaixão e bondade. Que todos tenham um Shabat Shalom! 🕯️✨',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    likes_count: 24,
    comments_count: 5,
    shares_count: 2,
    liked_by_user: false,
  },
  {
    id: '2',
    author_id: 'user2',
    author_name: 'David Levy',
    author_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    content: 'Encontro de Shabat neste sábado! Quem quiser participar, estamos organizando na sinagoga. Será uma noite especial de conexão e espiritualidade.',
    media_url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600',
    media_type: 'image',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    likes_count: 45,
    comments_count: 12,
    shares_count: 8,
    liked_by_user: true,
  },
  {
    id: '3',
    author_id: 'user3',
    author_name: 'Rachel Goldberg',
    author_photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    content: 'Acabei de experimentar uma receita incrível de challah com mel e canela! Perfeita para o Shabat. Quem quiser a receita, é só pedir nos comentários! 🍞✨',
    media_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
    media_type: 'image',
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    likes_count: 67,
    comments_count: 23,
    shares_count: 15,
    liked_by_user: false,
  },
  {
    id: '4',
    author_id: 'user4',
    author_name: 'Moshe Bergman',
    author_photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    content: 'Reflexão do dia: "Não é sobre encontrar a pessoa perfeita, é sobre aprender a ver uma pessoa imperfeita perfeitamente." — O caminho do shidduch nos ensina paciência e fé. 🙏',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    likes_count: 89,
    comments_count: 17,
    shares_count: 31,
    liked_by_user: false,
  },
  {
    id: '5',
    author_id: 'user5',
    author_name: 'Ana Silva',
    author_photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    content: 'Ontem participei do shiur sobre Shalom Bait e foi transformador! O Rav falou sobre como a comunicação é a base de todo relacionamento saudável. Recomendo muito o conteúdo na aba "Palavra do Rav" aqui no Kesher! 📖',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    likes_count: 34,
    comments_count: 8,
    shares_count: 5,
    liked_by_user: true,
  },
  {
    id: '6',
    author_id: 'user6',
    author_name: 'Yosef Azulay',
    author_photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    content: 'Mazal Tov! 🎉 Mais um casal se conheceu aqui no Kesher e estão noivos! A história deles é linda — se conheceram através do nosso sistema de matches e a primeira conversa durou 3 horas! Que HaShem abençoe essa união!',
    created_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    likes_count: 156,
    comments_count: 42,
    shares_count: 28,
    liked_by_user: false,
  },
];

export default function SocialFeedPage() {
  const supabase = createClient();
  const router = useRouter();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>(TEST_MODE ? MOCK_POSTS : []);
  const [loading, setLoading] = useState(!TEST_MODE);
  const [newPostContent, setNewPostContent] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (TEST_MODE) return;
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('social_posts')
        .select(`
          *,
          author:profiles!author_id (
            display_name,
            photo_url
          ),
          likes:post_likes(count),
          comments:post_comments(count),
          user_like:post_likes!author_id(user_id)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      const formattedPosts: Post[] = (data || []).map((post: any) => ({
        id: post.id,
        author_id: post.author_id,
        author_name: post.author?.display_name || 'Usuário',
        author_photo: post.author?.photo_url || '',
        content: post.content,
        media_url: post.media_url,
        media_type: post.media_type,
        created_at: post.created_at,
        likes_count: post.likes?.[0]?.count || 0,
        comments_count: post.comments?.[0]?.count || 0,
        shares_count: post.shares_count || 0,
        liked_by_user: post.user_like?.length > 0,
      }));

      setPosts(formattedPosts);
    } catch (err) {
      console.error('Erro ao carregar posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim() || !user) return;

    if (TEST_MODE) {
      const newPost: Post = {
        id: `post-${Date.now()}`,
        author_id: user.id,
        author_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Você',
        author_photo: '',
        content: newPostContent,
        created_at: new Date().toISOString(),
        likes_count: 0,
        comments_count: 0,
        shares_count: 0,
        liked_by_user: false,
      };
      setPosts(prev => [newPost, ...prev]);
      setNewPostContent('');
      setShowNewPost(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('social_posts')
        .insert({
          author_id: user.id,
          content: newPostContent,
        })
        .select()
        .single();

      if (error) throw error;

      await loadPosts();
      setNewPostContent('');
      setShowNewPost(false);
    } catch (err) {
      console.error('Erro ao criar post:', err);
    }
  };

  const handleLike = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    // Atualizar UI otimisticamente
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          liked_by_user: !p.liked_by_user,
          likes_count: p.liked_by_user ? p.likes_count - 1 : p.likes_count + 1,
        };
      }
      return p;
    }));

    if (!TEST_MODE) {
      try {
        if (post.liked_by_user) {
          // Remove like
          await supabase
            .from('post_likes')
            .delete()
            .eq('post_id', postId)
            .eq('user_id', user?.id ?? '');
        } else {
          if (!user) return;
          // Adiciona like
          await supabase
            .from('post_likes')
            .insert({
              post_id: postId,
              user_id: user.id,
            });
        }
      } catch (err) {
        console.error('Erro ao dar like:', err);
      }
    }
  };

  const loadComments = async (postId: string) => {
    if (TEST_MODE) {
      setComments({
        ...comments,
        [postId]: [
          {
            id: '1',
            post_id: postId,
            author_id: 'user3',
            author_name: 'Rachel Goldberg',
            author_photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
            content: 'Que lindo! Shabat Shalom para você também! 🙏',
            created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          },
        ],
      });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('post_comments')
        .select(`
          *,
          author:profiles!author_id (
            display_name,
            photo_url
          )
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedComments: Comment[] = (data || []).map((comment: any) => ({
        id: comment.id,
        post_id: comment.post_id,
        author_id: comment.author_id,
        author_name: comment.author?.display_name || 'Usuário',
        author_photo: comment.author?.photo_url || '',
        content: comment.content,
        created_at: comment.created_at,
      }));

      setComments({ ...comments, [postId]: formattedComments });
    } catch (err) {
      console.error('Erro ao carregar comentários:', err);
    }
  };

  const handleComment = (postId: string) => {
    setSelectedPost(selectedPost === postId ? null : postId);
    if (selectedPost !== postId && !comments[postId]) {
      loadComments(postId);
    }
  };

  const handleSendComment = async (postId: string) => {
    if (!newComment.trim()) return;

    const commentContent = newComment.trim();

    if (TEST_MODE) {
      const newCommentObj: Comment = {
        id: `comment-${Date.now()}`,
        post_id: postId,
        author_id: user?.id || 'test',
        author_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Você',
        author_photo: '',
        content: commentContent,
        created_at: new Date().toISOString(),
      };
      setComments(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newCommentObj],
      }));
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments_count: p.comments_count + 1 } : p
      ));
      setNewComment('');
      return;
    }

    try {
      if (!user) return;
      await supabase
        .from('post_comments')
        .insert({
          post_id: postId,
          author_id: user.id,
          content: commentContent,
        });

      await loadComments(postId);
    } catch (err) {
      console.error('Erro ao comentar:', err);
    }

    setNewComment('');
  };

  const formatTime = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: ptBR,
    });
  };

  return (
    <div className="min-h-full bg-gray-100">
      {/* Main Content */}
      <div className="max-w-2xl mx-auto py-6 px-4">
        {/* Create Post Card */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
              <User className="w-6 h-6 text-gray-600" />
            </div>
            <button
              onClick={() => setShowNewPost(true)}
              className="flex-1 bg-gray-100 hover:bg-gray-200 rounded-full px-4 py-2 text-left text-gray-500 transition"
            >
              No que você está pensando?
            </button>
          </div>

          <div className="flex items-center justify-around pt-3 border-t border-gray-200">
            <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition text-gray-600">
              <Video className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium hidden sm:inline">Vídeo</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition text-gray-600">
              <Image className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium hidden sm:inline">Foto</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition text-gray-600">
              <Calendar className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium hidden sm:inline">Evento</span>
            </button>
          </div>
        </div>

        {/* New Post Modal */}
        {showNewPost && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-lg">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-semibold">Criar publicação</h3>
                <button
                  onClick={() => setShowNewPost(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-semibold">{user?.email?.split('@')[0] || 'Você'}</p>
                  </div>
                </div>

                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="No que você está pensando?"
                  className="w-full border-none outline-none resize-none text-lg"
                  rows={5}
                  autoFocus
                />
              </div>

              <div className="p-4 border-t">
                <button
                  onClick={handleCreatePost}
                  disabled={!newPostContent.trim()}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Publicar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Posts Feed */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando feed...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg shadow-sm">
                {/* Post Header */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.author_photo || 'https://via.placeholder.com/40'}
                      alt={post.author_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{post.author_name}</p>
                      <p className="text-xs text-gray-500">{formatTime(post.created_at)}</p>
                    </div>
                  </div>
                  <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Post Content */}
                <div className="px-4 pb-3">
                  <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Post Media */}
                {post.media_url && (
                  <div className="w-full">
                    {post.media_type === 'image' ? (
                      <img
                        src={post.media_url}
                        alt="Post media"
                        className="w-full object-cover max-h-96"
                      />
                    ) : (
                      <video
                        src={post.media_url}
                        controls
                        className="w-full max-h-96"
                      />
                    )}
                  </div>
                )}

                {/* Stats */}
                <div className="px-4 py-2 text-sm text-gray-500 flex items-center justify-between">
                  <span>{post.likes_count} curtidas</span>
                  <div className="flex gap-3">
                    <span>{post.comments_count} comentários</span>
                    <span>{post.shares_count} compartilhamentos</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="border-t border-gray-200 px-4 py-1 flex items-center justify-around">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                      post.liked_by_user
                        ? 'text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <ThumbsUp className={`w-5 h-5 ${post.liked_by_user ? 'fill-current' : ''}`} />
                    <span className="text-sm font-medium">Curtir</span>
                  </button>

                  <button
                    onClick={() => handleComment(post.id)}
                    className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">Comentar</span>
                  </button>

                  <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition text-gray-600">
                    <Share2 className="w-5 h-5" />
                    <span className="text-sm font-medium">Compartilhar</span>
                  </button>
                </div>

                {/* Comments Section */}
                {selectedPost === post.id && (
                  <div className="border-t border-gray-200 px-4 py-3">
                    {/* Comments List */}
                    <div className="space-y-3 mb-3">
                      {comments[post.id]?.map((comment) => (
                        <div key={comment.id} className="flex gap-2">
                          <img
                            src={comment.author_photo || 'https://via.placeholder.com/32'}
                            alt={comment.author_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="bg-gray-100 rounded-2xl px-3 py-2">
                              <p className="font-semibold text-sm">{comment.author_name}</p>
                              <p className="text-gray-800 text-sm">{comment.content}</p>
                            </div>
                            <div className="flex gap-3 px-3 mt-1">
                              <button className="text-xs font-semibold text-gray-500 hover:underline">
                                Curtir
                              </button>
                              <button className="text-xs font-semibold text-gray-500 hover:underline">
                                Responder
                              </button>
                              <span className="text-xs text-gray-500">{formatTime(comment.created_at)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* New Comment Input */}
                    <div className="flex gap-2">
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
                        <input
                          type="text"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Escreva um comentário..."
                          className="flex-1 bg-transparent border-none outline-none text-sm"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendComment(post.id);
                            }
                          }}
                        />
                        <button
                          onClick={() => handleSendComment(post.id)}
                          disabled={!newComment.trim()}
                          className="text-blue-600 disabled:text-gray-400"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
