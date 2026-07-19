import React, { useState, lazy, Suspense } from 'react';
import { StadiumMap } from './components/StadiumMap';
import { StadiumMapBoundary } from './components/StadiumMapBoundary';
import { SimulatorControls } from './components/SimulatorControls';
import { stadiumNodes, stadiumEdges } from './services/stadiumGraph';
import { getStoredApiConfig } from './services/aiService';

const CommandDashboard = lazy(() => import('./components/CommandDashboard'));
const FanApp = lazy(() => import('./components/FanApp'));
const StaffPanel = lazy(() => import('./components/StaffPanel'));
const SustainabilityTransit = lazy(() => import('./components/SustainabilityTransit'));

export function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('command'); // 'command' | 'fan' | 'staff' | 'eco'
  
  // Stadium graph state
  const [nodes, setNodes] = useState(JSON.parse(JSON.stringify(stadiumNodes)));
  const [edges, setEdges] = useState(JSON.parse(JSON.stringify(stadiumEdges)));
  
  // Incidents state (starts empty for empty states)
  const [incidents, setIncidents] = useState([]);
  const [activeScenarioId, setActiveScenarioId] = useState(null);
  
  // Fan App profile and highlighted path state
  const [userProfile, setUserProfile] = useState({
    location: 'gate-a',
    wheelchair: false,
    language: 'English'
  });
  const [highlightedPath, setHighlightedPath] = useState(null);
  
  // API Key config state
  const [apiConfig, setApiConfig] = useState(getStoredApiConfig());

  // Handle API key changes in memory
  const handleApiConfigChange = (newProvider, newApiKey) => {
    setApiConfig({
      provider: newProvider,
      apiKey: newApiKey
    });
  };

  // Scenario Trigger Handlers
  const triggerScenario = (scenarioId) => {
    // Reset to base first to avoid overlapping pollution
    const cleanNodes = JSON.parse(JSON.stringify(stadiumNodes));
    const cleanEdges = JSON.parse(JSON.stringify(stadiumEdges));
    
    let updatedNodes = cleanNodes;
    let updatedEdges = cleanEdges;
    let newIncident = null;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (scenarioId === 'congestion') {
      // Congestion at Gate B
      updatedNodes = cleanNodes.map(n => 
        n.id === 'gate-b' ? { ...n, congestion: 5.0 } : n
      );
      // Close stairs-e
      updatedEdges = cleanEdges.map(e => 
        (e.from === 'gate-b' && e.to === 'stairs-e') || (e.from === 'stairs-e' && e.to === 'sec-103')
          ? { ...e, closed: true }
          : e
      );

      newIncident = {
        id: 'congestion',
        title: 'Gate B Crowd Congestion & Stairs Closure',
        severity: 'critical',
        description: 'Live CCTV video-feed anomaly detected. Average gate density exceeds 4.5 persons/m². Stairs to section 103 are heavily congested.',
        aiRecommendation: 'Divert incoming Gate B passengers to Gate A or Gate C. Close Stairs-E edge to prevent bottlenecks. Dispatch Security Team 4 to redirect fans.',
        citation: 'FIFA Safety Protocol Section 4.2',
        time: timeStr
      };

    } else if (scenarioId === 'elevator_outage') {
      // North Elevator Outage
      updatedNodes = cleanNodes.map(n => 
        n.id === 'lift-n' ? { ...n, closed: true } : n
      );

      newIncident = {
        id: 'elevator_outage',
        title: 'North Elevator Outage',
        severity: 'warning',
        description: 'Telemetry sensor drop reported. North Elevator is offline due to technical malfunction. Impacting wheelchair accessibility paths to Sections 101 and 102.',
        aiRecommendation: 'Inform wheelchair fans via Fan App. Update wayfinding to route via South Ramp. Dispatch Tech Crew to North Elevator.',
        citation: 'FIFA Accessibility Manual Section 7.5',
        time: timeStr
      };

    } else if (scenarioId === 'medical_incident') {
      // Medical Emergency
      newIncident = {
        id: 'medical_incident',
        title: 'Medical Emergency near Section 104',
        severity: 'warning',
        description: 'Active incident logged. Fan reported chest pain near Section 104 entrance.',
        aiRecommendation: 'Dispatch First Aid Responder Crew 2 immediately. Route response team via North Elevator to expedite concourse traversal. Keep Section 104 access path clear.',
        citation: 'FIFA Medical Response Protocol Section 2.1',
        time: timeStr
      };

    } else if (scenarioId === 'evacuation_alert') {
      // Section 102 Evacuation
      updatedNodes = cleanNodes.map(n => 
        n.id === 'sec-102' ? { ...n, congestion: 5.0 } : n
      );
      // Close Gate B
      updatedNodes = updatedNodes.map(n => 
        n.id === 'gate-b' ? { ...n, closed: true } : n
      );

      newIncident = {
        id: 'evacuation_alert',
        title: 'Section 102 Evacuation Alert',
        severity: 'critical',
        description: 'Safety evacuation triggered. Smoke alarms active near Section 102 concession stands.',
        aiRecommendation: 'Initiate immediate evacuation of Section 102 via Gate A and Gate C. Lock Gate B to prevent incoming crowd congestion. Route evacuees via the South Ramp, keeping the East Stairs clear.',
        citation: 'FIFA Safety Protocol Section 4.2',
        time: timeStr
      };
    }

    setNodes(updatedNodes);
    setEdges(updatedEdges);
    setActiveScenarioId(scenarioId);
    setHighlightedPath(null); // Reset highlighted path so fan must re-query

    if (newIncident) {
      // Filter out existing incident of the same type to avoid double listings, then append
      setIncidents(prev => [...prev.filter(i => i.id !== scenarioId), newIncident]);
    }
  };

  // Resolve specific incident and restore map nodes/edges affected
  const resolveIncident = (incidentId) => {
    setIncidents(prev => prev.filter(inc => inc.id !== incidentId));
    
    // Check if any other incidents are still active to know what node states to restore
    const remainingIncidents = incidents.filter(inc => inc.id !== incidentId);
    
    if (remainingIncidents.length === 0) {
      resetSimulation();
    } else {
      // Re-trigger the active remaining scenario to restore its specific graph state
      const lastIncident = remainingIncidents[remainingIncidents.length - 1];
      triggerScenario(lastIncident.id);
    }
  };

  // Reset simulation to default
  const resetSimulation = () => {
    setNodes(JSON.parse(JSON.stringify(stadiumNodes)));
    setEdges(JSON.parse(JSON.stringify(stadiumEdges)));
    setIncidents([]);
    setActiveScenarioId(null);
    setHighlightedPath(null);
  };

  // Node click selection helper on the Map
  const handleMapNodeClick = (node) => {
    if (activeTab === 'fan') {
      // Toggle between setting start location or destination in Fan App
      if (!userProfile.location || userProfile.location === node.id) {
        setUserProfile(prev => ({ ...prev, location: node.id }));
      } else {
        // Run a simulated navigation request to this clicked destination!
        const queryText = `Take me to ${node.name}`;
        // Set setting in state
        const targetInput = document.querySelector('.chat-input-bar input');
        if (targetInput) {
          // Trigger simulated chat send
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          nativeInputValueSetter.call(targetInput, queryText);
          const inputEvent = new Event('input', { bubbles: true });
          targetInput.dispatchEvent(inputEvent);
        }
      }
    }
  };

  const isApiConfigured = apiConfig.provider === 'gemini' && apiConfig.apiKey !== '';

  return (
    <div className="stadium-mind-app">
      
      {/* Top Banner Header */}
      <header className="app-header-bar">
        <div className="header-content">
          <div className="title-logo">
            <span className="logo-badge">FIFA 2026</span>
            <h1>StadiumMind AI <span className="subtitle-brand">— Venue Operations & Fan Experience Layer</span></h1>
          </div>
          <div className="status-indicator">
            <span className="pulse-indicator success"></span>
            <span className="status-label">Venue Ops Hub Active</span>
          </div>
        </div>
      </header>

      {/* Main Core Dashboard Grid Layout */}
      <main className="app-main-grid">
        
        {/* Left Side: Map & Simulator Controls (Permanent context panel) */}
        <section className="left-sticky-panel">
          
          {/* Map Boundary wrapping the SVG map */}
          <StadiumMapBoundary>
            <div className="card map-card">
              <div className="card-header">
                <h3>🗺️ Interactive Stadium Graph Telemetry</h3>
                <span className="badge badge-primary">SVG Map</span>
              </div>
              <StadiumMap 
                nodes={nodes} 
                edges={edges}
                highlightedPath={highlightedPath}
                onNodeClick={handleMapNodeClick}
                selectedNodeId={null}
                userLocationId={userProfile.location}
                userDestinationId={highlightedPath ? highlightedPath[highlightedPath.length - 1] : null}
              />
              <div className="map-footer-notes">
                💡 <em>Fan app active? Click any node to set location. Drag or hover to check details.</em>
              </div>
            </div>
          </StadiumMapBoundary>

          {/* Scenario Trigger panel */}
          <SimulatorControls 
            onTriggerScenario={triggerScenario}
            onReset={resetSimulation}
            activeScenarioId={activeScenarioId}
          />
        </section>

        {/* Right Side: Role View Tabs Container */}
        <section className="right-dynamic-panel">
          
          {/* Nav Tabs Selector */}
          <nav className="view-navigation-tabs">
            <button 
              onClick={() => setActiveTab('command')} 
              className={`nav-tab-btn ${activeTab === 'command' ? 'active' : ''}`}
            >
              🛡️ Organizer Command Center
            </button>
            <button 
              onClick={() => setActiveTab('fan')} 
              className={`nav-tab-btn ${activeTab === 'fan' ? 'active' : ''}`}
            >
              📱 Fan Copilot App
            </button>
            <button 
              onClick={() => setActiveTab('staff')} 
              className={`nav-tab-btn ${activeTab === 'staff' ? 'active' : ''}`}
            >
              📋 Staff Ops & Volunteers
            </button>
            <button 
              onClick={() => setActiveTab('eco')} 
              className={`nav-tab-btn ${activeTab === 'eco' ? 'active' : ''}`}
            >
              🌱 Sustainability & Transit
            </button>
          </nav>

          {/* Dynamic Tab Body rendering selected view */}
          <div className="tab-view-content-wrapper">
            <Suspense fallback={
              <div className="card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px', color: 'var(--text-muted)' }}>
                <span className="animate-pulse">Loading module...</span>
              </div>
            }>
              {activeTab === 'command' && (
                <CommandDashboard 
                  incidents={incidents}
                  onResolveIncident={resolveIncident}
                  nodes={nodes}
                  edges={edges}
                  apiConfig={apiConfig}
                  onApiConfigChange={handleApiConfigChange}
                />
              )}

              {activeTab === 'fan' && (
                <FanApp 
                  nodes={nodes}
                  edges={edges}
                  incidents={incidents}
                  userProfile={userProfile}
                  onProfileChange={setUserProfile}
                  onPathHighlight={setHighlightedPath}
                  isApiConfigured={isApiConfigured}
                  apiKey={apiConfig.apiKey}
                  provider={apiConfig.provider}
                />
              )}

              {activeTab === 'staff' && (
                <StaffPanel 
                  incidents={incidents}
                  onResolveIncident={resolveIncident}
                />
              )}

              {activeTab === 'eco' && (
                <SustainabilityTransit 
                  incidents={incidents}
                />
              )}
            </Suspense>
          </div>

        </section>

      </main>

    </div>
  );
}
export default App;
