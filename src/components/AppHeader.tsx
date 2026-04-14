"use client";

import { useRouter, usePathname } from 'next/navigation';
import { Heart, Search, Shield, UserCog, User, LogOut, Bell, Settings, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin as checkIsSuperAdmin } from '@/config/superAdmins';

export function AppHeader() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<any>(TEST_MODE ? { full_name: 'Usuário de Teste', photo_url: null } : null);
  const [isAdmin, setIsAdmin] = useState(TEST_MODE);
  const [isRabbi, setIsRabbi] = useState(false);
  const [rabbiStatus, setRabbiStatus] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    if (TEST_MODE || !user) return;
    loadProfile();
    checkAdminStatus();
    checkRabbiStatus();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('profiles')
        .select('full_name, photo_url, subscription_plan')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) setProfile(data);
    } catch (err) {
      console.error('Erro ao carregar perfil no header:', err);
    }
  };

  const checkAdminStatus = async () => {
    if (!user) return;
    try {
      const { data: adminUser } = await supabase
        .from('admin_users')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();
      setIsAdmin(!!adminUser || checkIsSuperAdmin(user.email));
    } catch (err) {
      console.error('Erro ao verificar admin:', err);
    }
  };

  const checkRabbiStatus = async () => {
    if (!user) return;
    try {
      const { data: rabbiData } = await supabase
        .from('rabbis')
        .select('approval_status')
        .eq('user_id', user.id)
        .maybeSingle();
      if (rabbiData) {
        setRabbiStatus(rabbiData.approval_status);
        setIsRabbi(rabbiData.approval_status === 'approved');
      }
    } catch (err) {
      console.error('Erro ao verificar rabino:', err);
    }
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  // Page titles based on route
  const getPageTitle = () => {
    const path = pathname;
    if (path === '/dashboard' || path === '/feed') return '';
    if (path === '/matches') return 'Descobrir';
    if (path === '/conversations') return 'Conversas';
    if (path === '/browse') return 'Buscar Perfis';
    if (path === '/palavra-do-rav') return 'Palavra do Rav';
    if (path === '/announcements') return 'Comunicados';
    if (path === '/advertisements') return 'Anúncios';
    if (path === '/profile') return 'Meu Perfil';
    if (path === '/photos') return 'Minhas Fotos';
    if (path === '/settings') return 'Configurações';
    if (path === '/rabbi-application') return 'Ser Rabino';
    if (path === '/rabbi/dashboard') return 'Painel do Rabino';
    if (path === '/matchmaker') return 'Matchmaker';
    if (path.startsWith('/profile/')) return 'Perfil';
    return '';
  };

  const pageTitle = getPageTitle();

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo + Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 flex-shrink-0"
              >
                <div className="w-9 h-9 bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                  <Heart className="w-4 h-4 text-white" fill="white" />
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent hidden sm:block">
                  Kesher
                </span>
              </button>
              {pageTitle && (
                <span className="text-gray-400 hidden sm:inline">|</span>
              )}
              {pageTitle && (
                <h1 className="text-base font-semibold text-gray-700 truncate">{pageTitle}</h1>
              )}
            </div>

            {/* Search Bar - Desktop */}
            <div className="flex-1 max-w-md mx-4 hidden lg:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar no Kesher"
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              {isRabbi && (
                <button
                  onClick={() => router.push('/rabbi/dashboard')}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <UserCog size={16} />
                  <span className="hidden md:inline">Rabino</span>
                </button>
              )}
              {isAdmin && (
                <button
                  onClick={() => router.push('/admin/dashboard')}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <Shield size={16} />
                  <span className="hidden md:inline">Admin</span>
                </button>
              )}

              {/* Notifications */}
              <button
                onClick={() => router.push('/announcements')}
                className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition"
              >
                <Bell size={20} />
              </button>

              {/* Profile Avatar */}
              <button
                onClick={() => router.push('/profile')}
                className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:ring-2 hover:ring-blue-300 transition overflow-hidden flex-shrink-0"
              >
                {profile?.photo_url ? (
                  <img src={profile.photo_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User size={16} className="text-gray-600" />
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition sm:hidden"
              >
                {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Logout - Desktop */}
              <button
                onClick={handleLogout}
                className="hidden sm:flex p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition"
                title="Sair"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {showMobileMenu && (
        <div className="fixed inset-0 z-40 sm:hidden" onClick={() => setShowMobileMenu(false)}>
          <div className="absolute inset-0 bg-black/20" />
          <div
            className="absolute top-14 right-0 w-64 bg-white shadow-xl rounded-bl-xl border-l border-b border-gray-200 animate-slide-down"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                  {profile?.photo_url ? (
                    <img src={profile.photo_url} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User size={20} className="text-gray-600" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{profile?.full_name || 'Usuário'}</p>
                  <p className="text-xs text-gray-500">Ver perfil</p>
                </div>
              </div>
            </div>

            <div className="py-2">
              {isRabbi && (
                <button
                  onClick={() => { router.push('/rabbi/dashboard'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition text-left"
                >
                  <UserCog size={18} className="text-green-600" />
                  <span className="text-gray-700">Painel do Rabino</span>
                </button>
              )}
              {isAdmin && (
                <button
                  onClick={() => { router.push('/admin/dashboard'); setShowMobileMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition text-left"
                >
                  <Shield size={18} className="text-blue-600" />
                  <span className="text-gray-700">Admin</span>
                </button>
              )}
              <button
                onClick={() => { router.push('/settings'); setShowMobileMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition text-left"
              >
                <Settings size={18} className="text-gray-500" />
                <span className="text-gray-700">Configurações</span>
              </button>
              <div className="border-t border-gray-100 my-1" />
              <button
                onClick={() => { handleLogout(); setShowMobileMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition text-left"
              >
                <LogOut size={18} className="text-red-500" />
                <span className="text-red-600">Sair</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
