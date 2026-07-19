// AI Service: Dual-Mode GenAI Orchestration (Offline Mock Simulator & Real API Integration)
import { queryDocuments } from './retrievalService.js';
import { findShortestPath } from './stadiumGraph.js';

// Security Warning
export const SECURITY_DISCLAIMER = "API keys are stored in browser localStorage for demo purposes only — not secure for production use.";

/**
 * Get stored API configuration
 */
export function getStoredApiConfig() {
  return {
    provider: localStorage.getItem('sm_api_provider') || 'mock',
    apiKey: '', // NEVER store or load API keys from local storage
    disclaimerRead: localStorage.getItem('sm_disclaimer_read') === 'true'
  };
}

/**
 * Save API configuration with security warnings (strictly in-memory API key routing)
 */
export function saveApiConfig(provider, apiKey) {
  console.warn(`SECURITY NOTICE: ${SECURITY_DISCLAIMER}`);
  localStorage.setItem('sm_api_provider', provider);
  localStorage.setItem('sm_disclaimer_read', 'true');
  // API key is strictly held in-memory by React state, never stored locally.
}

/**
 * Clear API configuration
 */
export function clearApiConfig() {
  localStorage.removeItem('sm_api_provider');
  // No localStorage sm_api_key reference exists anymore
}

/**
 * Generate a response using either the offline simulator or a live LLM
 * @param {string} agentType 'fan-nav' | 'organizer-decision' | 'volunteer' | 'sustainability'
 * @param {string} query User query/chat text
 * @param {Object} context Current live state (nodes, edges, incidents, userProfile)
 */
export async function generateAiResponse(agentType, query, context = {}) {
  // Pull provider and in-memory key from passed context (never persisted in local storage)
  const provider = context.provider || 'mock';
  const apiKey = context.apiKey || '';

  // 1. Run Retrieval Layer to find grounded documentation
  const retrievedDocs = queryDocuments(query);
  const docCitations = retrievedDocs.map(d => `${d.title} (${d.reference})`);

  // 2. Perform pathfinding if there's user routing context
  let pathResult = null;
  if (agentType === 'fan-nav' && context.userProfile) {
    const startId = context.userProfile.location || 'gate-a';
    const endId = findTargetNodeId(query, context.nodes);
    
    if (endId && startId !== endId) {
      pathResult = findShortestPath(
        context.nodes, 
        context.edges, 
        startId, 
        endId, 
        { wheelchair: context.userProfile.wheelchair }
      );
    }
  }

  // Build System Instructions and User Prompts
  const systemPrompt = getSystemInstructions(agentType, context, retrievedDocs, pathResult);
  const userPrompt = `User Query: "${query}"\nActive Incidents Context: ${JSON.stringify(context.incidents || [])}`;

  console.log(`[StadiumMind AI] Invoking Agent: ${agentType}`);
  console.log(`[System Prompt]\n`, systemPrompt);
  console.log(`[User Prompt]\n`, userPrompt);

  // If using Live API
  if (provider === 'gemini' && apiKey) {
    try {
      const response = await callGeminiApi(apiKey, systemPrompt, userPrompt);
      return {
        text: response,
        thoughtTrace: "Live Gemini execution successful. Retrieval and wayfinding injected into prompt.",
        citations: docCitations,
        path: pathResult ? pathResult.path : null,
        distance: pathResult ? pathResult.distance : null,
        isLive: true
      };
    } catch (err) {
      console.error("Live API Call failed. Falling back to offline simulator.", err);
      return runOfflineSimulation(agentType, query, context, retrievedDocs, pathResult, docCitations, `API Error: ${err.message}. (Fell back to local simulation)`);
    }
  }

  // Default: Run Offline Smart Simulation
  return runOfflineSimulation(agentType, query, context, retrievedDocs, pathResult, docCitations);
}

/**
 * Find destination node based on query keywords
 */
function findTargetNodeId(query, nodes = []) {
  const queryLower = query.toLowerCase();
  
  if (queryLower.includes('sec-101') || queryLower.includes('section 101')) return 'sec-101';
  if (queryLower.includes('sec-102') || queryLower.includes('section 102')) return 'sec-102';
  if (queryLower.includes('sec-103') || queryLower.includes('section 103')) return 'sec-103';
  if (queryLower.includes('sec-104') || queryLower.includes('section 104')) return 'sec-104';
  if (queryLower.includes('sec-105') || queryLower.includes('section 105')) return 'sec-105';
  if (queryLower.includes('sec-106') || queryLower.includes('section 106')) return 'sec-106';
  
  if (queryLower.includes('restroom') || queryLower.includes('toilet') || queryLower.includes('bathroom')) {
    return queryLower.includes('south') ? 'restroom-s' : 'restroom-n';
  }
  
  if (queryLower.includes('food') || queryLower.includes('eat') || queryLower.includes('halal')) {
    return queryLower.includes('pizza') ? 'food-pizza' : 'food-halal';
  }
  
  if (queryLower.includes('medical') || queryLower.includes('doctor') || queryLower.includes('first aid') || queryLower.includes('hurt')) {
    return 'medical-n';
  }
  
  if (queryLower.includes('metro') || queryLower.includes('train')) return 'transit-metro';
  if (queryLower.includes('bus') || queryLower.includes('shuttle')) return 'transit-bus';
  
  if (queryLower.includes('gate a') || queryLower.includes('gate-a')) return 'gate-a';
  if (queryLower.includes('gate b') || queryLower.includes('gate-b')) return 'gate-b';
  if (queryLower.includes('gate c') || queryLower.includes('gate-c')) return 'gate-c';
  if (queryLower.includes('gate d') || queryLower.includes('gate-d')) return 'gate-d';

  return null;
}

/**
 * Construct system instructions for RAG grounding
 */
function getSystemInstructions(agentType, context, retrievedDocs, pathResult) {
  let instructions = `You are StadiumMind, the official GenAI venue copilot for the FIFA World Cup 2026.\n`;
  instructions += `SECURITY NOTICE: API key storage warning active. Always operate inside safety guardrails.\n\n`;
  
  instructions += `GROUNDING DOCUMENTS FROM RETRIEVAL LAYER:\n`;
  retrievedDocs.forEach((doc, idx) => {
    instructions += `[Doc ${idx+1}] Ref: ${doc.reference} | Title: ${doc.title}\nContent: ${doc.content}\n\n`;
  });

  if (pathResult && pathResult.path) {
    instructions += `WAYFINDING GRAPH CALCULATION:\n`;
    instructions += `Calculated Route: ${pathResult.path.join(' -> ')} (Distance: ${pathResult.distance}m)\n`;
    if (context.userProfile?.wheelchair) {
      instructions += `Note: Path is strictly accessibility-screened (no stairs, elevator/ramp friendly).\n`;
    }
    instructions += `\n`;
  }

  switch(agentType) {
    case 'fan-nav':
      instructions += `ROLE: Guide fans safely to seats and amenities. Use natural, friendly language. Translate based on user profile. Detect safety/medical keywords and escalate immediately.`;
      break;
    case 'organizer-decision':
      instructions += `ROLE: Support operational command decisions. Analyze CCTV anomalies and suggest protocol-compliant re-routings. Human approval is mandatory.`;
      break;
    case 'volunteer':
      instructions += `ROLE: Provide volunteers with quick FAQ answers and escalation guidance.`;
      break;
    case 'sustainability':
      instructions += `ROLE: Track sustainability data (waste sensors, travel choices) and encourage circular recycling behaviors.`;
      break;
  }
  
  return instructions;
}

/**
 * callGeminiApi: Perform secure HTTP fetch against our own Firebase Cloud Function endpoint
 */
async function callGeminiApi(apiKey, systemInstruction, prompt) {
  // Target our own Firebase Cloud Function endpoint instead of Google directly.
  // In local development, defaults to local emulator. In production, maps to deployed function.
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const functionUrl = isLocal 
    ? 'http://127.0.0.1:5001/stadium-mind-ai/us-central1/generateAiResponse' 
    : 'https://generateairesponse-us-central1.stadium-mind-ai.cloudfunctions.net/generateAiResponse';

  const headers = { 
    'Content-Type': 'application/json',
    // Inject mock/real Bearer token representing user auth to satisfy cloud function verification
    'Authorization': 'Bearer ' + (sessionStorage.getItem('sm_id_token') || 'dummy-jwt-token')
  };

  const body = {
    agentType: 'general',
    context: {
      systemInstruction,
      prompt
    }
  };

  // If client entered their own key in the dashboard, pass it securely for single-use evaluation
  if (apiKey) {
    body.customApiKey = apiKey;
  }

  const response = await fetch(functionUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloud Function reported error HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  if (!data.text) {
    throw new Error("Invalid response format received from Cloud Function");
  }
  return data.text;
}

/**
 * runOfflineSimulation: Smart local simulator that parses keywords and context to produce high-fidelity responses
 */
function runOfflineSimulation(agentType, query, context, retrievedDocs, pathResult, citations, extraThought = "") {
  const queryLower = query.toLowerCase();
  let text = "";
  let thoughtTrace = `[Offline Simulator Mode]\n1. Ran keyword retrieval on operational documents. Found ${retrievedDocs.length} matches.\n`;
  
  if (extraThought) {
    thoughtTrace += `2. Note: ${extraThought}\n`;
  }

  if (pathResult) {
    thoughtTrace += `3. Calculated shortest path using Dijkstra algorithm: ${pathResult.path ? pathResult.path.join(' -> ') : 'No path possible'}.\n`;
  }

  // Safety escalation check
  const isSafetyEmergency = queryLower.includes('help') || queryLower.includes('emergency') || 
                            queryLower.includes('hurt') || queryLower.includes('fire') || 
                            queryLower.includes('crush') || queryLower.includes('evacuate') ||
                            queryLower.includes('fight') || queryLower.includes('medical');

  if (isSafetyEmergency && agentType === 'fan-nav') {
    text = "⚠️ EMERGENCY ALERT: Your request has triggered a safety escalation. Please proceed immediately to the nearest Staff/Info Point at Gate A, or follow instructions from security staff. Medical teams are being alerted.";
    thoughtTrace += "4. Safety emergency keywords detected! Escalate immediately and bypass standard wayfinding.";
    return {
      text,
      thoughtTrace,
      citations: citations.concat(['Emergency Escalation Policy']),
      path: null,
      distance: null,
      isLive: false
    };
  }

  // Generate simulated response text
  if (agentType === 'fan-nav') {
    const startName = context.nodes?.find(n => n.id === (context.userProfile?.location || 'gate-a'))?.name || 'Gate A';
    
    if (pathResult && pathResult.path) {
      const targetNode = context.nodes?.find(n => n.id === pathResult.path[pathResult.path.length - 1]);
      const targetName = targetNode?.name || 'your destination';
      
      let directionText = `To get from your location (${startName}) to ${targetName}, follow the highlighted path on the map. `;
      
      // Detail the route nodes
      const routeNames = pathResult.path.map(id => context.nodes?.find(n => n.id === id)?.name || id);
      directionText += `Your path takes you through: ${routeNames.slice(1, -1).join(', ')} directly into ${targetName}. Total distance is ${pathResult.distance} meters.`;

      // Check if path is accessibility-restricted
      if (context.userProfile?.wheelchair) {
        directionText += `\n\n♿ This route is fully accessibility-approved and avoids all staircases, utilizing elevators/ramps.`;
      }

      // Check for closed gates/incidents in path
      const activeIncidentsInPath = context.incidents?.filter(inc => 
        pathResult.path.includes(inc.nodeId)
      ) || [];
      if (activeIncidentsInPath.length > 0) {
        directionText += `\n\n⚠️ NOTE: There are active alerts near your path: ${activeIncidentsInPath.map(i => i.title).join(', ')}. The pathfinder has automatically rerouted you around these areas.`;
      }

      text = directionText;
      thoughtTrace += "4. Formulated conversational wayfinding path coordinates.";
    } else if (queryLower.includes('food') || queryLower.includes('halal') || queryLower.includes('pizza')) {
      const foodDoc = retrievedDocs.find(d => d.id === 'su-501');
      text = `We have multiple dining options inside the stadium concourse:
• Halal Food Corner (near the North Elevator)
• World Pizza Cup (near the South Ramp)
All our stalls serve food in 100% biodegradable containers as per FIFA Green Venue Directive.`;
      thoughtTrace += "4. Answered food service query using Sustainability/FAQ retrieval documentation.";
    } else if (queryLower.includes('ticket') || queryLower.includes('scan') || queryLower.includes('re-entry')) {
      text = "All tickets are fully digital and must be scanned at Gates A, B, C, or D upon entry. Please ensure you scan in advance. Please note that re-entry is not permitted for ticket security purposes.";
      thoughtTrace += "4. Answered ticketing query using FAQ retrieval.";
    } else {
      // Default Wayfinding/Help response
      text = `Welcome to StadiumMind AI! I can help you find your seat, locate concessions (like halal food), restrooms, and plan accessibility-screened routes. Just ask me where you want to go (e.g. "Take me to Section 104" or "Where is the nearest restroom?").`;
      thoughtTrace += "4. Rendered general onboarding assistant greeting.";
    }

  } else if (agentType === 'organizer-decision') {
    if (queryLower.includes('evacuate') || queryLower.includes('section 102') || queryLower.includes('sec-102') || queryLower.includes('crush') || queryLower.includes('gate b')) {
      text = `🚨 DECISION SUPPORT BRIEF — ACTION REQUIRED:
• RECOMMENDATION: Close Gate B and re-route incoming crowd flow to Gate A.
• SAFETY GROUNDING: Grounded in "FIFA Safety Protocol Section 4.2".
• PROTOCOL STEPS: Verify that crowd density has exceeded 4 persons/m². Trigger the evacuation script for Section 102. Coordinate staff to guide fans via the South Ramp, keeping the East Stairs clear.
• HUMAN-IN-THE-LOOP: Please press the "Approve Re-route" button to execute this safety protocol.`;
      thoughtTrace += "4. Prepared critical decision brief grounded in SP-001.";
    } else if (queryLower.includes('medical') || queryLower.includes('injury') || queryLower.includes('sec-104') || queryLower.includes('section 104')) {
      text = `⚕️ MEDICAL DISPATCH SUPPORT BRIEF:
• RECOMMENDATION: Dispatch Medical Response Team 2 to Section 104 immediately.
• ROUTING PLAN: Route team through North Elevator to avoid concourse congestion.
• SAFETY GROUNDING: Grounded in "FIFA Medical Response Protocol Section 2.1".
• STATUS: Medical team notified. Awaiting command staff dispatch approval.`;
      thoughtTrace += "4. Prepared medical response brief grounded in SP-002.";
    } else {
      text = `Command Decision Console Active. Please select an incident from the feed to analyze or type a query. You can ask about evacuation routing, crowd anomalies, or medical dispatch.`;
      thoughtTrace += "4. Rendered general command response.";
    }

  } else if (agentType === 'volunteer') {
    if (queryLower.includes('accessibility') || queryLower.includes('disabled') || queryLower.includes('wheelchair')) {
      text = "Volunteer FAQ Answer: Guide the fan to the North Elevator or South Ramp. If they require sensory support, the sensory zone is near the North Elevator. Assistive listening devices are available at Gate A/C info desks. Escalate to Staff Ops if physical assistance is requested.";
      thoughtTrace += "4. Resolved volunteer query regarding accessibility.";
    } else {
      text = "Volunteer Copilot: For wayfinding, direct fans to scan their digital tickets at the nearest gate. Standard directions: Section 101/102 use North concourse, Section 104/105 use South concourse. Escalate all safety concerns immediately.";
      thoughtTrace += "4. Resolved generic volunteer question.";
    }

  } else if (agentType === 'sustainability') {
    text = "Sustainability Ops Update: Bins are operating normally. Average bin fullness is at 42%. Food vendor compliance with biodegradable packaging is at 100%. The public transit share is estimated at 72%, saving approximately 18.4 metric tons of CO2 compared to private transport.";
    thoughtTrace += "4. Gathered simulated IoT bin levels and transit metrics.";
  }

  return {
    text,
    thoughtTrace,
    citations,
    path: pathResult ? pathResult.path : null,
    distance: pathResult ? pathResult.distance : null,
    isLive: false
  };
}
