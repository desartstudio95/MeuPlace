import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Hotel,
  Search,
  MapPin,
  Star,
  SlidersHorizontal,
  X,
  ArrowLeft,
  DollarSign,
  Sparkles,
  Check,
} from 'lucide-react';
import { Resort } from '@/types';
import { resortService } from '@/services/resortService';
import { ResortCard, ResortCardSkeleton } from '@/components/ResortCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SEO } from '@/components/SEO';
import {
  extractResortNumericPrice,
  filterAndSortResorts,
  HotelFilterCriteria,
  isPublishedResort,
} from '@/utils/homepageSections';

const PAGE_BATCH_SIZE = 12;

export function Hotels() {
  const [resorts, setResorts] = useState<Resort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros interactivos
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<HotelFilterCriteria['sortBy']>('recent');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Carregamento progressivo
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  useEffect(() => {
    let active = true;
    const loadResorts = async () => {
      try {
        setLoading(true);
        setError(null);
        const allResorts = await resortService.getResorts();
        if (!active) return;
        setResorts(allResorts.filter(isPublishedResort));
      } catch (err) {
        console.error('Erro ao carregar hotéis:', err);
        if (active) {
          setError('Não foi possível carregar os hotéis neste momento. Por favor, tente novamente.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadResorts();
    return () => {
      active = false;
    };
  }, []);

  // Localizações reais disponíveis nos hotéis publicados
  const availableLocations = useMemo(() => {
    const locs = new Set<string>();
    resorts.forEach((r) => {
      if (r.location && typeof r.location === 'string') {
        locs.add(r.location.trim());
      }
    });
    return Array.from(locs).sort((a, b) => a.localeCompare(b, 'pt'));
  }, [resorts]);

  // Características/comodidades reais disponíveis nos hotéis publicados
  const availableAmenities = useMemo(() => {
    const counts = new Map<string, number>();
    resorts.forEach((r) => {
      if (Array.isArray(r.amenities)) {
        r.amenities.forEach((item) => {
          const clean = typeof item === 'string' ? item.trim() : '';
          if (clean) {
            counts.set(clean, (counts.get(clean) || 0) + 1);
          }
        });
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt'))
      .map(([name]) => name);
  }, [resorts]);

  // Verifica se existem hotéis com preço numérico detectável
  const hasNumericPrices = useMemo(() => {
    return resorts.some((r) => extractResortNumericPrice(r.price) !== null);
  }, [resorts]);

  const filteredResorts = useMemo(() => {
    const parsedMaxPrice = maxPrice.trim() ? Number(maxPrice) : null;
    return filterAndSortResorts(resorts, {
      search: searchTerm,
      location: selectedLocation,
      minRating,
      maxPrice: parsedMaxPrice && !Number.isNaN(parsedMaxPrice) ? parsedMaxPrice : null,
      amenities: selectedAmenities,
      sortBy,
    });
  }, [resorts, searchTerm, selectedLocation, minRating, maxPrice, selectedAmenities, sortBy]);

  // Reset paginação progressiva ao alterar filtros
  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [searchTerm, selectedLocation, minRating, maxPrice, selectedAmenities, sortBy]);

  const visibleResorts = filteredResorts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredResorts.length;

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    Boolean(selectedLocation) ||
    minRating > 0 ||
    Boolean(maxPrice.trim()) ||
    selectedAmenities.length > 0;

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedLocation('');
    setMinRating(0);
    setMaxPrice('');
    setSelectedAmenities([]);
    setSortBy('recent');
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((item) => item !== amenity) : [...prev, amenity]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      <SEO
        title="Resorts & Hotéis em Moçambique"
        description="Explore todos os resorts, lodges e hotéis publicados no MeuPlace em Moçambique. Filtre por localização, classificação, preço e comodidades."
      />

      {/* Cabeçalho Editorial */}
      <section className="bg-gradient-to-br from-brand-purple-light/45 via-white to-brand-green-light/55 border-b border-gray-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-purple hover:text-brand-purple-hover mb-3 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Voltar à Página Inicial</span>
              </Link>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-green text-brand-navy text-[11px] font-extrabold uppercase tracking-wider">
                  <Hotel className="h-3.5 w-3.5" />
                  <span>Hospitalidade & Estadias</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy tracking-tight">
                Resorts & Hotéis em Moçambique
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                Descubra todos os hotéis, resorts e lodges publicados no MeuPlace com contactos directos, tarifas e comodidades.
              </p>
            </div>

            {!loading && (
              <div className="bg-white/90 backdrop-blur-xs border border-brand-purple/20 rounded-2xl px-4 py-3 shadow-2xs shrink-0 self-start sm:self-center">
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Disponíveis
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-brand-purple">
                  {filteredResorts.length}{' '}
                  <span className="text-sm font-semibold text-brand-navy">
                    {filteredResorts.length === 1 ? 'hotel' : 'hotéis'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Barra Principal de Pesquisa e Controlo */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Pesquisa textual */}
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-purple pointer-events-none" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar hotel, cidade ou comodidade..."
                aria-label="Pesquisar hotéis"
                className="pl-10 h-11 rounded-xl border-gray-200 focus:border-brand-purple"
              />
            </div>

            {/* Filtro de Localização */}
            <div className="md:col-span-3 relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700 pointer-events-none" />
              <select
                aria-label="Filtrar por localização"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 bg-white text-sm font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
              >
                <option value="">Todas as localizações</option>
                {availableLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro de Classificação */}
            <div className="md:col-span-2 relative">
              <Star className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-purple pointer-events-none" />
              <select
                aria-label="Filtrar por classificação mínima"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full h-11 pl-9 pr-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
              >
                <option value={0}>Qualquer nota</option>
                <option value={4}>4.0+ estrelas</option>
                <option value={4.5}>4.5+ estrelas</option>
                <option value={4.8}>4.8+ estrelas</option>
                <option value={5}>5.0 estrelas</option>
              </select>
            </div>

            {/* Ordenação / Toggle Mobile de Mais Filtros */}
            <div className="md:col-span-2 flex gap-2">
              <select
                aria-label="Ordenar hotéis"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as HotelFilterCriteria['sortBy'])}
                className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-white text-sm font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
              >
                <option value="recent">Mais recentes</option>
                <option value="rating_desc">Melhor classificação</option>
                {hasNumericPrices && <option value="price_asc">Menor preço</option>}
                {hasNumericPrices && <option value="price_desc">Maior preço</option>}
                <option value="name_asc">Nome (A–Z)</option>
              </select>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowFiltersMobile(!showFiltersMobile)}
                className="md:hidden h-11 px-3 rounded-xl border-brand-purple/30 text-brand-purple shrink-0"
                aria-label="Mais filtros"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Preço & Características */}
          <div className={`${showFiltersMobile ? 'block' : 'hidden md:block'} pt-3 border-t border-gray-100 space-y-3`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Filtro de Preço (quando disponível) */}
              {hasNumericPrices && (
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-bold text-brand-navy flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Preço máx./noite:</span>
                  </label>
                  <div className="w-36">
                    <Input
                      type="number"
                      min={0}
                      placeholder="Ex: 20000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[10000, 20000, 35000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMaxPrice(maxPrice === String(preset) ? '' : String(preset))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                          maxPrice === String(preset)
                            ? 'bg-brand-green text-brand-navy'
                            : 'bg-brand-green-light/70 text-emerald-900 hover:bg-brand-green/60'
                        }`}
                      >
                        Até {preset.toLocaleString('pt-PT')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-purple hover:text-brand-purple-hover self-start lg:self-auto"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Limpar todos os filtros</span>
                </button>
              )}
            </div>

            {/* Chips de Características / Comodidades */}
            {availableAmenities.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-500 mr-1 inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
                  Características:
                </span>
                {availableAmenities.slice(0, 14).map((amenity) => {
                  const active = selectedAmenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-brand-purple text-white border-brand-purple shadow-2xs'
                          : 'bg-white text-slate-600 border-gray-200 hover:border-brand-purple/40 hover:text-brand-purple'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{amenity}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Estado de Erro */}
        {error && (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
            <p className="text-sm text-rose-700 font-medium mb-3">{error}</p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-brand-purple hover:bg-brand-purple-hover text-white rounded-xl"
            >
              Tentar Novamente
            </Button>
          </div>
        )}

        {/* Skeletons de Carregamento (2 colunas em mobile) */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ResortCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {/* Listagem Real em Grelha Responsiva */}
        {!loading && !error && visibleResorts.length > 0 && (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                A apresentar <strong className="text-brand-navy">{visibleResorts.length}</strong> de{' '}
                <strong className="text-brand-navy">{filteredResorts.length}</strong>{' '}
                {filteredResorts.length === 1 ? 'hotel' : 'hotéis'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {visibleResorts.map((resort) => (
                <ResortCard key={resort.id} resort={resort} compact showContactBadge />
              ))}
            </div>

            {hasMore && (
              <div className="pt-4 text-center">
                <Button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)}
                  className="bg-brand-purple hover:bg-brand-purple-hover text-white font-bold px-8 rounded-xl shadow-xs"
                >
                  Carregar mais hotéis (restam {filteredResorts.length - visibleResorts.length})
                </Button>
              </div>
            )}
          </>
        )}

        {/* Estado Vazio */}
        {!loading && !error && filteredResorts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mx-auto">
              <Hotel className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-brand-navy">
              {resorts.length === 0
                ? 'Nenhum hotel publicado no momento'
                : 'Nenhum hotel corresponde aos filtros seleccionados'}
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {resorts.length === 0
                ? 'Volte em breve para descobrir novos resorts, lodges e hotéis parceiros em Moçambique.'
                : 'Experimente ajustar a localização, classificação ou limpar os filtros de pesquisa.'}
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                onClick={clearFilters}
                className="bg-brand-green hover:bg-brand-green-hover text-brand-navy font-bold rounded-xl"
              >
                Limpar Filtros
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
