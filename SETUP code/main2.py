import requests

API_URL = "https://us-east.quantum-computing.cloud.ibm.com/v2"
API_KEY = "H6Z-dFCZPGjX4JXN_KmCNQG0pWwelPbRbDjCJ4VT-QH4"
INSTANCE = "ibm-q/open/main"

# 1. Get access token
auth = requests.post(
    f"{API_URL}/users/loginWithApiKey",
    json={"apiKey": API_KEY}
)
token = auth.json()["id"]

headers = {"X-Access-Token": token}

# 2. Fetch jobs under instance
jobs = requests.get(
    f"{API_URL}/jobs",
    headers=headers,
    params={"instance": INSTANCE, "limit": 5}  # adjust limit as needed
)

print(jobs.json())
