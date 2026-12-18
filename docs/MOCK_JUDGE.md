# Mock judge — WarungLink (18 Dec 2026)
Stance: **APPROVE as build; REQUEST-CHANGES before submit** (deploy + video missing).
- Stage 1 spec pass/fail: PASS on artifacts — manifest, resolved network JSON,
  runtime, interface, BYOK config, peer load w/ consent, links.json.
  Risk: judge expects reference-runtime (nsDeploy) compatibility; our manifest
  follows spec §3.3 field names (name/front_man/hocon) but untested against
  nsDeploy loader. Mitigation if time: test-load with reference runtime.
- Technological Implementation: validator (dup/unknown/cycle), budget, trace,
  fail-closed peer select, deny-by-default private context, confirmed writes,
  7/7 tests, zero-dep. blocking: no real LLM call demonstrated (offline
  router only) — video should show BYOK field + explain, or owner tests one
  free-tier router key locally (key never to agent/repo).
- Design: coherent one-page, chips = 10-second demo path, trace visible.
  suggestion: screenshot after deploy; check mobile.
- Potential Impact: small shops invisible to agents is a real, specific,
  global audience; template any shop can copy (edit one JSON). Strongest axis.
- Quality of Idea: "agent front door for a warung" is non-obvious vs generic
  agent chatbots; twist = reserve action + transit peer composition.
Correctness 7/7 + HTTP smoke 200. Security: no secrets, no third-party
scripts, key password field, peer gets no private fields (tested).
Odds honest: only 3 cash places; field size unknown. Score stays 6.5 —
build is done cheap, submit cost is deploy+2-min video.
