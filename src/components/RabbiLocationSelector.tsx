"use client";

import { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface Rabbi {
  id: string;
  full_name: string;
  synagogue_name: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  distance_km?: number;
}

interface RabbiLocationSelectorProps {
  selectedRabbiId: string;
  onSelect: (rabbiId: string) => void;
  required?: boolean;
}

export function RabbiLocationSelector({ selectedRabbiId, onSelect, required = false }: RabbiLocationSelectorProps) {
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [nearbyRabbis, setNearbyRabbis] = useState<Rabbi[]>([]);
  const [allRabbis, setAllRabbis] = useState<Rabbi[]>([]);
  const [showAllRabbis, setShowAllRabbis] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAllRabbis();
  }, []);

  const loadAllRabbis = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('rabbis')
        .select('id, full_name, synagogue_name, city, state, latitude, longitude')
        .eq('is_active', true)
        .eq('approval_status', 'approved')
        .order('full_name');

      if (error) throw error;
      setAllRabbis(data || []);
    } catch (err) {
      console.error('Erro ao carregar rabinos:', err);
    } finally {
      setLoading(false);
    }
  };

  const requestLocation = async () => {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Seu navegador não suporta geolocalização');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        await loadNearbyRabbis(latitude, longitude);
        setLocationLoading(false);
      },
      (error) => {
        let errorMessage = 'Não foi possível obter sua localização';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permissão de localização negada. Por favor, habilite nas configurações do navegador.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Localização indisponível no momento';
            break;
          case error.TIMEOUT:
            errorMessage = 'Tempo esgotado ao tentar obter localização';
            break;
        }

        setLocationError(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const loadNearbyRabbis = async (latitude: number, longitude: number) => {
    try {
      const { data, error } = await supabase.rpc('find_nearest_rabbis', {
        user_lat: latitude,
        user_lon: longitude,
        limit_count: 10
      });

      if (error) throw error;
      setNearbyRabbis(data || []);
    } catch (err) {
      console.error('Erro ao buscar rabinos próximos:', err);
      setLocationError('Erro ao buscar rabinos próximos. Tente novamente.');
    }
  };

  const filteredRabbis = showAllRabbis
    ? allRabbis.filter(rabbi =>
        rabbi.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rabbi.synagogue_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rabbi.city.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : nearbyRabbis;

  const formatDistance = (km?: number) => {
    if (!km) return '';
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(1)}km`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={requestLocation}
          disabled={locationLoading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Navigation className={`w-5 h-5 ${locationLoading ? 'animate-spin' : ''}`} />
          {locationLoading ? 'Obtendo localização...' : 'Encontrar Rabinos Próximos'}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowAllRabbis(!showAllRabbis);
            setLocationError(null);
          }}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
        >
          <Search className="w-5 h-5" />
          {showAllRabbis ? 'Ver Próximos' : 'Ver Todos'}
        </button>
      </div>

      {locationError && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-yellow-800">{locationError}</p>
              <button
                type="button"
                onClick={() => setShowAllRabbis(true)}
                className="text-sm text-yellow-900 font-medium underline mt-2"
              >
                Ver todos os rabinos disponíveis
              </button>
            </div>
          </div>
        </div>
      )}

      {userLocation && nearbyRabbis.length > 0 && !showAllRabbis && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-600" />
            <p className="text-sm text-green-800">
              Encontramos {nearbyRabbis.length} rabino(s) próximo(s) à sua localização
            </p>
          </div>
        </div>
      )}

      {showAllRabbis && (
        <div>
          <input
            type="text"
            placeholder="Buscar por nome, sinagoga ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">
          Carregando rabinos...
        </div>
      ) : filteredRabbis.length > 0 ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredRabbis.map((rabbi) => (
            <label
              key={rabbi.id}
              className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedRabbiId === rabbi.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="rabbi"
                value={rabbi.id}
                checked={selectedRabbiId === rabbi.id}
                onChange={() => onSelect(rabbi.id)}
                required={required}
                className="mt-1 text-blue-600 focus:ring-blue-500"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <span className="font-semibold text-gray-900 truncate">
                      {rabbi.full_name}
                    </span>
                  </div>
                  {rabbi.distance_km !== undefined && (
                    <span className="text-sm font-medium text-blue-600 flex-shrink-0">
                      {formatDistance(rabbi.distance_km)}
                    </span>
                  )}
                </div>

                {rabbi.synagogue_name && (
                  <p className="text-sm text-gray-600 mt-1 truncate">
                    {rabbi.synagogue_name}
                  </p>
                )}

                <p className="text-sm text-gray-500 mt-1">
                  {rabbi.city}/{rabbi.state}
                </p>
              </div>
            </label>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          {showAllRabbis && searchTerm
            ? 'Nenhum rabino encontrado com este termo de busca'
            : 'Nenhum rabino disponível no momento'}
        </div>
      )}

      {!showAllRabbis && nearbyRabbis.length === 0 && !locationLoading && !locationError && (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">
            Clique no botão acima para encontrar rabinos próximos à você
          </p>
          <button
            type="button"
            onClick={() => setShowAllRabbis(true)}
            className="text-blue-600 hover:text-blue-700 font-medium underline"
          >
            Ou veja todos os rabinos disponíveis
          </button>
        </div>
      )}
    </div>
  );
}
