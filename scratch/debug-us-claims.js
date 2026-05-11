const axios = require('axios');
const { getAccessToken } = require('../src/services/epo-auth');

async function debugClaims() {
  const token = await getAccessToken();
  const url = `https://ops.epo.org/3.2/rest-services/published-data/publication/docdb/WO9948028A2/claims`;
  
  console.log(`Testing ${url}`);
  try {
    const response = await axios.get(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });
    console.log('Success!');
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

debugClaims();
