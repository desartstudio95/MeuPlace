import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle, ChevronLeft, Star, User, Instagram, Facebook, Award, Building2, BadgeCheck, Send, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PropertyCard } from '@/components/PropertyCard';
import { Agent, Property } from '@/types';
import { collection, query, getDocs, where, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useNotifications } from '@/context/NotificationContext';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SEO } from '@/components/SEO';

export function AgentProfile() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [agentProperties, setAgentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewEmail, setReviewEmail] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchAgentData = async () => {
      if (!name) return;
      
      setLoading(true);
      const decodedName = decodeURIComponent(name);
      
      try {
        // Try to fetch agent from users collection first
        const usersRef = collection(db, 'users');
        const userQuery = query(usersRef, where('displayName', '==', decodedName));
        const userSnapshot = await getDocs(userQuery);
        
        let foundAgent: Agent | null = null;
        
        if (!userSnapshot.empty) {
          const userData = userSnapshot.docs[0].data();
          foundAgent = {
            name: userData.displayName || decodedName,
            email: userData.email,
            phone: userData.phone || '',
            whatsapp: userData.whatsapp || userData.phone || '',
            avatar: userData.photoURL || '',
            bio: userData.bio || '',
            instagram: userData.instagram || '',
            facebook: userData.facebook || '',
            agency: userData.agencyName || '',
            isVerified: userData.isApproved !== false,
            isResponsible: userData.isResponsible,
            role: userData.role,
            rating: userData.rating,
            reviews: userData.reviews
          };
        }

        // Fetch approved properties from Firebase where agent.name matches
        const q = query(
          collection(db, 'properties'),
          where('isApproved', '==', true),
          where('agent.name', '==', decodedName),
          limit(50)
        );
        const querySnapshot = await getDocs(q);
        
        const fetchedProperties: Property[] = [];
        querySnapshot.forEach((doc) => {
          fetchedProperties.push({ id: doc.id, ...doc.data() } as Property);
        });

        setAgentProperties(fetchedProperties);

        if (foundAgent) {
          setAgent(foundAgent);
        } else if (fetchedProperties.length > 0 && fetchedProperties[0].agent) {
          setAgent(fetchedProperties[0].agent);
        }
      } catch (error) {
        console.error("Error fetching agent properties:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAgentData();
  }, [name]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) {
      addNotification({ title: 'Aviso', message: 'Preencha todos os campos obrigatórios.', type: 'info' });
      return;
    }

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'agent_reviews'), {
        agentName: agent?.name,
        clientName: reviewName,
        clientEmail: reviewEmail,
        suggestedRating: reviewRating,
        comment: reviewComment,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      addNotification({ 
        title: 'Avaliação Enviada', 
        message: 'Sua avaliação foi enviada para análise do administrador.', 
        type: 'success' 
      });
      
      setReviewName('');
      setReviewEmail('');
      setReviewRating(5);
      setReviewComment('');
    } catch (error) {
      console.error("Error submitting review:", error);
      addNotification({ title: 'Erro', message: 'Falha ao enviar avaliação.', type: 'error' });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!agent) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <User className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Agente não encontrado</h2>
        <p className="text-gray-500 mb-6">Não conseguimos encontrar o perfil deste agente.</p>
        <Button onClick={() => navigate('/properties')} size="sm" className="bg-brand-green hover:bg-brand-green-hover">
          Ver todos os imóveis
        </Button>
      </div>
    );
  }

  const handleWhatsApp = () => {
    const message = `Olá ${agent.name}, vi o seu perfil no MeuPlace e gostaria de obter mais informações.`;
    window.open(`https://wa.me/${agent.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleBack = () => {
    navigate(-1);
    setTimeout(() => window.scrollTo(0, 0), 100);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SEO 
        title={`Perfil de ${agent.name}`} 
        description={agent.bio || `${agent.name} é um profissional verificado no MeuPlace, pronto para o ajudar a encontrar o seu imóvel ideal.`} 
        image={agent.avatar || 'https://www.meuplace.com/og-image.jpg'}
      />
      <button 
        onClick={handleBack}
        className="flex items-center text-gray-500 hover:text-brand-green transition-colors mb-6 group"
      >
        <ChevronLeft className="h-5 w-5 mr-1 group-hover:-translate-x-1 transition-transform" />
        Voltar
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-12">
        <div className="h-32 bg-gradient-to-r from-brand-green/20 to-brand-purple/20"></div>
        <div className="px-6 sm:px-10 pb-10 relative">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-end -mt-16 sm:-mt-12 mb-6">
            <div className="h-32 w-32 rounded-full border-4 border-white shadow-md bg-white overflow-hidden flex-shrink-0">
              {agent.avatar ? (
                <img src={agent.avatar} alt={agent.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-brand-green/10 flex items-center justify-center text-4xl font-bold text-brand-green">
                  {agent.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  {agent.name}
                  {agent.isVerified && (
                    <BadgeCheck className="h-7 w-7 text-blue-500" />
                  )}
                  {agent.isResponsible && (
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-blue-200 ml-2">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Responsável
                    </span>
                  )}
                </h1>
                {agent.rating && agent.rating >= 4.9 && (
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                    <Award className="h-3.5 w-3.5" />
                    {agent.role === 'resort' ? 'Resort 5 Estrelas' : 'Agente 5 Estrelas'}
                  </span>
                )}
              </div>
              {agent.agency && (
                <p className="text-brand-purple font-medium mt-1 text-center sm:text-left">{agent.agency}</p>
              )}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-3">
                {agent.rating && (
                  <div className="flex items-center text-amber-500">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-bold text-gray-900 ml-1">{agent.rating.toFixed(1)}</span>
                    <span className="text-gray-500 text-sm ml-1 font-medium">({agent.reviews || 0} avaliações)</span>
                  </div>
                )}
                {agent.propertiesSold && (
                  <div className="flex items-center text-gray-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mr-3 hidden sm:block"></div>
                    <span className="font-bold text-gray-900 mr-1">{agent.propertiesSold}</span>
                    <span className="text-sm">imóveis vendidos</span>
                  </div>
                )}
                {agent.yearsOfExperience && (
                  <div className="flex items-center text-gray-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mr-3 hidden sm:block"></div>
                    <span className="font-bold text-gray-900 mr-1">{agent.yearsOfExperience}</span>
                    <span className="text-sm">anos de experiência</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button onClick={handleWhatsApp} className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 text-white">
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
              {agent.email && (
                <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => window.location.href = `mailto:${agent.email}`}>
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Sobre</h3>
                <p className="text-gray-600 leading-relaxed">
                  {agent.bio || (agent.role === 'resort' 
                    ? `${agent.name} é um resort/hotel parceiro verificado no MeuPlace, oferecendo as melhores acomodações e serviços para a sua estadia.`
                    : `${agent.name} é um agente imobiliário verificado no MeuPlace, dedicado a ajudar clientes a encontrar o imóvel ideal. Com uma seleção cuidadosa de propriedades, oferece um serviço profissional e transparente.`)}
                </p>
              </div>
            </div>
            <div className="space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-100 h-fit">
              <h3 className="font-bold text-gray-900">Informações de Contato</h3>
              <div className="space-y-3 text-sm text-gray-600">
                {agent.agency && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-brand-green" />
                    <span className="font-medium text-gray-900 flex items-center gap-1">
                      {agent.agency}
                      {agent.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-brand-green" />
                  <span>{agent.phone}</span>
                </div>
                {agent.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-brand-green" />
                    <span>{agent.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-brand-green" />
                  <span>Moçambique</span>
                </div>
                {(agent.instagram || agent.facebook) && (
                  <div className="pt-3 mt-3 border-t border-gray-200 flex gap-4">
                    {agent.instagram && (
                      <a href={agent.instagram} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-pink-600 transition-colors">
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                    {agent.facebook && (
                      <a href={agent.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600 transition-colors">
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Imóveis de {agent.name}</h2>
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
            {agentProperties.length} imóveis
          </span>
        </div>
        
        {agentProperties.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {agentProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <p className="text-gray-500">Este agente não possui imóveis publicados no momento.</p>
          </div>
        )}
      </div>

      {/* Review Form Section */}
      <div className="mt-16 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Avaliar Agente</h2>
        <p className="text-gray-600 mb-8">Sua avaliação será enviada para a administração e ajudará outros clientes.</p>
        
        <form onSubmit={handleSubmitReview} className="space-y-6 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Seu Nome *</label>
              <Input 
                value={reviewName} 
                onChange={(e) => setReviewName(e.target.value)} 
                placeholder="Ex: João Silva"
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Seu Email</label>
              <Input 
                type="email"
                value={reviewEmail} 
                onChange={(e) => setReviewEmail(e.target.value)} 
                placeholder="Ex: joao@email.com"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Avaliação (Estrelas) *</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="focus:outline-none"
                >
                  <Star 
                    className={`h-8 w-8 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} 
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium text-gray-600">{reviewRating} de 5</span>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Seu Comentário *</label>
            <textarea
              className="w-full min-h-[120px] p-3 border border-gray-300 rounded-md focus:ring-brand-green focus:border-brand-green"
              placeholder="Conte-nos sobre sua experiência com este agente..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
            ></textarea>
          </div>
          
          <Button 
            type="submit" 
            className="bg-brand-green hover:bg-brand-green/90 text-white"
            disabled={submittingReview}
          >
            {submittingReview ? 'Enviando...' : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Enviar Avaliação
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
