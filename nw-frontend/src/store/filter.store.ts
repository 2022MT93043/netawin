import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

// ── Per-page filter state ─────────────────────────────────────────────────────
// Persisted so filters survive page refreshes. Each page gets its own slice.

export interface VoterFilters {
  search: string;
  supportStatus: string;
  boothNumber: string;
  page: number;
}

export interface ContentFilters {
  search: string;
  type: string;
  language: string;
  status: string;
  page: number;
}

export interface AgentFilters {
  search: string;
  page: number;
}

export interface PublishingFilters {
  status: string;
  page: number;
}

export interface CampaignFilters {
  search: string;
  status: string;
  page: number;
}

interface FilterState {
  voters: VoterFilters;
  content: ContentFilters;
  agents: AgentFilters;
  publishing: PublishingFilters;
  campaigns: CampaignFilters;

  setVoterFilters: (patch: Partial<VoterFilters>) => void;
  setContentFilters: (patch: Partial<ContentFilters>) => void;
  setAgentFilters: (patch: Partial<AgentFilters>) => void;
  setPublishingFilters: (patch: Partial<PublishingFilters>) => void;
  setCampaignFilters: (patch: Partial<CampaignFilters>) => void;

  resetVoterFilters: () => void;
  resetContentFilters: () => void;
  resetAgentFilters: () => void;
  resetPublishingFilters: () => void;
  resetCampaignFilters: () => void;
}

const DEFAULT_VOTER_FILTERS: VoterFilters = {
  search: '',
  supportStatus: '',
  boothNumber: '',
  page: 1,
};
const DEFAULT_CONTENT_FILTERS: ContentFilters = {
  search: '',
  type: '',
  language: '',
  status: '',
  page: 1,
};
const DEFAULT_AGENT_FILTERS: AgentFilters = {
  search: '',
  page: 1,
};
const DEFAULT_PUBLISHING_FILTERS: PublishingFilters = {
  status: '',
  page: 1,
};
const DEFAULT_CAMPAIGN_FILTERS: CampaignFilters = {
  search: '',
  status: '',
  page: 1,
};

export const useFilterStore = create<FilterState>()(
  devtools(
    persist(
      (set) => ({
        voters: { ...DEFAULT_VOTER_FILTERS },
        content: { ...DEFAULT_CONTENT_FILTERS },
        agents: { ...DEFAULT_AGENT_FILTERS },
        publishing: { ...DEFAULT_PUBLISHING_FILTERS },
        campaigns: { ...DEFAULT_CAMPAIGN_FILTERS },

        setVoterFilters: (patch) =>
          set(
            (s) => ({ voters: { ...s.voters, ...patch, page: patch.page ?? 1 } }),
            false,
            'filters/setVoter',
          ),

        setContentFilters: (patch) =>
          set(
            (s) => ({ content: { ...s.content, ...patch, page: patch.page ?? 1 } }),
            false,
            'filters/setContent',
          ),

        setAgentFilters: (patch) =>
          set(
            (s) => ({ agents: { ...s.agents, ...patch, page: patch.page ?? 1 } }),
            false,
            'filters/setAgent',
          ),

        setPublishingFilters: (patch) =>
          set(
            (s) => ({ publishing: { ...s.publishing, ...patch, page: patch.page ?? 1 } }),
            false,
            'filters/setPublishing',
          ),

        setCampaignFilters: (patch) =>
          set(
            (s) => ({ campaigns: { ...s.campaigns, ...patch, page: patch.page ?? 1 } }),
            false,
            'filters/setCampaign',
          ),

        resetVoterFilters: () =>
          set({ voters: { ...DEFAULT_VOTER_FILTERS } }, false, 'filters/resetVoter'),
        resetContentFilters: () =>
          set({ content: { ...DEFAULT_CONTENT_FILTERS } }, false, 'filters/resetContent'),
        resetAgentFilters: () =>
          set({ agents: { ...DEFAULT_AGENT_FILTERS } }, false, 'filters/resetAgent'),
        resetPublishingFilters: () =>
          set({ publishing: { ...DEFAULT_PUBLISHING_FILTERS } }, false, 'filters/resetPublishing'),
        resetCampaignFilters: () =>
          set({ campaigns: { ...DEFAULT_CAMPAIGN_FILTERS } }, false, 'filters/resetCampaign'),
      }),
      {
        name: 'nw-filters',
        // Only persist meaningful filters — reset pages on load
        partialize: (s) => ({
          voters: { ...s.voters, page: 1 },
          content: { ...s.content, page: 1 },
          agents: { ...s.agents, page: 1 },
          publishing: { ...s.publishing, page: 1 },
          campaigns: { ...s.campaigns, page: 1 },
        }),
      },
    ),
    { name: 'FilterStore', enabled: import.meta.env.DEV },
  ),
);
