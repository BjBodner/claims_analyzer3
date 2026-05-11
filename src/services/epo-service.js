const axios = require('axios');
const { getAccessToken } = require('./epo-auth');
const { parseClaims } = require('../utils/parser');

const BASE_URL = 'https://ops.epo.org/3.2/rest-services';

async function getFamily(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/family/publication/docdb/${docId}/biblio`;
  
  const response = await axios.get(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  return response.data;
}

async function getClaims(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/published-data/publication/docdb/${docId}/claims`;
  
  const response = await axios.get(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  return parseClaims(response.data);
}

module.exports = { getFamily, getClaims };
