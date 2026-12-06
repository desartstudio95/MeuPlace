import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, PlusCircle, User, LogOut, Building2, FileText, ChevronDown, Users, BarChart3, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoriteContext';
import { NotificationsPopover } from '@/components/layout/NotificationsPopover';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, userProfile, logout } = useAuth();
  const { favoriteIds } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = !!currentUser;
  const [logoUrl, setLogoUrl] = useState('https://i.ibb.co/yBVKb9hJ/Logotipo-para-corretora-de-im-veis-preto-e-bege-simples-Website.png');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().headerLogo) {
          setLogoUrl(docSnap.data().headerLogo);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const isActivePath = (path: string, searchFilter?: string) => {
    if (searchFilter) {
      return location.pathname === path && location.search.includes(searchFilter);
    }
    if (path === '/properties') {
      return location.pathname === '/properties' && !location.search.includes('type=');
    }
    return location.pathname === path;
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center px-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-200 ${
      active
        ? 'border-brand-purple text-brand-navy font-semibold'
        : 'border-transparent text-slate-600 hover:text-brand-navy hover:border-brand-green'
    }`;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-[0_1px_3px_rgba(15,36,71,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-4">
          {/* Zona 1: Logótipo à esquerda */}
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <Link to="/" className="flex-shrink-0 flex items-center focus:outline-none">
              <img
                src={logoUrl}
                alt="MeuPlace Logo"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>

            {/* Zona 2: Navegação horizontal limpa */}
            <nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Navegação principal">
              <Link to="/" className={navLinkClass(isActivePath('/'))}>
                Início
              </Link>
              <Link to="/properties?type=Venda" className={navLinkClass(isActivePath('/properties', 'type=Venda'))}>
                Comprar
              </Link>
              <Link to="/properties?type=Arrendamento" className={navLinkClass(isActivePath('/properties', 'type=Arrendamento'))}>
                Arrendar
              </Link>
              <Link to="/properties" className={navLinkClass(isActivePath('/properties'))}>
                Imóveis
              </Link>
              <Link to="/hotels" className={navLinkClass(isActivePath('/hotels'))}>
                Hotéis
              </Link>
              <Link to="/map" className={navLinkClass(isActivePath('/map'))}>
                Mapa
              </Link>
              <Link to="/about" className={navLinkClass(isActivePath('/about'))}>
                Sobre
              </Link>
              {userProfile && ['admin', 'agent', 'resort'].includes(userProfile.role) && (
                <Link to="/plans" className={navLinkClass(isActivePath('/plans'))}>
                  Planos
                </Link>
              )}
            </nav>
          </div>

          {/* Zona 3: Notificações, Perfil/Entrar e CTA Lilás */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
            <Link
              to="/properties"
              title="Meus favoritos"
              aria-label="Ver imóveis favoritos"
              className="relative p-2 rounded-full text-slate-500 hover:bg-brand-purple-light/60 hover:text-brand-purple transition-colors"
            >
              <Heart className="h-5 w-5" />
              {favoriteIds.size > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-purple text-white text-[10px] font-bold flex items-center justify-center">
                  {favoriteIds.size}
                </span>
              )}
            </Link>

            <NotificationsPopover />

            {isAuthenticated ? (
              <div className="flex items-center">
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple/40">
                    {userProfile?.photoURL ? (
                      <img
                        src={userProfile.photoURL}
                        alt={userProfile.displayName || 'Avatar'}
                        className="h-8 w-8 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-brand-purple-light text-brand-purple flex items-center justify-center border border-brand-purple/20">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                    <div className="hidden lg:flex flex-col items-start px-1 text-sm text-gray-700 max-w-[120px]">
                      <span className="font-semibold text-brand-navy leading-none truncate w-full">
                        {userProfile?.displayName || currentUser?.email?.split('@')[0]}
                      </span>
                      <span className="text-[11px] text-gray-500 capitalize leading-none mt-1">
                        {userProfile?.role === 'user' ? 'Utilizador' : userProfile?.role}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-400 hidden lg:block" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 mt-2">
                    <DropdownMenuLabel className="font-normal border-b border-gray-100 pb-2 mb-1">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none text-gray-900">{userProfile?.displayName || 'Utilizador'}</p>
                        <p className="text-xs leading-none text-gray-500">{currentUser?.email}</p>
                      </div>
                    </DropdownMenuLabel>

                    {userProfile?.role === 'admin' && (
                      <DropdownMenuItem render={<Link to="/admin" className="flex items-center w-full cursor-pointer" />}>
                        <User className="mr-2 h-4 w-4 text-gray-500" />
                        <span>Área de Admin</span>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem render={<Link to="/dashboard" className="flex items-center w-full cursor-pointer" />}>
                      <Building2 className="mr-2 h-4 w-4 text-gray-500" />
                      <span>Painel de Controlo</span>
                    </DropdownMenuItem>

                    {userProfile && ['admin', 'agent', 'agency', 'owner', 'resort', 'moderator'].includes(userProfile.role) && (
                      <>
                        <DropdownMenuItem render={<Link to="/crm/dashboard" className="flex items-center w-full cursor-pointer" />}>
                          <BarChart3 className="mr-2 h-4 w-4 text-emerald-700" />
                          <span className="font-medium text-emerald-800">CRM Dashboard</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem render={<Link to="/crm/leads" className="flex items-center w-full cursor-pointer" />}>
                          <Users className="mr-2 h-4 w-4 text-emerald-700" />
                          <span className="font-medium text-emerald-800">Leads & CRM</span>
                        </DropdownMenuItem>
                      </>
                    )}

                    {userProfile?.role !== 'resort' && (
                      <>
                        <DropdownMenuItem render={<Link to="/my-files" className="flex items-center w-full cursor-pointer" />}>
                          <FileText className="mr-2 h-4 w-4 text-gray-500" />
                          <span>Meus Arquivos</span>
                        </DropdownMenuItem>

                        <DropdownMenuItem render={<Link to="/profile" className="flex items-center w-full cursor-pointer" />}>
                          <User className="mr-2 h-4 w-4 text-gray-500" />
                          <span>Editar Perfil</span>
                        </DropdownMenuItem>
                      </>
                    )}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem render={<button onClick={handleLogout} className="flex items-center w-full cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50" />}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Terminar Sessão</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold text-purple-800 hover:text-brand-purple-hover hover:bg-brand-purple-light/60 transition-colors whitespace-nowrap shrink-0"
              >
                <User className="h-4 w-4" />
                <span>Entrar</span>
              </Link>
            )}

            {(!isAuthenticated || (!['user', 'resort'].includes(userProfile?.role || ''))) && (
              <Link to="/add-property" className="shrink-0">
                <Button className="bg-brand-purple hover:bg-brand-purple-hover text-white font-semibold rounded-full px-5 h-10 shadow-sm hover:shadow-md transition-all whitespace-nowrap">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  <span className="hidden lg:inline">Anunciar Imóvel</span>
                  <span className="lg:hidden">Anunciar</span>
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-1 md:hidden shrink-0">
            <NotificationsPopover />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2.5 rounded-xl text-slate-600 hover:text-brand-navy hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
              aria-label="Abrir menu principal"
            >
              {isOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-3 pt-2 pb-3 space-y-1">
            <Link
              to="/"
              className={`block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActivePath('/') ? 'bg-brand-green-light text-brand-navy' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Início
            </Link>
            <Link
              to="/properties?type=Venda"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/properties', 'type=Venda') ? 'bg-brand-green-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Comprar
            </Link>
            <Link
              to="/properties?type=Arrendamento"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/properties', 'type=Arrendamento') ? 'bg-brand-purple-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Arrendar
            </Link>
            <Link
              to="/properties"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/properties') ? 'bg-brand-green-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Imóveis
            </Link>
            <Link
              to="/hotels"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/hotels') ? 'bg-brand-purple-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Hotéis
            </Link>
            <Link
              to="/map"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/map') ? 'bg-brand-green-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Mapa
            </Link>
            <Link
              to="/about"
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActivePath('/about') ? 'bg-brand-green-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Sobre
            </Link>
            {userProfile && ['admin', 'agent', 'resort'].includes(userProfile.role) && (
              <Link
                to="/plans"
                className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActivePath('/plans') ? 'bg-brand-purple-light text-brand-navy font-semibold' : 'text-slate-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsOpen(false)}
              >
                Planos
              </Link>
            )}
            {(!isAuthenticated || (!['user', 'resort'].includes(userProfile?.role || ''))) && (
              <Link
                to="/add-property"
                className="mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-sm"
                onClick={() => setIsOpen(false)}
              >
                <PlusCircle className="h-4 w-4" />
                Anunciar Imóvel
              </Link>
            )}
          </div>
          <div className="pt-3 pb-4 border-t border-gray-100">
            {isAuthenticated ? (
              <div className="space-y-2 px-3">
                <div className="flex items-center px-2 py-2">
                  <div className="flex-shrink-0">
                    {userProfile?.photoURL ? (
                      <img src={userProfile.photoURL} alt={userProfile.displayName || 'Avatar'} className="h-10 w-10 rounded-full object-cover border border-gray-200" />
                    ) : (
                      <User className="h-10 w-10 rounded-full bg-brand-purple-light p-2 text-brand-purple" />
                    )}
                  </div>
                  <div className="ml-3 min-w-0">
                    <div className="text-sm font-semibold text-brand-navy truncate">{userProfile?.displayName || currentUser?.email?.split('@')[0]}</div>
                    <div className="text-xs text-gray-500 truncate">{currentUser?.email}</div>
                  </div>
                </div>
                {userProfile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-gray-50"
                    onClick={() => setIsOpen(false)}
                  >
                    Área de Admin
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-gray-50"
                  onClick={() => setIsOpen(false)}
                >
                  Meu Dashboard
                </Link>
                {userProfile && ['admin', 'agent', 'agency', 'owner', 'resort', 'moderator'].includes(userProfile.role) && (
                  <>
                    <Link
                      to="/crm/dashboard"
                      className="block px-3 py-2 rounded-lg text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                      onClick={() => setIsOpen(false)}
                    >
                      CRM Dashboard
                    </Link>
                    <Link
                      to="/crm/leads"
                      className="block px-3 py-2 rounded-lg text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                      onClick={() => setIsOpen(false)}
                    >
                      Leads & CRM
                    </Link>
                  </>
                )}
                {userProfile?.role !== 'resort' && (
                  <>
                    <Link
                      to="/my-files"
                      className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-gray-50"
                      onClick={() => setIsOpen(false)}
                    >
                      Meus Arquivos
                    </Link>
                    <Link
                      to="/profile"
                      className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-gray-50"
                      onClick={() => setIsOpen(false)}
                    >
                      Editar Perfil
                    </Link>
                  </>
                )}
                <div className="pt-1">
                  <Button variant="ghost" size="sm" className="w-full justify-start text-red-600" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Terminar Sessão
                  </Button>
                </div>
              </div>
            ) : (
              <div className="px-4">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" className="w-full justify-center border-brand-purple/40 text-purple-900 hover:bg-brand-purple-light/50 rounded-full font-semibold">
                    <User className="h-4 w-4 mr-2" />
                    Entrar
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
