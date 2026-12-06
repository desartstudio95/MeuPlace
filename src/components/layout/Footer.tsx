import { Facebook, Instagram, Mail, Phone, MapPin, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export function Footer() {
  const [settings, setSettings] = useState({
    contactEmail: 'info@meuplace.co.mz',
    contactPhone: '+258 84 123 4567',
    facebookUrl: 'https://www.facebook.com/share/1FziMtGiiS/',
    instagramUrl: 'https://www.instagram.com/meu_place_mz?igsh=MWtkNGNnd280d241cw==',
    linkedinUrl: 'https://linkedin.com'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(prev => ({ ...prev, ...docSnap.data() }));
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <footer className="bg-white border-t border-gray-200 text-slate-700">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Coluna 1: Logótipo, Descrição e Redes Sociais */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center focus:outline-none">
              <img
                src="https://i.ibb.co/yBVKb9hJ/Logotipo-para-corretora-de-im-veis-preto-e-bege-simples-Website.png"
                alt="MeuPlace Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-slate-600 text-sm leading-relaxed">
              O maior marketplace imobiliário de Moçambique. Conectando pessoas aos seus sonhos.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook MeuPlace"
                className="w-9 h-9 rounded-full bg-brand-purple-light/60 text-purple-800 hover:bg-brand-purple hover:text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram MeuPlace"
                className="w-9 h-9 rounded-full bg-brand-purple-light/60 text-purple-800 hover:bg-brand-purple hover:text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn MeuPlace"
                  className="w-9 h-9 rounded-full bg-brand-green-light text-emerald-800 hover:bg-brand-green hover:text-brand-navy flex items-center justify-center transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Coluna 2: Explorar / Navegação */}
          <div>
            <h3 className="text-sm font-bold text-brand-navy tracking-wide mb-4">Explorar</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/properties?type=Venda" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Comprar
                </Link>
              </li>
              <li>
                <Link to="/properties?type=Arrendamento" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Arrendar
                </Link>
              </li>
              <li>
                <Link to="/properties" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Todos os Imóveis
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Hotéis & Resorts
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Mapa Interativo
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Para Anunciantes e Suporte */}
          <div>
            <h3 className="text-sm font-bold text-brand-navy tracking-wide mb-4">MeuPlace & Suporte</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/add-property" className="text-slate-600 hover:text-brand-purple transition-colors font-medium">
                  Anunciar / Vender
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link to="/help" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Ajuda
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-slate-600 hover:text-brand-purple transition-colors">
                  Privacidade
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Contactos */}
          <div>
            <h3 className="text-sm font-bold text-brand-navy tracking-wide mb-4">Contactos</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 text-slate-600">
                <span className="w-8 h-8 rounded-lg bg-brand-green-light text-emerald-800 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4" />
                </span>
                <a href={`tel:${settings.contactPhone}`} className="hover:text-brand-purple transition-colors">
                  {settings.contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-600">
                <span className="w-8 h-8 rounded-lg bg-brand-purple-light text-purple-800 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4" />
                </span>
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-brand-purple transition-colors truncate">
                  {settings.contactEmail}
                </a>
              </li>
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center text-xs font-semibold text-purple-800 hover:text-brand-purple-hover underline underline-offset-4"
                >
                  Enviar mensagem de contacto →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-green-light/70 text-brand-navy font-medium">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>Moçambique</span>
          </div>
          <p className="text-center sm:text-right">
            &copy; {new Date().getFullYear()} MeuPlace Moçambique. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
