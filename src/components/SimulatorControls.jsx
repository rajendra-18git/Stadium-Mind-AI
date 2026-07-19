import React from 'react';

export const SCENARIOS = [
  {
    id: 'congestion',
    name: 'Gate B Crowd Congestion',
    description: 'Simulates high density at East entrance. Closes stairs, triggers load-balance warning.',
    icon: '👥'
  },
  {
    id: 'elevator_outage',
    name: 'North Elevator Outage',
    description: 'elevator near Section 102 goes offline. Forces wheelchair users to re-route via South Ramp.',
    icon: '⚙️'
  },
  {
    id: 'medical_incident',
    name: 'Medical Emergency (Sec 104)',
    description: 'Fan reports injury. Dispatches first-aid crew via elevator and updates command center.',
    icon: '⚕️'
  },
  {
    id: 'evacuation_alert',
    name: 'Section 102 Evacuation',
    description: 'Triggers emergency sirens and evacuation routing protocols. Blinks escape corridors.',
    icon: '🚨'
  }
];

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
