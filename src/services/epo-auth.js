const axios = require('axios');
require('dotenv').config();

let token = null;
let expiry = 0;

async function getAccessToken() {
  const now = Date.now();
  if (token && now < expiry - 60000) {
    return token;
  }

  const auth = Buffer.from(`${process.env.EPO_CONSUMER_KEY}:${process.env.EPO_CONSUMER_SECRET}`).toString('base64');
  
  try {
    const response = await axios.post('https://ops.epo.org/3.2/auth/accesstoken', 
      'grant_type=client_credentials', 
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    token = response.data.access_token;
    expiry = now + (parseInt(response.data.expires_in) * 1000);
    return token;
  } catch (error) {
    console.error('EPO Auth Error:', error.response?.data || error.message);
    throw new Error('Failed to authenticate with EPO');
  }
}

module.exports = { getAccessToken };
