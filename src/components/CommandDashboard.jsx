import React, { useState } from 'react';
import { generateAiResponse, SECURITY_DISCLAIMER, saveApiConfig, clearApiConfig, getStoredApiConfig } from '../services/aiService';

export function CommandDashboard({ 
  incidents = [], 
  onResolveIncident = null, 
  nodes = [], 
  edges = [],
  apiConfig = {},
  onApiConfigChange = null
}) {
  const [consoleQuery, setConsoleQuery] = useState('');
  const [consoleResponse, setConsoleResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [provider, setProvider] = useState(apiConfig.provider || 'mock');
  const [keyInput, setKeyInput] = useState(apiConfig.apiKey || '');
  const [showConfigAlert, setShowConfigAlert] = useState(false);

  const handleSaveConfig = () => {
    saveApiConfig(provider, keyInput);
    if (onApiConfigChange) {
      onApiConfigChange(provider, keyInput);
    }
    setShowConfigAlert(true);
    setTimeout(() => setShowConfigAlert(false), 4000);
  };

  const handleClearConfig = () => {
    clearApiConfig();
    setKeyInput('');
    setProvider('mock');
    if (onApiConfigChange) {
      onApiConfigChange('mock', '');
    }
  };

  const handleConsoleSubmit = async () => {
    if (!consoleQuery.trim()) return;
    setLoading(true);
    try {
      const context = { 
        nodes, 
        edges, 
        incidents,
        apiKey: apiConfig.apiKey,
        provider: apiConfig.provider
      };
      const response = await generateAiResponse('organizer-decision', consoleQuery, context);
      setConsoleResponse(response);
    } catch (err) {
      console.error(err);
      setConsoleResponse({
        text: `Error fetching response: ${err.message}`,
        citations: []
      });
    } finally {
      setLoading(false);
    }
  };

  // Determine Safety Level based on active incidents
  const safetyIndex = incidents.length === 0 
    ? 98 
    : Math.max(45, 98 - (incidents.length * 15) - (incidents.some(i => i.severity === 'critical') ? 20 : 0));

  const averageWaitTime = nodes.find(n => n.id === 'gate-b')?.congestion > 3.0 ? '24 mins (HIGH)' : '6 mins (NORMAL)';

  return (
    <div className="command-dashboard-view">
      
      {/* API Configuration Panel */}
      <div className="card api-config-card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h3>🔑 API Gateway Configuration</h3>
          <span className="badge badge-secondary">Model Integration</span>
        </div>
        <div className="api-config-body">
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            To run StadiumMind against a real Gemini 2.5 model, enter your API key below. Otherwise, it will operate in high-fidelity offline simulation mode.
          </p>
          
          <div className="api-warning-message">
            ⚠️ <strong>Security Disclaimer:</strong> {SECURITY_DISCLAIMER}
          </div>

          <div className="api-inputs">
            <div className="input-group">
              <label>Provider:</label>
              <select value={provider} onChange={(e) => setProvider(e.target.value)} className="phone-select">
                <option value="mock">Offline Simulator (Free)</option>
                <option value="gemini">Google Gemini API</option>
              </select>
            </div>
            {provider !== 'mock' && (
              <div className="input-group flex-1">
                <label>API Key:</label>
                <input 
                  type="password" 
                  placeholder="Paste your API key here..." 
                  value={keyInput} 
                  onChange={(e) => setKeyInput(e.target.value)}
                  className="config-text-input"
                />
              </div>
            )}
            <div className="api-action-buttons">
              <button className="btn btn-primary" onClick={handleSaveConfig}>Save Key</button>
              {keyInput && <button className="btn btn-secondary" onClick={handleClearConfig}>Clear</button>}
            </div>
          </div>

          {showConfigAlert && (
            <div className="config-success-alert" style={{ marginTop: '0.75rem', color: 'var(--success)', fontSize: '0.85rem' }}>
              ✓ API key updated successfully! Dashboard routing set to: <strong>{provider.toUpperCase()}</strong>.
            </div>
          )}
        </div>
      </div>

      {/* KPI Panel Grid */}
      <div className="kpi-grid">
        <div className="kpi-tile card">
          <span className="kpi-icon">🛡️</span>
          <div className="kpi-info">
            <span className="kpi-label">Safety Index</span>
            <h3 className={`kpi-value ${safetyIndex < 75 ? 'danger-text' : 'success-text'}`}>{safetyIndex}%</h3>
            <span className="kpi-subtext">{safetyIndex > 80 ? 'Normal Operations' : 'Emergency Action Active'}</span>
          </div>
        </div>

        <div className="kpi-tile card">
          <span className="kpi-icon">⏳</span>
          <div className="kpi-info">
            <span className="kpi-label">Avg Gate Queue</span>
            <h3 className={`kpi-value ${averageWaitTime.includes('HIGH') ? 'danger-text' : ''}`}>{averageWaitTime}</h3>
            <span className="kpi-subtext">Across 4 main entry gates</span>
          </div>
        </div>

        <div className="kpi-tile card">
          <span className="kpi-icon">🚇</span>
          <div className="kpi-info">
            <span className="kpi-label">Transit Dispersal</span>
            <h3 className="kpi-value">Optimal</h3>
            <span className="kpi-subtext">Metro Link fully running</span>
          </div>
        </div>

        <div className="kpi-tile card">
          <span className="kpi-icon">♻️</span>
          <div className="kpi-info">
            <span className="kpi-label">Waste Diversion</span>
            <h3 className="kpi-value text-green">68%</h3>
            <span className="kpi-subtext">Recycled vs. Landfill</span>
          </div>
        </div>
      </div>

      {/* Grid: Incident Feed & Decision Support Console */}
      <div className="dashboard-columns">
        
        {/* Left: Incident Command Feed */}
        <div className="card incident-feed-card">
          <div className="card-header">
            <h3>🚨 Incident Command Feed</h3>
            <span className="badge badge-accent">Live Telemetry</span>
          </div>

          <div className="incidents-list">
            {incidents.length === 0 ? (
              // Empty State
              <div className="empty-state">
                <span className="empty-icon">🟢</span>
                <h4>Stadium Operating Safely</h4>
                <p>No active incidents or security anomalies detected at this time.</p>
              </div>
            ) : (
              incidents.map(inc => (
                <div key={inc.id} className={`incident-card-item border-${inc.severity}`}>
                  <div className="incident-card-header">
                    <div>
                      <span className={`severity-badge ${inc.severity}`}>{inc.severity.toUpperCase()}</span>
                      <h4 className="incident-title-text">{inc.title}</h4>
                    </div>
                    <span className="incident-timestamp">{inc.time}</span>
                  </div>

                  <p className="incident-desc-text">{inc.description}</p>

                  {/* GenAI Decision Brief Box */}
                  <div className="ai-decision-brief-box">
                    <div className="ai-brief-title">🤖 AI Grounded Recommendation</div>
                    <p className="ai-brief-content">{inc.aiRecommendation}</p>
                    {inc.citation && (
                      <div className="ai-brief-citation">
                        Citing Reference: <strong>{inc.citation}</strong>
                      </div>
                    )}
                  </div>

                  <div className="incident-actions">
                    <button 
                      onClick={() => onResolveIncident && onResolveIncident(inc.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      ✓ Approve Action & Resolve Incident
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Decision Support LLM Console */}
        <div className="card decision-console-card">
          <div className="card-header">
            <h3>💬 Command Decision Support AI</h3>
            <span className="badge badge-secondary">Retrieval-Grounded</span>
          </div>
          
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Query the FIFA Safety Protocols and Stadium Graph. AI answers are strictly grounded in official guidelines.
          </p>

          <div className="console-chat-box">
            {consoleResponse ? (
              <div className="console-response-box">
                <div className="response-query">
                  <strong>Q:</strong> {consoleQuery}
                </div>
                <div className="response-answer">
                  <strong>A:</strong>
                  <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.25rem' }}>{consoleResponse.text}</p>
                </div>
                {consoleResponse.citations && consoleResponse.citations.length > 0 && (
                  <div className="response-citations">
                    <strong>Grounded Documents Cited:</strong>
                    <ul>
                      {consoleResponse.citations.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                )}
                <button className="btn btn-secondary btn-sm" onClick={() => setConsoleResponse(null)} style={{ marginTop: '0.75rem' }}>
                  Clear Query
                </button>
              </div>
            ) : (
              <div className="console-empty-chat">
                <p>Type a coordination query below. Examples:</p>
                <div className="suggestion-chips">
                  <button className="suggest-chip" onClick={() => { setConsoleQuery("Evacuate Section 102 due to overcrowding. What is the protocol?"); }}>
                    "Evacuate Section 102 protocol"
                  </button>
                  <button className="suggest-chip" onClick={() => { setConsoleQuery("A fan is injured near Section 104. Dispatch instructions?"); }}>
                    "Dispatch medical to Section 104"
                  </button>
                  <button className="suggest-chip" onClick={() => { setConsoleQuery("What is the transit dispersal load balancing policy?"); }}>
                    "Transit dispersal policy"
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="console-input-bar">
            <input 
              type="text" 
              placeholder="Query safety protocols..." 
              value={consoleQuery} 
              onChange={(e) => setConsoleQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConsoleSubmit()}
              disabled={loading}
              className="console-input"
            />
            <button className="btn btn-primary" onClick={handleConsoleSubmit} disabled={loading}>
              {loading ? 'Consulting...' : 'Ask AI'}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
export default CommandDashboard;
