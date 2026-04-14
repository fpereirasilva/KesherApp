"use client";

import { ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Home, Heart, MessageCircle, Search, User, Book, Bell, Megaphone, Settings, Camera } from 'lucide-react';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';

interface AppLayoutProps {
  children: ReactNode;
}

const SIDEBAR_NAV = [
  { path: '/dashboard', icon: Home, label: 'Início' },
  { path: '/browse', icon: Search, label: 'Buscar Perfis' },
  { path: '/matches', icon: Heart, label: 'Matches' },
  { path: '/conversations', icon: MessageCircle, label: 'Conversas' },
  { path: '/profile', icon: User, label: 'Meu Perfil' },
  { path: '/photos', icon: Camera, label: 'Minhas Fotos' },
  { divider: true, label: 'Comunidade' },
  { path: '/palavra-do-rav', icon: Book, label: 'Palavra do Rav' },
  { path: '/announcements', icon: Bell, label: 'Comunicados' },
  { path: '/advertisements', icon: Megaphone, label: 'Anúncios' },
  { divider: true, label: 'Configurações' },
  { path: '/settings', icon: Settings, label: 'Configurações' },
] as const;

export function AppLayout({ children }: AppLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/feed';
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <AppHeader />
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden sm:flex flex-col w-56 lg:w-64 bg-white border-r border-gray-200 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto flex-shrink-0">
          <nav className="flex-1 py-3 px-2">
            {SIDEBAR_NAV.map((item, index) => {
              if ('divider' in item && item.divider) {
                return (
                  <div key={`divider-${index}`} className="mt-4 mb-2 px-3">
                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>
                );
              }

              if (!('path' in item) || !item.path) return null;
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon
                    size={20}
                    className={active ? 'text-blue-600' : 'text-gray-400'}
                    fill={active && item.icon === Heart ? 'currentColor' : 'none'}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-16 sm:pb-0">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
