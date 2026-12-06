import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowRight, Hotel, Phone } from 'lucide-react';
import { Resort } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const FALLBACK_RESORT_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="375" viewBox="0 0 600 375" fill="%23f3f4f6"><rect width="600" height="375" fill="%23f3f4f6"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-family="sans-serif" font-size="16" font-weight="500">Hotel sem imagem</text></svg>';

export interface ResortCardProps {
  resort: Resort;
  compact?: boolean;
  showContactBadge?: boolean;
}

export const ResortCard: React.FC<ResortCardProps> = ({
  resort,
  compact = true,
  showContactBadge = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const amenities = Array.isArray(resort.amenities) ? resort.amenities.filter(Boolean) : [];
  const ratingValue = typeof resort.rating === 'number' ? resort.rating.toFixed(1) : resort.rating || '5.0';
  const hasPhone = Boolean(resort.contact?.phone);

  return (
    <Link
      to={`/resort/${resort.id}`}
      className="group/card flex flex-col w-full min-w-0 h-full bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 hover:border-brand-purple/40 shadow-[0_2px_10px_rgba(15,36,71,0.04)] hover:shadow-[0_10px_24px_rgba(15,36,71,0.1)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
      aria-label={`Ver detalhes de ${resort.name}`}
    >
      {/* Imagem Compacta 16:10 */}
      <div className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden shrink-0">
        <img
          src={imgError || !resort.image ? FALLBACK_RESORT_IMAGE : resort.image}
          alt={resort.name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 pointer-events-none" />

        {/* Etiqueta Hotel / Resort */}
        <span className="absolute top-2 left-2 bg-brand-green/95 text-brand-navy px-1.5 py-0.5 rounded sm:rounded-md text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 shadow-xs">
          <Hotel className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
          <span>Hotel</span>
        </span>

        {/* Classificação */}
        <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-xs px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full flex items-center gap-0.5 sm:gap-1 shadow-xs">
          <Star className="h-3 w-3 text-brand-purple fill-brand-purple" />
          <span className="text-[10px] sm:text-xs font-bold text-brand-navy">{ratingValue}</span>
        </div>
      </div>

      {/* Conteúdo Compacto */}
      <div className={`${compact ? 'p-2.5 sm:p-3.5' : 'p-3 sm:p-4'} flex flex-col flex-grow justify-between gap-1.5 sm:gap-2 min-w-0 bg-white`}>
        <div className="min-w-0 space-y-1">
          <h3 className="text-[13px] sm:text-sm font-bold text-brand-navy group-hover/card:text-brand-purple transition-colors leading-snug line-clamp-1">
            {resort.name}
          </h3>

          <div className="flex items-center text-slate-500 text-[11px] sm:text-xs min-w-0">
            <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 text-emerald-700 shrink-0" />
            <span className="truncate font-medium">{resort.location || 'Moçambique'}</span>
          </div>

          {resort.description && (
            <p className="text-[11px] text-slate-500 line-clamp-1 leading-snug">
              {resort.description}
            </p>
          )}

          {amenities.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              {amenities.slice(0, 2).map((amenity, idx) => (
                <span
                  key={idx}
                  className="inline-block px-1.5 py-0.5 rounded bg-brand-green-light/80 text-emerald-900 text-[9px] sm:text-[10px] font-semibold truncate max-w-[90px] sm:max-w-[115px]"
                >
                  {amenity}
                </span>
              ))}
              {amenities.length > 2 && (
                <span className="text-[9px] sm:text-[10px] font-semibold text-purple-800 bg-brand-purple-light/70 px-1.5 py-0.5 rounded">
                  +{amenities.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Rodapé com Preço, Contacto (opcional) e Acção */}
        <div className="pt-2 border-t border-gray-100 mt-auto flex items-center justify-between gap-1.5 min-w-0">
          <div className="min-w-0">
            <p className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-semibold tracking-wider leading-none mb-0.5">
              Tarifa / noite
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-purple-800 truncate leading-tight">
              {resort.price || 'Sob Consulta'}
            </p>
            {showContactBadge && hasPhone && (
              <p className="hidden sm:flex items-center gap-1 text-[10px] text-slate-500 mt-0.5 truncate">
                <Phone className="h-2.5 w-2.5 text-emerald-700 shrink-0" />
                <span className="truncate">{resort.contact.phone}</span>
              </p>
            )}
          </div>

          <span
            className="inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg bg-brand-purple-light/60 text-brand-purple group-hover/card:bg-brand-purple group-hover/card:text-white text-[10px] sm:text-xs font-bold transition-colors shrink-0"
          >
            <span className="hidden sm:inline">Ver</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export const ResortCardSkeleton: React.FC = () => (
  <div className="w-full min-w-0 rounded-xl sm:rounded-2xl bg-white border border-gray-200/80 overflow-hidden flex flex-col h-full">
    <Skeleton className="w-full aspect-[16/10] rounded-none" />
    <div className="p-2.5 sm:p-3.5 flex flex-col flex-grow justify-between gap-2">
      <div className="space-y-1.5">
        <Skeleton className="h-3.5 sm:h-4 w-4/5" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <div className="flex gap-1 pt-0.5">
          <Skeleton className="h-4 w-14 rounded" />
          <Skeleton className="h-4 w-12 rounded" />
        </div>
      </div>
      <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-10 sm:w-14 rounded-lg" />
      </div>
    </div>
  </div>
);
