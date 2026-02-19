// VoteFlux — TypeScript SDK for Quadratic Voting DAO

import { StacksMainnet, StacksTestnet } from '@stacks/network';
import {
    makeContractCall,
    broadcastTransaction,
    callReadOnlyFunction,
    uintCV,
    boolCV,
    stringUtf8CV,
    standardPrincipalCV,
    AnchorMode,
    PostConditionMode,
    cvToJSON
} from '@stacks/transactions';

export interface VoteFluxConfig {
    contractAddress: string;
    contractName: string;
    network: 'mainnet' | 'testnet';
}

export class VoteFluxSDK {
    private config: VoteFluxConfig;
    private network: StacksMainnet | StacksTestnet;

    constructor(config: VoteFluxConfig) {
        this.config = config;
        this.network = config.network === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
    }

    /** Calculate how much STX a voter must spend for N votes (quadratic cost = N²). */
    calculateCost(voteCount: number): number {
        return voteCount * voteCount;
    }

    /** Create a governance proposal. Requires 0.1 STX anti-spam fee. */
    async createProposal(title: string, description: string, durationBlocks: number, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'create-proposal',
            functionArgs: [
                stringUtf8CV(title),
                stringUtf8CV(description),
                uintCV(durationBlocks)
            ],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /** Cast votes on a proposal. Cost = voteCount². Support = true means FOR, false = AGAINST. */
    async vote(proposalId: number, voteCount: number, support: boolean, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'vote',
            functionArgs: [
                uintCV(proposalId),
                uintCV(voteCount),
                boolCV(support)
            ],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /** Finalize a proposal after voting ends. Sets passed/failed state. */
    async finalizeProposal(proposalId: number, senderKey: string): Promise<string> {
        const tx = await makeContractCall({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'finalize-proposal',
            functionArgs: [uintCV(proposalId)],
            senderKey,
            network: this.network,
            anchorMode: AnchorMode.Any,
            postConditionMode: PostConditionMode.Allow,
        });
        const result = await broadcastTransaction(tx, this.network);
        return result.txid;
    }

    /** Get full proposal data. */
    async getProposal(proposalId: number): Promise<any> {
        const result = await callReadOnlyFunction({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'get-proposal',
            functionArgs: [uintCV(proposalId)],
            network: this.network,
            senderAddress: this.config.contractAddress,
        });
        return cvToJSON(result);
    }

    /** Check if a proposal has passed quorum. */
    async isProposalPassed(proposalId: number): Promise<boolean> {
        const result = await callReadOnlyFunction({
            contractAddress: this.config.contractAddress,
            contractName: this.config.contractName,
            functionName: 'is-proposal-passed',
            functionArgs: [uintCV(proposalId)],
            network: this.network,
            senderAddress: this.config.contractAddress,
        });
        const json = cvToJSON(result);
        return json.value.value === true;
    }
}
