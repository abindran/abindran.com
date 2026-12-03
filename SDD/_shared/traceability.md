# Traceability

- A unit test carries `[REQ-...]` in the test name.
- An end-to-end test carries the `@REQ-...` tag.
- Tests MUST ship in the same pull request as the implementation.
- Every live requirement MUST have at least one test tagged with its REQ ID.
- Every test references a requirement.
- A pull request MUST NOT be opened until the tests for the live
  requirements it implements pass.
- A pull request that implements no requirement does not fail for a
  missing test.

The feature that adds the traceability check defines which
requirement IDs are live. Do not restate that definition here.
A CI check for this is planned. It is not built yet.
