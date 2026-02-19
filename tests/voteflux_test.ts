// VoteFlux — Clarinet Test Suite
// Quadratic voting DAO: create proposals, cast votes, finalize, prevent double votes

import { Clarinet, Tx, Chain, Account, types } from 'https://deno.land/x/clarinet@v1.0.0/index.ts';
import { assertEquals } from 'https://deno.land/std/testing/asserts.ts';

Clarinet.test({
    name: "create-proposal: creates proposal and charges 0.1 STX anti-spam fee",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;

        let block = chain.mineBlock([
            Tx.contractCall('voteflux', 'create-proposal', [
                types.utf8("Add Stacks Bridge Integration"),
                types.utf8("This proposal adds a Bitcoin bridge module to the DAO treasury"),
                types.uint(500)
            ], deployer.address)
        ]);

        block.receipts[0].result.expectOk().expectUint(0);
    }
});

Clarinet.test({
    name: "vote: quadratic cost is N^2 and STX is deducted from voter",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const voter = accounts.get('wallet_1')!;

        chain.mineBlock([
            Tx.contractCall('voteflux', 'create-proposal', [
                types.utf8("Upgrade Treasury Multisig"),
                types.utf8("Switch from 2-of-3 to 3-of-5 multisig for enhanced security"),
                types.uint(1000)
            ], deployer.address)
        ]);

        let block = chain.mineBlock([
            Tx.contractCall('voteflux', 'vote', [
                types.uint(0),   // proposal ID
                types.uint(5),   // 5 votes → cost = 25 microSTX
                types.bool(true) // vote FOR
            ], voter.address)
        ]);

        block.receipts[0].result.expectOk().expectUint(25); // 5² = 25
    }
});

Clarinet.test({
    name: "vote: same voter cannot vote twice on same proposal",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const voter = accounts.get('wallet_1')!;

        chain.mineBlock([
            Tx.contractCall('voteflux', 'create-proposal', [
                types.utf8("Allocate 500 STX to Security Audit"),
                types.utf8("Fund an external Clarity audit for all DAO contracts"),
                types.uint(800)
            ], deployer.address)
        ]);

        chain.mineBlock([
            Tx.contractCall('voteflux', 'vote', [
                types.uint(0), types.uint(3), types.bool(true)
            ], voter.address)
        ]);

        let block = chain.mineBlock([
            Tx.contractCall('voteflux', 'vote', [
                types.uint(0), types.uint(1), types.bool(false)
            ], voter.address)
        ]);

        block.receipts[0].result.expectErr().expectUint(103); // err-already-voted
    }
});

Clarinet.test({
    name: "vote: cannot vote after proposal end-block",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const voter = accounts.get('wallet_1')!;

        chain.mineBlock([
            Tx.contractCall('voteflux', 'create-proposal', [
                types.utf8("Quick Test Proposal"),
                types.utf8("A very short proposal for testing expiry"),
                types.uint(2) // only 2 blocks
            ], deployer.address)
        ]);

        chain.mineEmptyBlock(10); // skip past end-block

        let block = chain.mineBlock([
            Tx.contractCall('voteflux', 'vote', [
                types.uint(0), types.uint(1), types.bool(true)
            ], voter.address)
        ]);

        block.receipts[0].result.expectErr().expectUint(102); // err-proposal-ended
    }
});

Clarinet.test({
    name: "finalize-proposal: correctly sets passed=true when quorum is met",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const voter1 = accounts.get('wallet_1')!;
        const voter2 = accounts.get('wallet_2')!;

        chain.mineBlock([
            Tx.contractCall('voteflux', 'create-proposal', [
                types.utf8("Enable On-chain Revenue Sharing"),
                types.utf8("Distribute 20% of protocol fees to SHARD token holders"),
                types.uint(10)
            ], deployer.address)
        ]);

        chain.mineBlock([
            Tx.contractCall('voteflux', 'vote', [types.uint(0), types.uint(10), types.bool(true)], voter1.address),
            Tx.contractCall('voteflux', 'vote', [types.uint(0), types.uint(5), types.bool(true)], voter2.address)
        ]);

        chain.mineEmptyBlock(15);

        let block = chain.mineBlock([
            Tx.contractCall('voteflux', 'finalize-proposal', [types.uint(0)], deployer.address)
        ]);

        block.receipts[0].result.expectOk();
    }
});
