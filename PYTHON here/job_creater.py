# --- job_creator.py (Corrected) ---
from qiskit import QuantumCircuit
from qiskit_ibm_runtime import QiskitRuntimeService, Sampler
from qiskit.compiler import transpile # <-- 1. IMPORT THE TRANSPILE FUNCTION

print("--- Starting Job Creation ---")

# Connect to your IBM Quantum account
service = QiskitRuntimeService()

# Define your circuit
circuit = QuantumCircuit(2, 2)
circuit.h(0)
circuit.cx(0, 1)
circuit.measure([0, 1], [0, 1])

# Get a backend and submit the job
try:
        # New, correct code
    backend = service.backend('ibm_brisbane') # Using the specific backend from the error
    print(f"Submitting job to backend: {backend.name}")
    
    # --- FIX IS HERE ---
    # 2. Transpile the circuit for the specific backend before running
    print("... Transpiling circuit for hardware compatibility ...")
    transpiled_circuit = transpile([circuit], backend=backend)
    
    sampler = Sampler(backend)
    # 3. Run the NEW, transpiled circuit instead of the original one
    job = sampler.run(transpiled_circuit, shots=1024)
    
    # Get and save the Job ID
    job_id = job.job_id()
    
    print("\nJob submitted successfully!")
    print(f"Your Job ID is: {job_id}")
    
    with open("last_job_id.txt", "w") as f:
        f.write(job_id)
    print("Job ID has been saved to 'last_job_id.txt'")

except Exception as e:
    print(f"An error occurred: {e}")