export type AgentRole = 'OPTIMIST' | 'SKEPTIC' | 'REALIST' | 'CONTRARIAN' | 'EXPERT';

export interface AgentConfig {
  id: AgentRole;
  name: string;
  description: string;
  color: string;
  iconName: string; // Used to map to Lucide icons dynamically
  systemInstruction: string;
}

export interface AgentResponse {
  role: AgentRole;
  content: string;
  loading: boolean;
  error?: string;
  timestamp: number;
}

export interface SynthesisResponse {
  content: string;
  loading: boolean;
  error?: string;
}

export interface SavedDecision {
  id: string;
  query: string;
  timestamp: number;
  verdict: string;
  confidenceScore: number;
  synthesis: SynthesisResponse;
  agentResponses: Record<AgentRole, AgentResponse | undefined>;
}

export type ProcessingStatus = 'IDLE' | 'ANALYZING' | 'SYNTHESIZING' | 'COMPLETED';