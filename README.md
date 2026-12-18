# WarungLink — every small shop gets an agent front door

Open Agentic Web Challenge entry (Cognizant / MIT NANDA / Mozilla Otari / AWS).
Deadline: **Tue 12 Jan 2027, 00:00 WITA** (11 Jan 16:00 UTC). Fee 0 verified.

A neighborhood shop publishes a data-only agent network. Any visitor — human
or another agent — discovers it via `agent-manifest.json`, loads
`warunglink.network.json`, and runs it in their own browser: front agent
delegates to stock / hours / accessibility agents, proposes a `reserve_item`
site action that only executes after user confirmation, and (only after
explicit consent) loads a peer `transit` network from a second site and runs
it locally. Private context is deny-by-default across origins; a BYOK key
never goes to a peer and a peer manifest can never replace the caller's router.

Default inference is an offline in-browser router: works with no key, no
account, no cost — judges can test it free. Optional BYOK fields are in the UI.

## Run
```bash
python3 -m http.server 8000   # then open http://127.0.0.1:8000
node --test test/runtime.test.mjs   # 7/7
```
Deploy = any static HTTPS host (GitHub Pages). CORS: GitHub Pages serves
`Access-Control-Allow-Origin: *` for public files, so peer callers can fetch
the manifest/definition cross-origin.

## Spec map (MVP Profile 0.3)
- Tenet 1 portable data: `warunglink.network.json` (JSON = valid HOCON),
  metadata + tools[] with function/instructions/tools, front_man.
- Tenet 2 browser execution: `runtime.mjs` validates (duplicates, unknown
  refs, cycles), bounded budget, observable trace, consent-gated peer load
  per §3.2 (exact-name select, fail closed), `links.json` peer bindings.
- Tenet 3 pluggable inference: offline default + optional BYOK UI;
  key handling rules stated and enforced by design (never in peer requests).
- §5 security: deny-by-default private context, runtime-owned write
  confirmation with receipt, fail-closed errors.

Honest limits: offline router is deterministic keyword routing over published
data (grounded, no hallucinated stock) — an LLM router via BYOK upgrades
phrasing, not facts. Peer demo is same-host `peer/` folder; cross-origin
works wherever the peer host sends CORS headers. No MCP server yet (site
action covers the grounded-capability check).
