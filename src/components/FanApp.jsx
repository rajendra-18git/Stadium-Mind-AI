import React, { useState, useEffect } from 'react';
import { generateAiResponse, SECURITY_DISCLAIMER } from '../services/aiService';

export function FanApp({ 
  nodes = [], 
  edges = [], 
  incidents = [], 
  userProfile = {}, 
  onProfileChange = null, 
  onPathHighlight = null,
  isApiConfigured = false,
  apiKey = '',
  provider = 'mock'
}) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "👋 Welcome to StadiumMind! I am your AI Fan Copilot. I can guide you to your seat, locate halal or pizza food stalls, find restrooms, and suggest accessible routes. Where are you heading today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [agentLogs, setAgentLogs] = useState(null);

  // Auto-send a query if clicked from suggestions
  const handleSuggestionClick = async (suggestedText) => {
    await handleSendMessage(suggestedText);
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || query;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      // Build context for AI Agent
      const aiContext = {
        nodes,
        edges,
        incidents,
        userProfile,
        apiKey,
        provider
      };

      // Call AI Service
      const response = await generateAiResponse('fan-nav', text, aiContext);

      // Add AI response
      const botMsg = {
        sender: 'bot',
        text: response.text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: response.citations,
        isLive: response.isLive
      };

      setMessages(prev => [...prev, botMsg]);
      
      // Update logs trace
      setAgentLogs({
        thoughtTrace: response.thoughtTrace,
        citations: response.citations,
        isLive: response.isLive
      });

      // If a wayfinding path was returned, pass it up to highlight it on the map
      if (response.path && onPathHighlight) {
        onPathHighlight(response.path);
      } else if (onPathHighlight) {
        onPathHighlight(null); // Clear previous path if no path returned
      }

    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: `Error processing query: ${err.message}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Switch location shortcut
  const handleLocationSelect = (locId) => {
    if (onProfileChange) {
      onProfileChange({ ...userProfile, location: locId });
    }
  };

  const handleAccessibilityToggle = (e) => {
    if (onProfileChange) {
      onProfileChange({ ...userProfile, wheelchair: e.target.checked });
    }
  };

  const handleLanguageSelect = (e) => {
    if (onProfileChange) {
      onProfileChange({ ...userProfile, language: e.target.value });
    }
  };

  const currentLocName = nodes.find(n => n.id === userProfile.location)?.name || 'Not Set';

  return (
    <div className="fan-app-mockup">
      {/* Phone Screen Frame */}
      <div className="phone-screen">
        
        {/* Status Bar */}
        <div className="phone-status-bar">
          <span className="time">22:45</span>
          <div className="icons">📶 🔋 98%</div>
        </div>

        {/* App Header */}
        <div className="phone-header">
          <div className="logo-section">
            <span className="soccer-ball">⚽</span>
            <div>
              <h3>StadiumMind AI</h3>
              <span className="sub-title">FIFA 2026 FAN COPILOT</span>
            </div>
          </div>
          <select 
            value={userProfile.language || 'English'} 
            onChange={handleLanguageSelect}
            className="lang-select-pill"
          >
            <option value="English">🇬🇧 EN</option>
            <option value="Spanish">🇪🇸 ES</option>
            <option value="Arabic">🇸🇦 AR</option>
            <option value="Japanese">🇯🇵 JA</option>
            <option value="Telugu">🇮🇳 TE</option>
          </select>
        </div>

        {/* Key Warning Banner */}
        {isApiConfigured && (
          <div className="api-disclaimer-banner">
            🔑 Live API key active ({SECURITY_DISCLAIMER})
          </div>
        )}

        {/* User profile selection section inside App */}
        <div className="phone-profile-setup">
          <div className="profile-row">
            <label>Location:</label>
            <select 
              value={userProfile.location || 'gate-a'} 
              onChange={(e) => handleLocationSelect(e.target.value)}
              className="phone-select"
            >
              {nodes.filter(n => ['gate', 'section', 'corridor'].includes(n.type)).map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>
          <div className="profile-row checkbox-row">
            <label htmlFor="wheelchair-toggle">♿ Mobility Assistance Routing</label>
            <input 
              type="checkbox" 
              id="wheelchair-toggle" 
              checked={userProfile.wheelchair || false}
              onChange={handleAccessibilityToggle}
            />
          </div>
        </div>

        {/* Chat Message Scroll */}
        <div className="chat-messages-area">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble-wrapper ${msg.sender}`}>
              <div className="chat-bubble">
                <p>{msg.text}</p>
                <span className="msg-time">{msg.time}</span>
              </div>
              
              {msg.citations && msg.citations.length > 0 && (
                <div className="msg-citations">
                  <span>Grounded in:</span>
                  {msg.citations.map((cit, cIdx) => (
                    <span key={cIdx} className="cit-tag">📄 {cit}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="chat-bubble-wrapper bot">
              <div className="chat-bubble loading-bubble">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
        </div>

        {/* Suggested Queries */}
        <div className="suggested-queries">
          <button onClick={() => handleSuggestionClick("Take me to Section 104")} className="suggest-pill">
            📍 Wayfinding Section 104
          </button>
          <button onClick={() => handleSuggestionClick("Where is the nearest restroom?")} className="suggest-pill">
            🚻 Nearest Restroom
          </button>
          <button onClick={() => handleSuggestionClick("Find food options near me")} className="suggest-pill">
            🍔 Food Stalls
          </button>
          <button onClick={() => handleSuggestionClick("Help, there is an emergency")} className="suggest-pill danger">
            ⚠️ Evacuation / Safety Help
          </button>
        </div>

        {/* Chat Input */}
        <div className="chat-input-bar">
          <input 
            type="text" 
            placeholder="Ask StadiumMind..." 
            value={query} 
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button onClick={() => handleSendMessage()} disabled={loading} className="send-btn">
            ➔
          </button>
        </div>
      </div>

      {/* Behind the Scenes AI Reasoning Drawer */}
      <div className="ai-reasoning-logs card">
        <div className="card-header">
          <h3>🧠 Fan Agent Reasoning (Live RAG & Path Trace)</h3>
          {agentLogs?.isLive ? (
            <span className="badge badge-accent">Live Gemini Model</span>
          ) : (
            <span className="badge badge-secondary">Local Simulator</span>
          )}
        </div>
        
        {agentLogs ? (
          <div className="logs-body">
            <div className="log-section">
              <h4>Thought Process Trace</h4>
              <pre className="thought-trace">{agentLogs.thoughtTrace}</pre>
            </div>
            <div className="log-section">
              <h4>Retrieved Grounding Documents</h4>
              <ul className="retrieval-list">
                {agentLogs.citations.map((cit, idx) => (
                  <li key={idx} className="retrieval-item">
                    <span className="retrieval-item-icon">📄</span>
                    <span className="retrieval-item-text">{cit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="empty-logs">
            <p>Send a question to the Fan Copilot to inspect the agent's real-time reasoning and grounding steps.</p>
          </div>
        )}
      </div>
    </div>
  );
}
export default FanApp;
