import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Building2,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutTemplate,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { LoadingScreen } from '@/components/LoadingScreen';
import { FeaturedAgent, HomepageConfig, PremiumAgency, User as AppUser } from '@/types';
import { homepageService } from '@/services/homepageService';
import {
  DEFAULT_HOMEPAGE_CONFIG,
  getActiveOrderedAgencies,
  getActiveOrderedAgents,
  resolveSectionRenderState,
} from '@/utils/homepageSections';

export function HomepageManagement() {
  const { currentUser, userProfile } = useAuth();
  const { addNotification } = useNotifications();

  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);
  const [savingOrder, setSavingOrder] = useState<'agencies' | 'agents' | null>(null);

  const [config, setConfig] = useState<HomepageConfig>(DEFAULT_HOMEPAGE_CONFIG);
  const [agencies, setAgencies] = useState<PremiumAgency[]>([]);
  const [agents, setAgents] = useState<FeaturedAgent[]>([]);
  const [platformAgents, setPlatformAgents] = useState<AppUser[]>([]);
  const [selectedPlatformAgentId, setSelectedPlatformAgentId] = useState('');
  const [addingPlatformAgent, setAddingPlatformAgent] = useState(false);

  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    const loadAll = async () => {
      try {
        setLoading(true);
        const [loadedConfig, loadedAgencies, loadedAgents, approvedUsersSnap] = await Promise.all([
          homepageService.getHomepageConfig(),
          homepageService.getAllAgencies(),
          homepageService.getAllFeaturedAgents(),
          getDocs(query(collection(db, 'users'), where('role', '==', 'agent'))),
        ]);

        setConfig(loadedConfig);
        setAgencies(loadedAgencies);
        setAgents(loadedAgents);
        const registered = approvedUsersSnap.docs
          .map((d) => ({ uid: d.id, ...d.data() } as AppUser))
          .filter((u) => u.isApproved !== false && Boolean(u.displayName));
        setPlatformAgents(registered);
      } catch (error) {
        console.error('Erro ao carregar Gestão da Página Inicial:', error);
        addNotification({
          title: 'Erro',
          message: 'Não foi possível carregar as configurações da página inicial.',
          type: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [isAdmin]);

  const activeAgencies = useMemo(() => getActiveOrderedAgencies(agencies), [agencies]);
  const activeAgents = useMemo(() => getActiveOrderedAgents(agents), [agents]);

  const agenciesPreviewState = resolveSectionRenderState(
    config.eliteAgencies.visible,
    activeAgencies.length
  );
  const agentsPreviewState = resolveSectionRenderState(
    config.featuredAgents.visible,
    activeAgents.length
  );

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
        <h2 className="text-lg font-bold text-rose-700 mb-2">Acesso Restrito</h2>
        <p className="text-sm text-slate-600">
          Apenas administradores autorizados podem gerir as secções da página inicial.
        </p>
      </div>
    );
  }

  const handleToggleSectionVisibility = async (section: 'eliteAgencies' | 'featuredAgents') => {
    const nextConfig: HomepageConfig = {
      ...config,
      [section]: {
        visible: !config[section].visible,
      },
    };
    setConfig(nextConfig);
    setSavingConfig(true);
    try {
      await homepageService.saveHomepageConfig(nextConfig, currentUser?.uid);
      addNotification({
        title: 'Visibilidade actualizada',
        message: `${
          section === 'eliteAgencies' ? 'Imobiliária de Elite' : 'Agentes em Destaque'
        } está agora ${nextConfig[section].visible ? 'Visível' : 'Oculta'} na homepage.`,
        type: 'success',
      });
    } catch {
      // Reverter se falhar
      setConfig(config);
      addNotification({
        title: 'Erro ao guardar',
        message: 'Não foi possível guardar a alteração de visibilidade no Firebase.',
        type: 'error',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleToggleAgencyFeatured = async (agencyId: string) => {
    const target = agencies.find((a) => a.id === agencyId);
    if (!target) return;
    const nextActive = !target.isActive;
    const nextList = agencies.map((a) => (a.id === agencyId ? { ...a, isActive: nextActive } : a));
    setAgencies(nextList);

    try {
      await homepageService.updateAgencyStatus(agencyId, nextActive);
      addNotification({
        title: 'Destaque actualizado',
        message: `${target.name} ${nextActive ? 'adicionada aos destaques' : 'removida dos destaques'}.`,
        type: 'success',
      });
    } catch {
      setAgencies(agencies);
      addNotification({
        title: 'Erro',
        message: 'Falha ao actualizar estado da imobiliária.',
        type: 'error',
      });
    }
  };

  const handleMoveAgency = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= agencies.length) return;

    const reordered = agencies.slice();
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const normalized = reordered.map((item, idx) => ({ ...item, order: idx }));

    setAgencies(normalized);
    setSavingOrder('agencies');
    try {
      await homepageService.saveAgenciesOrder(normalized);
      addNotification({
        title: 'Ordem guardada',
        message: 'A ordem das imobiliárias foi actualizada com sucesso.',
        type: 'success',
      });
    } catch {
      setAgencies(agencies);
      addNotification({
        title: 'Erro',
        message: 'Não foi possível guardar a nova ordem.',
        type: 'error',
      });
    } finally {
      setSavingOrder(null);
    }
  };

  const handleToggleAgentFeatured = async (agentId: string) => {
    const target = agents.find((a) => a.id === agentId);
    if (!target) return;
    const currentlyActive = target.isActive !== false;
    const nextActive = !currentlyActive;
    const nextList = agents.map((a) => (a.id === agentId ? { ...a, isActive: nextActive } : a));
    setAgents(nextList);

    try {
      await homepageService.updateFeaturedAgentStatus(agentId, nextActive);
      addNotification({
        title: 'Destaque actualizado',
        message: `${target.name} ${nextActive ? 'activado nos destaques' : 'removido dos destaques'}.`,
        type: 'success',
      });
    } catch {
      setAgents(agents);
      addNotification({
        title: 'Erro',
        message: 'Falha ao actualizar estado do agente.',
        type: 'error',
      });
    }
  };

  const handleMoveAgent = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= agents.length) return;

    const reordered = agents.slice();
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const normalized = reordered.map((item, idx) => ({ ...item, order: idx }));

    setAgents(normalized);
    setSavingOrder('agents');
    try {
      await homepageService.saveFeaturedAgentsOrder(normalized);
      addNotification({
        title: 'Ordem guardada',
        message: 'A ordem dos agentes em destaque foi actualizada com sucesso.',
        type: 'success',
      });
    } catch {
      setAgents(agents);
      addNotification({
        title: 'Erro',
        message: 'Não foi possível guardar a nova ordem dos agentes.',
        type: 'error',
      });
    } finally {
      setSavingOrder(null);
    }
  };

  const handleAddRegisteredAgentToFeatured = async () => {
    if (!selectedPlatformAgentId) return;
    const userObj = platformAgents.find((u) => u.uid === selectedPlatformAgentId);
    if (!userObj || !userObj.displayName) return;

    // Evitar duplicação caso já exista na lista
    const alreadyExists = agents.some(
      (a) =>
        a.userId === userObj.uid ||
        a.name.trim().toLowerCase() === userObj.displayName!.trim().toLowerCase()
    );
    if (alreadyExists) {
      addNotification({
        title: 'Já listado',
        message: `${userObj.displayName} já consta na lista de Agentes em Destaque.`,
        type: 'info',
      });
      return;
    }

    setAddingPlatformAgent(true);
    try {
      const payload = {
        name: userObj.displayName,
        avatar:
          userObj.photoURL ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(userObj.displayName)}`,
        rating: Number((userObj as any).rating || 5.0),
        reviews: Number((userObj as any).reviews || 0),
        propertiesSold: 0,
        agency: userObj.agencyName || 'Agente Independente',
        order: agents.length,
        isActive: true,
        userId: userObj.uid,
      };
      const docRef = await addDoc(collection(db, 'featured_agents'), payload);
      setAgents((prev) => [...prev, { id: docRef.id, ...payload }]);
      setSelectedPlatformAgentId('');
      addNotification({
        title: 'Agente destacado',
        message: `${userObj.displayName} foi adicionado aos Agentes em Destaque.`,
        type: 'success',
      });
    } catch (error) {
      console.error('Erro ao adicionar agente:', error);
      addNotification({
        title: 'Erro',
        message: 'Não foi possível adicionar o agente aos destaques.',
        type: 'error',
      });
    } finally {
      setAddingPlatformAgent(false);
    }
  };

  const handleSaveAll = async () => {
    setSavingConfig(true);
    try {
      await Promise.all([
        homepageService.saveHomepageConfig(config, currentUser?.uid),
        agencies.length > 0 ? homepageService.saveAgenciesOrder(agencies) : Promise.resolve(),
        agents.length > 0 ? homepageService.saveFeaturedAgentsOrder(agents) : Promise.resolve(),
      ]);
      addNotification({
        title: 'Configurações guardadas',
        message: 'Todas as alterações da página inicial foram persistidas no Firebase.',
        type: 'success',
      });
    } catch {
      addNotification({
        title: 'Erro',
        message: 'Não foi possível guardar todas as alterações.',
        type: 'error',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-purple mb-1">
            <LayoutTemplate className="h-4 w-4" />
            <span>Controlo Editorial</span>
          </div>
          <h1 className="text-2xl font-extrabold text-brand-navy">Gestão da Página Inicial</h1>
          <p className="text-sm text-slate-600 mt-1">
            Controle a visibilidade, os destaques seleccionados e a ordem de apresentação das secções na homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Abrir Homepage</span>
          </Link>
          <Button
            type="button"
            onClick={handleSaveAll}
            disabled={savingConfig}
            className="bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl"
          >
            {savingConfig ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Guardar Tudo
          </Button>
        </div>
      </div>

      {/* 1. SECÇÃO: IMOBILIÁRIA DE ELITE */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-brand-navy">1. Imobiliária de Elite</h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    config.eliteAgencies.visible
                      ? 'bg-brand-green text-brand-navy'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {config.eliteAgencies.visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Visível
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Oculta
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeAgencies.length}{' '}
                {activeAgencies.length === 1 ? 'imobiliária em destaque' : 'imobiliárias em destaque'} de{' '}
                {agencies.length} registadas.
              </p>
            </div>
          </div>

          {/* Interruptor de Visibilidade */}
          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-gray-200">
            <span className="text-xs font-bold text-brand-navy">
              {config.eliteAgencies.visible ? 'Mostrar na Homepage' : 'Ocultar na Homepage'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={config.eliteAgencies.visible}
              aria-label="Alternar visibilidade de Imobiliária de Elite"
              onClick={() => handleToggleSectionVisibility('eliteAgencies')}
              disabled={savingConfig}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple/40 ${
                config.eliteAgencies.visible ? 'bg-brand-purple' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  config.eliteAgencies.visible ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Lista de Seleção e Ordem */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-brand-navy">
                Imobiliárias Seleccionadas e Ordem de Apresentação
              </h3>
              <Link
                to="/admin/agencies"
                className="text-xs font-bold text-brand-purple hover:underline inline-flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Criar / Editar Imobiliárias</span>
              </Link>
            </div>

            {agencies.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-gray-200 text-center text-sm text-slate-500">
                Nenhuma imobiliária registada. Adicione agências em &ldquo;Agências Premium&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {agencies.map((agency, idx) => (
                  <div
                    key={agency.id}
                    className={`p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                      agency.isActive ? 'bg-white' : 'bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="h-10 w-16 rounded-lg border border-gray-200 bg-white flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        {agency.logoUrl ? (
                          <img
                            src={agency.logoUrl}
                            alt={agency.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Building2 className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-brand-navy truncate">{agency.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {agency.isActive ? 'Seleccionada como destaque' : 'Não destacada'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant={agency.isActive ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleToggleAgencyFeatured(agency.id)}
                        className={`h-8 text-xs font-bold rounded-lg ${
                          agency.isActive
                            ? 'bg-brand-green hover:bg-brand-green-hover text-brand-navy'
                            : 'border-gray-300 text-slate-600'
                        }`}
                      >
                        {agency.isActive && <Check className="h-3.5 w-3.5 mr-1" />}
                        {agency.isActive ? 'Em Destaque' : 'Destacar'}
                      </Button>

                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleMoveAgency(idx, -1)}
                          disabled={idx === 0 || savingOrder === 'agencies'}
                          aria-label={`Subir ${agency.name}`}
                          className="p-1.5 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="h-3.5 w-3.5 text-slate-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveAgency(idx, 1)}
                          disabled={idx === agencies.length - 1 || savingOrder === 'agencies'}
                          aria-label={`Descer ${agency.name}`}
                          className="p-1.5 border-l border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="h-3.5 w-3.5 text-slate-700" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pré-visualização Imobiliária de Elite */}
          <div className="rounded-xl border border-brand-purple/20 bg-brand-purple-light/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-purple inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Pré-visualização na Homepage
              </span>
              <span className="text-[11px] font-semibold text-slate-600">
                Estado:{' '}
                {agenciesPreviewState === 'hidden'
                  ? 'Oculta aos visitantes'
                  : agenciesPreviewState === 'minimized'
                  ? 'Minimizada (sem destaques)'
                  : `Activa (${activeAgencies.length} em destaque)`}
              </span>
            </div>

            {agenciesPreviewState === 'hidden' && (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded-lg p-4 text-center text-xs text-slate-500">
                A secção está <strong>oculta</strong> e não será mostrada aos visitantes na página inicial.
              </div>
            )}

            {agenciesPreviewState === 'minimized' && (
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Building2 className="h-4 w-4 text-brand-purple" />
                  <span className="font-bold text-brand-navy">Imobiliária de Elite</span>
                  <span className="text-slate-500">• Sem imobiliárias em destaque no momento</span>
                </div>
                <span className="text-[11px] font-bold text-brand-purple">Tornar-se parceiro →</span>
              </div>
            )}

            {agenciesPreviewState === 'expanded' && (
              <div className="flex flex-wrap gap-3 bg-white p-3.5 rounded-lg border border-gray-200">
                {activeAgencies.map((agency, idx) => (
                  <div
                    key={agency.id}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-gray-200/80"
                  >
                    <span className="text-[10px] font-bold text-brand-purple">#{idx + 1}</span>
                    {agency.logoUrl ? (
                      <img src={agency.logoUrl} alt={agency.name} className="h-6 w-12 object-contain" />
                    ) : (
                      <Building2 className="h-4 w-4 text-slate-400" />
                    )}
                    <span className="text-xs font-bold text-brand-navy">{agency.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. SECÇÃO: AGENTES EM DESTAQUE */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-green-light text-emerald-800 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-brand-navy">2. Agentes em Destaque</h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    config.featuredAgents.visible
                      ? 'bg-brand-green text-brand-navy'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {config.featuredAgents.visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Visível
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Oculta
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeAgents.length}{' '}
                {activeAgents.length === 1 ? 'agente em destaque' : 'agentes em destaque'} de{' '}
                {agents.length} configurados.
              </p>
            </div>
          </div>

          {/* Interruptor de Visibilidade */}
          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-gray-200">
            <span className="text-xs font-bold text-brand-navy">
              {config.featuredAgents.visible ? 'Mostrar na Homepage' : 'Ocultar na Homepage'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={config.featuredAgents.visible}
              aria-label="Alternar visibilidade de Agentes em Destaque"
              onClick={() => handleToggleSectionVisibility('featuredAgents')}
              disabled={savingConfig}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple/40 ${
                config.featuredAgents.visible ? 'bg-brand-purple' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  config.featuredAgents.visible ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Adicionar agente registado rapidamente */}
          {platformAgents.length > 0 && (
            <div className="bg-brand-green-light/40 border border-brand-green/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-brand-navy">
                <p className="font-bold">Destacar Agente Registado na Plataforma</p>
                <p className="text-slate-600">
                  Seleccione um agente aprovado para o adicionar directamente à secção de destaque.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Seleccionar agente registado"
                  value={selectedPlatformAgentId}
                  onChange={(e) => setSelectedPlatformAgentId(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-brand-navy min-w-[200px]"
                >
                  <option value="">Escolher agente...</option>
                  {platformAgents.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName} {u.agencyName ? `(${u.agencyName})` : ''}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddRegisteredAgentToFeatured}
                  disabled={!selectedPlatformAgentId || addingPlatformAgent}
                  className="h-9 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-xs rounded-lg shrink-0"
                >
                  {addingPlatformAgent ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5 mr-1" /> Adicionar
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Lista de Seleção e Ordem de Agentes */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-brand-navy">
                Agentes Seleccionados e Ordem de Apresentação
              </h3>
              <Link
                to="/admin/agents"
                className="text-xs font-bold text-brand-purple hover:underline inline-flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Gerir Perfis em Agentes</span>
              </Link>
            </div>

            {agents.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-gray-200 text-center text-sm text-slate-500">
                Nenhum agente em destaque configurado. Adicione um agente acima ou em &ldquo;Agentes&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {agents.map((agent, idx) => {
                  const isActive = agent.isActive !== false;
                  return (
                    <div
                      key={agent.id}
                      className={`p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                        isActive ? 'bg-white' : 'bg-slate-50/70 opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="h-10 w-10 rounded-full object-cover border border-gray-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-brand-navy truncate">{agent.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {agent.agency || 'Agente'} • {isActive ? 'Em destaque' : 'Não destacado'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant={isActive ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleToggleAgentFeatured(agent.id)}
                          className={`h-8 text-xs font-bold rounded-lg ${
                            isActive
                              ? 'bg-brand-green hover:bg-brand-green-hover text-brand-navy'
                              : 'border-gray-300 text-slate-600'
                          }`}
                        >
                          {isActive && <Check className="h-3.5 w-3.5 mr-1" />}
                          {isActive ? 'Em Destaque' : 'Destacar'}
                        </Button>

                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleMoveAgent(idx, -1)}
                            disabled={idx === 0 || savingOrder === 'agents'}
                            aria-label={`Subir ${agent.name}`}
                            className="p-1.5 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="h-3.5 w-3.5 text-slate-700" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveAgent(idx, 1)}
                            disabled={idx === agents.length - 1 || savingOrder === 'agents'}
                            aria-label={`Descer ${agent.name}`}
                            className="p-1.5 border-l border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="h-3.5 w-3.5 text-slate-700" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pré-visualização Agentes em Destaque */}
          <div className="rounded-xl border border-brand-green/50 bg-brand-green-light/30 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Pré-visualização na Homepage
              </span>
              <span className="text-[11px] font-semibold text-slate-600">
                Estado:{' '}
                {agentsPreviewState === 'hidden'
                  ? 'Oculta aos visitantes'
                  : agentsPreviewState === 'minimized'
                  ? 'Minimizada (sem destaques)'
                  : `Activa (${activeAgents.length} em destaque)`}
              </span>
            </div>

            {agentsPreviewState === 'hidden' && (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded-lg p-4 text-center text-xs text-slate-500">
                A secção está <strong>oculta</strong> e não será mostrada aos visitantes na página inicial.
              </div>
            )}

            {agentsPreviewState === 'minimized' && (
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Users className="h-4 w-4 text-emerald-700" />
                  <span className="font-bold text-brand-navy">Agentes em Destaque</span>
                  <span className="text-slate-500">• Sem agentes em destaque no momento</span>
                </div>
                <span className="text-[11px] font-bold text-brand-purple">Juntar-se como agente →</span>
              </div>
            )}

            {agentsPreviewState === 'expanded' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-lg border border-gray-200">
                {activeAgents.map((agent, idx) => (
                  <div
                    key={agent.id}
                    className="rounded-xl border border-gray-200/80 p-3 text-center bg-slate-50/50"
                  >
                    <div className="relative inline-block mb-1.5">
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="h-12 w-12 rounded-full object-cover border border-brand-purple/30 mx-auto"
                      />
                      {agent.rating >= 4.9 && (
                        <Award className="h-3.5 w-3.5 text-emerald-700 absolute -bottom-0.5 -right-0.5 bg-brand-green rounded-full p-0.5" />
                      )}
                    </div>
                    <p className="text-xs font-bold text-brand-navy truncate">
                      #{idx + 1} {agent.name}
                    </p>
                    <p className="text-[10px] text-purple-700 truncate">{agent.agency}</p>
                    <div className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-800 bg-brand-green-light px-2 py-0.5 rounded-full">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {typeof agent.rating === 'number' ? agent.rating.toFixed(1) : agent.rating}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
