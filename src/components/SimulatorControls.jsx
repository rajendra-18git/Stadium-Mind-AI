import React from 'react';
import { SCENARIOS } from '../services/scenarios.js';

export function SimulatorControls({ onTriggerScenario, onReset, activeScenarioId }) {
  return (
    <div className="simulator-controls-panel card">
      <div className="card-header">
        <h2>🛠️ Scenario Control Center</h2>
        <span className="badge badge-accent">Interactive Simulator</span>
      </div>
      
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
        Inject real-time match-day incidents below to observe how the AI graph pathfinder, retrieval system, and command dashboard respond.
      </p>

      <div className="scenarios-grid">
        {SCENARIOS.map(sc => {
          const isActive = activeScenarioId === sc.id;
          return (
            <button
              key={sc.id}
              className={`scenario-btn ${isActive ? 'active' : ''}`}
              onClick={() => onTriggerScenario(sc.id)}
            >
              <div className="scenario-icon">{sc.icon}</div>
              <div className="scenario-details">
                <span className="scenario-name">{sc.name}</span>
                <span className="scenario-desc">{sc.description}</span>
              </div>
            </button>
          );
        })}
      </div>

      <button 
        className="btn btn-secondary w-full" 
        onClick={onReset} 
        style={{ marginTop: '1.25rem' }}
      >
        🔄 Reset Simulation to Normal Operations
      </button>
    </div>
  );
}
