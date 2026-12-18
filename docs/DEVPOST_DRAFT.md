# Devpost draft — WarungLink
Title:
```
WarungLink — Every Small Shop Gets an Agent Front Door
```
Tagline:
```
A neighborhood shop publishes a data-only agent network; any human or agent discovers it and runs it in their own browser — stock, hours, accessibility, a confirmed reserve action, and a consent-gated transit peer. No app, no account, no key.
```
Description: Millions of small shops are invisible to agents: no API, no app,
just a shutter and a handwritten price list. WarungLink gives one shop a
published agent network (agent-manifest.json + resolved network JSON, JSON
being valid HOCON) that runs entirely in the visitor's browser. The front
agent delegates to stock, hours and accessibility agents grounded in the
shop's published catalog — it cannot invent stock. It can propose a
reserve_item site action, but the runtime owns confirmation: nothing executes
until the user clicks, and a receipt is issued. With explicit consent it
loads a peer transit network from a second site, selects it by exact name
(fail-closed), validates it, and runs it locally; private context is
deny-by-default and a visitor's BYOK key never reaches the peer. Default
inference is an offline in-browser router so judges can test free with no
key; optional BYOK upgrades phrasing, never facts. Any shop can copy the
template by editing one JSON file. Community tool shared: the zero-dependency
validator/runtime (duplicate/unknown/cycle checks, bounded budget, observable
trace) in runtime.mjs with 7 tests.
Built with: HTML, CSS, vanilla JS modules, JSON/HOCON profile, GitHub Pages.
