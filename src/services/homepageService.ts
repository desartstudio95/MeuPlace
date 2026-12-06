import { doc, getDoc, setDoc, updateDoc, collection, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { FeaturedAgent, HomepageConfig, PremiumAgency } from '@/types';
import { DEFAULT_HOMEPAGE_CONFIG } from '@/utils/homepageSections';
import { handleFirestoreError, OperationType } from '@/lib/firestoreUtils';

const HOMEPAGE_SETTINGS_DOC = 'homepage';

export const homepageService = {
  async getHomepageConfig(): Promise<HomepageConfig> {
    const path = `settings/${HOMEPAGE_SETTINGS_DOC}`;
    try {
      const docRef = doc(db, 'settings', HOMEPAGE_SETTINGS_DOC);
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        return {
          eliteAgencies: { ...DEFAULT_HOMEPAGE_CONFIG.eliteAgencies },
          featuredAgents: { ...DEFAULT_HOMEPAGE_CONFIG.featuredAgents },
        };
      }
      const data = snap.data() as Partial<HomepageConfig>;
      return {
        eliteAgencies: {
          visible: data.eliteAgencies?.visible ?? true,
        },
        featuredAgents: {
          visible: data.featuredAgents?.visible ?? true,
        },
        updatedAt: data.updatedAt,
        updatedBy: data.updatedBy,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return {
        eliteAgencies: { ...DEFAULT_HOMEPAGE_CONFIG.eliteAgencies },
        featuredAgents: { ...DEFAULT_HOMEPAGE_CONFIG.featuredAgents },
      };
    }
  },

  async saveHomepageConfig(config: HomepageConfig, adminUid?: string): Promise<void> {
    const path = `settings/${HOMEPAGE_SETTINGS_DOC}`;
    try {
      const docRef = doc(db, 'settings', HOMEPAGE_SETTINGS_DOC);
      await setDoc(
        docRef,
        {
          eliteAgencies: {
            visible: Boolean(config.eliteAgencies?.visible),
          },
          featuredAgents: {
            visible: Boolean(config.featuredAgents?.visible),
          },
          updatedAt: new Date().toISOString(),
          ...(adminUid ? { updatedBy: adminUid } : {}),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
      throw error;
    }
  },

  async getAllAgencies(): Promise<PremiumAgency[]> {
    const path = 'premium_agencies';
    try {
      const snap = await getDocs(collection(db, path));
      const items: PremiumAgency[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as PremiumAgency[];
      return items.sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      throw error;
    }
  },

  async getAllFeaturedAgents(): Promise<FeaturedAgent[]> {
    const path = 'featured_agents';
    try {
      const snap = await getDocs(collection(db, path));
      const items: FeaturedAgent[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as FeaturedAgent[];
      return items.sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      throw error;
    }
  },

  async updateAgencyStatus(id: string, isActive: boolean): Promise<void> {
    const path = `premium_agencies/${id}`;
    try {
      await updateDoc(doc(db, 'premium_agencies', id), { isActive });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
      throw error;
    }
  },

  async saveAgenciesOrder(agencies: PremiumAgency[]): Promise<void> {
    const path = 'premium_agencies';
    try {
      const batch = writeBatch(db);
      agencies.forEach((agency, index) => {
        batch.update(doc(db, 'premium_agencies', agency.id), {
          order: index,
          isActive: Boolean(agency.isActive),
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
      throw error;
    }
  },

  async updateFeaturedAgentStatus(id: string, isActive: boolean): Promise<void> {
    const path = `featured_agents/${id}`;
    try {
      await updateDoc(doc(db, 'featured_agents', id), { isActive });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
      throw error;
    }
  },

  async saveFeaturedAgentsOrder(agents: FeaturedAgent[]): Promise<void> {
    const path = 'featured_agents';
    try {
      const batch = writeBatch(db);
      agents.forEach((agent, index) => {
        batch.update(doc(db, 'featured_agents', agent.id), {
          order: index,
          isActive: agent.isActive !== false,
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
      throw error;
    }
  },
};
