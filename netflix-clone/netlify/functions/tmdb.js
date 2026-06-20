const BASE_URL = 'https://api.themoviedb.org/3';

exports.handler = async function(event, context) {
    // Netlify pulls this from your environment variables
    const API_KEY = process.env.TMDB_API_KEY;

    if (!API_KEY) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "TMDB_API_KEY is not configured in Netlify." })
        };
    }

    try {
        // Extract the endpoint from the query string (e.g., /discover/movie)
        const endpoint = event.queryStringParameters.endpoint;
        
        if (!endpoint) {
            return { statusCode: 400, body: JSON.stringify({ error: "Missing TMDB endpoint" }) };
        }

        // Build the TMDB query string, appending the API key securely
        const queryParams = new URLSearchParams();
        queryParams.append('api_key', API_KEY);
        
        for (const [key, value] of Object.entries(event.queryStringParameters)) {
            if (key !== 'endpoint') {
                queryParams.append(key, value);
            }
        }

        const url = `${BASE_URL}${endpoint}?${queryParams.toString()}`;
        
        // Use native fetch (available in Node.js 18+ environments like modern Netlify)
        const response = await fetch(url);
        const data = await response.json();

        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Failed fetching data", details: error.message })
        };
    }
};