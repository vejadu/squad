---
"@bradygaster/squad-cli": patch
---

fix(watch): allow `--board-owner` override for org-owned ProjectV2 (#1079)

`BoardCapability` hardcoded `--owner @me` when shelling out to `gh project
item-list`, so users whose project boards live under an organization could
not use `--board` at all — `gh` resolved `@me` and failed with
`Could not resolve to a ProjectV2 with the number N`.

- New `--board-owner <name>` CLI flag (default `@me`); also accepts
  `capabilities.board.owner` in `.squad/config.json`.
- `--board-owner` (and `--board-project`) now respect an explicit `--no-board`
  and will not re-enable a capability the user disabled.
- Defensively coerce a non-string `owner` from config back to `@me` so a
  misconfigured JSON value cannot cause `execFile` to throw at runtime.
