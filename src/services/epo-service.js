const axios = require('axios');
const { getAccessToken } = require('./epo-auth');
const { parseClaims } = require('../utils/parser');

const BASE_URL = 'https://ops.epo.org/3.2/rest-services';

async function getFamily(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/family/publication/docdb/${docId}/biblio`;
  
  console.log(`Fetching family for: ${docId}`);
  const response = await axios.get(url, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });
  
  console.log('Raw response keys:', Object.keys(response.data));
  
  const familyData = response.data?.['ops:world-patent-data']?.['ops:patent-family']?.['ops:family-member'];
  if (!familyData) {
    console.log('No family data found in response');
    return [];
  }

  const members = Array.isArray(familyData) ? familyData : [familyData];
  console.log(`Processing ${members.length} members`);

  return members.map((m, index) => {
    try {
      // The structure seems to have 'exchange-document' directly or inside 'exchange-documents'
      let doc = m['exchange-document'] || m['exchange-documents']?.['exchange-document'];
      if (Array.isArray(doc)) doc = doc[0];
      
      if (!doc) {
        // Fallback: try to use the publication-reference directly if exchange-document is missing
        const pubRef = m['publication-reference'];
        if (pubRef) {
          const docIds = pubRef['document-id'];
          const pubId = Array.isArray(docIds) ? docIds.find(id => id['@document-id-type'] === 'docdb') : docIds;
          if (pubId) {
            return {
              id: `${pubId['country']['$']}${pubId['doc-number']['$']}${pubId['kind']['$']}`,
              country: pubId['country']['$'],
              date: pubRef['date']?.['$'] || 'Unknown',
              title: 'Title unavailable'
            };
          }
        }
        return null;
      }

      const biblio = doc['bibliographic-data'];
      const pubRef = biblio?.['publication-reference'] || doc['publication-reference'];
      const docIds = pubRef?.['document-id'];
      
      let pubId = null;
      if (Array.isArray(docIds)) {
        pubId = docIds.find(id => id['@document-id-type'] === 'docdb') || docIds[0];
      } else if (docIds) {
        pubId = docIds;
      }

      if (!pubId) return null;

      const titles = biblio?.['invention-title'];
      let title = 'No Title';
      if (Array.isArray(titles)) {
        const enTitle = titles.find(t => t['@lang'] === 'en');
        title = enTitle?.['$'] || titles[0]?.['$'] || 'No Title';
      } else if (titles) {
        title = titles['$'] || 'No Title';
      }

      return {
        id: `${pubId['country']['$']}${pubId['doc-number']['$']}${pubId['kind']['$']}`,
        country: pubId['country']['$'],
        date: pubRef?.['date']?.['$'] || 'Unknown',
        title: title
      };
    } catch (e) {
      console.log(`Error parsing member ${index}:`, e.message);
      return null;
    }
  }).filter(m => m !== null);
}

async function getClaims(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/published-data/publication/docdb/${docId}/claims`;
  
  const response = await axios.get(url, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });
  
  return parseClaims(response.data);
}

module.exports = { getFamily, getClaims };
