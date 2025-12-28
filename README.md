<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>


## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

# Pramāṇa 🧠

**A multi-agent AI system for evidence-based reasoning**

Pramāṇa is not a chatbot.  
It is a deliberative reasoning engine that simulates structured disagreement between expert personas to reach well-justified conclusions.

---

## 🚀 What It Does

- Spawns 5 independent reasoning agents:
  - Optimist
  - Skeptic
  - Realist
  - Contrarian
  - Domain Expert
- Forces disagreement instead of consensus
- Synthesizes a final verdict using a Meta-Reasoning Judge
- Outputs:
  - Final decision
  - Confidence score
  - Critical risks
  - Minority / dissenting opinions



---

## 🛠 Tech Stack

- Google Gemini 3 API
- Gemini 3 Pro Preview
- Gemini 3 Flash Preview
- Google AI Studio
- TypeScript
- React


---

## ⚠️ Note

This project is designed to reason under uncertainty.  
It does not aim to provide absolute truths, but well-structured, explainable judgments.

---


