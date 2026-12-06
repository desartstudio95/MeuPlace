/**
 * Testes Unitários — Visibilidade Inteligente da Homepage, Ordenação Administrativa & Hotéis
 */

import {
  resolveSectionRenderState,
  getActiveOrderedAgencies,
  getActiveOrderedAgents,
  isPublishedResort,
  extractResortNumericPrice,
  filterAndSortResorts,
} from '../../src/utils/homepageSections';
import type { FeaturedAgent, PremiumAgency, Resort } from '../../src/types';

function runTests() {
  console.log('========================================================================');
  console.log('   MEUPLACE — HOMEPAGE VISIBILITY, ADMIN ORDERING & HOTELS TEST SUITE   ');
  console.log('========================================================================');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, testName: string) {
    total++;
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
    }
  }

  console.log('\n--- 1. IMOBILIÁRIA DE ELITE — VISIBILIDADE INTELIGENTE ---');
  const mockAgencies: PremiumAgency[] = [
    { id: 'ag1', name: 'Agency Beta', logoUrl: 'b.png', isActive: true, order: 2 },
    { id: 'ag2', name: 'Agency Alpha', logoUrl: 'a.png', isActive: true, order: 0 },
    { id: 'ag3', name: 'Agency Hidden', logoUrl: 'h.png', isActive: false, order: 1 },
  ];
  const activeAgencies = getActiveOrderedAgencies(mockAgencies);

  assert(
    resolveSectionRenderState(true, 0) === 'minimized',
    'Cenário 1: Sem imobiliárias em destaque e visível -> secção minimizada'
  );
  assert(
    resolveSectionRenderState(true, activeAgencies.length) === 'expanded' &&
      activeAgencies.length === 2 &&
      activeAgencies[0].id === 'ag2' &&
      activeAgencies[1].id === 'ag1',
    'Cenário 2: Com imobiliárias destacadas -> apresenta apenas activas na ordem configurada'
  );
  assert(
    resolveSectionRenderState(false, activeAgencies.length) === 'hidden' &&
      resolveSectionRenderState(false, 0) === 'hidden',
    'Cenário 3: Administrador oculta imobiliárias -> estado hidden (desaparece da homepage)'
  );
  assert(
    resolveSectionRenderState(true, activeAgencies.length) === 'expanded',
    'Cenário 4: Administrador volta a activar imobiliárias -> recupera visibilidade normal'
  );

  console.log('\n--- 2. AGENTES EM DESTAQUE — VISIBILIDADE INTELIGENTE & ORDEM ---');
  const mockAgents: FeaturedAgent[] = [
    { id: 'u1', name: 'Carlos', avatar: 'c.jpg', rating: 4.8, reviews: 10, propertiesSold: 12, agency: 'X', order: 1 },
    { id: 'u2', name: 'Ana', avatar: 'a.jpg', rating: 5.0, reviews: 25, propertiesSold: 30, agency: 'Y', isActive: true, order: 0 },
    { id: 'u3', name: 'Paulo', avatar: 'p.jpg', rating: 4.5, reviews: 5, propertiesSold: 4, agency: 'Z', isActive: false, order: 2 },
  ];
  const activeAgents = getActiveOrderedAgents(mockAgents);

  assert(
    resolveSectionRenderState(true, 0) === 'minimized',
    'Cenário 5a: Sem agentes em destaque -> secção minimizada'
  );
  assert(
    resolveSectionRenderState(true, activeAgents.length) === 'expanded' &&
      activeAgents.length === 2 &&
      activeAgents[0].id === 'u2' &&
      activeAgents[1].id === 'u1',
    'Cenário 5b: Com agentes destacados -> filtra inactivos e ordena correctamente (inclui legados)'
  );
  assert(
    resolveSectionRenderState(false, activeAgents.length) === 'hidden',
    'Cenário 5c: Administrador oculta agentes -> desaparece completamente da homepage'
  );
  assert(
    resolveSectionRenderState(true, activeAgents.length) === 'expanded',
    'Cenário 5d: Administrador volta a activar agentes -> recupera apresentação normal'
  );

  console.log('\n--- 3. HOTÉIS — REGRAS DE PUBLICAÇÃO, PESQUISA & FILTROS ---');
  const mockResorts: Resort[] = [
    {
      id: 'h1',
      name: 'Polana Seaside Hotel',
      location: 'Maputo',
      image: 'img1.jpg',
      rating: 4.9,
      price: '18.000 MZN/noite',
      description: 'Vista mar e spa executivo.',
      amenities: ['Piscina', 'Spa', 'Wi-Fi'],
      contact: { phone: '+258841111111', email: 'a@hotel.mz', website: 'polana.mz' },
      gallery: [],
      isPublished: true,
    },
    {
      id: 'h2',
      name: 'Bazaruto Coral Lodge',
      location: 'Inhambane',
      image: 'img2.jpg',
      rating: 4.7,
      price: '12.500 MZN/noite',
      description: 'Lodge tranquilo junto à praia.',
      amenities: ['Piscina', 'Mergulho'],
      contact: { phone: '+258842222222', email: 'b@hotel.mz', website: '' },
      gallery: [],
    },
    {
      id: 'h3',
      name: 'Hidden Draft Hotel',
      location: 'Matola',
      image: 'img3.jpg',
      rating: 4.5,
      price: '8.000 MZN/noite',
      description: 'Não publicado',
      amenities: ['Wi-Fi'],
      contact: { phone: '', email: '', website: '' },
      gallery: [],
      isActive: false,
    },
    {
      id: 'h4',
      name: 'Pending Boutique Hotel',
      location: 'Beira',
      image: 'img4.jpg',
      rating: 4.2,
      price: 'Sob Consulta',
      description: 'Aguardando aprovação',
      amenities: ['Wi-Fi'],
      contact: { phone: '', email: '', website: '' },
      gallery: [],
      status: 'pending',
    },
  ];

  assert(
    mockResorts.filter(isPublishedResort).length === 2,
    'Cenário 7: Respeita estados de publicação (exclui inactivos e pendentes, mantém publicados)'
  );
  assert(
    extractResortNumericPrice('18.000 MZN/noite') === 18000 &&
      extractResortNumericPrice('12,500 MZN') === 12500 &&
      extractResortNumericPrice('Sob Consulta') === null,
    'Cenário 8a: Extrai valores numéricos de tarifas hoteleiras e trata "Sob Consulta"'
  );
  assert(
    filterAndSortResorts(mockResorts, { search: 'Coral' }).length === 1 &&
      filterAndSortResorts(mockResorts, { search: 'Coral' })[0].id === 'h2',
    'Cenário 8b: Pesquisa textual por nome/descrição funciona correctamente'
  );
  assert(
    filterAndSortResorts(mockResorts, { location: 'Maputo' }).length === 1 &&
      filterAndSortResorts(mockResorts, { location: 'Maputo' })[0].id === 'h1',
    'Cenário 8c: Filtro por localização funciona correctamente'
  );
  assert(
    filterAndSortResorts(mockResorts, { maxPrice: 15000 }).length === 1 &&
      filterAndSortResorts(mockResorts, { maxPrice: 15000 })[0].id === 'h2',
    'Cenário 8d: Filtro por preço máximo funciona correctamente'
  );
  assert(
    filterAndSortResorts(mockResorts, { minRating: 4.8 }).length === 1 &&
      filterAndSortResorts(mockResorts, { minRating: 4.8 })[0].id === 'h1',
    'Cenário 8e: Filtro por classificação mínima funciona correctamente'
  );
  assert(
    filterAndSortResorts(mockResorts, { amenities: ['Piscina', 'Spa'] }).length === 1 &&
      filterAndSortResorts(mockResorts, { amenities: ['Piscina', 'Spa'] })[0].id === 'h1',
    'Cenário 8f: Filtro por características/comodidades funciona correctamente'
  );

  const sortedByPriceAsc = filterAndSortResorts(mockResorts, { sortBy: 'price_asc' });
  assert(
    sortedByPriceAsc.length === 2 && sortedByPriceAsc[0].id === 'h2',
    'Cenário 8g: Ordenação por menor preço coloca o hotel mais económico primeiro'
  );

  console.log('\n========================================================================');
  console.log(`TOTAL DE TESTES: ${total} | APROVADOS: ${passed} | FALHAS: ${total - passed}`);
  console.log('========================================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests();
