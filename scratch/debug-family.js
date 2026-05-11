const axios = require('axios');
require('dotenv').config();

async function getAccessToken() {
  const url = 'https://ops.epo.org/3.2/auth/accesstoken';
  const auth = Buffer.from(`${process.env.EPO_CONSUMER_KEY}:${process.env.EPO_CONSUMER_SECRET}`).toString('base64');
  const response = await axios.post(url, 'grant_type=client_credentials', {
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
  return response.data.access_token;
}

async function debugFamily(docId) {
  const token = await getAccessToken();
  const url = `https://ops.epo.org/3.2/rest-services/family/publication/docdb/${docId}/biblio`;
  
  const response = await axios.get(url, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });
  
  console.log(JSON.stringify(response.data, null, 2));
}

debugFamily('WO.2020227475.A1').catch(console.error);
