import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SimulatorControls } from './SimulatorControls.jsx';
import { SCENARIOS } from '../services/scenarios.js';

describe('SimulatorControls Component', () => {
  it('should render all available scenarios', () => {
    render(<SimulatorControls onTriggerScenario={() => {}} onReset={() => {}} />);
    
    SCENARIOS.forEach(sc => {
      expect(screen.getByText(sc.name)).toBeInTheDocument();
      expect(screen.getByText(sc.description)).toBeInTheDocument();
    });
  });

  it('should trigger callback when scenario button is clicked', () => {
    const triggerMock = vi.fn();
    render(<SimulatorControls onTriggerScenario={triggerMock} onReset={() => {}} />);
    
    // Find the Gate B Congestion button and click it
    const congestionButton = screen.getByText('Gate B Crowd Congestion').closest('button');
    expect(congestionButton).toBeInTheDocument();
    
    fireEvent.click(congestionButton);
    expect(triggerMock).toHaveBeenCalledWith('congestion');
  });

  it('should call reset callback when reset button is clicked', () => {
    const resetMock = vi.fn();
    render(<SimulatorControls onTriggerScenario={() => {}} onReset={resetMock} />);
    
    const resetButton = screen.getByText(/Reset Simulation to Normal Operations/);
    expect(resetButton).toBeInTheDocument();
    
    fireEvent.click(resetButton);
    expect(resetMock).toHaveBeenCalled();
  });
});
