"use client";

import { useState } from 'react';
import {
  Heart, Users, Clock, AlertTriangle, CheckCircle, Eye,
  Search, TrendingUp, UserCheck,
  Bell, FileText
} from 'lucide-react';

interface MatchmakerUser {
  id: string;
  name: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  community: string;
  photoUrl: string | null;
  registeredAt: string;
  profileComplete: boolean;
  questionnaireComplete: boolean;
  photosCount: number;
  subscriptionPlan: string;
  matchCount: number;
  lastActive: string;
}

interface MatchPair {
  id: string;
  user1: { name: string; age: number; city: string; photoUrl: string | null };
  user2: { name: string; age: number; city: string; photoUrl: string | null };
  matchDate: string;
  daysSinceMatch: number;
  status: 'active' | 'dating' | 'ended' | 'followup';
  compatibilityScore: number;
  lastMessage: string | null;
}

const MOCK_USERS: MatchmakerUser[] = [
  { id: '1', name: 'Rachel Cohen', age: 25, gender: 'female', city: 'São Paulo', state: 'SP', community: 'Ortodoxa', photoUrl: null, registeredAt: '2024-01-15', profileComplete: true, questionnaireComplete: true, photosCount: 4, subscriptionPlan: 'conexao', matchCount: 2, lastActive: '2024-01-20' },
  { id: '2', name: 'David Levi', age: 29, gender: 'male', city: 'Rio de Janeiro', state: 'RJ', community: 'Bnei Noach', photoUrl: null, registeredAt: '2024-01-12', profileComplete: true, questionnaireComplete: false, photosCount: 2, subscriptionPlan: 'shidduch', matchCount: 0, lastActive: '2024-01-19' },
  { id: '3', name: 'Miriam Santos', age: 27, gender: 'female', city: 'Curitiba', state: 'PR', community: 'Conservadora', photoUrl: null, registeredAt: '2024-01-10', profileComplete: false, questionnaireComplete: false, photosCount: 1, subscriptionPlan: 'shidduch', matchCount: 0, lastActive: '2024-01-18' },
  { id: '4', name: 'Moshe Pereira', age: 32, gender: 'male', city: 'Belo Horizonte', state: 'MG', community: 'Ortodoxa', photoUrl: null, registeredAt: '2024-01-08', profileComplete: true, questionnaireComplete: true, photosCount: 5, subscriptionPlan: 'conexao', matchCount: 3, lastActive: '2024-01-21' },
  { id: '5', name: 'Sarah Goldstein', age: 24, gender: 'female', city: 'São Paulo', state: 'SP', community: 'Lubavitch', photoUrl: null, registeredAt: '2024-01-20', profileComplete: true, questionnaireComplete: true, photosCount: 3, subscriptionPlan: 'shidduch', matchCount: 1, lastActive: '2024-01-21' },
  { id: '6', name: 'Aaron Silva', age: 35, gender: 'male', city: 'Porto Alegre', state: 'RS', community: 'Reform', photoUrl: null, registeredAt: '2023-12-01', profileComplete: true, questionnaireComplete: true, photosCount: 4, subscriptionPlan: 'conexao', matchCount: 5, lastActive: '2024-01-15' },
];

const MOCK_MATCHES: MatchPair[] = [
  { id: 'm1', user1: { name: 'Rachel Cohen', age: 25, city: 'São Paulo', photoUrl: null }, user2: { name: 'Moshe Pereira', age: 32, city: 'Belo Horizonte', photoUrl: null }, matchDate: '2024-01-15', daysSinceMatch: 6, status: 'active', compatibilityScore: 87, lastMessage: '2024-01-20' },
  { id: 'm2', user1: { name: 'Sarah Goldstein', age: 24, city: 'São Paulo', photoUrl: null }, user2: { name: 'Aaron Silva', age: 35, city: 'Porto Alegre', photoUrl: null }, matchDate: '2023-11-15', daysSinceMatch: 67, status: 'dating', compatibilityScore: 72, lastMessage: '2024-01-19' },
  { id: 'm3', user1: { name: 'Miriam Santos', age: 27, city: 'Curitiba', photoUrl: null }, user2: { name: 'David Levi', age: 29, city: 'Rio de Janeiro', photoUrl: null }, matchDate: '2023-10-01', daysSinceMatch: 112, status: 'followup', compatibilityScore: 65, lastMessage: null },
];

type MatchmakerTab = 'overview' | 'users' | 'matches' | 'followup';

export default function MatchmakerPanel() {
  const [activeTab, setActiveTab] = useState<MatchmakerTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterProfileStatus, setFilterProfileStatus] = useState('');

  const newUsers = MOCK_USERS.filter(u => {
    const daysSince = Math.floor((Date.now() - new Date(u.registeredAt).getTime()) / (1000 * 60 * 60 * 24));
    return daysSince <= 7;
  });

  const incompleteProfiles = MOCK_USERS.filter(u => !u.profileComplete || !u.questionnaireComplete || u.photosCount < 3);
  const activeMatches = MOCK_MATCHES.filter(m => m.status === 'active' || m.status === 'dating');
  const followupMatches = MOCK_MATCHES.filter(m => m.daysSinceMatch >= 90 || m.status === 'followup');

  const filteredUsers = MOCK_USERS.filter(u => {
    if (searchTerm && !u.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (filterGender && u.gender !== filterGender) return false;
    if (filterProfileStatus === 'complete' && (!u.profileComplete || !u.questionnaireComplete)) return false;
    if (filterProfileStatus === 'incomplete' && u.profileComplete && u.questionnaireComplete) return false;
    return true;
  });

  const getMatchAgeGroup = (days: number) => {
    if (days <= 30) return { label: '0-30 dias', color: 'bg-green-100 text-green-700' };
    if (days <= 90) return { label: '30-90 dias', color: 'bg-yellow-100 text-yellow-700' };
    return { label: '90+ dias', color: 'bg-red-100 text-red-700' };
  };

  const tabs = [
    { id: 'overview' as const, label: 'Visão Geral', icon: TrendingUp },
    { id: 'users' as const, label: 'Usuários', icon: Users },
    { id: 'matches' as const, label: 'Matches', icon: Heart },
    { id: 'followup' as const, label: 'Follow-up 90d', icon: Clock },
  ];

  return (
    <div className="min-h-full bg-gray-50">

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Usuários</p>
                    <p className="text-3xl font-bold text-gray-800">{MOCK_USERS.length}</p>
                  </div>
                  <Users className="w-10 h-10 text-blue-200" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Novos (7d)</p>
                    <p className="text-3xl font-bold text-gray-800">{newUsers.length}</p>
                  </div>
                  <UserCheck className="w-10 h-10 text-green-200" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-pink-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Matches Ativos</p>
                    <p className="text-3xl font-bold text-gray-800">{activeMatches.length}</p>
                  </div>
                  <Heart className="w-10 h-10 text-pink-200" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-amber-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Follow-up 90d</p>
                    <p className="text-3xl font-bold text-gray-800">{followupMatches.length}</p>
                  </div>
                  <Clock className="w-10 h-10 text-amber-200" />
                </div>
              </div>
            </div>

            {/* Alerts */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                Atenção Necessária
              </h2>
              <div className="space-y-3">
                {incompleteProfiles.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-200 rounded-full flex items-center justify-center text-amber-700 font-bold">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{u.name}</p>
                        <p className="text-xs text-gray-500">
                          {!u.profileComplete && 'Perfil incompleto • '}
                          {!u.questionnaireComplete && 'Sem questionário • '}
                          {u.photosCount < 3 && `${u.photosCount}/3 fotos`}
                        </p>
                      </div>
                    </div>
                    <button className="px-3 py-1 bg-amber-100 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-200 transition">
                      Ver Perfil
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Matches */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500" />
                Matches Recentes
              </h2>
              <div className="space-y-3">
                {MOCK_MATCHES.slice(0, 3).map(match => {
                  const ageGroup = getMatchAgeGroup(match.daysSinceMatch);
                  return (
                    <div key={match.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center gap-4">
                        <div className="flex -space-x-3">
                          <div className="w-10 h-10 bg-pink-200 rounded-full border-2 border-white flex items-center justify-center text-pink-700 font-bold text-sm">
                            {match.user1.name.charAt(0)}
                          </div>
                          <div className="w-10 h-10 bg-blue-200 rounded-full border-2 border-white flex items-center justify-center text-blue-700 font-bold text-sm">
                            {match.user2.name.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {match.user1.name} & {match.user2.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {match.user1.city} × {match.user2.city} • {match.daysSinceMatch} dias
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <p className="text-lg font-bold text-purple-600">{match.compatibilityScore}%</p>
                          <p className="text-xs text-gray-500">compat.</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${ageGroup.color}`}>
                          {ageGroup.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Buscar usuário..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={filterGender}
                  onChange={e => setFilterGender(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Todos os gêneros</option>
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                </select>
                <select
                  value={filterProfileStatus}
                  onChange={e => setFilterProfileStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Todos status</option>
                  <option value="complete">Perfil completo</option>
                  <option value="incomplete">Perfil incompleto</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Usuário</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Comunidade</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Fotos</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Matches</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Plano</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{user.name}</p>
                              <p className="text-xs text-gray-500">{user.age} anos • {user.city}, {user.state}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{user.community}</td>
                        <td className="px-4 py-3 text-center">
                          {user.profileComplete && user.questionnaireComplete ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                              <CheckCircle className="w-3 h-3" />
                              Completo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                              <AlertTriangle className="w-3 h-3" />
                              Incompleto
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-sm font-medium ${user.photosCount >= 3 ? 'text-green-600' : 'text-red-600'}`}>
                            {user.photosCount}/3
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-medium text-gray-700">
                          {user.matchCount}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.subscriptionPlan === 'conexao' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {user.subscriptionPlan === 'conexao' ? 'Conexão' : 'Shidduch'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button className="p-1 text-gray-400 hover:text-blue-600 transition" title="Ver perfil">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-gray-400 hover:text-purple-600 transition" title="Sugerir match">
                              <Heart className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-gray-400 hover:text-green-600 transition" title="Adicionar nota">
                              <FileText className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Matches Tab */}
        {activeTab === 'matches' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm p-4 text-center">
                <p className="text-2xl font-bold text-green-600">
                  {MOCK_MATCHES.filter(m => m.daysSinceMatch <= 30).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">0-30 dias</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {MOCK_MATCHES.filter(m => m.daysSinceMatch > 30 && m.daysSinceMatch <= 90).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">30-90 dias</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4 text-center">
                <p className="text-2xl font-bold text-red-600">
                  {MOCK_MATCHES.filter(m => m.daysSinceMatch > 90).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">90+ dias</p>
              </div>
            </div>

            {MOCK_MATCHES.map(match => {
              const ageGroup = getMatchAgeGroup(match.daysSinceMatch);
              return (
                <div key={match.id} className="bg-white rounded-xl shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-3">
                        <div className="w-12 h-12 bg-pink-200 rounded-full border-2 border-white flex items-center justify-center text-pink-700 font-bold">
                          {match.user1.name.charAt(0)}
                        </div>
                        <div className="w-12 h-12 bg-blue-200 rounded-full border-2 border-white flex items-center justify-center text-blue-700 font-bold">
                          {match.user2.name.charAt(0)}
                        </div>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {match.user1.name} & {match.user2.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Match em {new Date(match.matchDate).toLocaleDateString('pt-BR')} • {match.daysSinceMatch} dias
                        </p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${ageGroup.color}`}>
                      {ageGroup.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Compatibilidade</p>
                      <p className="text-lg font-bold text-purple-600">{match.compatibilityScore}%</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="text-sm font-semibold text-gray-700 capitalize">{match.status}</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">{match.user1.name.split(' ')[0]}</p>
                      <p className="text-sm font-medium text-gray-700">{match.user1.age}a • {match.user1.city}</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">{match.user2.name.split(' ')[0]}</p>
                      <p className="text-sm font-medium text-gray-700">{match.user2.age}a • {match.user2.city}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-200 transition flex items-center justify-center gap-1">
                      <FileText className="w-4 h-4" />
                      Adicionar Nota
                    </button>
                    <button className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition flex items-center justify-center gap-1">
                      <Eye className="w-4 h-4" />
                      Ver Detalhes
                    </button>
                    {match.daysSinceMatch >= 80 && (
                      <button className="flex-1 px-3 py-2 bg-amber-100 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-200 transition flex items-center justify-center gap-1">
                        <Bell className="w-4 h-4" />
                        Notificar Casal
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Follow-up 90 Days Tab */}
        {activeTab === 'followup' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5 mb-4">
              <div className="flex items-start gap-3">
                <Clock className="w-6 h-6 text-amber-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-amber-800">Regra dos 90 Dias</h3>
                  <p className="text-sm text-amber-700 mt-1">
                    Casais que estão juntos há 90+ dias recebem uma notificação automática
                    para avaliar o relacionamento. O casamenteiro pode acompanhar e oferecer
                    suporte conforme necessário.
                  </p>
                </div>
              </div>
            </div>

            {followupMatches.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Tudo em dia!
                </h3>
                <p className="text-gray-600">Nenhum match necessita follow-up no momento.</p>
              </div>
            ) : (
              followupMatches.map(match => {
                const ageGroup = getMatchAgeGroup(match.daysSinceMatch);
                return (
                  <div key={match.id} className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-amber-400">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-3">
                          <div className="w-10 h-10 bg-pink-200 rounded-full border-2 border-white flex items-center justify-center text-pink-700 font-bold text-sm">
                            {match.user1.name.charAt(0)}
                          </div>
                          <div className="w-10 h-10 bg-blue-200 rounded-full border-2 border-white flex items-center justify-center text-blue-700 font-bold text-sm">
                            {match.user2.name.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{match.user1.name} & {match.user2.name}</p>
                          <p className="text-xs text-gray-500">{match.daysSinceMatch} dias juntos</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${ageGroup.color}`}>
                        {match.daysSinceMatch} dias
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-3 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition flex items-center justify-center gap-1">
                        <Bell className="w-4 h-4" />
                        Enviar Notificação ao Casal
                      </button>
                      <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
