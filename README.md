# Voteflux 🗳️

**Voteflux** is a DAO governance protocol implementing **Quadratic Voting** on Stacks. It ensures fair decision-making by making votes cost exponentially more, preventing whales from dominating proposals.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Language](https://img.shields.io/badge/language-TypeScript%20%7C%20Clarity-blue)

## Features

- **Quadratic Voting**: Cost = Votes², protecting minority interests.
- **Proposal Lifecycle**: Create, vote, and execute proposals on-chain.
- **TypeScript SDK**: Includes a `GovernanceClient` for easy frontend integration.
- **Sandbox Mode**: Simulation scripts for testing governance flows.

## Project Structure

- `contracts/voteflux.clar`: Core quadratic voting logic.
- `src/governance.ts`: TypeScript SDK for interacting with the contract.
- `sandbox-simulation.ts`: A script to simulate voting scenarios locally.

## Logic Overview

```clarity
(define-public (vote (proposal-id uint) (vote-count uint))
    (let ((cost (* vote-count vote-count)))
        ;; Transfer 'cost' tokens from sender
        (ok cost)
    )
)
```

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Sandbox Simulation**
   ```bash
   npx ts-node sandbox-simulation.ts
   ```

3. **Run Contract Tests**
   ```bash
   clarinet test
   ```

## License
MIT
