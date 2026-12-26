// Test runs: the shared env reads `mode: 'test'` (no mock latency). Runs before any shared module loads.
;(globalThis as { __BHOOMIPE_ENV__?: Record<string, string> }).__BHOOMIPE_ENV__ = { mode: 'test' }
