/// <reference types="google.maps" />
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  CollisionBehavior,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  PlaneLanding,
  Search,
  Star,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AGENCY_INFO } from '../data/travelData';

const AEROVISTA_OFFICE_POS: google.maps.LatLngLiteral = {
  lat: 23.7704,
  lng: 90.3547,
};

const DAC_AIRPORT_POS: google.maps.LatLngLiteral = {
  lat: 23.8433,
  lng: 90.3978,
};

interface DiscoveredPlace {
  id: string;
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  attributions?: google.maps.places.Attribution[];
}

interface RouteSummary {
  distanceKm: string;
  durationMins: number;
  originLabel: string;
  travelMode: 'DRIVING' | 'TRANSIT';
}

const EXPLORER_QUERIES = [
  {
    id: 'dac-hotels',
    label: 'Hotels near Dhaka Airport',
    query: 'hotels near Hazrat Shahjalal International Airport Dhaka',
    bias: DAC_AIRPORT_POS,
    zoom: 13,
  },
  {
    id: 'adabar-landmarks',
    label: 'Around Adabar Office',
    query: 'landmarks and banks in Adabar Mohammadpur Dhaka',
    bias: AEROVISTA_OFFICE_POS,
    zoom: 14,
  },
  {
    id: 'kul-center',
    label: 'Kuala Lumpur Hubs',
    query: 'hotels near Petronas Twin Towers Kuala Lumpur',
    bias: { lat: 3.1579, lng: 101.7116 },
    zoom: 13,
  },
  {
    id: 'bkk-center',
    label: 'Bangkok Siam',
    query: 'hotels in Siam Bangkok Thailand',
    bias: { lat: 13.7462, lng: 100.5347 },
    zoom: 13,
  },
  {
    id: 'sin-marina',
    label: 'Singapore Marina Bay',
    query: 'attractions near Marina Bay Singapore',
    bias: { lat: 1.2834, lng: 103.8607 },
    zoom: 13,
  },
  {
    id: 'ktm-thamel',
    label: 'Kathmandu Thamel',
    query: 'hotels in Thamel Kathmandu Nepal',
    bias: { lat: 27.7154, lng: 85.3123 },
    zoom: 14,
  },
] as const;

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    const text = String(err ?? '');
    return (
      text.includes('RESOURCE_EXHAUSTED') ||
      text.includes('OVER_QUERY_LIMIT') ||
      text.includes('OverQuota') ||
      text.includes('429')
    );
  }
  const e = err as { status?: unknown; code?: unknown; message?: unknown };
  const statusStr = String(e.status ?? '');
  const msgStr = String(e.message ?? '');
  return (
    e.code === 429 ||
    statusStr === 'RESOURCE_EXHAUSTED' ||
    statusStr === 'OVER_QUERY_LIMIT' ||
    msgStr.includes('RESOURCE_EXHAUSTED') ||
    msgStr.includes('OVER_QUERY_LIMIT') ||
    msgStr.includes('OverQuota') ||
    msgStr.includes('429')
  );
}

function OfficeMarkerWithInfo({
  isSelected,
  onSelect,
}: {
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={AEROVISTA_OFFICE_POS}
        title="AeroVista Travels Dhaka Office"
        zIndex={1000}
        collisionBehavior={CollisionBehavior.REQUIRED}
        onClick={onSelect}
      >
        <Pin
          background="#1d4ed8"
          borderColor="#0f172a"
          glyphColor="#fbbf24"
          scale={1.25}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={270} onCloseClick={onSelect}>
          <div className="p-1 text-slate-900">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
              Head Office · Dhaka
            </p>
            <p className="mt-0.5 text-sm font-bold">{AGENCY_INFO.name}</p>
            <p className="mt-1 text-xs leading-snug text-slate-600">{AGENCY_INFO.address}</p>
            <p className="mt-1.5 text-xs font-semibold text-slate-800">{AGENCY_INFO.phone}</p>
            <p className="text-[11px] text-slate-500">{AGENCY_INFO.hours}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function ResultMarker({
  place,
  isSelected,
  onSelect,
  onClose,
}: {
  place: DiscoveredPlace;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.name}
        zIndex={isSelected ? 950 : 200}
        onClick={onSelect}
      >
        <Pin
          background={isSelected ? '#d97706' : '#0f172a'}
          borderColor="#ffffff"
          glyphColor="#ffffff"
          scale={isSelected ? 1.15 : 0.95}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="p-1 text-slate-900">
            <p className="text-sm font-bold leading-snug">{place.name}</p>
            {place.address && (
              <p className="mt-1 text-xs leading-snug text-slate-600">{place.address}</p>
            )}
            {typeof place.rating === 'number' && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>
                  {place.rating.toFixed(1)}
                  {place.userRatingCount ? ` (${place.userRatingCount})` : ''}
                </span>
              </p>
            )}
            {place.attributions && place.attributions.length > 0 && (
              <p className="mt-1 text-[10px] text-slate-400">
                Source: {place.attributions.map((a) => a.provider).filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function OfficeAndPlacesInteractiveLayer({
  onSelectOfficeAddress,
}: {
  onSelectOfficeAddress?: (label: string) => void;
}) {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [officeInfoOpen, setOfficeInfoOpen] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [discoveredPlaces, setDiscoveredPlaces] = useState<DiscoveredPlace[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeMode, setRouteMode] = useState<'DRIVING' | 'TRANSIT'>('DRIVING');
  const [isRouting, setIsRouting] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const routePolylinesRef = useRef<google.maps.Polyline[]>([]);

  const clearPolylines = useCallback(() => {
    routePolylinesRef.current.forEach((p) => p.setMap(null));
    routePolylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  // Autocomplete predictions using Places API (New) + SessionToken
  useEffect(() => {
    if (!placesLib || !searchInput.trim()) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        const res = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: searchInput.trim(),
          sessionToken: sessionTokenRef.current,
          locationBias: AEROVISTA_OFFICE_POS,
        });
        if (!cancelled) {
          setSuggestions(res.suggestions ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setSuggestions([]);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placesLib, searchInput]);

  const runTextSearch = useCallback(
    async (query: string, bias: google.maps.LatLngLiteral, zoom = 13) => {
      if (!placesLib || !query.trim()) return;
      setIsSearching(true);
      setSearchError(null);
      clearPolylines();
      setRouteSummary(null);

      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: query.trim(),
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'businessStatus',
            'attributions',
          ],
          locationBias: bias,
          language: 'en',
          maxResultCount: 6,
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        } as google.maps.places.SearchByTextRequest);

        const mapped: DiscoveredPlace[] = (places ?? [])
          .filter((p) => Boolean(p.location))
          .map((p) => ({
            id: p.id || Math.random().toString(36).slice(2),
            name: p.displayName || 'Point of Interest',
            address: p.formattedAddress || '',
            location: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            rating: p.rating ?? undefined,
            userRatingCount: p.userRatingCount ?? undefined,
            businessStatus: p.businessStatus ?? undefined,
            attributions: p.attributions ?? undefined,
          }));

        setDiscoveredPlaces(mapped);
        if (mapped.length > 0) {
          setSelectedPlaceId(mapped[0].id);
          setOfficeInfoOpen(false);
          if (map) {
            const bounds = new google.maps.LatLngBounds();
            mapped.forEach((item) => bounds.extend(item.location));
            map.fitBounds(bounds);
            if (mapped.length === 1) {
              map.setZoom(zoom);
            }
          }
        } else {
          setSelectedPlaceId(null);
          setSearchError('No matching places were returned for that query.');
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError(
          err instanceof Error ? err.message : 'Unable to fetch places at the moment.'
        );
      } finally {
        setIsSearching(false);
      }
    },
    [placesLib, map, clearPolylines]
  );

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setIsSearching(true);
      setSearchError(null);
      setSuggestions([]);

      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'attributions',
          ],
        });

        sessionTokenRef.current = null;
        setSearchInput(place.displayName || '');

        if (place.location) {
          const item: DiscoveredPlace = {
            id: place.id || 'selected-place',
            name: place.displayName || 'Selected Location',
            address: place.formattedAddress || '',
            location: {
              lat: place.location.lat(),
              lng: place.location.lng(),
            },
            rating: place.rating ?? undefined,
            userRatingCount: place.userRatingCount ?? undefined,
            attributions: place.attributions ?? undefined,
          };
          setDiscoveredPlaces([item]);
          setSelectedPlaceId(item.id);
          setOfficeInfoOpen(false);
          if (map) {
            map.panTo(item.location);
            map.setZoom(14);
          }
          onSelectOfficeAddress?.(item.name);
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError('Unable to retrieve place details.');
      } finally {
        setIsSearching(false);
      }
    },
    [placesLib, map, onSelectOfficeAddress]
  );

  const computeDirectionsToOffice = useCallback(
    async (origin: google.maps.LatLngLiteral, originLabel: string, mode: 'DRIVING' | 'TRANSIT') => {
      if (!routesLib || !map) return;
      setIsRouting(true);
      setRouteError(null);
      clearPolylines();

      try {
        const RouteConstructor = routesLib.Route as unknown as {
          computeRoutes: (req: Record<string, unknown>) => Promise<{
            routes?: Array<{
              distanceMeters?: number;
              durationMillis?: number;
              viewport?: google.maps.LatLngBounds | { southwest: google.maps.LatLngLiteral; northeast: google.maps.LatLngLiteral };
              createPolylines?: () => google.maps.Polyline[];
              polyline?: { encodedPolyline?: string };
            }>;
          }>;
        };

        const response = await RouteConstructor.computeRoutes({
          origin,
          destination: AEROVISTA_OFFICE_POS,
          travelMode: mode,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        });

        const primaryRoute = response?.routes?.[0];
        if (!primaryRoute) {
          setRouteError('No ground route found between these Dhaka coordinates.');
          setRouteSummary(null);
          return;
        }

        let createdLines: google.maps.Polyline[] = [];
        if (typeof primaryRoute.createPolylines === 'function') {
          createdLines = primaryRoute.createPolylines();
          createdLines.forEach((poly) => {
            poly.setOptions({
              strokeColor: '#2563eb',
              strokeOpacity: 0.92,
              strokeWeight: 5,
            });
            poly.setMap(map);
          });
        } else if (primaryRoute.polyline?.encodedPolyline) {
          const decodedPath = (routesLib.Route as unknown as {
            decode: (encoded: string) => google.maps.LatLng[];
          }).decode(primaryRoute.polyline.encodedPolyline);
          const poly = new google.maps.Polyline({
            path: decodedPath,
            geodesic: true,
            strokeColor: '#2563eb',
            strokeOpacity: 0.92,
            strokeWeight: 5,
            map,
          });
          createdLines = [poly];
        }

        routePolylinesRef.current = createdLines;

        if (primaryRoute.viewport) {
          if (primaryRoute.viewport instanceof google.maps.LatLngBounds) {
            map.fitBounds(primaryRoute.viewport);
          } else if (
            'southwest' in primaryRoute.viewport &&
            'northeast' in primaryRoute.viewport
          ) {
            const bounds = new google.maps.LatLngBounds(
              primaryRoute.viewport.southwest,
              primaryRoute.viewport.northeast
            );
            map.fitBounds(bounds);
          }
        }

        setRouteSummary({
          distanceKm: ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(1),
          durationMins: Math.max(1, Math.round((primaryRoute.durationMillis ?? 0) / 60000)),
          originLabel,
          travelMode: mode,
        });
        setOfficeInfoOpen(true);
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setRouteError(
          err instanceof Error
            ? err.message
            : 'Unable to calculate Dhaka route at the moment.'
        );
      } finally {
        setIsRouting(false);
      }
    },
    [routesLib, map, clearPolylines]
  );

  const selectedPlace = useMemo(
    () => discoveredPlaces.find((p) => p.id === selectedPlaceId) || null,
    [discoveredPlaces, selectedPlaceId]
  );

  const resetToOffice = () => {
    clearPolylines();
    setRouteSummary(null);
    setRouteError(null);
    setSelectedPlaceId(null);
    setOfficeInfoOpen(true);
    if (map) {
      map.panTo(AEROVISTA_OFFICE_POS);
      map.setZoom(15);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Search, Presets, Directions & Places Results */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Google Maps Platform Locator
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                Dhaka Office & Travel Hubs
              </h3>
            </div>
            <button
              type="button"
              onClick={resetToOffice}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 cursor-pointer shrink-0"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Center Office</span>
            </button>
          </div>

          {/* Search Bar with AutocompleteSuggestion */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSuggestions([]);
              void runTextSearch(searchInput, AEROVISTA_OFFICE_POS, 13);
            }}
            className="relative mt-4"
          >
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search Dhaka hotels, landmarks, or airports..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching || !searchInput.trim()}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shrink-0"
              >
                {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
              </button>
            </div>

            {suggestions.length > 0 && (
              <ul className="absolute left-0 right-0 top-12 z-20 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                {suggestions.map((item, idx) => (
                  <li key={item.placePrediction?.placeId || idx}>
                    <button
                      type="button"
                      onClick={() => void handleSelectSuggestion(item)}
                      className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{item.placePrediction?.text.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>

          {/* Quick Hub Search Chips */}
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Explore Hubs & Surrounding Hotels
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {EXPLORER_QUERIES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSearchInput(preset.label);
                    setSuggestions([]);
                    void runTextSearch(preset.query, preset.bias, preset.zoom);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Airport-to-Office Route Calculator */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <PlaneLanding className="h-4 w-4 text-blue-600" />
                <span>Route from Hazrat Shahjalal Airport (DAC)</span>
              </div>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
                {(['DRIVING', 'TRANSIT'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setRouteMode(m);
                      void computeDirectionsToOffice(
                        DAC_AIRPORT_POS,
                        'Hazrat Shahjalal Airport (DAC)',
                        m
                      );
                    }}
                    className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                      routeMode === m
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m === 'DRIVING' ? 'Car' : 'Transit'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={isRouting}
                onClick={() =>
                  void computeDirectionsToOffice(
                    DAC_AIRPORT_POS,
                    'Hazrat Shahjalal Airport (DAC)',
                    routeMode
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {isRouting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" />
                )}
                <span>Trace Airport → Office Route</span>
              </button>

              {selectedPlace && (
                <button
                  type="button"
                  disabled={isRouting}
                  onClick={() =>
                    void computeDirectionsToOffice(
                      selectedPlace.location,
                      selectedPlace.name,
                      routeMode
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Route from Selected</span>
                </button>
              )}
            </div>

            {routeSummary && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs">
                <span className="font-medium text-slate-700 truncate pr-2">
                  From {routeSummary.originLabel}
                </span>
                <span className="font-mono font-bold text-blue-700 whitespace-nowrap tabular-nums">
                  {routeSummary.distanceKm} km · {routeSummary.durationMins} min
                </span>
              </div>
            )}

            {routeError && (
              <p className="mt-2 text-xs font-medium text-red-700">{routeError}</p>
            )}
          </div>

          {searchError && (
            <p className="mt-3 text-xs font-medium text-amber-800">{searchError}</p>
          )}
        </div>

        {/* Discovered Places Result Cards */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          {discoveredPlaces.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {discoveredPlaces.map((place) => {
                const active = selectedPlaceId === place.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlaceId(place.id);
                      setOfficeInfoOpen(false);
                      if (map) {
                        map.panTo(place.location);
                        map.setZoom(15);
                      }
                    }}
                    className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-500 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{place.name}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {place.address || 'Verified Google Place'}
                      </p>
                    </div>
                    {typeof place.rating === 'number' && (
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-amber-700 tabular-nums">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {place.rating.toFixed(1)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-slate-500">
              Anchored at <span className="font-semibold text-slate-700">{AGENCY_INFO.shortAddress}</span>. Select a hub chip or search any Dhaka location to view nearby hotels and travel times.
            </p>
          )}
        </div>
      </div>

      {/* Right Column: Live Interactive Google Map */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-7">
        {(loadingStatus === APILoadingStatus.FAILED ||
          loadingStatus === APILoadingStatus.AUTH_FAILURE) && (
          <div className="flex h-[440px] flex-col items-center justify-center bg-slate-900 p-6 text-center text-white">
            <MapPin className="h-8 w-8 text-amber-400" />
            <p className="mt-3 font-display text-lg font-bold">
              Interactive Map Temporarily Unavailable
            </p>
            <p className="mt-1.5 max-w-md text-xs text-slate-300">
              {AGENCY_INFO.address} · Call {AGENCY_INFO.phone} for turn-by-turn directions to our Adabar, Mohammadpur office.
            </p>
          </div>
        )}

        <div className="h-[440px] w-full">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={AEROVISTA_OFFICE_POS}
            defaultZoom={15}
            gestureHandling="greedy"
            mapTypeControl={false}
            streetViewControl={false}
            fullscreenControl={true}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <OfficeMarkerWithInfo
              isSelected={officeInfoOpen}
              onSelect={() => setOfficeInfoOpen((prev) => !prev)}
            />

            <AdvancedMarker
              position={DAC_AIRPORT_POS}
              title="Hazrat Shahjalal International Airport (DAC)"
              zIndex={400}
            >
              <Pin background="#0f172a" borderColor="#f59e0b" glyphColor="#f59e0b" scale={1.0} />
            </AdvancedMarker>

            {discoveredPlaces.map((place) => (
              <ResultMarker
                key={place.id}
                place={place}
                isSelected={selectedPlaceId === place.id}
                onSelect={() => {
                  setSelectedPlaceId(place.id);
                  setOfficeInfoOpen(false);
                }}
                onClose={() => setSelectedPlaceId(null)}
              />
            ))}
          </GoogleMap>
        </div>
      </div>
    </div>
  );
}

export default function DhakaOfficeMap({
  onSelectPlaceLabel,
}: {
  onSelectPlaceLabel?: (label: string) => void;
}) {
  const buildTimeKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [apiKey, setApiKey] = useState<string>(buildTimeKey);
  const [checkedRuntimeKey, setCheckedRuntimeKey] = useState<boolean>(Boolean(buildTimeKey));

  useEffect(() => {
    if (buildTimeKey) return;
    let active = true;
    fetch('/api/maps-config')
      .then((res) => (res.ok ? res.json() : { apiKey: '' }))
      .then((data: { apiKey?: string }) => {
        if (active && data.apiKey) {
          setApiKey(data.apiKey);
        }
      })
      .catch(() => {
        // Fallback handled gracefully below
      })
      .finally(() => {
        if (active) setCheckedRuntimeKey(true);
      });
    return () => {
      active = false;
    };
  }, [buildTimeKey]);

  if (!checkedRuntimeKey) {
    return (
      <div className="flex h-[440px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-600">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-blue-600" />
        <span>Initializing Google Maps locator...</span>
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Dhaka Office Location
        </p>
        <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
          {AGENCY_INFO.name} — Adabar, Mohammadpur
        </h3>
        <p className="mt-2 text-sm text-slate-600">{AGENCY_INFO.address}</p>
        <p className="mt-2 text-xs text-slate-500">
          Maps API key not detected in runtime configuration. Contact {AGENCY_INFO.phone} for office directions.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="BD" libraries={['marker', 'places', 'routes']}>
      <OfficeAndPlacesInteractiveLayer onSelectOfficeAddress={onSelectPlaceLabel} />
    </APIProvider>
  );
}
