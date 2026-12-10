import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  MapPin,
  RotateCcw,
  Star,
  AlertTriangle,
  Compass,
  ExternalLink,
  Search,
  Check,
  X,
  Move,
  ShieldCheck,
} from 'lucide-react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
  MapMouseEvent,
} from '@vis.gl/react-google-maps';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import { CLOUD_SYNC_EVENT, deleteCloudEntry, writeCloudEntry } from '../utils/cloudSync';

export type MapTypeOption = 'roadmap' | 'hybrid' | 'terrain';

export interface SavedMapTarget {
  mode: 'query' | 'manual';
  searchQuery?: string;
  lat?: number;
  lng?: number;
  customTitle?: string;
  customAddress?: string;
  accessNotesEs?: string;
  accessNotesEn?: string;
}

export interface ResolvedPlaceInfo {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  viewport?: google.maps.LatLngBounds | google.maps.LatLngBoundsLiteral | null;
  rating?: number | null;
  googleMapsURI?: string | null;
  isManualPin?: boolean;
}

export interface EditableLocationMapSectionProps {
  sectionId: string;
  storageKey: string;
  language: Language;
  eyebrowEs: string;
  eyebrowEn: string;
  headingEs: string;
  headingEn: string;
  venueLabelEs: string;
  venueLabelEn: string;
  defaultTitle: string;
  defaultAddress?: string;
  primarySearchQuery: string;
  fallbackSearchQuery?: string;
  staticMapImageUrl?: string;
  defaultAccessNotesTitleEs: string;
  defaultAccessNotesTitleEn: string;
  defaultAccessNotesEs: string;
  defaultAccessNotesEn: string;
}

const DEFAULT_COUNTRY_CENTER: google.maps.LatLngLiteral = { lat: 23.6345, lng: -102.5528 };

const getGoogleMapsApiKey = (): string => {
  const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (typeof viteKey === 'string' && viteKey.trim() && viteKey !== 'MY_GOOGLE_MAPS_API_KEY') {
    return viteKey.trim();
  }
  const definedKey = process.env.GOOGLE_MAPS_API_KEY;
  if (typeof definedKey === 'string' && definedKey.trim() && definedKey !== 'MY_GOOGLE_MAPS_API_KEY') {
    return definedKey.trim();
  }
  return '';
};

function loadSavedTarget(storageKey: string): SavedMapTarget | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      return JSON.parse(raw) as SavedMapTarget;
    }
  } catch {
    // ignore
  }
  return null;
}

function saveTargetToStorage(storageKey: string, target: SavedMapTarget | null): void {
  try {
    if (target) {
      localStorage.setItem(storageKey, JSON.stringify(target));
      void writeCloudEntry('map_target', storageKey, target);
    } else {
      localStorage.removeItem(storageKey);
      void deleteCloudEntry(storageKey);
    }
  } catch (err) {
    console.error('Failed to save map target:', err);
  }
}

interface InnerMapProps {
  language: Language;
  mapTypeId: MapTypeOption;
  primarySearchQuery: string;
  fallbackSearchQuery?: string;
  defaultTitle: string;
  savedTarget: SavedMapTarget | null;
  draftTarget: SavedMapTarget | null;
  isEditingPosition: boolean;
  canEdit: boolean;
  searchRequest: { query: string; nonce: number } | null;
  recenterSignal: number;
  onPlaceResolved: (place: ResolvedPlaceInfo | null) => void;
  onMapError: (message: string | null) => void;
  onPickPosition: (lat: number, lng: number) => void;
  onSearchCompleted: (place: ResolvedPlaceInfo, query: string) => void;
}

const InnerMapContent: React.FC<InnerMapProps> = ({
  language,
  mapTypeId,
  primarySearchQuery,
  fallbackSearchQuery,
  defaultTitle,
  savedTarget,
  draftTarget,
  isEditingPosition,
  canEdit,
  searchRequest,
  recenterSignal,
  onPlaceResolved,
  onMapError,
  onPickPosition,
  onSearchCompleted,
}) => {
  const isEs = language === 'ES';
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [place, setPlace] = useState<ResolvedPlaceInfo | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);

  const activeTarget = isEditingPosition && draftTarget ? draftTarget : savedTarget;

  useEffect(() => {
    if (
      apiStatus === APILoadingStatus.AUTH_FAILURE ||
      apiStatus === APILoadingStatus.FAILED
    ) {
      onMapError(
        isEs
          ? 'No se pudo autenticar el mapa interactivo en este momento.'
          : 'Unable to authenticate the interactive map right now.'
      );
    }
  }, [apiStatus, isEs, onMapError]);

  useEffect(() => {
    if (!map) return;
    map.setMapTypeId(mapTypeId);
  }, [map, mapTypeId]);

  const lastFetchedQueryRef = useRef<string | null>(null);

  const runPlaceSearch = useCallback(
    async (query: string) => {
      if (!placesLib) return null;
      const { places } = await placesLib.Place.searchByText({
        textQuery: query,
        fields: [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'viewport',
          'rating',
          'googleMapsURI',
        ],
        maxResultCount: 1,
      });
      return places?.[0] ?? null;
    },
    [placesLib]
  );

  const targetMode = activeTarget?.mode ?? 'query';
  const targetQuery =
    activeTarget?.mode === 'query' && activeTarget.searchQuery?.trim()
      ? activeTarget.searchQuery.trim()
      : primarySearchQuery;
  const targetLat = activeTarget?.lat;
  const targetLng = activeTarget?.lng;
  const customTitleOverride = activeTarget?.customTitle;
  const customAddressOverride = activeTarget?.customAddress;

  // Apply custom title/address overrides to the currently displayed place without re-fetching Places API
  const displayPlace: ResolvedPlaceInfo | null = place
    ? {
        ...place,
        displayName: customTitleOverride?.trim() || place.displayName,
        formattedAddress: customAddressOverride?.trim() || place.formattedAddress,
      }
    : null;

  useEffect(() => {
    onPlaceResolved(displayPlace);
  }, [
    displayPlace?.id,
    displayPlace?.displayName,
    displayPlace?.formattedAddress,
    displayPlace?.location.lat,
    displayPlace?.location.lng,
    displayPlace?.rating,
    displayPlace?.googleMapsURI,
    onPlaceResolved,
  ]);

  // Resolve initial/saved target (query or manual coordinates)
  useEffect(() => {
    if (!map) return;

    if (
      targetMode === 'manual' &&
      typeof targetLat === 'number' &&
      typeof targetLng === 'number' &&
      !Number.isNaN(targetLat) &&
      !Number.isNaN(targetLng)
    ) {
      lastFetchedQueryRef.current = null;
      const coords = { lat: targetLat, lng: targetLng };
      const manualPlace: ResolvedPlaceInfo = {
        id: 'custom-target-pin',
        displayName: defaultTitle,
        formattedAddress: `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`,
        location: coords,
        viewport: null,
        rating: null,
        googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`,
        isManualPin: true,
      };
      onMapError(null);
      setPlace(manualPlace);
      if (!isEditingPosition) {
        map.panTo(coords);
        if ((map.getZoom() || 0) < 14) {
          map.setZoom(16);
        }
      }
      return;
    }

    if (!placesLib) return;
    if (lastFetchedQueryRef.current === targetQuery && place && !place.isManualPin) {
      return;
    }

    let isCancelled = false;

    const resolveFromPlaces = async () => {
      try {
        onMapError(null);
        let match = await runPlaceSearch(targetQuery);
        if ((!match || !match.location) && !activeTarget && fallbackSearchQuery) {
          match = await runPlaceSearch(fallbackSearchQuery);
        }

        if (isCancelled) return;
        if (!match || !match.location) {
          onMapError(
            isEs
              ? 'No se encontró la ubicación solicitada en Google Maps.'
              : 'Requested location could not be resolved on Google Maps.'
          );
          return;
        }

        const resolved: ResolvedPlaceInfo = {
          id: match.id || 'resolved-place',
          displayName: match.displayName || defaultTitle,
          formattedAddress: match.formattedAddress || '',
          location: {
            lat: match.location.lat(),
            lng: match.location.lng(),
          },
          viewport: match.viewport ?? null,
          rating: typeof match.rating === 'number' ? match.rating : null,
          googleMapsURI: match.googleMapsURI || null,
          isManualPin: false,
        };

        lastFetchedQueryRef.current = targetQuery;
        setPlace(resolved);
        setInfoWindowOpen(true);

        if (match.viewport) {
          map.fitBounds(match.viewport);
        } else {
          map.setCenter(resolved.location);
          map.setZoom(15);
        }
      } catch (err) {
        if (isCancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onMapError(
          isEs
            ? 'No fue posible consultar los datos de ubicación desde Google Maps.'
            : 'Unable to fetch location details from Google Maps.'
        );
      }
    };

    resolveFromPlaces();

    return () => {
      isCancelled = true;
    };
  }, [
    placesLib,
    map,
    targetMode,
    targetQuery,
    targetLat,
    targetLng,
    fallbackSearchQuery,
    defaultTitle,
    isEditingPosition,
    isEs,
    runPlaceSearch,
    onMapError,
  ]);

  // Execute live Place search requested by authorized editor
  useEffect(() => {
    if (!searchRequest || !searchRequest.query.trim() || !placesLib || !map) return;
    let isCancelled = false;

    const executeSearch = async () => {
      try {
        onMapError(null);
        const query = searchRequest.query.trim();
        const match = await runPlaceSearch(query);
        if (isCancelled) return;
        if (!match || !match.location) {
          onMapError(
            isEs
              ? 'No se encontraron resultados para esa búsqueda.'
              : 'No results found for that location search.'
          );
          return;
        }
        const resolved: ResolvedPlaceInfo = {
          id: match.id || 'searched-place',
          displayName: match.displayName || query,
          formattedAddress: match.formattedAddress || '',
          location: {
            lat: match.location.lat(),
            lng: match.location.lng(),
          },
          viewport: match.viewport ?? null,
          rating: typeof match.rating === 'number' ? match.rating : null,
          googleMapsURI: match.googleMapsURI || null,
          isManualPin: false,
        };
        lastFetchedQueryRef.current = query;
        setPlace(resolved);
        onSearchCompleted(resolved, query);
        setInfoWindowOpen(true);

        if (match.viewport) {
          map.fitBounds(match.viewport);
        } else {
          map.panTo(resolved.location);
          map.setZoom(16);
        }
      } catch (err) {
        if (isCancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onMapError(
          isEs
            ? 'Error al buscar la ubicación en Google Maps.'
            : 'Error searching location on Google Maps.'
        );
      }
    };

    executeSearch();

    return () => {
      isCancelled = true;
    };
  }, [searchRequest, placesLib, map, isEs, runPlaceSearch, onMapError, onSearchCompleted]);

  useEffect(() => {
    if (!map || !displayPlace || recenterSignal === 0) return;
    if (displayPlace.viewport && !displayPlace.isManualPin) {
      map.fitBounds(displayPlace.viewport);
    } else {
      map.panTo(displayPlace.location);
      map.setZoom(16);
    }
    setInfoWindowOpen(true);
  }, [recenterSignal, map, displayPlace]);

  const handleMapClick = (ev: MapMouseEvent) => {
    if (!canEdit || !isEditingPosition) return;
    const latLng = ev.detail.latLng;
    if (!latLng) return;
    onPickPosition(latLng.lat, latLng.lng);
    setInfoWindowOpen(true);
  };

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (!canEdit || !isEditingPosition) return;
    const lat = e.latLng?.lat();
    const lng = e.latLng?.lng();
    if (typeof lat === 'number' && typeof lng === 'number') {
      onPickPosition(lat, lng);
      setInfoWindowOpen(true);
    }
  };

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={DEFAULT_COUNTRY_CENTER}
      defaultZoom={5}
      gestureHandling="greedy"
      mapTypeId={mapTypeId}
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl={true}
      onClick={handleMapClick}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      {displayPlace && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={displayPlace.location}
            title={displayPlace.displayName}
            draggable={canEdit && isEditingPosition}
            onDragEnd={handleMarkerDragEnd}
            onClick={() => setInfoWindowOpen((prev) => !prev)}
          >
            <Pin
              background={isEditingPosition ? '#f59e0b' : '#e5b83b'}
              borderColor={isEditingPosition ? '#ffffff' : '#78580e'}
              glyphColor="#0b0e11"
              scale={isEditingPosition ? 1.4 : 1.25}
            />
          </AdvancedMarker>

          {infoWindowOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={290}
              onCloseClick={() => setInfoWindowOpen(false)}
            >
              <div className="p-1 text-gray-900 space-y-1.5 font-sans">
                <p className="font-bold text-sm leading-snug text-gray-950">
                  {displayPlace.displayName}
                </p>
                {displayPlace.formattedAddress && (
                  <p className="text-xs text-gray-700 leading-relaxed">
                    {displayPlace.formattedAddress}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1 gap-3">
                  {displayPlace.rating != null && (
                    <span className="text-xs font-semibold text-amber-700">
                      ★ {displayPlace.rating.toFixed(1)}
                    </span>
                  )}
                  {displayPlace.googleMapsURI && (
                    <a
                      href={displayPlace.googleMapsURI}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline"
                    >
                      {isEs ? 'Abrir en Google Maps' : 'Open in Google Maps'}
                    </a>
                  )}
                </div>
              </div>
            </InfoWindow>
          )}
        </>
      )}
    </GoogleMap>
  );
};

export const EditableLocationMapSection: React.FC<EditableLocationMapSectionProps> = ({
  sectionId,
  storageKey,
  language,
  eyebrowEs,
  eyebrowEn,
  headingEs,
  headingEn,
  venueLabelEs,
  venueLabelEn,
  defaultTitle,
  defaultAddress,
  primarySearchQuery,
  fallbackSearchQuery,
  staticMapImageUrl,
  defaultAccessNotesTitleEs,
  defaultAccessNotesTitleEn,
  defaultAccessNotesEs,
  defaultAccessNotesEn,
}) => {
  const { isAuthorizedUser } = useAuth();
  const isEs = language === 'ES';
  const apiKey = getGoogleMapsApiKey();
  const useStaticImage = Boolean(staticMapImageUrl);

  const [savedTarget, setSavedTarget] = useState<SavedMapTarget | null>(() =>
    loadSavedTarget(storageKey)
  );

  useEffect(() => {
    const handleSync = () => {
      setSavedTarget(loadSavedTarget(storageKey));
    };
    window.addEventListener(CLOUD_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(CLOUD_SYNC_EVENT, handleSync);
  }, [storageKey]);
  const [draftTarget, setDraftTarget] = useState<SavedMapTarget | null>(null);
  const [isEditingPosition, setIsEditingPosition] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [searchRequest, setSearchRequest] = useState<{ query: string; nonce: number } | null>(null);

  const [mapTypeId, setMapTypeId] = useState<MapTypeOption>('roadmap');
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlaceInfo | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const handlePlaceResolved = useCallback((p: ResolvedPlaceInfo | null) => {
    setResolvedPlace(p);
  }, []);

  const handleMapError = useCallback((msg: string | null) => {
    setMapError(msg);
  }, []);

  const openPositionEditor = () => {
    if (!isAuthorizedUser) return;
    const baseLat = resolvedPlace?.location.lat ?? savedTarget?.lat ?? 20.67;
    const baseLng = resolvedPlace?.location.lng ?? savedTarget?.lng ?? -103.35;
    setDraftTarget({
      mode: savedTarget?.mode || 'manual',
      searchQuery: savedTarget?.searchQuery || primarySearchQuery,
      lat: baseLat,
      lng: baseLng,
      customTitle: savedTarget?.customTitle || resolvedPlace?.displayName || defaultTitle,
      customAddress:
        savedTarget?.customAddress || resolvedPlace?.formattedAddress || defaultAddress || '',
      accessNotesEs: savedTarget?.accessNotesEs ?? defaultAccessNotesEs,
      accessNotesEn: savedTarget?.accessNotesEn ?? defaultAccessNotesEn,
    });
    setSearchInput(savedTarget?.searchQuery || '');
    setIsEditingPosition(true);
  };

  const handlePickPosition = useCallback(
    (lat: number, lng: number) => {
      setDraftTarget((prev) => ({
        mode: 'manual',
        searchQuery: prev?.searchQuery,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        customTitle: prev?.customTitle || resolvedPlace?.displayName || defaultTitle,
        customAddress:
          prev?.customAddress && !/^-?\d+\.\d+,\s*-?\d+\.\d+$/.test(prev.customAddress)
            ? prev.customAddress
            : `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        accessNotesEs: prev?.accessNotesEs ?? defaultAccessNotesEs,
        accessNotesEn: prev?.accessNotesEn ?? defaultAccessNotesEn,
      }));
    },
    [resolvedPlace, defaultTitle, defaultAccessNotesEs, defaultAccessNotesEn]
  );

  const handleSearchCompleted = useCallback(
    (foundPlace: ResolvedPlaceInfo, query: string) => {
      setDraftTarget((prev) => ({
        mode: 'query',
        searchQuery: query,
        lat: Number(foundPlace.location.lat.toFixed(6)),
        lng: Number(foundPlace.location.lng.toFixed(6)),
        customTitle: foundPlace.displayName,
        customAddress: foundPlace.formattedAddress,
        accessNotesEs: prev?.accessNotesEs ?? defaultAccessNotesEs,
        accessNotesEn: prev?.accessNotesEn ?? defaultAccessNotesEn,
      }));
    },
    [defaultAccessNotesEs, defaultAccessNotesEn]
  );

  const handleSaveTarget = () => {
    if (!isAuthorizedUser || !draftTarget) return;
    saveTargetToStorage(storageKey, draftTarget);
    setSavedTarget(draftTarget);
    setIsEditingPosition(false);
    setSearchRequest(null);
  };

  const handleCancelEdit = () => {
    setIsEditingPosition(false);
    setDraftTarget(null);
    setSearchRequest(null);
    setMapError(null);
  };

  const handleResetTarget = () => {
    if (!isAuthorizedUser) return;
    saveTargetToStorage(storageKey, null);
    setSavedTarget(null);
    setDraftTarget(null);
    setIsEditingPosition(false);
    setSearchRequest(null);
    setMapError(null);
  };

  const handleRunSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedUser || !searchInput.trim()) return;
    setSearchRequest({ query: searchInput.trim(), nonce: Date.now() });
  };

  const activeAccessNotes = isEs
    ? savedTarget?.accessNotesEs || defaultAccessNotesEs
    : savedTarget?.accessNotesEn || defaultAccessNotesEn;

  const fallbackQuery =
    savedTarget?.mode === 'manual' &&
    typeof savedTarget.lat === 'number' &&
    typeof savedTarget.lng === 'number'
      ? `${savedTarget.lat},${savedTarget.lng}`
      : savedTarget?.searchQuery?.trim() || primarySearchQuery;

  const fallbackGoogleMapsUri = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fallbackQuery
  )}`;

  const fallbackAddressText =
    savedTarget?.customAddress?.trim() ||
    (savedTarget?.mode === 'manual' &&
    typeof savedTarget.lat === 'number' &&
    typeof savedTarget.lng === 'number'
      ? `${savedTarget.lat.toFixed(6)}, ${savedTarget.lng.toFixed(6)}`
      : defaultAddress || primarySearchQuery);

  const activeGoogleMapsUri = resolvedPlace?.googleMapsURI || fallbackGoogleMapsUri;

  return (
    <section
      id={sectionId}
      className="rounded-2xl sm:rounded-3xl bg-[#0c1014] border border-[#232d34] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1d262d] pb-5">
        <div>
          <p className="text-xs font-mono-tactical uppercase tracking-[0.18em] text-[#e5b83b] mb-1">
            {isEs ? eyebrowEs : eyebrowEn}
          </p>
          <h2 className="font-display-tactical text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
            {isEs ? headingEs : headingEn}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!useStaticImage && apiKey && (
            <>
              {(['roadmap', 'hybrid', 'terrain'] as MapTypeOption[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMapTypeId(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-tactical font-bold uppercase transition-colors cursor-pointer ${
                    mapTypeId === type
                      ? 'bg-[#e5b83b] text-black'
                      : 'bg-[#13191e] text-gray-300 hover:text-white border border-[#26313a]'
                  }`}
                >
                  {type === 'roadmap'
                    ? isEs
                      ? 'Mapa'
                      : 'Map'
                    : type === 'hybrid'
                    ? isEs
                      ? 'Satélite'
                      : 'Satellite'
                    : isEs
                    ? 'Relieve'
                    : 'Terrain'}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setRecenterSignal((s) => s + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-tactical font-bold uppercase bg-[#13191e] hover:bg-[#1b232a] text-[#e5b83b] border border-[#e5b83b]/40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEs ? 'Centrar' : 'Recenter'}</span>
              </button>
            </>
          )}

          <a
            href={activeGoogleMapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-tactical font-bold uppercase bg-[#13191e] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/40 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isEs ? 'Abrir Google Maps' : 'Open Google Maps'}</span>
          </a>

          {/* Strictly visible ONLY to luis.delarosacosio@gmail.com */}
          {isAuthorizedUser && !isEditingPosition && (
            <button
              id={`${sectionId}-edit-position-btn`}
              type="button"
              onClick={openPositionEditor}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono-tactical font-bold uppercase bg-[#e5b83b] hover:bg-[#f3c64c] text-black shadow-[0_0_12px_rgba(229,184,59,0.3)] transition-all cursor-pointer"
              title={
                isEs
                  ? `Modificar posición objetivo en el mapa (${AUTHORIZED_USER_EMAIL})`
                  : `Modify target pin position (${AUTHORIZED_USER_EMAIL})`
              }
            >
              <Move className="w-3.5 h-3.5" />
              <span>{isEs ? 'MODIFICAR POSICIÓN' : 'EDIT POSITION'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Authorized Target Position Editor Panel (Only for luis.delarosacosio@gmail.com) */}
      {isAuthorizedUser && isEditingPosition && draftTarget && (
        <div className="rounded-2xl bg-[#10161c] border border-[#e5b83b]/60 p-4 sm:p-5 space-y-4 font-mono-tactical">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#e5b83b] font-bold uppercase tracking-wider">
              <Move className="w-4 h-4" />
              <span>
                {!useStaticImage && apiKey
                  ? isEs
                    ? 'Modo Edición de Posición Activo — Haz clic en el mapa, arrastra el pin dorado o busca un lugar'
                    : 'Position Edit Mode Active — Click on the map, drag the gold pin, or search a place'
                  : isEs
                  ? 'Edita las coordenadas, nombre, dirección o indicaciones del enlace a Google Maps'
                  : 'Edit coordinates, title, address, or access notes for the Google Maps link'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              {AUTHORIZED_USER_EMAIL}
            </span>
          </div>

          {/* Search bar via Places API (New) */}
          {!useStaticImage && apiKey && (
            <form onSubmit={handleRunSearch} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Buscar lugar o dirección en Google Maps (ej. Club Kukulkan, Bosque Los Colomos...)'
                      : 'Search place or address on Google Maps...'
                  }
                  className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 pl-10 pr-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#1b242c] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isEs ? 'Buscar Lugar' : 'Find Place'}
              </button>
            </form>
          )}

          {/* Coordinates + Custom Title / Address / Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Latitud' : 'Latitude'}
              </label>
              <input
                type="number"
                step="0.000001"
                value={draftTarget.lat ?? ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    setDraftTarget((p) => (p ? { ...p, mode: 'manual', lat: val } : p));
                  }
                }}
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl tabular-nums"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Longitud' : 'Longitude'}
              </label>
              <input
                type="number"
                step="0.000001"
                value={draftTarget.lng ?? ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    setDraftTarget((p) => (p ? { ...p, mode: 'manual', lng: val } : p));
                  }
                }}
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl tabular-nums"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Nombre del Punto' : 'Pin Title'}
              </label>
              <input
                type="text"
                value={draftTarget.customTitle || ''}
                onChange={(e) =>
                  setDraftTarget((p) => (p ? { ...p, customTitle: e.target.value } : p))
                }
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Dirección / Referencia' : 'Address / Reference'}
              </label>
              <input
                type="text"
                value={draftTarget.customAddress || ''}
                onChange={(e) =>
                  setDraftTarget((p) => (p ? { ...p, customAddress: e.target.value } : p))
                }
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Indicaciones (ES)' : 'Access Notes (ES)'}
              </label>
              <input
                type="text"
                value={draftTarget.accessNotesEs || ''}
                onChange={(e) =>
                  setDraftTarget((p) => (p ? { ...p, accessNotesEs: e.target.value } : p))
                }
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-bold mb-1 uppercase">
                {isEs ? 'Indicaciones (EN)' : 'Access Notes (EN)'}
              </label>
              <input
                type="text"
                value={draftTarget.accessNotesEn || ''}
                onChange={(e) =>
                  setDraftTarget((p) => (p ? { ...p, accessNotesEn: e.target.value } : p))
                }
                className="w-full bg-[#0b0e11] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#232d34]">
            <button
              type="button"
              onClick={handleResetTarget}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-gray-300 hover:text-white bg-[#141a20] border border-[#2a353c] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEs ? 'RESTAURAR ORIGINAL' : 'RESTORE DEFAULT'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs text-gray-300 hover:text-white border border-[#2a353c] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isEs ? 'CANCELAR' : 'CANCEL'}</span>
              </button>
              <button
                id={`${sectionId}-save-position-btn`}
                type="button"
                onClick={handleSaveTarget}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] shadow-[0_0_15px_rgba(229,184,59,0.3)] cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>{isEs ? 'GUARDAR POSICIÓN' : 'SAVE POSITION'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Map or Official Clickable Map Image Container */}
        <div
          className={`lg:col-span-8 w-full rounded-2xl overflow-hidden border border-[#232d34] bg-[#0b0e11] relative ${
            useStaticImage
              ? 'aspect-[1236/545] lg:aspect-auto lg:h-[440px]'
              : 'h-[400px] sm:h-[460px]'
          }`}
        >
          {useStaticImage && staticMapImageUrl ? (
            <a
              href={activeGoogleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="group/mapimg relative block w-full h-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#e5b83b]"
              title={
                isEs
                  ? `Abrir ${savedTarget?.customTitle?.trim() || defaultTitle} en Google Maps (pestaña nueva)`
                  : `Open ${savedTarget?.customTitle?.trim() || defaultTitle} in Google Maps (new tab)`
              }
            >
              <img
                src={staticMapImageUrl}
                alt={savedTarget?.customTitle?.trim() || defaultTitle}
                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover/mapimg:scale-[1.015]"
              />
              <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b0e11]/90 group-hover/mapimg:bg-[#e5b83b] text-[#e5b83b] group-hover/mapimg:text-black border border-[#e5b83b]/60 font-mono-tactical font-bold text-xs uppercase tracking-wider shadow-lg backdrop-blur-sm transition-colors">
                <MapPin className="w-3.5 h-3.5" />
                <span>{isEs ? 'Abrir en Google Maps' : 'Open in Google Maps'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          ) : apiKey ? (
            <APIProvider
              apiKey={apiKey}
              libraries={['places', 'marker']}
              language={isEs ? 'es' : 'en'}
              region="MX"
            >
              <InnerMapContent
                language={language}
                mapTypeId={mapTypeId}
                primarySearchQuery={primarySearchQuery}
                fallbackSearchQuery={fallbackSearchQuery}
                defaultTitle={defaultTitle}
                savedTarget={savedTarget}
                draftTarget={draftTarget}
                isEditingPosition={isEditingPosition}
                canEdit={isAuthorizedUser}
                searchRequest={searchRequest}
                recenterSignal={recenterSignal}
                onPlaceResolved={handlePlaceResolved}
                onMapError={handleMapError}
                onPickPosition={handlePickPosition}
                onSearchCompleted={handleSearchCompleted}
              />
            </APIProvider>
          ) : (
            <a
              href={activeGoogleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-4 bg-[radial-gradient(circle_at_center,_rgba(229,184,59,0.08)_0%,_rgba(11,14,17,1)_70%)] hover:bg-[radial-gradient(circle_at_center,_rgba(229,184,59,0.14)_0%,_rgba(11,14,17,1)_75%)] transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1a1508] border border-[#e5b83b]/40 flex items-center justify-center text-[#e5b83b]">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-base font-bold text-white">
                  {savedTarget?.customTitle?.trim() || defaultTitle}
                </p>
                <p className="text-xs text-gray-300 max-w-md">
                  {fallbackAddressText}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e5b83b] text-black font-mono-tactical font-bold text-xs uppercase tracking-wider shadow-[0_0_16px_rgba(229,184,59,0.28)]">
                <span>{isEs ? 'Abrir Ubicación en Google Maps' : 'Open Location in Google Maps'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          )}

          {mapError && !useStaticImage && (
            <div className="absolute bottom-3 left-3 right-3 bg-[#1a1307]/95 border border-[#e5b83b]/50 text-amber-200 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 z-20">
              <AlertTriangle className="w-4 h-4 text-[#e5b83b] flex-shrink-0" />
              <span>{mapError}</span>
            </div>
          )}
        </div>

        {/* Place Metadata & Meeting Details Card */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0b0e11] border border-[#232d34] p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <a
                href={activeGoogleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#e5b83b] hover:underline"
              >
                <Compass className="w-5 h-5" />
                <span className="text-xs font-mono-tactical uppercase tracking-widest font-bold">
                  {isEs ? venueLabelEs : venueLabelEn}
                </span>
              </a>
              {isAuthorizedUser && !isEditingPosition && (useStaticImage || apiKey) && (
                <button
                  type="button"
                  onClick={openPositionEditor}
                  className="text-xs font-mono-tactical text-[#e5b83b] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isEs ? 'Mover' : 'Move'}</span>
                </button>
              )}
            </div>

            <a
              href={activeGoogleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="block space-y-2 group/venue cursor-pointer rounded-xl p-2 -mx-2 hover:bg-[#13191f] transition-colors"
              title={isEs ? 'Clic para abrir en Google Maps' : 'Click to open in Google Maps'}
            >
              <h3 className="font-display-tactical text-xl font-bold text-white group-hover/venue:text-[#e5b83b] transition-colors flex items-center gap-2">
                <span>{resolvedPlace?.displayName || savedTarget?.customTitle?.trim() || defaultTitle}</span>
                <ExternalLink className="w-4 h-4 text-[#e5b83b] flex-shrink-0 opacity-80 group-hover/venue:opacity-100" />
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {resolvedPlace?.formattedAddress ||
                  (!useStaticImage && apiKey
                    ? isEs
                      ? 'Consultando dirección oficial en Google Maps...'
                      : 'Loading verified address from Google Maps...'
                    : fallbackAddressText)}
              </p>
              {resolvedPlace?.location && (
                <p className="text-xs font-mono-tactical text-gray-400 tabular-nums">
                  {resolvedPlace.location.lat.toFixed(5)}, {resolvedPlace.location.lng.toFixed(5)}
                </p>
              )}
              {resolvedPlace?.rating != null && (
                <p className="inline-flex items-center gap-1.5 text-xs font-mono-tactical text-[#e5b83b] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#e5b83b]" />
                  <span>
                    {resolvedPlace.rating.toFixed(1)} / 5.0 · Google Maps
                  </span>
                </p>
              )}
            </a>

            <div className="pt-3 border-t border-[#1c242b] space-y-2 text-sm text-gray-300">
              <p className="text-xs font-mono-tactical uppercase tracking-wider text-gray-400">
                {isEs ? defaultAccessNotesTitleEs : defaultAccessNotesTitleEn}
              </p>
              <p className="leading-relaxed">{activeAccessNotes}</p>
            </div>
          </div>

          <a
            href={activeGoogleMapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-[#e5b83b]/10 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/60 font-mono-tactical font-bold text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all"
          >
            <span>{isEs ? 'Abrir en Google Maps' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
