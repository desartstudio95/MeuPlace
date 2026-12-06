import { FeaturedAgent, HomepageConfig, PremiumAgency, Resort } from '@/types';

export type SectionRenderState = 'hidden' | 'minimized' | 'expanded';

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  eliteAgencies: {
    visible: true,
  },
  featuredAgents: {
    visible: true,
  },
};

/**
 * Determina o estado de renderização de uma secção de destaque na homepage:
 * - 'hidden': O administrador ocultou manualmente a secção (nunca mostrar aos visitantes)
 * - 'minimized': A secção está activa/visível, mas não existem itens em destaque
 * - 'expanded': A secção está activa/visível e existem itens em destaque
 */
export function resolveSectionRenderState(
  isSectionVisible: boolean,
  featuredItemsCount: number
): SectionRenderState {
  if (!isSectionVisible) {
    return 'hidden';
  }
  if (featuredItemsCount <= 0) {
    return 'minimized';
  }
  return 'expanded';
}

/**
 * Filtra e ordena imobiliárias activas/destacadas pela ordem administrativa configurada.
 */
export function getActiveOrderedAgencies(agencies: PremiumAgency[]): PremiumAgency[] {
  return agencies
    .filter((agency) => agency.isActive === true)
    .slice()
    .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
}

/**
 * Filtra e ordena agentes em destaque activos pela ordem administrativa configurada.
 * Documentos legados sem `isActive` explícito são considerados activos até serem desactivados.
 */
export function getActiveOrderedAgents(agents: FeaturedAgent[]): FeaturedAgent[] {
  return agents
    .filter((agent) => agent.isActive !== false)
    .slice()
    .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
}

/**
 * Avalia se um hotel/resort cumpre as regras de publicação do sistema.
 */
export function isPublishedResort(resort: Partial<Resort>): boolean {
  if (!resort || !resort.name) return false;
  if (
    resort.isActive === false ||
    resort.isPublished === false ||
    resort.isApproved === false ||
    resort.hidden === true
  ) {
    return false;
  }
  const status = typeof resort.status === 'string' ? resort.status.trim().toLowerCase() : '';
  if (
    status &&
    ['inactive', 'inativo', 'hidden', 'oculto', 'pending', 'pendente', 'draft', 'rascunho', 'rejected', 'rejeitado'].includes(status)
  ) {
    return false;
  }
  return true;
}

/**
 * Extrai valor numérico aproximado de uma string de preço de hotel (ex: "18.000 MZN/noite" -> 18000).
 * Retorna null para preços textuais como "Sob Consulta".
 */
export function extractResortNumericPrice(priceStr?: string): number | null {
  if (!priceStr || typeof priceStr !== 'string') return null;
  const match = priceStr.match(/[\d.,]+/);
  if (!match) return null;

  // Normaliza separadores de milhar (ex: "18.000" ou "15,000") vs decimais
  let raw = match[0];
  if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) {
    raw = raw.replace(/[.,]/g, '');
  } else {
    raw = raw.replace(/,/g, '.');
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export interface HotelFilterCriteria {
  search?: string;
  location?: string;
  minRating?: number;
  maxPrice?: number | null;
  amenities?: string[];
  sortBy?: 'recent' | 'rating_desc' | 'price_asc' | 'price_desc' | 'name_asc';
}

/**
 * Filtra e ordena hotéis/resorts publicados de acordo com pesquisa, localização,
 * preço numérico (quando disponível), classificação e características.
 */
export function filterAndSortResorts(
  resorts: Resort[],
  criteria: HotelFilterCriteria
): Resort[] {
  const searchLower = (criteria.search || '').trim().toLowerCase();
  const locationFilter = (criteria.location || '').trim().toLowerCase();
  const minRating = typeof criteria.minRating === 'number' ? criteria.minRating : 0;
  const maxPrice = typeof criteria.maxPrice === 'number' && criteria.maxPrice > 0 ? criteria.maxPrice : null;
  const requiredAmenities = (criteria.amenities || []).map((a) => a.toLowerCase());

  const filtered = resorts.filter((resort) => {
    if (!isPublishedResort(resort)) return false;

    if (searchLower) {
      const hay = [
        resort.name,
        resort.location,
        resort.description,
        ...(Array.isArray(resort.amenities) ? resort.amenities : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(searchLower)) return false;
    }

    if (locationFilter) {
      const loc = (resort.location || '').toLowerCase();
      if (!loc.includes(locationFilter)) return false;
    }

    if (minRating > 0) {
      const rating = Number(resort.rating || 0);
      if (rating < minRating) return false;
    }

    if (maxPrice !== null) {
      const numericPrice = extractResortNumericPrice(resort.price);
      if (numericPrice === null || numericPrice > maxPrice) return false;
    }

    if (requiredAmenities.length > 0) {
      const resortAmenities = (Array.isArray(resort.amenities) ? resort.amenities : []).map((a) =>
        a.toLowerCase()
      );
      const matchesAll = requiredAmenities.every((req) =>
        resortAmenities.some((item) => item.includes(req))
      );
      if (!matchesAll) return false;
    }

    return true;
  });

  const sortBy = criteria.sortBy || 'recent';
  return filtered.slice().sort((a, b) => {
    if (sortBy === 'rating_desc') {
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    }
    if (sortBy === 'price_asc') {
      const pa = extractResortNumericPrice(a.price);
      const pb = extractResortNumericPrice(b.price);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pa - pb;
    }
    if (sortBy === 'price_desc') {
      const pa = extractResortNumericPrice(a.price);
      const pb = extractResortNumericPrice(b.price);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pb - pa;
    }
    if (sortBy === 'name_asc') {
      return (a.name || '').localeCompare(b.name || '', 'pt');
    }
    return 0;
  });
}
