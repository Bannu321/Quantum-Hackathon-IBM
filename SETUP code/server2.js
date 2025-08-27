// Import modules
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

dotenv.config();
const app = express();
const port = 3000;

// Middleware to enable CORS and parse JSON request bodies
app.use(cors());
app.use(express.json());

// --- Cached IAM token ---
let cachedToken = null;
let tokenExpiryTime = 0;

// --- Load API Key and CRN from .env ---
const apiKey = process.env.IBM_QUANTUM_API_KEY;
const serviceCRN = process.env.IBM_QUANTUM_CRN;

if (!apiKey || !serviceCRN) {
  console.error("Missing IBM_QUANTUM_API_KEY or IBM_QUANTUM_CRN in .env file.");
  process.exit(1);
}

// --- Function to get a fresh IAM token ---
async function getIAMToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiryTime) {
    return cachedToken;
  }

  console.log("IAM token expired or not present. Requesting a new one...");
  const url = "https://iam.cloud.ibm.com/identity/token";
  const params = new URLSearchParams();
  params.append("grant_type", "urn:ibm:params:oauth:grant-type:apikey");
  params.append("apikey", apiKey);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IAM token request failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiryTime = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

// --- Helper function to make authenticated API requests ---
async function makeApiRequest(url, options = {}) {
  const token = await getIAMToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    "Service-CRN": serviceCRN,
    "Content-Type": "application/json",
    Accept: "application/json",
    ...options.headers,
  };
  return fetch(url, { ...options, headers });
}

// --- ROUTE 1: Fetch a LIST of recent jobs ---
// This route now directly gets the list of the 50 most recent jobs.
app.get('/api/quantum/jobs', async (req, res) => {
    const apiUrl = 'https://quantum.cloud.ibm.com/api/v1/jobs?limit=50'; // Fetch up to 50 jobs
    try {
        const response = await makeApiRequest(apiUrl, { method: 'GET' });
        if (!response.ok) {
            const text = await response.text();
            return res.status(response.status).send(`Error fetching job list: ${text}`);
        }
        const jobs = await response.json();
        res.json(jobs); // The API returns an object like { "jobs": [...] }
    } catch (error) {
        console.error("Server error fetching job list:", error.message);
        res.status(500).send("Failed to fetch job list.");
    }
});

// --- ROUTE 2: Fetch a SINGLE job by ID ---
app.get("/api/quantum/jobs/:jobId", async (req, res) => {
  const { jobId } = req.params;
  const apiUrl = `https://quantum.cloud.ibm.com/api/v1/jobs/${jobId}`;
  try {
    const response = await makeApiRequest(apiUrl, { method: "GET" });
    if (!response.ok) {
      const text = await response.text();
      return res
        .status(response.status)
        .send(`Error fetching single job: ${text}`);
    }
    const jobData = await response.json();
    res.json(jobData);
  } catch (error) {
    console.error("Server error fetching single job:", error.message);
    res.status(500).send("Failed to fetch job data.");
  }
});

// --- ROUTE 3: Submit a NEW job ---
app.post("/api/quantum/jobs", async (req, res) => {
  const apiUrl = "https://quantum.cloud.ibm.com/api/v1/jobs";
  try {
    const response = await makeApiRequest(apiUrl, {
      method: "POST",
      body: JSON.stringify(req.body),
    });
    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).send(`Error submitting job: ${text}`);
    }
    const newJob = await response.json();
    res.status(201).json(newJob); // 201 Created
  } catch (error) {
    console.error("Server error submitting job:", error.message);
    res.status(500).send("Failed to submit job.");
  }
});

// Start server
app.listen(port, () => {
  console.log(`Quantum Job Tracker server running at http://localhost:${port}`);
});