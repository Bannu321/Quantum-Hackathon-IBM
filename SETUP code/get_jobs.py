import json
from qiskit_ibm_provider import IBMProvider

provider = IBMProvider()

# Take the first backend for demo
backend = provider.backends()[0]

jobs = backend.jobs(limit=5)

jobs_list = []
for job in jobs:
    jobs_list.append({
        "job_id": job.job_id(),
        "backend": job.backend().name,
        "status": str(job.status()),
        "creation_date": str(job.creation_date)
    })

print(json.dumps(jobs_list))
