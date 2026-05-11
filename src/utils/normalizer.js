function normalizePublicationNumber(input) {
  // Matches WO2020227475A1, US12145846B2, etc.
  const clean = input.replace(/[\s/_,.\-]/g, "").toUpperCase();
  const match = clean.match(/^([A-Z]{2})(\d+)([A-Z]\d?)?$/);
  
  if (!match) return null;
  
  const [_, country, number, kind] = match;
  return {
    country,
    number,
    kind: kind || 'A', // Default to A if missing, as per lessons learned
    full: `${country}.${number}.${kind || 'A'}`
  };
}

module.exports = { normalizePublicationNumber };
