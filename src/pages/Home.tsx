import { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Search,
  MapPin,
  Home as HomeIcon,
  DollarSign,
  Bed,
  Maximize,
  ChevronUp,
  ChevronDown,
  Building2,
  ShieldCheck,
  Crown,
  Star,
  Award,
  Hotel,
  Users,
  ArrowRight,
  Facebook,
  Instagram,
  Rocket,
  Flame,
  CheckCircle2,
  Trees,
  Briefcase,
  Store,
  Warehouse,
  BadgeCheck,
  PhoneCall,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PropertyCard, PropertyCardSkeleton } from '@/components/PropertyCard';
import { ResortCard, ResortCardSkeleton } from '@/components/ResortCard';
import { PropertyMap } from '@/components/PropertyMap';
import { HomeLowerShowcase } from '@/components/home/HomeLowerShowcase';
import { LOCATIONS, CATEGORIES, Property, PremiumAgency, Resort, FeaturedAgent, HomepageConfig } from '@/types';
import { collection, query, getDocs, limit, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { handleFirestoreError, OperationType } from '@/lib/firestoreUtils';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SEO } from '@/components/SEO';
import { homepageService } from '@/services/homepageService';
import {
  DEFAULT_HOMEPAGE_CONFIG,
  getActiveOrderedAgencies,
  getActiveOrderedAgents,
  isPublishedResort,
  resolveSectionRenderState,
} from '@/utils/homepageSections';

const CATEGORY_META: Record<string, { icon: typeof HomeIcon; subtitle: string }> = {
  Apartamento: { icon: Building2, subtitle: 'Espaços urbanos modernos' },
  Vivenda: { icon: HomeIcon, subtitle: 'Casas para toda a família' },
  Terreno: { icon: Trees, subtitle: 'Oportunidades para construir' },
  Escritório: { icon: Briefcase, subtitle: 'Ambientes profissionais' },
  Loja: { icon: Store, subtitle: 'Pontos comerciais estratégicos' },
  Armazém: { icon: Warehouse, subtitle: 'Logística e armazenagem' }
};

const LOCATION_DESCRIPTIONS: Record<string, string> = {
  'Maputo Cidade': 'Capital - Grande oferta de imóveis',
  'Matola': 'Área metropolitana em expansão',
  'Beira': 'Sofala - Oportunidades comerciais',
  'Nampula': 'Norte - Crescimento urbano',
  'Pemba': 'Cabo Delgado - Turismo e Investimento',
  'Inhambane': 'Destinos costeiros e lazer',
  'Xai-Xai': 'Gaza - Habitação e turismo',
  'Tete': 'Centro - Polo industrial',
  'Quelimane': 'Zambézia - Comércio e serviços',
  'Lichinga': 'Niassa - Oportunidades regionais',
  'Chimoio': 'Manica - Centro comercial e agrícola'
};

export function Home() {
  const navigate = useNavigate();
  const { userProfile, loading: authLoading } = useAuth();
  const [transactionType, setTransactionType] = useState<'' | 'Venda' | 'Arrendamento'>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [minArea, setMinArea] = useState('');
  const [isSearchExpanded, setIsSearchExpanded] = useState(true);
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [premiumAgencies, setPremiumAgencies] = useState<PremiumAgency[]>([]);
  const [loadingAgencies, setLoadingAgencies] = useState(true);
  const [resorts, setResorts] = useState<Resort[]>([]);
  const [loadingResorts, setLoadingResorts] = useState(true);
  const [featuredAgents, setFeaturedAgents] = useState<FeaturedAgent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [homepageConfig, setHomepageConfig] = useState<HomepageConfig>(DEFAULT_HOMEPAGE_CONFIG);
  const [loadingHomepageConfig, setLoadingHomepageConfig] = useState(true);
  const [settings, setSettings] = useState({
    heroImage: 'https://i.ibb.co/9HtKhj7v/Chat-GPT-Image-Mar-5-2026-10-33-16-AM.png',
    heroTitle: 'O Maior Shopping de imóveis em Moçambique',
    heroSubtitle: 'A forma mais simples e segura de comprar, vender ou arrendar o teu place.',
    featuredAgentsTitle: 'Agentes em Destaque',
    featuredAgentsSubtitle: 'Os profissionais mais bem avaliados e com melhor desempenho.'
  });

  useEffect(() => {
    const fetchFeaturedProperties = async () => {
      try {
        setLoadingFeatured(true);
        const q = query(
          collection(db, 'properties'),
          where('isApproved', '==', true),
          where('isPromoted', '==', true),
          limit(8)
        );
        const querySnapshot = await getDocs(q);
        const fetchedProperties: Property[] = [];
        querySnapshot.forEach((docSnap) => {
          fetchedProperties.push({ id: docSnap.id, ...docSnap.data() } as Property);
        });
        setFeaturedProperties(fetchedProperties);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'properties');
      } finally {
        setLoadingFeatured(false);
      }
    };

    const fetchPremiumAgencies = async () => {
      try {
        setLoadingAgencies(true);
        const agenciesQ = query(collection(db, 'premium_agencies'), where('isActive', '==', true));
        const agenciesSnapshot = await getDocs(agenciesQ);
        const fetchedAgencies: PremiumAgency[] = [];
        agenciesSnapshot.forEach((docSnap) => {
          fetchedAgencies.push({ id: docSnap.id, ...docSnap.data() } as PremiumAgency);
        });
        setPremiumAgencies(getActiveOrderedAgencies(fetchedAgencies));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'premium_agencies');
      } finally {
        setLoadingAgencies(false);
      }
    };

    const fetchResorts = async () => {
      try {
        setLoadingResorts(true);
        const resortsSnapshot = await getDocs(collection(db, 'resorts'));
        const fetchedResorts: Resort[] = [];
        resortsSnapshot.forEach((docSnap) => {
          fetchedResorts.push({ id: docSnap.id, ...docSnap.data() } as Resort);
        });
        setResorts(fetchedResorts.filter(isPublishedResort).slice(0, 8));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'resorts');
      } finally {
        setLoadingResorts(false);
      }
    };

    const fetchFeaturedAgents = async () => {
      try {
        setLoadingAgents(true);
        const agentsSnapshot = await getDocs(collection(db, 'featured_agents'));
        const fetchedAgents: FeaturedAgent[] = [];
        agentsSnapshot.forEach((docSnap) => {
          fetchedAgents.push({ id: docSnap.id, ...docSnap.data() } as FeaturedAgent);
        });
        setFeaturedAgents(getActiveOrderedAgents(fetchedAgents));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'featured_agents');
      } finally {
        setLoadingAgents(false);
      }
    };

    const fetchHomepageConfig = async () => {
      try {
        setLoadingHomepageConfig(true);
        const config = await homepageService.getHomepageConfig();
        setHomepageConfig(config);
      } finally {
        setLoadingHomepageConfig(false);
      }
    };

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(prev => ({ ...prev, ...docSnap.data() }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/general');
      }
    };

    fetchFeaturedProperties();
    fetchPremiumAgencies();
    fetchResorts();
    fetchFeaturedAgents();
    fetchHomepageConfig();
    fetchSettings();
  }, []);

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (userProfile?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (transactionType) params.append('type', transactionType);
    if (location) params.append('location', location);
    if (category) params.append('category', category);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (bedrooms) params.append('bedrooms', bedrooms);
    if (minArea) params.append('minArea', minArea);
    if (searchTerm.trim()) params.append('q', searchTerm.trim());

    navigate(`/properties?${params.toString()}`);
  };

  const renderHeroTitle = () => {
    if (settings.heroTitle.includes('Moçambique')) {
      const parts = settings.heroTitle.split('Moçambique');
      return (
        <>
          {parts[0]}
          <span className="relative inline-block text-brand-navy">
            <span className="relative z-10">Moçambique</span>
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 bottom-1 h-3 sm:h-3.5 bg-brand-green/80 -rotate-1 rounded-full z-0"
            />
          </span>
          {parts.slice(1).join('Moçambique')}
        </>
      );
    }
    return settings.heroTitle;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SEO
        title="Início"
        description={settings.heroSubtitle || "A forma mais simples e segura de comprar, vender ou arrendar o teu place."}
      />

      {/* B. HERO SECTION COM PESQUISA INTEGRADA */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white border-b border-gray-100">
        {/* Imagem imobiliária de fundo configurada */}
        <div className="absolute inset-0 z-0">
          <img
            src={settings.heroImage}
            alt="Imóveis em Moçambique"
            className="w-full h-full object-cover object-center"
          />
          {/* Scrim suave luminoso à esquerda para leitura confortável em azul-marinho */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/45 sm:to-white/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-white/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
          {/* Bloco Editorial do Hero */}
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/plans"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-green text-brand-navy text-xs sm:text-sm font-bold shadow-xs hover:bg-brand-green-hover transition-colors"
                >
                  <span>🚀 Pré-Lançamento: Agentes anunciam por 500 MT/mês →</span>
                </Link>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-navy tracking-tight leading-[1.12] mb-4 text-balance">
                {renderHeroTitle()}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mb-8 leading-relaxed font-medium">
                {settings.heroSubtitle}
              </p>
            </motion.div>
          </div>

          {/* Caixa Branca Flutuante de Pesquisa */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="bg-white rounded-2xl shadow-[0_12px_40px_rgba(15,36,71,0.08)] border border-gray-100 overflow-hidden"
          >
            {/* Cabeçalho da Pesquisa: Tabs Comprar/Arrendar + Botão Expandir */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-gray-100 bg-slate-50/60">
              <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-gray-200/80 shadow-2xs">
                {[
                  { id: '', label: 'Todos' },
                  { id: 'Venda', label: 'Comprar' },
                  { id: 'Arrendamento', label: 'Arrendar' }
                ].map((tab) => {
                  const active = transactionType === tab.id;
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setTransactionType(tab.id as '' | 'Venda' | 'Arrendamento')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-brand-green text-brand-navy shadow-xs'
                          : 'text-slate-600 hover:text-brand-navy hover:bg-gray-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Search className="h-3.5 w-3.5 text-brand-purple" />
                  Encontre seu imóvel ideal
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                  className="h-8 px-2.5 text-xs font-medium text-slate-500 hover:text-brand-purple hover:bg-brand-purple-light/50 rounded-lg"
                  aria-label={isSearchExpanded ? 'Recolher filtros adicionais' : 'Mostrar filtros adicionais'}
                >
                  <span className="mr-1">{isSearchExpanded ? 'Menos filtros' : 'Mais filtros'}</span>
                  {isSearchExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Linha Principal de Pesquisa */}
            <div className="p-4 sm:p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                {/* Onde? (Localização) */}
                <div className="lg:col-span-4 relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-purple pointer-events-none" />
                  <select
                    aria-label="Localização"
                    className="w-full h-12 pl-10 pr-9 rounded-xl border border-gray-200 bg-white text-sm font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-brand-purple appearance-none transition-colors"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    <option value="">Onde? (Todas as localizações)</option>
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>

                {/* Tipo de Imóvel (Categoria) */}
                <div className="lg:col-span-3 relative">
                  <HomeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-purple pointer-events-none" />
                  <select
                    aria-label="Categoria"
                    className="w-full h-12 pl-10 pr-9 rounded-xl border border-gray-200 bg-white text-sm font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-brand-purple appearance-none transition-colors"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Tipo de imóvel (Todos)</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>

                {/* Preço Máximo */}
                <div className="lg:col-span-3 relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700 pointer-events-none" />
                  <Input
                    type="number"
                    placeholder="Preço Máx (MZN)"
                    className="pl-10 h-12 rounded-xl border-gray-200 text-sm font-medium text-brand-navy placeholder:text-slate-400 focus-visible:ring-brand-purple/40"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>

                {/* Botão Pesquisar (Lilás) */}
                <div className="lg:col-span-2">
                  <Button
                    type="button"
                    onClick={handleSearch}
                    className="w-full h-12 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Search className="h-4 w-4" />
                    <span>Pesquisar</span>
                  </Button>
                </div>
              </div>

              {/* Filtros Secundários Preservados */}
              {isSearchExpanded && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <Input
                      placeholder="O que procura? (ex: Apartamento T3)"
                      className="pl-10 h-11 rounded-xl border-gray-200 text-sm text-brand-navy placeholder:text-slate-400"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>

                  <div className="relative">
                    <Bed className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <select
                      aria-label="Quartos"
                      className="w-full h-11 pl-10 pr-9 rounded-xl border border-gray-200 bg-white text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple/40 appearance-none"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                    >
                      <option value="">Quartos (Qualquer)</option>
                      <option value="1">1+ quartos</option>
                      <option value="2">2+ quartos</option>
                      <option value="3">3+ quartos</option>
                      <option value="4">4+ quartos</option>
                      <option value="5">5+ quartos</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <Maximize className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <Input
                      type="number"
                      placeholder="Área Mín (m²)"
                      className="pl-10 h-11 rounded-xl border-gray-200 text-sm text-brand-navy placeholder:text-slate-400"
                      value={minArea}
                      onChange={(e) => setMinArea(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Link directo para Pesquisa no Mapa */}
          <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-purple transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-brand-green flex items-center justify-center text-brand-navy">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              <span>Abrir Pesquisa no Mapa Interativo</span>
              <ArrowRight className="h-3.5 w-3.5 text-brand-purple" />
            </Link>
          </div>
        </div>
      </section>

      {/* C. CATEGORIAS DE PESQUISA */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Explorar por Categoria
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Tudo o que precisa para encontrar o espaço ideal em Moçambique.
              </p>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple hover:text-brand-purple-hover transition-colors whitespace-nowrap"
            >
              <span>Ver todas as categorias</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat, idx) => {
              const isLilac = idx % 2 === 0;
              const meta = CATEGORY_META[cat] || { icon: HomeIcon, subtitle: 'Explorar imóveis' };
              const Icon = meta.icon;

              return (
                <Link
                  key={cat}
                  to={`/category/${cat.toLowerCase()}`}
                  className={`group rounded-2xl p-5 border transition-all duration-200 flex items-center justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md ${
                    isLilac
                      ? 'bg-brand-purple-light/60 hover:bg-brand-purple-light border-brand-purple/20'
                      : 'bg-brand-green-light/70 hover:bg-brand-green-light border-brand-green/50'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                        isLilac
                          ? 'bg-brand-purple text-white shadow-xs'
                          : 'bg-brand-green text-brand-navy shadow-xs'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-brand-navy truncate group-hover:text-brand-purple transition-colors">
                        {cat}
                      </h3>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 ${
                      isLilac ? 'text-brand-purple' : 'text-emerald-800'
                    }`}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. IMÓVEIS EM DESTAQUE (GRELHA DE 4 CARTÕES) */}
      <section className="py-14 bg-slate-50/60 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-purple mb-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Oportunidades Únicas • Destaques</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Destaques da Semana
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                Imóveis selecionados pela nossa equipa pela sua excelente relação qualidade-preço.
              </p>
            </div>
            <Link
              to="/properties"
              className="group inline-flex items-center gap-2 text-brand-purple font-bold hover:text-brand-purple-hover transition-colors text-sm whitespace-nowrap"
            >
              <span>Explorar todos os imóveis</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {[...Array(4)].map((_, idx) => (
                <PropertyCardSkeleton key={idx} />
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} isHighlighted={true} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <p className="text-slate-600 text-sm mb-4">
                De momento não existem imóveis em destaque publicados.
              </p>
              <Link to="/properties">
                <Button className="bg-brand-purple hover:bg-brand-purple-hover text-white rounded-xl font-semibold">
                  Ver todos os imóveis disponíveis
                </Button>
              </Link>
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link to="/properties">
              <Button variant="outline" className="w-full border-brand-purple/40 text-brand-purple font-bold hover:bg-brand-purple-light/50 rounded-xl">
                Ver todos os imóveis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* E. LOCALIZAÇÕES DISPONÍVEIS */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-green-light/70 border border-brand-green/50 rounded-3xl p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                  Localizações em Moçambique
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Encontre imóveis em todas as províncias de Moçambique.
                </p>
              </div>
              <Link
                to="/map"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple hover:text-brand-purple-hover transition-colors whitespace-nowrap"
              >
                <span>Explorar todas as localizações</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {LOCATIONS.map((loc) => (
                <Link
                  key={loc}
                  to={`/properties?location=${encodeURIComponent(loc)}`}
                  className="group bg-white rounded-xl p-4 border border-emerald-900/10 hover:border-brand-purple/40 shadow-2xs hover:shadow-md transition-all flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0 group-hover:bg-brand-purple group-hover:text-white transition-colors">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-brand-navy truncate group-hover:text-brand-purple transition-colors">
                      {loc}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {LOCATION_DESCRIPTIONS[loc] || 'Explorar imóveis disponíveis'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* F1. IMOBILIÁRIA DE ELITE (VISIBILIDADE INTELIGENTE) */}
      {(() => {
        if (loadingHomepageConfig || loadingAgencies) return null;
        const agenciesRenderState = resolveSectionRenderState(
          homepageConfig.eliteAgencies.visible,
          premiumAgencies.length
        );
        if (agenciesRenderState === 'hidden') return null;

        if (agenciesRenderState === 'minimized') {
          return (
            <section aria-label="Imobiliária de Elite" className="py-3.5 bg-white border-t border-gray-100">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-slate-50/80 border border-gray-200/70 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0">
                      <Building2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-brand-navy">
                      Imobiliária de Elite
                    </span>
                    <span className="text-xs text-slate-500 truncate">
                      • Sem imobiliárias em destaque no momento
                    </span>
                  </div>
                  <Link
                    to="/plans"
                    className="text-xs font-bold text-brand-purple hover:text-brand-purple-hover whitespace-nowrap transition-colors"
                  >
                    Tornar-se parceiro →
                  </Link>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section className="py-12 bg-white border-t border-gray-100 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-purple mb-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Rede de Elite MeuPlace</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Imobiliárias Premium
              </h2>
              <p className="mt-1.5 text-slate-600 text-sm max-w-2xl mx-auto">
                As agências mais conceituadas e confiáveis do mercado imobiliário em Moçambique.
              </p>
            </div>

            <div className="relative w-full flex overflow-x-hidden group">
              <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] items-center py-4">
                {[...Array(2)].map((_, loopIdx) => (
                  <div key={`loop-${loopIdx}`} className="flex items-center">
                    {premiumAgencies.map((agency) => (
                      <div
                        key={`agency-loop-${loopIdx}-${agency.id}`}
                        className="flex flex-col items-center gap-2 mx-4 sm:mx-6 cursor-pointer group/logo transition-transform duration-300 hover:-translate-y-1"
                      >
                        <div className="flex items-center justify-center min-w-[190px] sm:min-w-[230px] h-24 px-4 rounded-2xl bg-slate-50/70 border border-gray-100 group-hover/logo:border-brand-purple/30 group-hover/logo:bg-white transition-all">
                          {agency.websiteUrl ? (
                            <a href={agency.websiteUrl} target="_blank" rel="noopener noreferrer" className="w-full h-full flex items-center justify-center">
                              {agency.logoUrl ? (
                                <img
                                  src={agency.logoUrl}
                                  alt={agency.name}
                                  className="max-h-[75%] max-w-[80%] object-contain group-hover/logo:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="flex items-center gap-2.5">
                                  <Building2 className="h-7 w-7 text-slate-400 group-hover/logo:text-brand-purple transition-colors" />
                                  <span className="text-lg font-bold text-brand-navy whitespace-nowrap group-hover/logo:text-brand-purple transition-colors">{agency.name}</span>
                                </div>
                              )}
                            </a>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {agency.logoUrl ? (
                                <img
                                  src={agency.logoUrl}
                                  alt={agency.name}
                                  className="max-h-[75%] max-w-[80%] object-contain group-hover/logo:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="flex items-center gap-2.5">
                                  <Building2 className="h-7 w-7 text-slate-400 group-hover/logo:text-brand-purple transition-colors" />
                                  <span className="text-lg font-bold text-brand-navy whitespace-nowrap group-hover/logo:text-brand-purple transition-colors">{agency.name}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-center gap-1 min-h-[20px]">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover/logo:text-brand-purple transition-colors">
                            {agency.name}
                          </span>
                          {(agency.facebookUrl || agency.instagramUrl) && (
                            <div className="flex gap-2 opacity-0 translate-y-1 group-hover/logo:opacity-100 group-hover/logo:translate-y-0 transition-all duration-300">
                              {agency.facebookUrl && (
                                <a href={agency.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-1 rounded-full bg-brand-purple-light text-brand-purple hover:bg-brand-purple hover:text-white transition-colors">
                                  <Facebook className="h-3 w-3" />
                                </a>
                              )}
                              {agency.instagramUrl && (
                                <a href={agency.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-1 rounded-full bg-brand-green-light text-emerald-800 hover:bg-brand-green transition-colors">
                                  <Instagram className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* F2. RESORTS & HOTÉIS (CARTÕES COMPACTOS + GRELHA 2 COLUNAS MOBILE) */}
      <section className="py-10 sm:py-12 bg-brand-purple-light/30 border-y border-brand-purple/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-between items-end mb-6 gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-purple mb-1">
                <Hotel className="h-3.5 w-3.5" />
                <span>Estadias de Luxo</span>
              </span>
              <Link to="/hotels" className="group block focus:outline-none">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy group-hover:text-brand-purple transition-colors tracking-tight">
                  Resorts & Hotéis
                </h2>
              </Link>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-xl">
                As melhores estadias para as suas férias ou viagens de negócios.
              </p>
            </div>
            <Link
              to="/hotels"
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-brand-purple/30 text-brand-purple font-bold hover:bg-brand-purple hover:text-white transition-all text-xs sm:text-sm whitespace-nowrap shadow-2xs"
            >
              <span>Ver todos os hotéis</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {loadingResorts ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ResortCardSkeleton key={idx} />
              ))}
            </div>
          ) : resorts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {resorts.map((resort) => (
                <ResortCard key={resort.id} resort={resort} compact />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm bg-white rounded-2xl border border-gray-100">
              Nenhum resort ou hotel cadastrado no momento.
            </div>
          )}
        </div>
      </section>

      {/* F3. AGENTES EM DESTAQUE (VISIBILIDADE INTELIGENTE) */}
      {(() => {
        if (loadingHomepageConfig || loadingAgents) return null;
        const agentsRenderState = resolveSectionRenderState(
          homepageConfig.featuredAgents.visible,
          featuredAgents.length
        );
        if (agentsRenderState === 'hidden') return null;

        if (agentsRenderState === 'minimized') {
          return (
            <section aria-label="Agentes em Destaque" className="py-3.5 bg-white border-b border-gray-100">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-slate-50/80 border border-gray-200/70 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-brand-green-light text-emerald-800 flex items-center justify-center shrink-0">
                      <Users className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-brand-navy">
                      {settings.featuredAgentsTitle}
                    </span>
                    <span className="text-xs text-slate-500 truncate">
                      • Sem agentes em destaque no momento
                    </span>
                  </div>
                  <Link
                    to="/register?role=agent"
                    className="text-xs font-bold text-brand-purple hover:text-brand-purple-hover whitespace-nowrap transition-colors"
                  >
                    Juntar-se como agente →
                  </Link>
                </div>
              </div>
            </section>
          );
        }

        return (
          <section className="py-14 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-10">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-purple mb-1.5">
                  <Users className="h-3.5 w-3.5" />
                  <span>Equipa de Sucesso</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                  {settings.featuredAgentsTitle}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
                  {settings.featuredAgentsSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {featuredAgents.map((agent, idx) => (
                  <Link
                    key={agent.id || idx}
                    to={`/agent/${encodeURIComponent(agent.name)}`}
                    className="group block h-full"
                  >
                    <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-lg hover:border-brand-purple/40 transition-all duration-300 text-center h-full flex flex-col">
                      <div className="relative mx-auto mb-4">
                        <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-brand-purple/20 shadow-sm group-hover:border-brand-purple transition-colors mx-auto">
                          <img
                            src={agent.avatar}
                            alt={agent.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        {agent.rating >= 4.9 && (
                          <div className="absolute -bottom-1 -right-1 bg-brand-green text-brand-navy p-1.5 rounded-full shadow-sm border-2 border-white">
                            <Award className="h-4 w-4" />
                          </div>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-purple transition-colors mb-0.5 truncate">
                        {agent.name}
                      </h3>
                      <p className="text-xs text-purple-700 font-semibold uppercase tracking-wider mb-3 truncate">
                        {agent.agency}
                      </p>

                      <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="flex items-center gap-1 bg-brand-green-light px-2.5 py-1 rounded-full">
                          <Star className="h-3.5 w-3.5 text-emerald-700 fill-current" />
                          <span className="font-bold text-brand-navy text-xs">
                            {typeof agent.rating === 'number' ? agent.rating.toFixed(1) : agent.rating}
                          </span>
                        </div>
                        <span className="text-slate-400 text-xs">({agent.reviews} avaliações)</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 mt-auto">
                        <div className="text-center">
                          <p className="font-extrabold text-brand-navy text-base leading-none mb-1">{agent.propertiesSold}</p>
                          <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">Imóveis</p>
                        </div>
                        <div className="text-center border-l border-gray-100">
                          <p className="font-extrabold text-emerald-700 text-base leading-none mb-1">Top</p>
                          <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">Performance</p>
                        </div>
                      </div>

                      <div className="mt-5">
                        <span className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-brand-purple-light/60 text-brand-purple group-hover:bg-brand-purple group-hover:text-white font-bold text-xs transition-colors">
                          Ver Perfil Completo
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* G. ÁREA PROMOCIONAL & PLANOS PARA ANUNCIANTES */}
      <section className="py-16 bg-gradient-to-br from-[#f2ffd9] via-white to-[#f5e6fa] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm p-6 sm:p-10 lg:p-12">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-green text-brand-navy font-extrabold text-xs uppercase tracking-wider mb-4">
                <Flame className="w-4 h-4 fill-current" />
                <span>Promoção de Pré-Lançamento</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-navy mb-3 text-balance">
                É Agente Imobiliário? Anuncie Seus Imóveis por Apenas{' '}
                <span className="text-brand-purple underline decoration-brand-green decoration-4 underline-offset-4">
                  500 MT / mês
                </span>
              </h2>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Faça parte da fase de estreia da maior plataforma imobiliária de Moçambique. Posicione sua carteira de imóveis com valor promocional reduzido de 1.500 MT para apenas 500 MT por mês.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-brand-green-light/55 border border-brand-green/60 rounded-2xl p-6 transition-all hover:shadow-md">
                <div className="inline-flex px-3.5 py-2 rounded-xl bg-brand-green text-brand-navy font-extrabold text-base mb-4">
                  500 MT
                </div>
                <h3 className="text-base font-bold text-brand-navy mb-2">Preço Promocional Especial</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Desconto de mais de 65% em relação à tarifa regular. Condição garantida para todos os agentes que se cadastrarem durante o período de pré-lançamento.
                </p>
              </div>

              <div className="bg-brand-purple-light/55 border-2 border-brand-purple/50 rounded-2xl p-6 relative shadow-sm transition-all hover:shadow-md">
                <span className="absolute -top-3 right-4 bg-brand-purple text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
                  Destaque
                </span>
                <div className="w-11 h-11 rounded-xl bg-brand-purple text-white flex items-center justify-center mb-4">
                  <Rocket className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-navy mb-2">15 Imóveis + 2 Destaques de Capa</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Publique até 15 imóveis ativos e coloque seus 2 melhores empreendimentos em destaque na página inicial e no topo das pesquisas de compra e arrendamento.
                </p>
              </div>

              <div className="bg-brand-green-light/55 border border-brand-green/60 rounded-2xl p-6 transition-all hover:shadow-md">
                <div className="w-11 h-11 rounded-xl bg-brand-green text-brand-navy flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-navy mb-2">Contactos Directos no WhatsApp</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Receba potenciais compradores e inquilinos diretamente no seu WhatsApp e telefone sem intermediários, acelerando o fecho de negócios em Moçambique.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#f2ffd9] via-white to-[#f5e6fa] border border-brand-purple/25 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="text-center lg:text-left">
                <div className="text-xs font-extrabold text-purple-800 uppercase tracking-wider mb-1">
                  Vagas Promocionais Limitadas
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-brand-navy">
                  Garanta sua vaga como Agente Fundador do MeuPlace
                </div>
                <div className="text-xs sm:text-sm text-slate-600 mt-1">
                  Ativação rápida, sem burocracia e com suporte prioritário da nossa equipa.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
                <Link to="/register?role=agent" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto bg-brand-purple hover:bg-brand-purple-hover text-white font-bold px-7 rounded-xl shadow-sm">
                    Garantir Vaga por 500 MT
                  </Button>
                </Link>
                <Link to="/plans" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-emerald-700/30 bg-brand-green/30 hover:bg-brand-green text-brand-navy font-bold rounded-xl">
                    Ver Detalhes do Plano
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. CONFIANÇA E SEGURANÇA */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-purple-light/45 border border-brand-purple/20 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-green text-brand-navy flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-navy">
                  Mais confiança para encontrar o teu Place.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Transparência documental, anunciantes verificados e contacto direto.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-gray-200/80 flex items-center gap-2 text-xs font-semibold text-brand-navy">
                <BadgeCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Perfil verificado</span>
              </div>
              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-gray-200/80 flex items-center gap-2 text-xs font-semibold text-brand-navy">
                <ShieldCheck className="h-4 w-4 text-brand-purple shrink-0" />
                <span>Imóvel verificado</span>
              </div>
              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-gray-200/80 flex items-center gap-2 text-xs font-semibold text-brand-navy">
                <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Localização confirmada</span>
              </div>
              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-gray-200/80 flex items-center gap-2 text-xs font-semibold text-brand-navy">
                <PhoneCall className="h-4 w-4 text-brand-purple shrink-0" />
                <span>Contacto directo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I. MAPA E EXPLORAÇÃO */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
                Explore no Mapa
              </h2>
              <p className="mt-1 text-sm sm:text-base text-slate-600">
                Encontre imóveis em todas as províncias de Moçambique.
              </p>
            </div>
            <Link
              to="/map"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple hover:text-brand-purple-hover transition-colors whitespace-nowrap"
            >
              <span>Abrir mapa completo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
            <PropertyMap />
          </div>
        </div>
      </section>

      {/* J. CHAMADA FINAL */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#f5e6fa] via-white to-[#f2ffd9] border border-brand-purple/25 p-8 sm:p-12 text-center shadow-xs">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-3">
              Quer vender ou arrendar o seu imóvel?
            </h2>
            <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto mb-7">
              Junte-se a milhares de proprietários e alcance potenciais clientes em todo Moçambique.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/add-property">
                <Button size="lg" className="bg-brand-purple hover:bg-brand-purple-hover text-white font-bold px-8 rounded-xl shadow-sm">
                  Anunciar Agora (Grátis)
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="border-emerald-700/30 bg-brand-green/40 hover:bg-brand-green text-brand-navy font-bold px-6 rounded-xl">
                  Falar Connosco
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomeLowerShowcase />
    </div>
  );
}
