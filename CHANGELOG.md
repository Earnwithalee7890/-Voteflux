# CHANGELOG — VoteFlux DAO

## [2.0.0] — 2026-02-19

### Added
- `voter-registry` map: prevents double-voting per (proposal, voter) pair
- `finalize-proposal`: sets `passed` boolean and `execution-block` after voting closes
- `is-proposal-passed`: read-only quorum math helper (returns bool)
- `treasury-balance` var: accumulates proposal fees and voting costs
- `total-votes-cast` accumulator for DAO participation analytics
- `create-proposal` now requires 0.1 STX anti-spam fee
- `QUORUM-BPS = 3000` constant (30% quorum required to pass)
- `EXECUTION-DELAY = 144` blocks timelock after proposal passes
- `description` field on proposals (up to 500 UTF-8 chars)

### Changed
- `proposals` map extended: added `description`, `executed`, `execution-block`, `passed`
- `create-proposal` accepts 3 arguments (title, description, duration)
- `vote` now transfers STX equal to N² quadratic cost to contract treasury
- Proposal IDs start at `u0` (unchanged, but now explicitly tracked)

### Fixed
- Voting after `end-block` now properly returns `err-proposal-ended (u102)`

---

## [1.0.0] — 2026-02-01

### Added
- Initial `create-proposal`, `vote`, `get-proposal` functions
- Quadratic cost calculation logic (N² votes)
