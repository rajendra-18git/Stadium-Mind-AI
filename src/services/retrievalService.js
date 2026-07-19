// Retrieval Layer: Lightweight keyword-based document retrieval

export const operationalDocs = [
  {
    id: 'sp-001',
    title: 'FIFA Safety Protocols - Gate Closures & Rerouting',
    reference: 'FIFA Safety Protocol Section 4.2',
    category: 'Safety',
    content: 'In the event of crowd density exceeding 4 persons per square meter, the nearest gate must be closed immediately. Operations staff must divert incoming fans to alternative gates (e.g., Gate A or Gate C). Evacuation of affected sections should proceed via the designated safety ramps and concourses, bypassing all stairs.'
  },
  {
    id: 'sp-002',
    title: 'FIFA Safety Protocols - Medical Dispatch & Response',
    reference: 'FIFA Medical Response Protocol Section 2.1',
    category: 'Safety',
    content: 'First aid responders must be dispatched immediately to any section reporting an active medical incident. The response team must utilize the North Elevator or South Ramp to expedite transit. Concourse paths must be kept clear of obstacles for medical gurneys.'
  },
  {
    id: 'ac-101',
    title: 'Accessibility & Inclusivity Guidelines',
    reference: 'FIFA Accessibility Manual Section 7.5',
    category: 'Accessibility',
    content: 'Wheelchair users and mobility-impaired fans must use elevators (North Elevator) or ramps (South Ramp) and avoid all stairs (East and West Stairs). All sensory-sensitive fans may access the Sensory-Friendly Zones located near the North Elevator. Assistive listening devices are available at Gate A and Gate C information desks.'
  },
  {
    id: 'tr-302',
    title: 'Transit & Dispersal Policy',
    reference: 'FIFA World Cup Transit Directive',
    category: 'Transit',
    content: 'After match conclusion, fans are encouraged to distribute travel between the Metro Link Station (via Gate A) and Bus Dispersal Terminal (via Gate B). In case of Metro delays, operations staff will route fans to transit shuttle buses at Gate B to balance crowd load.'
  },
  {
    id: 'su-501',
    title: 'Sustainability & Waste Management Rules',
    reference: 'FIFA Green Venue Directive',
    category: 'Sustainability',
    content: 'All food stalls (Halal Food Corner, World Pizza Cup) must serve meals in compostable, biodegradable containers. Waste bins are split into compostable, recyclable, and general waste. Fans are encouraged to track carbon footprints and use public transit options to minimize match-day emissions.'
  },
  {
    id: 'faq-10',
    title: 'Ticketing & Gate Re-entry FAQ',
    reference: 'FIFA Ticket Guidelines',
    category: 'FAQ',
    content: 'Digital tickets must be scanned at gates A, B, C, or D. No printed paper tickets are accepted. Once scanned, tickets are bound to the fan profile. No re-entry is permitted unless authorized by security personnel in emergencies.'
  }
];

/**
 * Perform a keyword-based retrieval on operational documents.
 * Splitting query into search terms and counting matches in document content.
 * @param {string} query The user query text
 * @returns {Array} List of top matching documents with scores
 */
export function queryDocuments(query) {
  if (!query || typeof query !== 'string') {
    return operationalDocs.slice(0, 2); // default fallback
  }

  // Tokenize query into keywords (lowercase, alphanumeric, length > 2)
  const keywords = query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);

  if (keywords.length === 0) {
    return operationalDocs.slice(0, 2);
  }

  // Score each document based on keyword matches
  const scoredDocs = operationalDocs.map(doc => {
    let score = 0;
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const refLower = doc.reference.toLowerCase();

    keywords.forEach(word => {
      // Direct matches in title get higher weight
      if (titleLower.includes(word)) {
        score += 5;
      }
      // Direct matches in reference get high weight
      if (refLower.includes(word)) {
        score += 3;
      }
      // Matches in content
      if (contentLower.includes(word)) {
        // Count occurrences of keyword in content
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        const matches = doc.content.match(regex);
        score += matches ? matches.length : 1;
      }
    });

    return { ...doc, score };
  });

  // Sort by score descending and filter out zero scores
  const results = scoredDocs
    .filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score);

  // Fallback to top safety documents if no matches found
  return results.length > 0 ? results.slice(0, 3) : operationalDocs.slice(0, 2);
}
