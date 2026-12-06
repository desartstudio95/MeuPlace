import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Home as HomeIcon,
  Mail,
  MapPin,
  MessageSquare,
  Scale,
  Search,
  ShieldCheck,
  Upload,
  Users,
  Handshake
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNotifications } from '@/context/NotificationContext';

import modernHomeImg from '@/assets/images/modern_home_interior_1796559282084.jpg';
import personSmartphoneImg from '@/assets/images/person_smartphone_home_1796559282876.jpg';
import realEstateAgentImg from '@/assets/images/real_estate_agent_1796559282313.jpg';
import coastalCitySkylineImg from '@/assets/images/coastal_city_skyline_1796559283074.jpg';

export function HomeLowerShowcase() {
  const [email, setEmail] = useState('');
  const { addNotification } = useNotifications();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      addNotification({
        title: 'E-mail inválido',
        message: 'Por favor, introduza um endereço de e-mail válido.',
        type: 'warning',
      });
      return;
    }

    addNotification({
      title: 'Subscrição confirmada',
      message: `Passará a receber novidades de imóveis no e-mail ${trimmed}.`,
      type: 'success',
    });
    setEmail('');
  };

  return (
    <section
      aria-label="Descubra e anuncie no MeuPlace"
      className="bg-white border-t border-gray-100 py-10 sm:py-14 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* PRIMEIRA LINHA — DOIS BANNERS LADO A LADO */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Banner Esquerdo */}
          <div className="relative rounded-3xl overflow-hidden min-h-[300px] sm:min-h-[340px] flex flex-col justify-between p-6 sm:p-8 shadow-sm border border-gray-200/70">
            <img
              src={modernHomeImg}
              alt="Interior luminoso de casa moderna"
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0f2447]/92 via-[#0f2447]/78 to-[#0f2447]/25"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-md flex flex-col justify-between h-full gap-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-white/90">
                  <span className="h-0.5 w-6 bg-brand-green inline-block" />
                  <span>O Meu Place</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  Todo mundo quer ter o seu{' '}
                  <span className="text-brand-green">Place.</span>
                </h2>

                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  Aquele lugar onde te sentes em casa. Onde começas uma nova história. Onde crias memórias.
                </p>
              </div>

              <div>
                <Link to="/properties">
                  <Button
                    size="lg"
                    className="bg-brand-green hover:bg-brand-green-hover text-brand-navy font-bold rounded-xl px-6 shadow-sm transition-transform active:scale-[0.98]"
                  >
                    Encontrar o meu Place
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Banner Direito */}
          <div className="relative rounded-3xl overflow-hidden min-h-[300px] sm:min-h-[340px] bg-gradient-to-br from-white via-[#f5e6fa]/55 to-[#f2ffd9]/65 border border-gray-200/80 shadow-sm flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-4 relative z-10">
                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy leading-tight">
                    Tens um imóvel? Dá-lhe um{' '}
                    <span className="text-brand-purple">Place.</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
                    Anuncia a tua casa, apartamento, terreno ou espaço comercial e encontra pessoas interessadas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="bg-white/95 backdrop-blur-xs border border-gray-200/80 rounded-xl p-2.5 shadow-2xs min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-6 h-6 rounded-lg bg-brand-green-light text-brand-navy flex items-center justify-center shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[11px] font-extrabold text-brand-navy truncate">
                        01 Publica
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Adiciona fotos, localização e detalhes.
                    </p>
                  </div>

                  <div className="bg-white/95 backdrop-blur-xs border border-gray-200/80 rounded-xl p-2.5 shadow-2xs min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-6 h-6 rounded-lg bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0">
                        <Users className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[11px] font-extrabold text-brand-navy truncate">
                        02 Interessados
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Recebe contactos directos pelo MeuPlace.
                    </p>
                  </div>

                  <div className="bg-white/95 backdrop-blur-xs border border-gray-200/80 rounded-xl p-2.5 shadow-2xs min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-6 h-6 rounded-lg bg-brand-green-light text-brand-navy flex items-center justify-center shrink-0">
                        <Handshake className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[11px] font-extrabold text-brand-navy truncate">
                        03 Fecha negócio
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Agenda visitas e concretiza com confiança.
                    </p>
                  </div>
                </div>

                <div>
                  <Link to="/add-property">
                    <Button
                      size="lg"
                      className="bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl px-6 shadow-sm transition-transform active:scale-[0.98]"
                    >
                      Anunciar meu imóvel
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="sm:col-span-4 relative min-h-[180px] sm:min-h-full overflow-hidden">
                <img
                  src={personSmartphoneImg}
                  alt="Pessoa a utilizar smartphone para anunciar imóvel"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
                <div
                  className="hidden sm:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#f8f3fb] to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SEGUNDA LINHA — TRÊS BLOCOS LADO A LADO */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Bloco 1 — És agente ou imobiliária? */}
          <div className="rounded-3xl bg-white border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 min-w-0">
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden h-44 bg-brand-purple-light/40 border border-gray-100">
                <img
                  src={realEstateAgentImg}
                  alt="Agente imobiliário profissional com tablet"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-brand-navy mb-1.5">
                  És agente ou imobiliária?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Gere a tua carteira, destaca os teus imóveis e recebe clientes qualificados em todo o país.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  'Alcance nacional',
                  'Leads directos',
                  'Gestão de carteira',
                  'Destaque premium',
                ].map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-1.5 rounded-xl bg-brand-green-light/70 border border-brand-green/50 px-2.5 py-2 text-xs font-semibold text-brand-navy min-w-0"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-purple shrink-0" />
                    <span className="truncate">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <Link to="/plans" className="block">
              <Button
                variant="outline"
                className="w-full border-brand-purple/40 text-brand-purple hover:bg-brand-purple hover:text-white font-bold rounded-xl transition-colors"
              >
                Área de Agentes e Imobiliárias
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>

          {/* Bloco 2 — Imóveis verificados */}
          <div className="rounded-3xl bg-gradient-to-b from-[#f5e6fa]/55 via-white to-[#f2ffd9]/55 border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 min-w-0">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-green text-brand-navy flex items-center justify-center shadow-2xs">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-brand-navy mb-1.5">
                  Imóveis verificados
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Mais confiança para encontrar o teu Place. Anunciantes confiáveis e dados validados para decisões seguras.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-gray-200/80 p-3.5 shadow-2xs flex flex-col gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-brand-green-light text-brand-navy flex items-center justify-center">
                  <BadgeCheck className="h-4 w-4" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-brand-navy leading-snug">
                  Perfil verificado
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-gray-200/80 p-3.5 shadow-2xs flex flex-col gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-brand-purple-light text-brand-purple flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-brand-navy leading-snug">
                  Imóvel verificado
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-gray-200/80 p-3.5 shadow-2xs flex flex-col gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-brand-green-light text-brand-navy flex items-center justify-center">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-brand-navy leading-snug">
                  Localização confirmada
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-gray-200/80 p-3.5 shadow-2xs flex flex-col gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-brand-purple-light text-brand-purple flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-brand-navy leading-snug">
                  Anunciante verificado
                </span>
              </div>
            </div>
          </div>

          {/* Bloco 3 — Como funciona? */}
          <div className="rounded-3xl bg-white border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 min-w-0">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-brand-navy mb-1">
                Como funciona?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Encontrar o teu imóvel nunca foi tão simples.
              </p>
            </div>

            <ol className="space-y-2.5">
              {[
                {
                  num: '1. Pesquisa',
                  desc: 'Filtra por localização, tipologia e preço.',
                  icon: Search,
                  accent: 'bg-brand-purple-light text-brand-purple',
                },
                {
                  num: '2. Compara',
                  desc: 'Analisa fotos, características e localização.',
                  icon: Scale,
                  accent: 'bg-brand-green-light text-brand-navy',
                },
                {
                  num: '3. Contacta',
                  desc: 'Fala directamente com o agente ou proprietário.',
                  icon: MessageSquare,
                  accent: 'bg-brand-purple-light text-brand-purple',
                },
                {
                  num: '4. Visita',
                  desc: 'Agenda uma visita presencial ou virtual.',
                  icon: CalendarCheck,
                  accent: 'bg-brand-green-light text-brand-navy',
                },
                {
                  num: '5. Encontra o teu Place',
                  desc: 'Começa a tua nova história no espaço certo.',
                  icon: HomeIcon,
                  accent: 'bg-brand-green text-brand-navy',
                },
              ].map((step) => {
                const IconComponent = step.icon;
                return (
                  <li
                    key={step.num}
                    className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5"
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${step.accent}`}
                    >
                      <IconComponent className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-brand-navy leading-snug">
                        {step.num}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-500 leading-snug">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* TERCEIRA LINHA — BANNER DE CHAMADA À ACÇÃO */}
        <div className="relative rounded-3xl overflow-hidden shadow-md border border-brand-purple/20 bg-gradient-to-r from-[#cb6ce6] via-[#1c325e] to-[#c1ff72]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-4 relative z-10">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-brand-green text-brand-navy flex items-center justify-center shadow-sm shrink-0">
                  <HomeIcon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-white/90">
                  MeuPlace Moçambique
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                O teu próximo Place está à tua espera.
              </h2>

              <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                Compra. Arrenda. Anuncia. Encontra o teu próximo espaço de forma simples, rápida e segura.
              </p>

              <div className="pt-1">
                <Link to="/properties">
                  <Button
                    size="lg"
                    className="bg-brand-green hover:bg-brand-green-hover text-brand-navy font-bold rounded-xl px-7 shadow-sm transition-transform active:scale-[0.98]"
                  >
                    Começa agora
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[180px] sm:min-h-[220px] lg:min-h-full">
              <img
                src={coastalCitySkylineImg}
                alt="Vista panorâmica costeira urbana ao amanhecer"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div
                className="hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#1c325e]/75 to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* QUARTA LINHA — NEWSLETTER */}
        <div className="rounded-2xl bg-gradient-to-r from-[#f5e6fa]/85 via-white to-[#f2ffd9]/85 border border-gray-200/90 p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-white border border-brand-purple/25 text-brand-purple flex items-center justify-center shrink-0 shadow-2xs">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-extrabold text-brand-navy leading-snug">
                  Não deixes escapar o teu próximo Place.
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Recebe novos imóveis e oportunidades de acordo com aquilo que procuras.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto lg:min-w-[440px]"
            >
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="O teu email"
                aria-label="O teu email"
                className="bg-white border-gray-200 h-11 rounded-xl text-sm flex-1"
              />
              <Button
                type="submit"
                className="bg-brand-green hover:bg-brand-green-hover text-brand-navy font-bold h-11 px-5 rounded-xl shrink-0 shadow-2xs"
              >
                Quero receber novidades
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
