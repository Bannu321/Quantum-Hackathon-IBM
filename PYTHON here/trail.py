from qiskit_ibm_runtime import QiskitRuntimeService

QiskitRuntimeService.save_account(
    channel="ibm_quantum_platform",
    token="H6Z-dFCZPGjX4JXN_KmCNQG0pWwelPbRbDjCJ4VT-QH4",
    overwrite=True
)


service = QiskitRuntimeService(channel="ibm_quantum_platform", token="H6Z-dFCZPGjX4JXN_KmCNQG0pWwelPbRbDjCJ4VT-QH4")
print(service.backends())