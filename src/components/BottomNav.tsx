"use client";

import { useRouter, usePathname } from 'next/navigation';
import { Home, Heart, MessageCircle, Search, User } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', icon: Home, label: 'Início' },
  { path: '/browse', icon: Search, label: 'Buscar' },
  { path: '/matches', icon: Heart, label: 'Matches' },
  { path: '/conversations', icon: MessageCircle, label: 'Chat' },
  { path: '/profile', icon: User, label: 'Perfil' },
];

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/feed';
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 sm:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-14 px-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                active
                  ? 'text-blue-600'
                  : 'text-gray-500 active:text-gray-700'
              }`}
            >
              <Icon
                size={22}
                className={active ? 'text-blue-600' : 'text-gray-400'}
                fill={active && item.icon === Heart ? 'currentColor' : 'none'}
              />
              <span className={`text-[10px] font-medium leading-tight ${active ? 'text-blue-600' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
