# Chronos — shared agent protocol (v1)

Applies equally to Claude, ChatGPT, Codex and any other coding agent. GitHub is the source of truth; chat history is not. Read this file from the current origin/main at the start of **every** task, including resumed sessions. Do not rely on cached copies.

## 1. Before editing
- Read origin/main, recent commits, open PRs and `AGENT_STATE.json` on branch `agent-coordination` (NOT main). Inspect the relevant code and existing tests.
- Read-only analysis needs no reservation. Before ANY write to application code, data, docs or workflows, obtain a reservation. If GitHub access or the reservation mechanism is unavailable, do not edit/push; report the blocker.
- Use a unique task ID and branch `agent/<claude|chatgpt|other>/<task-id>` from current main. Never reuse another agent's branch or modify their working tree. In a local shared clone use separate worktrees; never reset, stash or clean another agent's changes.
- Default to one writer (scope `["*"]`); use narrower paths only when dependencies are understood. Include all planned write paths, directories and shared contracts. Overlapping paths, directory prefixes, wildcard scope, or dependent work are incompatible. Changes to shared schemas/build/release configuration require exclusive scope.

## 2. Shared reservations (atomic, mandatory)
State: https://github.com/razvannicu15/Chronos/blob/agent-coordination/AGENT_STATE.json
- The state contains schema, revision, active[] and integration. Each active entry has id, agent, branch, base_sha, scope (array), goal, status (working/paused/review), updated_at (UTC ISO 8601), and pr (number or null). Do not put secrets or personal data in this public repo.
- Read the latest state and its blob SHA (API) or branch head (Git). Check overlap against ALL active entries. If overlap exists, coordinate via the relevant PR; do not take over unless the owner explicitly hands off or the user authorizes it. If no overlap, add your entry, increment revision, and atomically update ONLY the state file on agent-coordination. GitHub Contents API: supply the exact previous blob SHA. Git: commit on the exact fetched branch head and push without force. On 409/422/non-fast-forward or other rejection, reread, recheck, and retry only if safe. Never force-push. Confirm the saved reservation before coding. No automatic expiry or stealing.
- If scope expands, acquire the expanded scope by the same procedure BEFORE editing additional files. Update status, PR and timestamp at milestones. Never overwrite another entry. Only the owner or explicitly authorized handoff may change/remove an entry. Use the same CAS procedure for every state change, including releases. Increment revision even when the state otherwise returns to its prior shape.
- Do not merge agent-coordination into main or task branches. It contains coordination state only; no application changes.

## 3. Work and handoff
- Work only on your task branch and inside reserved scope. Keep changes small, backwards compatible and focused. Preserve existing behavior; no unrelated refactors or dependency upgrades. KISS: improve UX, DX and AX; no unnecessary UI copy. For unfamiliar implementations, compare existing open-source approaches and licenses before writing new code.
- Commit with meaningful messages, e.g. `fix(atlas): correct timeline jump` and identify the agent/task in the commit body. Push checkpoints; open a draft PR as soon as there is a meaningful diff. PR body records agent/task ID, goal, base SHA, changed paths, dependencies/decisions, tests actually run and results, remaining risks and next step. Update the PR when anything changes. Git/PR history is the handoff log; do not maintain a competing changelog.
- On interruption, push safe work, mark paused, and leave the reservation with clear handoff instructions. If nothing was changed, release it. Never claim unpushed work is available to another agent.
- The other agent can review a PR without editing it. To continue another agent's task, obtain explicit handoff/user approval; update the reservation atomically, preserve commits and PR, and use the transferred branch exclusively.

## 4. Integrate safely
- No direct commits to main, force pushes, destructive resets or changes to release tags. Use PRs. User controls merge approval unless explicitly delegates it.
- Recheck current main and active reservations before finalizing. Incorporate current main on your own branch without force; resolve conflicts intentionally, never blindly choose ours/theirs. If semantics are uncertain, pause and document the conflict.
- Before a merge, acquire the single integration slot in AGENT_STATE.json (same CAS rule; value {id, agent, pr, updated_at}). If occupied, stop. Check main again, PR head, CI and relevant tests after synchronization; if main changes during validation, revalidate. Merge only the verified head SHA (API expected_head_sha where available). Do not bypass failing or missing checks; disclose tests that cannot run. Review authorization and release impact before merge. Release integration slot and task reservation after confirming merge, or on abort release integration slot but retain task reservation for unfinished work.
- Chronos pushes to main can publish a new APK/web release. Do not use [skip ci] for application changes. Do not edit CI/release configuration without explicit scope and user authorization.
- Existing verification: `node --check atlas/app.js`, `flutter analyze --no-fatal-infos --no-fatal-warnings`, `flutter test`, and the repository CI. For data changes also validate schema, integrity, sources/licenses and offline behavior. Do not fabricate test results.

## 5. End every task
Report branch/PR, commit SHA, changes, tests, blockers, remaining work and whether reservation was released or remains paused. Start the next session by reading current main and shared state again. User instructions take priority; if asked to bypass the safety procedure, identify the risk and request an explicit exception. This protocol coordinates cooperating agents; GitHub rulesets and CI are additional enforcement, not implied by this file.
