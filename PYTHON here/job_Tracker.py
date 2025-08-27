# --- job_tracker.py ---
from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime import JobStatus

print("--- Starting Job Tracker ---")

# 1. Connect to your IBM Quantum account
service = QiskitRuntimeService()

# 2. Get the Job ID to track
try:
    # Read the ID from the file created by the first script
    with open("last_job_id.txt", "r") as f:
        job_id_to_track = f.read().strip()
    print(f"Tracking Job ID: {job_id_to_track}")
except FileNotFoundError:
    print("'last_job_id.txt' not found. Please paste the ID below.")
    job_id_to_track = "your_job_id_here"

if not job_id_to_track or job_id_to_track == "your_job_id_here":
    print("Please provide a valid Job ID.")
else:
    try:
        # 3. Retrieve the job from IBM's servers
        retrieved_job = service.job(job_id_to_track)
        status = retrieved_job.status()
        
        print(f"\n--- Job Status Report ---")
        print(f"Status: {status.name}") # e.g., 'QUEUED', 'RUNNING', 'DONE'
        
        if status is JobStatus.QUEUED:
            position = retrieved_job.queue_position()
            if position is not None:
                print(f"Queue Position: {position}")
            else:
                print("Queue position is not available yet.")
        elif status is JobStatus.DONE:
            result = retrieved_job.result()
            # The result object for Sampler V2 is slightly different
            if hasattr(result, 'quasi_dists'):
                 counts = result.quasi_dists[0].binary_probabilities()
            else:
                 # Handling for potential older result formats or different primitives
                 counts = result[0].data.counts.to_dict()

            print("Job is complete!")
            print(f"Results: {counts}")
            
    except Exception as e:
        print(f"An error occurred while retrieving the job: {e}")