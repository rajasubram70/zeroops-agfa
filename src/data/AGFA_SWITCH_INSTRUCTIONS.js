// ─── HOW TO SWITCH TO AGFA HEALTHCARE IT MODE ─────────────────────────
//
// 4 file changes needed. Undo the same 4 to switch back to Semiconductor.
//
// ══════════════════════════════════════════════════════════════════════
// FILE 1: src/config/industry.config.js  (line ~568)
// ══════════════════════════════════════════════════════════════════════
// Change:
//   export const ACTIVE_INDUSTRY = SEMICONDUCTOR;
// To:
//   export const ACTIVE_INDUSTRY = AGFA_HEALTHCARE_IT;
//
//
// ══════════════════════════════════════════════════════════════════════
// FILE 2: src/App.jsx  (top of file, imports section)
// ══════════════════════════════════════════════════════════════════════
// Change:
//   import { INCIDENTS_DATA } from "./data/incidents.js";
// To:
//   import { INCIDENTS_DATA } from "./data/incidents_agfa.js";
//
//
// ══════════════════════════════════════════════════════════════════════
// FILE 3: src/pages/AgentsKBPage.jsx  (top of file, imports section)
// ══════════════════════════════════════════════════════════════════════
// Add this import:
//   import { KB_DATA_AGFA, KB_DETAIL_AGFA } from "../data/kb_agfa.js";
//
// Then change the KB_DETAIL constant declaration (around line 7):
//   const KB_DETAIL = {  ...semiconductor stuff...  };
// To:
//   const KB_DETAIL = KB_DETAIL_AGFA;
//
// And change the KB_DATA import from agents.js at top:
//   import { AGENTS_DATA, KB_DATA } from "../data/agents.js";
// After the AGFA import above, add to the component:
//   const KB_DATA_ACTIVE = KB_DATA_AGFA;   // use this instead of KB_DATA in the template
//
// SIMPLER APPROACH: Replace all references to KB_DATA with KB_DATA_AGFA
// and KB_DETAIL with KB_DETAIL_AGFA in the JSX below.
//
//
// ══════════════════════════════════════════════════════════════════════
// FILE 4: src/pages/WorkflowPage.jsx  (top of file)
// ══════════════════════════════════════════════════════════════════════
// Add this import:
//   import { SCENARIOS_AGFA } from "../data/scenarios_agfa.js";
//
// Then change the SCENARIOS constant (around line 7):
//   const SCENARIOS = [ ...semiconductor scenarios... ];
// To:
//   const SCENARIOS = SCENARIOS_AGFA;
//
//
// ══════════════════════════════════════════════════════════════════════
// SWITCHING BACK TO SEMICONDUCTOR
// ══════════════════════════════════════════════════════════════════════
// Reverse the 4 changes above.
//
//
// ══════════════════════════════════════════════════════════════════════
// WHAT EACH FILE CONTROLS
// ══════════════════════════════════════════════════════════════════════
//
//  industry.config.js     → Value chains, apps, infra, KPI cards, terminology
//  incidents_agfa.js      → All 13 incidents + full INCIDENT_INTEL for 7
//  kb_agfa.js             → 6 KB articles (KB_DATA + KB_DETAIL)
//  scenarios_agfa.js      → 5 workflow scenarios with full step simulation
//
//
// ══════════════════════════════════════════════════════════════════════
// AGFA-SPECIFIC TERMINOLOGY CHANGES (auto from industry config)
// ══════════════════════════════════════════════════════════════════════
//
//  Wafer Fabrication      → PACS Platform
//  MES Controller         → IMPAX/EI App Server
//  Fab Line               → Hospital Tenant
//  Wafers at Risk         → PACS Uptime SLA
//  OEE Impact             → Studies Processed Today
//  Yield Risk             → HL7 Success Rate
//  Revenue at Risk        → SLA Breach Risk
//  Value Chains           → Platform Services
//  Applications           → Services
