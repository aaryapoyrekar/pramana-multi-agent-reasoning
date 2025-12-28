import { GoogleGenAI } from "@google/genai";
import { AGENTS, META_SYSTEM_PROMPT } from '../constants';
import { AgentRole, AgentResponse, SynthesisResponse } from '../types';

// Initialize the Gemini Client
// We ensure process.env.API_KEY is used as required.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Models
const AGENT_MODEL = 'gemini-3-flash-preview';
const META_MODEL = 'gemini-3-pro-preview'; // Using Pro for deeper synthesis

/**
 * Runs a single agent's analysis.
 */
export const runAgent = async (
  role: AgentRole,
  query: string
): Promise<AgentResponse> => {
  const config = AGENTS[role];
  
  try {
    const response = await ai.models.generateContent({
      model: AGENT_MODEL,
      contents: [
        { role: 'user', parts: [{ text: query }] }
      ],
      config: {
        systemInstruction: config.systemInstruction,
        temperature: 0.7, // slightly creative but grounded
      }
    });

    const text = response.text || "No response generated.";
    
    return {
      role,
      content: text,
      loading: false,
      timestamp: Date.now()
    };
  } catch (error: any) {
    console.error(`Error running agent ${role}:`, error);
    return {
      role,
      content: `Error: ${error.message || 'Failed to generate response.'}`,
      loading: false,
      error: error.message,
      timestamp: Date.now()
    };
  }
};

/**
 * Runs the Meta-Reasoning synthesis.
 */
export const runSynthesis = async (
  query: string,
  agentResponses: AgentResponse[]
): Promise<SynthesisResponse> => {
  try {
    // Construct the context from agent responses
    const agentContext = agentResponses.map(r => 
      `--- START REPORT FROM ${r.role} ---\n${r.content}\n--- END REPORT FROM ${r.role} ---`
    ).join('\n\n');

    const fullPrompt = `User Query: "${query}"\n\nExisting Agent Analyses:\n${agentContext}`;

    const response = await ai.models.generateContent({
      model: META_MODEL,
      contents: [
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        systemInstruction: META_SYSTEM_PROMPT,
        thinkingConfig: { thinkingBudget: 2048 }, // Enable thinking for deeper synthesis
        temperature: 0.4, // Lower temperature for more analytical synthesis
      }
    });

    const text = response.text || "Failed to synthesize conclusion.";

    return {
      content: text,
      loading: false
    };

  } catch (error: any) {
    console.error("Error running synthesis:", error);
    return {
      content: "Error generating synthesis.",
      loading: false,
      error: error.message
    };
  }
};

/**
 * Runs a Counterfactual Synthesis based on flipped assumptions.
 */
export const runCounterfactualSynthesis = async (
  query: string,
  agentResponses: AgentResponse[],
  flippedAssumptions: string[]
): Promise<string> => {
  try {
    const agentContext = agentResponses.map(r => 
      `--- START REPORT FROM ${r.role} ---\n${r.content}\n--- END REPORT FROM ${r.role} ---`
    ).join('\n\n');

    const assumptionText = flippedAssumptions.map(a => `- ${a}`).join('\n');

    const fullPrompt = `
User Query: "${query}"

Existing Agent Analyses:
${agentContext}

**COUNTERFACTUAL SIMULATION INSTRUCTION:**
The user wants to run a sensitivity analysis ("What-If" scenario).
Re-evaluate the Executive Verdict assuming that the following assumptions found in your previous analysis are now **FALSE** or significantly **ALTERED**:

${assumptionText}

**Task:**
1. Determine how these changes impact the original conclusion.
2. Provide a new, hypothetical Executive Verdict.
3. Provide a new Confidence Score.
4. Briefly explain the chain of causality (why changing this assumption changes the outcome).

**Format:**
## Hypothetical Verdict
[New Verdict]

## Impact Analysis
[Explanation of changes]

## New Confidence
[Score]
`;

    const response = await ai.models.generateContent({
      model: META_MODEL,
      contents: [
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        systemInstruction: "You are Pramāṇa's Scenario Simulator. You evaluate how decisions change when underlying assumptions are broken. Be concise and focus on the delta (change) from the original logic.",
        thinkingConfig: { thinkingBudget: 1024 },
        temperature: 0.5,
      }
    });

    return response.text || "Failed to generate counterfactual analysis.";

  } catch (error: any) {
    console.error("Error running counterfactual:", error);
    return `Error: ${error.message}`;
  }
};