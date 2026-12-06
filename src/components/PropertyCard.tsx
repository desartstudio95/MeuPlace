import React, { useState, useRef } from 'react';
import { Property } from '@/types';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  Heart,
  ChevronLeft,
  ChevronRight,
  Star,
  BadgeCheck,
  Check,
  ArrowRight,
  Car
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useCompare } from '@/context/CompareContext';
import { useFavorites } from '@/context/FavoriteContext';
import { formatPropertyPrice, isRecentProperty, formatTransactionType } from '@/utils/propertyFormatters';
import { trackPropertyEvent } from '@/services/propertyEventService';
import { calculatePropertyFreshness } from '@/utils/propertyFreshness';

export interface PropertyCardProps {
  property: Property;
  className?: string;
  isHighlighted?: boolean;
}

const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="%23f3f4f6"><rect width="600" height="400" fill="%23f3f4f6"/><path d="M220 220l40-50 50 60 70-90 80 100H140z" fill="%23d1d5db"/><circle cx="230" cy="140" r="30" fill="%23e5e7eb"/><text x="50%25" y="75%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-family="sans-serif" font-size="16" font-weight="500">Imagem indisponível</text></svg>';

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  className = '',
  isHighlighted = false
}) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Swipe / Drag touch and mouse handlers for carousel
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isDragging = useRef<boolean>(false);
  const dragStartX = useRef<number | null>(null);
  const hasDragged = useRef<boolean>(false);

  // Contextos centralizados (Sem N+1 reads)
  const { addToCompare, removeFromCompare, isComparing } = useCompare();
  const { isFavorite, toggleFavorite } = useFavorites();

  const comparing = isComparing(property.id);
  const isFav = isFavorite(property.id);

  const images = Array.isArray(property.images) && property.images.length > 0
    ? property.images
    : [];

  const currentImageSrc = imageError || images.length === 0
    ? FALLBACK_IMAGE
    : images[currentImageIndex] || FALLBACK_IMAGE;

  const nextImage = (e?: React.MouseEvent | Event) => {
    if (e && 'preventDefault' in e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (images.length > 1) {
      setImageLoaded(false);
      setImageError(false);
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = (e?: React.MouseEvent | Event) => {
    if (e && 'preventDefault' in e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (images.length > 1) {
      setImageLoaded(false);
      setImageError(false);
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    if (images.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (images.length <= 1 || touchStartX.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current !== null ? touchStartY.current - e.changedTouches[0].clientY : 0;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 35) {
      if (diffX > 0) {
        nextImage();
      } else {
        prevImage();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Mouse drag handlers for desktop swipe/drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (images.length <= 1) return;
    isDragging.current = true;
    dragStartX.current = e.clientX;
    hasDragged.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || dragStartX.current === null) return;
    const diffX = dragStartX.current - e.clientX;
    if (Math.abs(diffX) > 10) {
      hasDragged.current = true;
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    if (dragStartX.current !== null && images.length > 1) {
      const diffX = dragStartX.current - e.clientX;
      if (Math.abs(diffX) > 35) {
        if (diffX > 0) {
          nextImage();
        } else {
          prevImage();
        }
      }
    }
    isDragging.current = false;
    dragStartX.current = null;
  };

  const handleImageClick = (e: React.MouseEvent) => {
    if (hasDragged.current) {
      e.preventDefault();
      e.stopPropagation();
      hasDragged.current = false;
      return;
    }
    trackPropertyEvent({
      eventType: 'property_open',
      propertyId: property.id,
      source: 'property_card_image'
    });
    navigate(`/properties/${property.id}`);
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (comparing) {
      removeFromCompare(property.id);
      trackPropertyEvent({
        eventType: 'compare_remove',
        propertyId: property.id,
        source: 'property_card'
      });
    } else {
      addToCompare(property);
      trackPropertyEvent({
        eventType: 'compare_add',
        propertyId: property.id,
        source: 'property_card'
      });
    }
  };

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite(property.id);
  };

  const handleCardNavigate = () => {
    trackPropertyEvent({
      eventType: 'property_open',
      propertyId: property.id,
      source: 'property_card'
    });
    navigate(`/properties/${property.id}`);
  };

  // Avaliação de Badges com Dados Reais
  const freshness = calculatePropertyFreshness(property);
  const isVerified = property.verificationStatus === 'approved';
  const isPromoted = Boolean(property.isPromoted || isHighlighted);
  const isNew = isRecentProperty(property.createdAt, 14);
  const transactionLabel = formatTransactionType(property.type);
  const isRent = transactionLabel === 'Arrendamento';

  const statusLabel =
    property.status === 'sold' || property.status === 'Vendido'
      ? 'Vendido'
      : property.status === 'rented' || property.status === 'Arrendado'
      ? 'Arrendado'
      : null;

  // Características reais
  const hasBedrooms = typeof property.bedrooms === 'number' && property.bedrooms > 0;
  const hasBathrooms = typeof property.bathrooms === 'number' && property.bathrooms > 0;
  const hasArea = typeof property.area === 'number' && property.area > 0;
  const hasParking = Array.isArray(property.features) && property.features.some(f =>
    typeof f === 'string' && (f.toLowerCase().includes('estacionamento') || f.toLowerCase().includes('garagem'))
  );

  const hasAnyCharacteristics = hasBedrooms || hasBathrooms || hasArea || hasParking;

  return (
    <article
      id={`property-card-${property.id}`}
      className={`group relative flex flex-col h-full w-full min-w-0 rounded-xl sm:rounded-2xl bg-white border transition-all duration-300 shadow-[0_2px_10px_rgba(15,36,71,0.05)] hover:shadow-[0_12px_28px_rgba(15,36,71,0.1)] hover:-translate-y-1 overflow-hidden ${
        isPromoted
          ? 'border-brand-purple/40 ring-1 ring-brand-purple/20'
          : 'border-gray-200/80 hover:border-brand-purple/40'
      } ${className}`}
    >
      {/* Imagem e Carrossel Interativo */}
      <div
        className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-gray-100 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { isDragging.current = false; }}
      >
        {!imageLoaded && (
          <Skeleton className="absolute inset-0 w-full h-full rounded-none" />
        )}

        <div
          onClick={handleImageClick}
          className="block w-full h-full select-none"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              navigate(`/properties/${property.id}`);
            }
          }}
          aria-label={`Ver detalhes de ${property.title}`}
        >
          <img
            src={currentImageSrc}
            alt={property.title || 'Imóvel no MeuPlace'}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setImageError(true)}
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out select-none pointer-events-none ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Scrim sutil para contraste dos badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none" />

        {/* Badges Flutuantes (Superior Esquerdo) */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-wrap gap-1 max-w-[74%] pointer-events-none">
          {/* Tipo de Transação: Venda (Verde) / Arrendamento (Lilás) */}
          <span
            className={`inline-flex items-center px-1.5 py-0.5 sm:px-2.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider rounded sm:rounded-md shadow-xs ${
              isRent
                ? 'bg-brand-purple text-white'
                : 'bg-brand-green text-brand-navy'
            }`}
          >
            {transactionLabel}
          </span>

          {/* Botão flutuante de destaque verde com efeito de piscar */}
          {isPromoted && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2 bg-brand-green/95 text-gray-950 text-[9px] sm:text-[10px] font-extrabold rounded sm:rounded-md shadow-md border border-brand-green-hover animate-pulse-glow-green">
              <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-600 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-800"></span>
              </span>
              <Star className="w-2.5 h-2.5 fill-current text-gray-950 hidden sm:inline" />
              <span>Destaque</span>
            </span>
          )}

          {isVerified && (
            <span
              className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 py-0.5 sm:px-2 bg-emerald-700/95 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-semibold rounded sm:rounded-md shadow-xs"
              title="Imóvel com documentação verificada pela equipa do MeuPlace"
            >
              <BadgeCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
              <span className="hidden sm:inline">Verificado</span>
            </span>
          )}

          {freshness.freshnessState === 'fresh' && !isVerified && (
            <span
              className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-800/90 backdrop-blur-xs text-white text-[10px] font-medium rounded-md shadow-xs"
              title={freshness.reason}
            >
              <Check className="w-2.5 h-2.5 text-white" />
              {freshness.daysSinceConfirmation === 0 ? 'Hoje' : `${freshness.daysSinceConfirmation}d`}
            </span>
          )}

          {isNew && (
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 bg-brand-purple-light text-purple-900 text-[10px] font-bold rounded-md shadow-xs">
              Novo
            </span>
          )}

          {statusLabel && (
            <span className="inline-flex items-center px-1.5 py-0.5 sm:px-2 bg-brand-navy/90 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded sm:rounded-md shadow-xs">
              {statusLabel}
            </span>
          )}
        </div>

        {/* Botão de Favorito (Superior Direito) */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10">
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-brand-purple shadow-md backdrop-blur-xs flex items-center justify-center transition-all duration-200 active:scale-90 focus:outline-none focus:ring-2 focus:ring-brand-purple"
          >
            <Heart
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                isFav
                  ? 'fill-brand-purple text-brand-purple'
                  : 'text-slate-600 hover:text-brand-purple'
              }`}
            />
          </button>
        </div>

        {/* Navegação do Carrossel de Imagens */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Imagem anterior"
              className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 p-1 sm:p-1.5 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity z-10 focus:opacity-100"
            >
              <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Próxima imagem"
              className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 p-1 sm:p-1.5 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity z-10 focus:opacity-100"
            >
              <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10 pointer-events-none bg-black/35 px-1.5 sm:px-2 py-0.5 rounded-full backdrop-blur-xs">
              {images.slice(0, 5).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === currentImageIndex
                      ? 'w-2.5 sm:w-3.5 bg-brand-green shadow-xs'
                      : 'w-1 bg-white/70'
                  }`}
                />
              ))}
              {images.length > 5 && (
                <span className="text-[8px] sm:text-[9px] text-white/90 font-medium ml-0.5">
                  +{images.length - 5}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Conteúdo Limpo e Compacto do Cartão */}
      <div className="p-2.5 sm:p-4 flex flex-col flex-grow justify-between gap-2 sm:gap-3 bg-white min-w-0">
        <div className="min-w-0">
          {/* Tipologia discreta */}
          <div className="text-[9px] sm:text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">
            {property.category || 'Imóvel'}
          </div>

          {/* Título com Link Semântico */}
          <h3 className="font-bold text-brand-navy text-[13px] sm:text-[15px] leading-snug line-clamp-1 group-hover:text-brand-purple transition-colors mb-0.5 sm:mb-1">
            <Link
              to={`/properties/${property.id}`}
              onClick={() => trackPropertyEvent({
                eventType: 'property_open',
                propertyId: property.id,
                source: 'property_card_title'
              })}
              className="focus:outline-none focus:underline"
            >
              {property.title}
            </Link>
          </h3>

          {/* Localização compacta */}
          <div className="flex items-center text-slate-500 text-[11px] sm:text-xs mb-1.5 sm:mb-2.5 min-w-0">
            <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 text-brand-purple flex-shrink-0" />
            <span className="truncate">{property.location || 'Moçambique'}</span>
          </div>

          {/* Preço em Lilás proporcional */}
          <div className="text-sm sm:text-lg font-extrabold text-purple-800 tracking-tight leading-tight truncate">
            {formatPropertyPrice(property.price, property.currency, property.type)}
          </div>
        </div>

        {/* Características Reais + Botões de Acção */}
        <div className="pt-2 sm:pt-3 border-t border-gray-100 flex flex-col gap-2 sm:gap-3 mt-auto min-w-0">
          {hasAnyCharacteristics && (
            <div className="flex flex-wrap items-center gap-y-1 gap-x-2 sm:gap-x-3 text-[10px] sm:text-xs text-slate-600">
              {hasBedrooms && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                  <Bed className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" />
                  {property.bedrooms} {property.bedrooms === 1 ? 'qto' : 'qtos'}
                </span>
              )}
              {hasBathrooms && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                  <Bath className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" />
                  {property.bathrooms} WC
                </span>
              )}
              {hasArea && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                  <Maximize className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" />
                  {property.area} m²
                </span>
              )}
              {hasParking && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                  <Car className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" />
                  Estac.
                </span>
              )}
            </div>
          )}

          {/* Barra de Acções Responsiva: empilha em smartphones estreitos (2 col) e alinha lado a lado >= sm */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCompareClick}
              aria-label={comparing ? 'Remover este imóvel da comparação' : 'Comparar este imóvel'}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold rounded-lg sm:rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-green whitespace-nowrap ${
                comparing
                  ? 'bg-brand-green-light border-brand-green text-emerald-900'
                  : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              {comparing ? (
                <span className="inline-flex items-center justify-center gap-1">
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-700 stroke-[2.5]" />
                  Comparando
                </span>
              ) : (
                'Comparar'
              )}
            </button>

            <button
              type="button"
              onClick={handleCardNavigate}
              aria-label={`Ver detalhes do imóvel ${property.title}`}
              className="flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-brand-purple bg-brand-purple-light/50 hover:bg-brand-purple-light border border-brand-purple/30 rounded-lg sm:rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-brand-purple whitespace-nowrap"
            >
              <span className="text-brand-purple font-extrabold">Ver imóvel</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-purple stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

/**
 * Skeleton com geometria e proporções rigorosamente idênticas ao PropertyCard
 * para prevenir layout shift (CLS) durante o carregamento de listagens.
 */
export const PropertyCardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`w-full min-w-0 rounded-xl sm:rounded-2xl bg-white border border-gray-200/80 shadow-xs overflow-hidden flex flex-col h-full ${className}`}>
      <div className="w-full aspect-[4/3] sm:aspect-[16/10] bg-gray-100 relative">
        <Skeleton className="w-full h-full rounded-none" />
      </div>

      <div className="p-2.5 sm:p-4 flex flex-col flex-grow justify-between gap-2 sm:gap-3 bg-white">
        <div className="space-y-1.5 sm:space-y-2">
          <Skeleton className="h-2.5 sm:h-3 w-16 sm:w-20" />
          <Skeleton className="h-3.5 sm:h-4 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-4 sm:h-5 w-24 sm:w-32 mt-1" />
        </div>

        <div className="pt-2 sm:pt-3 border-t border-gray-100 space-y-2 sm:space-y-3 mt-auto">
          <div className="flex gap-2 sm:gap-3">
            <Skeleton className="h-3 sm:h-3.5 w-12 sm:w-14" />
            <Skeleton className="h-3 sm:h-3.5 w-10 sm:w-12" />
            <Skeleton className="h-3 sm:h-3.5 w-10 sm:w-12" />
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-1.5 sm:gap-2">
            <Skeleton className="h-7 sm:h-8 w-full sm:w-24 rounded-lg sm:rounded-xl" />
            <Skeleton className="h-8 flex-1 rounded-lg sm:rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
