import { SavedDecision, SynthesisResponse, AgentResponse, AgentRole } from '../types';

const STORAGE_KEY = 'pramana_decision_history';

export const saveDecision = (
  query: string,
  synthesis: SynthesisResponse,
  agentResponses: Record<AgentRole, AgentResponse | undefined>
): SavedDecision => {
  const content = synthesis.content;
  
  // Extract summary data for list view
  const verdictMatch = content.match(/## Executive Verdict\s+([\s\S]*?)(?=##|$)/);
  const verdict = verdictMatch ? verdictMatch[1].trim().slice(0, 150) + (verdictMatch[1].length > 150 ? '...' : '') : "Analysis Complete";

  const scoreMatch = content.match(/Score:\*\*\s*([\d\.]+)/);
  const confidenceScore = scoreMatch ? parseFloat(scoreMatch[1]) : 0;

  const decision: SavedDecision = {
    id: crypto.randomUUID(),
    query,
    timestamp: Date.now(),
    verdict,
    confidenceScore,
    synthesis,
    agentResponses
  };

  const history = getHistory();
  // Add to beginning, limit to 50 items
  const newHistory = [decision, ...history].slice(0, 50);
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  } catch (e) {
    console.error("Failed to save to localStorage", e);
  }

  return decision;
};

export const getHistory = (): SavedDecision[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load history", e);
    return [];
  }
};

export const deleteDecision = (id: string): SavedDecision[] => {
  const history = getHistory();
  const newHistory = history.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  return newHistory;
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};