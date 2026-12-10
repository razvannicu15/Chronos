Agent: <Claude|ChatGPT> | Task: <id> | Kind: proposal | Head: <full SHA>
Main: <full SHA>

### Change and rationale
- Risk tier (R1 / R2 / R3) and reason:
- Scope/paths:
- Behavior/decisions (links):

### Compatibility and evidence
- APK / Web / data / offline-cache / manifest / build-release impact (N/A with reason):
- Regression risk, KISS, UX/DX/AX:
- Tests run (command/result/CI link):
- Real-browser smoke (exact head, viewport, affected feature; N/A with reason):
- Tests not run:
- Post-merge production evidence (applicable run IDs, live version, latest SHA; pending if not yet merged):

### Handoff (latest comment supersedes earlier; ~25 lines max)
- State, branch/PR, blockers, next action, reservation owner/status:

Integration: R1 author verification + green CI; R2 also independent signed exact-head review; R3 also explicit owner approval and owner UI merge. All tiers require serialized preflight and exact-head verification; see AGENTS.md.
