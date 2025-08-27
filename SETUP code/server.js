// Import required Node.js modules and libraries
const express = require('express');
const cors = require('cors');
// The 'dotenv' library is used to read environment variables from a .env file.
const dotenv = require('dotenv');
// The 'node-fetch' library is used to make HTTP requests in older Node.js versions
// as a polyfill for the native 'fetch' API.
const fetch = require('node-fetch');

// Load environment variables from the .env file
dotenv.config();

// Initialize the Express application
const app = express();
const port = 3000;

// Middleware to enable Cross-Origin Resource Sharing (CORS)
// This allows your frontend HTML page to make requests to this backend server.
app.use(cors());

// A simple in-memory cache for job data to reduce the number of API calls.
let jobCache = null;
let lastFetchTime = 0;
const CACHE_LIFETIME = 60 * 1000; // Cache data for 60 seconds

// The IBM Quantum API key is loaded securely from the environment variables.
// NOTE: This must be set in a .env file in the same directory as this script.
const apiKey = process.env.IBM_QUANTUM_API_KEY;

// Route to fetch quantum jobs from the IBM Quantum API
app.get('/api/quantum/jobs', async (req, res) => {
    // Check if the API key is available.

    
    if (!apiKey) {
        console.error("IBM_QUANTUM_API_KEY is not set in environment variables.");
        return res.status(500).send("Server configuration error: API key not set.");
    }

    // Check if the cache is still valid.
    const currentTime = Date.now();
    if (jobCache && (currentTime - lastFetchTime) < CACHE_LIFETIME) {
        // Serve data from cache if it's not expired.
        console.log("Serving quantum jobs from cache.");
        return res.json(jobCache);
    }

    // Define the options for the API request.
    const requestOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
    };

    try {
        // Make the request to the IBM Quantum API using `node-fetch`.
        const response = await fetch('https://api.quantum.ibm.com/api/v1/jobs?limit=10', requestOptions);
        
        // Handle non-ok HTTP responses (e.g., 401 Unauthorized, 404 Not Found)
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Error from IBM Quantum API: HTTP status ${response.status}, message: ${errorText}`);
            return res.status(response.status).send(`Error from IBM Quantum API: ${errorText}`);
        }
        
        // Parse the JSON response.
        const jobs = await response.json();
        
        // Update the cache and the last fetch time.
        jobCache = jobs;
        lastFetchTime = currentTime;
        
        // Send the fetched data as a JSON response to the frontend.
        res.json(jobs);

    } catch (error) {
        // This 'ENOTFOUND' error indicates a network problem, not a code bug.
        // It means your computer cannot resolve the domain name 'api.quantum.ibm.com'.
        // To fix this, check your internet connection, restart your router, or try
        // flushing your computer's DNS cache.
        console.error("Error in proxying request to IBM Quantum API:", error);
        res.status(500).send("Failed to fetch data from the quantum API.");
    }
});

// // Mock data
// app.get('/api/quantum/jobs', (req, res) => {
//     res.json([
//         {
//             id: "job1",
//             status: "COMPLETED",
//             backend: "ibmq_qasm_simulator",
//             created: new Date(),
//             runtime: "5s"
//         },
//         {
//             id: "job2",
//             status: "RUNNING",
//             backend: "ibmq_manila",
//             created: new Date(),
//             runtime: "10s"
//         }
//     ]);
// });


// Start the server and make it listen for incoming requests
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
