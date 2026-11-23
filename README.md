# CarryFit

**Your coach's plan, rebuilt for this gym.**

CarryFit is a trainer-first product demo for adapting an assigned workout to limited hotel-gym equipment. The MVP is deliberately rules-based and explainable: equipment is confirmed from a preloaded demo list, every change is traceable to versioned rules, and a coach must approve the plan before the client can start.

## Product flow

1. Client completes a readiness check.
2. Client confirms a preloaded demo gym's equipment .
3. A deterministic engine keeps compatible exercises unchanged and ranks substitutions for unavailable ones.
4. The client reviews the proposed plan while it is read-only.
5. The coach approves, edits, skips, or rejects each change.
6. The client receives the approved plan with all changes disclosed.

## Safety and honesty

- This is a fictional, zero-secret product demo - not medical advice.
- It does not analyze photos or detect equipment.
- It never silently raises prescribed RPE, impact, or technical complexity.
- A candidate requiring unavailable equipment or conflicting with client constraints is excluded.
- When no suitable option exists, the engine asks the coach instead of inventing certainty.
- New pain, injury, or illness blocks automatic adaptation.

## Architecture

The demo is a dependency-free static web app deployable on Vercel. Domain logic lives in `src/engine.js`; UI state lives in session storage. CI runs Node's built-in test runner and a banned-claims copy check.

## Demo personas

Maya Chen (coach) and Alex Rivera (client) are fictional. Nothing is sent, uploaded, or persisted beyond the browser session.

## Deployment privacy

The GitHub repository is private. The deployment sends a noindex header and excludes tests and internal documentation from its output.

## Engine ruleset

Current version: `carryfit-rules/1.0.0`.
