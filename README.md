# StadiumMind AI — FIFA World Cup 2026 Platform

StadiumMind AI is an interactive GenAI operating layer that connects fans, organizers, volunteers, and venue staff through a unified, intelligent system. This platform simulates how real-time graph node weightings, Dijkstra-based pathfinding, keyword retrieval layers, and GenAI models optimize crowd flow, medical dispatch, accessibility, and sustainability.

---

## 🔍 Simulated vs. Real Capabilities

This project is a high-fidelity **interactive prototype and simulation cockpit** built to demonstrate the complete solution design:

| Capability | Current Simulation Implementation | Production Roadmap Equivalent |
| :--- | :--- | :--- |
| **Multi-User Sync** | **Single-User Client-Side Simulation**: UI state and alerts are managed via local React state which propagates instantly across all open roles. | Firebase/MQTT/Websockets real-time broadcast and ticketing databases. |
| **RAG / Document Search** | **Lightweight Retrieval Layer**: Uses a keyword-based term-matching score engine in `retrievalService.js` to look up relevant safety rules and FAQs. | Vector Database (Pinecone, Weaviate) with text embeddings (e.g. OpenAI/Gemini embeddings). |
| **Pathfinding & Rerouting** | **Real Dijkstra Pathfinder**: Fully functional client-side graph pathfinder. It parses node closures, applies wheelchair stair-avoidance filters, and dynamically computes detour paths. | Cloud-hosted geographic interior GIS mapping servers with telemetry. |
| **GenAI Model Reasoning** | **Dual-Mode AI Engine**: Operates by default on a smart local mock simulator (free, offline) and supports optional Google Gemini API keys directly in-browser. | Claude/Gemini models orchestration running on backend microservices. |
| **Telemetry & Incident Feeds** | **Scenario Controls**: Interactive panel lets you inject congestion, medical cases, elevator outages, or evacuations at the click of a button. | CCTV crowd-density computer vision APIs, IoT fill-level sensors, and ticket scan counts. |

---

## 🔒 Security Notice: API Key Storage

You can test actual model output by entering a Google Gemini API Key in the **API Gateway Configuration** block of the Organizer Command Center.

> [!WARNING]
> **Demo Use Only**: Any keys entered are stored in the browser's `localStorage` for convenience and demo purposes only. This is **not secure** for production environments. Do not store sensitive, billing-unlimited enterprise keys.

---

## 🛠️ Getting Started & Commands

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)
* npm (v9+ recommended)

### 1. Installation
Clone or navigate to the workspace, then install the package dependencies:
```bash
npm install
```

### 2. Run the Unit Test Suite (Vitest)
Before launching the server, verify the core pathfinding and component behavior by running the Vitest tests:
```bash
npm run test
```
*Tests verify:*
- Standard Dijkstra wayfinding.
- Automatic routing detours around closed nodes/concessions.
- Wheelchair profiles avoiding staircases.
- No-path and disconnected node edge-cases.
- React event and button callbacks on scenario controls.

### 3. Start the Development Server
Launch the local web server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🗺️ Demonstration Workflow (Walkthrough Guide)

Follow this workflow to test the intelligence of the platform:

1. **Verify Base State**: Open the page. In the **Organizer Command Center**, observe the **Incident Feed** displays the empty state: *"🟢 Stadium Operating Safely. No active incidents."*
2. **Standard Wayfinding**: Go to the **Fan Copilot App** tab. Set location to **Gate A** and click **Wayfinding Section 104** suggestion. The AI calculates the path. The map immediately highlights a glowing cyan route passing through the North Elevator.
3. **Trigger Incident (Stairs Blocked & Gate Congestion)**: In the **Scenario Control Center** panel, click **Gate B Crowd Congestion**. 
   - Note the map immediately blinks red on Gate B and shows orange density heatmaps around the East sector.
   - Note the Organizer Feed now lists an active incident with a protocol citation: *"FIFA Safety Protocol Section 4.2"* and an automated recommended redirect.
4. **Test Dynamic Rerouting**: Go back to the **Fan Copilot App**, change location to **Gate B** and ask to go to **Section 103**. 
   - Observe that the pathfinder automatically reroutes the fan around the blocked stairs via the flat concourse `corr-ne` to reach Section 103 safely!
5. **Test Accessibility Detour**: 
   - Check the **Mobility Assistance Routing** box (wheelchair flag) and trigger the **North Elevator Outage** scenario.
   - Try routing a fan from the North concourse to Section 101. The pathfinder detects `lift-n` is closed, and automatically recalculates a detour that routes them all the way around the south side utilizing `ramp-s`, avoiding steps!
6. **Task Dispatch Verification**: Switch to the **Staff Ops & Volunteers** tab. Observe that the list now holds dispatched tasks assigned to specific units (e.g. *Security Squad 4* and *Volunteer Helpdesk North*) complete with AI directives.
