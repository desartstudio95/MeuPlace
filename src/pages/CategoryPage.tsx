import { useParams } from 'react-router-dom';
import { PropertyCard } from '@/components/PropertyCard';
import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Property } from '@/types';
import { LoadingScreen } from '@/components/LoadingScreen';
import { SEO } from '@/components/SEO';

export function CategoryPage() {
  const { type } = useParams<{ type: string }>();
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Normalize the type from URL to match category in data
  // e.g. "apartamento" -> "Apartamento"
  const categoryName = type ? type.charAt(0).toUpperCase() + type.slice(1).toLowerCase() : '';
  
  // Handle special cases if needed (e.g. "armazem" -> "Armazém")
  const getCategoryFilter = (urlType: string) => {
    const normalized = urlType.toLowerCase();
    if (normalized === 'armazem') return 'Armazém';
    if (normalized === 'escritorio') return 'Escritório';
    return urlType.charAt(0).toUpperCase() + urlType.slice(1).toLowerCase();
  };

  const filterCategory = type ? getCategoryFilter(type) : '';

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'properties'),
          where('isApproved', '==', true),
          where('category', '==', filterCategory),
          limit(40)
        );
        const querySnapshot = await getDocs(q);
        const fetchedProperties: Property[] = [];
        querySnapshot.forEach((doc) => {
          fetchedProperties.push({ id: doc.id, ...doc.data() } as Property);
        });
        // Priorizar imóveis em destaque sempre no topo
        fetchedProperties.sort((a, b) => {
          const aPromoted = a.isPromoted ? 1 : 0;
          const bPromoted = b.isPromoted ? 1 : 0;
          return bPromoted - aPromoted;
        });
        setFilteredProperties(fetchedProperties);
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        setLoading(false);
      }
    };

    if (filterCategory) {
      fetchProperties();
    }
  }, [filterCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO 
        title={`${filterCategory || 'Categoria'}s`} 
        description={`Encontre as melhores opções de ${filterCategory ? filterCategory.toLowerCase() : 'imóvel'}s para venda ou arrendamento em Moçambique no MeuPlace.`} 
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{filterCategory}s</h1>
        <p className="text-gray-600">
          Encontre {filterCategory.toLowerCase()}s disponíveis para venda e arrendamento.
        </p>
      </div>

      {loading ? (
        <LoadingScreen />
      ) : filteredProperties.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {filteredProperties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
          <Search className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Nenhum imóvel encontrado</h3>
          <p className="text-gray-500">
            Não encontramos imóveis nesta categoria no momento. Tente novamente mais tarde.
          </p>
        </div>
      )}
    </div>
  );
}
