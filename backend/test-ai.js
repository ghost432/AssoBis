const axios = require('axios');
const https = require('https');

const OLLAMA_URL = 'https://ollama1.quantuminsightagency.com';
const MODEL = 'llama3.2';

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
    family: 4
});

async function testOllama() {
    console.log(`Testing connection to ${OLLAMA_URL}...`);
    try {
        const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
            model: MODEL,
            prompt: 'Hello',
            stream: false
        }, {
            httpsAgent: httpsAgent,
            timeout: 10000
        });
        console.log('SUCCESS: Response received from Ollama.');
        console.log('Response excerpt:', response.data.response.substring(0, 50));
    } catch (err) {
        console.error('ERROR during Ollama call:');
        console.error('Message:', err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        } else if (err.code) {
            console.error('Code:', err.code);
        }
    }
}

testOllama();
