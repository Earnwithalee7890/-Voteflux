
// Voteflux Sandbox Simulation
// Run this with `ts-node sandbox-simulation.ts` to simulate chain interaction

import { GovernanceClient } from './src/governance';

async function runSandbox() {
    console.log("Welcome to Voteflux Sandbox Protocol 🗳️");
    console.log("---------------------------------------");

    const client = new GovernanceClient();

    // 1. Simulate Proposal Creation
    console.log("\n[1] Creating Proposal: 'Increase Stacking Rewards'");
    client.proposals.set(1, {
        id: 1,
        title: "Increase Stacking Rewards",
        votesFor: 0,
        votesAgainst: 0,
        endBlock: 14400
    });
    console.log("Proposal #1 Created.");

    // 2. Simulate User Interaction
    const voteCount = 5;
    const cost = client.calculateCost(voteCount);

    console.log(`\n[2] User voting with ${voteCount} votes...`);
    console.log(`    Quadratic Cost Formula: votes^2`);
    console.log(`    Token Cost: ${cost}`);

    await client.submitVote(1, voteCount, true);

    console.log("\n[3] Verifying State...");
    const proposal = await client.getProposal(1);
    console.log("Current State:", proposal);
}

runSandbox();
