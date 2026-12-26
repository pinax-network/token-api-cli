#!/usr/bin/env node

/**
 * @pinax/token-api CLI
 *
 * Command line interface for the Pinax Token API.
 *
 * Usage:
 *   @pinax/token-api evm tokens transfers --network mainnet --from 0x123 --limit 10
 *   @pinax/token-api svm tokens transfers --network solana --limit 10
 *   @pinax/token-api monitoring health
 */

import 'dotenv/config';
import { Command } from 'commander';
import { PinaxAPI } from '@pinax/api';
import { version, description } from './package.json' with { type: 'json' };

const program = new Command();

// Initialize client with environment variable support
const client = new PinaxAPI({
  apiToken: process.env.TOKENAPI_KEY,
  baseUrl: process.env.TOKEN_API_BASE_URL || undefined,
});

// Helper function to output JSON response
function outputJSON(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

// Helper function to handle errors
function handleError(error: unknown): void {
  if (error instanceof Error) {
    console.error(JSON.stringify({ error: error.message }, null, 2));
  } else {
    console.error(JSON.stringify({ error: String(error) }, null, 2));
  }
  process.exit(1);
}

// ============================================================================
// Main Program Setup
// ============================================================================
program
  .name('@pinax/token-api')
  .description(description)
  .version(version);

// ============================================================================
// EVM Commands
// ============================================================================
const evm = program
  .command('evm')
  .description('EVM (Ethereum Virtual Machine) operations');

// EVM Tokens subgroup
const evmTokens = evm
  .command('tokens')
  .description('Token operations on EVM networks');

evmTokens
  .command('transfers')
  .description('Get ERC-20 and native token transfers')
  .requiredOption(
    '--network <network>',
    'EVM network (mainnet, base, arbitrum-one, bsc, polygon, optimism, avalanche, unichain)',
  )
  .option('--transaction-id <id>', 'Filter by transaction ID')
  .option('--contract <address>', 'Filter by token contract address')
  .option('--from <address>', 'Filter by sender address')
  .option('--to <address>', 'Filter by recipient address')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getTransfers({
        network: options.network,
        transaction_id: options.transactionId,
        contract: options.contract,
        from_address: options.from,
        to_address: options.to,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmTokens
  .command('metadata')
  .description('Get token metadata')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--contract <address>', 'Token contract address')
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getTokenMetadata({
        network: options.network,
        contract: options.contract,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmTokens
  .command('balances')
  .description('Get token balances for a wallet address')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--contract <address>', 'Filter by token contract address')
  .option('--include-null-balances', 'Include zero balances')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getBalances({
        network: options.network,
        address: options.address,
        contract: options.contract,
        include_null_balances: options.includeNullBalances,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmTokens
  .command('holders')
  .description('Get token holders')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--contract <address>', 'Token contract address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getHolders({
        network: options.network,
        contract: options.contract,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmTokens
  .command('native-balances')
  .description('Get native token balances')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--address <address>', 'Wallet address')
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getNativeBalances({
        network: options.network,
        address: options.address,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmTokens
  .command('historical-balances')
  .description('Get historical token balance changes in OHLCV format')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--contract <address>', 'Filter by token contract address')
  .option('--interval <interval>', 'Time interval (1h, 4h, 1d, 1w)')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.tokens.getHistoricalBalances({
        network: options.network,
        address: options.address,
        contract: options.contract,
        interval: options.interval,
        start_time: options.startTime,
        end_time: options.endTime,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// EVM DEXs subgroup
const evmDexs = evm
  .command('dexs')
  .description('DEX operations on EVM networks');

evmDexs
  .command('swaps')
  .description('Get DEX swap transactions')
  .requiredOption('--network <network>', 'EVM network')
  .option('--transaction-id <id>', 'Filter by transaction ID')
  .option('--pool <address>', 'Filter by pool address')
  .option('--caller <address>', 'Filter by caller address')
  .option('--sender <address>', 'Filter by sender address')
  .option('--recipient <address>', 'Filter by recipient address')
  .option(
    '--protocol <protocol>',
    'Filter by DEX protocol (uniswap_v2, uniswap_v3)',
  )
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.dexs.getSwaps({
        network: options.network,
        transaction_id: options.transactionId,
        pool: options.pool,
        caller: options.caller,
        sender: options.sender,
        recipient: options.recipient,
        protocol: options.protocol,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmDexs
  .command('pools')
  .description('Get DEX liquidity pools')
  .requiredOption('--network <network>', 'EVM network')
  .option('--pool <address>', 'Filter by pool address')
  .option('--input-token <address>', 'Filter by input token address')
  .option('--output-token <address>', 'Filter by output token address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.dexs.getPools({
        network: options.network,
        pool: options.pool,
        input_token: options.inputToken,
        output_token: options.outputToken,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmDexs
  .command('list')
  .description('Get supported DEXs')
  .requiredOption('--network <network>', 'EVM network')
  .action(async (options) => {
    try {
      const result = await client.evm.dexs.getDexes({
        network: options.network,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmDexs
  .command('ohlc')
  .description('Get OHLCV price data for liquidity pools')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--pool <address>', 'Pool address')
  .option('--interval <interval>', 'Time interval (1h, 4h, 1d, 1w)')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.dexs.getPoolOHLC({
        network: options.network,
        pool: options.pool,
        interval: options.interval,
        start_time: options.startTime,
        end_time: options.endTime,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// EVM NFTs subgroup
const evmNfts = evm
  .command('nfts')
  .description('NFT operations on EVM networks');

evmNfts
  .command('collections')
  .description('Get NFT collection metadata and stats')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--contract <address>', 'NFT contract address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getCollections({
        network: options.network,
        contract: options.contract,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmNfts
  .command('holders')
  .description('Get NFT holders for a collection')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--contract <address>', 'NFT contract address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getHolders({
        network: options.network,
        contract: options.contract,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmNfts
  .command('items')
  .description('Get NFT items with metadata')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--contract <address>', 'NFT contract address')
  .option('--token-id <id>', 'Filter by token ID')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getItems({
        network: options.network,
        contract: options.contract,
        token_id: options.tokenId,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmNfts
  .command('ownerships')
  .description('Get NFT ownerships by wallet address')
  .requiredOption('--network <network>', 'EVM network')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--contract <address>', 'Filter by NFT contract address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getOwnerships({
        network: options.network,
        address: options.address,
        contract: options.contract,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmNfts
  .command('sales')
  .description('Get NFT sales data')
  .requiredOption('--network <network>', 'EVM network')
  .option('--contract <address>', 'Filter by NFT contract address')
  .option('--token-id <id>', 'Filter by token ID')
  .option('--from <address>', 'Filter by from address')
  .option('--to <address>', 'Filter by to address')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getSales({
        network: options.network,
        contract: options.contract,
        token_id: options.tokenId,
        from_address: options.from,
        to_address: options.to,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

evmNfts
  .command('transfers')
  .description('Get NFT transfers')
  .requiredOption('--network <network>', 'EVM network')
  .option('--transaction-id <id>', 'Filter by transaction ID')
  .option('--contract <address>', 'Filter by NFT contract address')
  .option('--token-id <id>', 'Filter by token ID')
  .option('--from <address>', 'Filter by sender address')
  .option('--to <address>', 'Filter by recipient address')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.evm.nfts.getTransfers({
        network: options.network,
        transaction_id: options.transactionId,
        contract: options.contract,
        token_id: options.tokenId,
        from_address: options.from,
        to_address: options.to,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// ============================================================================
// SVM Commands
// ============================================================================
const svm = program
  .command('svm')
  .description('SVM (Solana Virtual Machine) operations');

// SVM Tokens subgroup
const svmTokens = svm
  .command('tokens')
  .description('Token operations on SVM networks');

svmTokens
  .command('transfers')
  .description('Get SPL token transfers')
  .requiredOption('--network <network>', 'SVM network (solana)')
  .option('--signature <signature>', 'Filter by transaction signature')
  .option('--mint <address>', 'Filter by token mint address')
  .option('--source <address>', 'Filter by source token account')
  .option('--destination <address>', 'Filter by destination token account')
  .option('--authority <address>', 'Filter by transfer authority')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getTransfers({
        network: options.network,
        signature: options.signature,
        mint: options.mint,
        source: options.source,
        destination: options.destination,
        authority: options.authority,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmTokens
  .command('metadata')
  .description('Get token metadata')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--mint <address>', 'Token mint address')
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getTokenMetadata({
        network: options.network,
        mint: options.mint,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmTokens
  .command('balances')
  .description('Get token balances for a wallet address')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--owner <address>', 'Wallet owner address')
  .option('--mint <address>', 'Filter by token mint address')
  .option('--include-null-balances', 'Include zero balances')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getBalances({
        network: options.network,
        owner: options.owner,
        mint: options.mint,
        include_null_balances: options.includeNullBalances,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmTokens
  .command('native-balances')
  .description('Get native SOL balances')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--address <address>', 'Wallet address')
  .option('--include-null-balances', 'Include zero balances')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getNativeBalances({
        network: options.network,
        address: options.address,
        include_null_balances: options.includeNullBalances,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmTokens
  .command('holders')
  .description('Get token holders')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--mint <address>', 'Token mint address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getHolders({
        network: options.network,
        mint: options.mint,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmTokens
  .command('owner')
  .description('Get account owner lookup')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--account <address>', 'Account address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.tokens.getAccountOwner({
        network: options.network,
        account: options.account,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// SVM DEXs subgroup
const svmDexs = svm
  .command('dexs')
  .description('DEX operations on SVM networks');

svmDexs
  .command('swaps')
  .description('Get DEX swap transactions')
  .requiredOption('--network <network>', 'SVM network')
  .option('--signature <signature>', 'Filter by transaction signature')
  .option('--amm <address>', 'Filter by AMM address')
  .option('--amm-pool <address>', 'Filter by AMM pool address')
  .option('--user <address>', 'Filter by user address')
  .option('--input-mint <address>', 'Filter by input mint address')
  .option('--output-mint <address>', 'Filter by output mint address')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--start-block <block>', 'Start block number', parseInt)
  .option('--end-block <block>', 'End block number', parseInt)
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.dexs.getSwaps({
        network: options.network,
        signature: options.signature,
        amm: options.amm,
        amm_pool: options.ammPool,
        user: options.user,
        input_mint: options.inputMint,
        output_mint: options.outputMint,
        start_time: options.startTime,
        end_time: options.endTime,
        start_block: options.startBlock,
        end_block: options.endBlock,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmDexs
  .command('pools')
  .description('Get DEX liquidity pools')
  .requiredOption('--network <network>', 'SVM network')
  .option('--amm-pool <address>', 'Filter by AMM pool address')
  .option('--mint <address>', 'Filter by token mint address')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.dexs.getPools({
        network: options.network,
        amm_pool: options.ammPool,
        mint: options.mint,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmDexs
  .command('list')
  .description('Get supported DEXs')
  .requiredOption('--network <network>', 'SVM network')
  .action(async (options) => {
    try {
      const result = await client.svm.dexs.getDexes({
        network: options.network,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

svmDexs
  .command('ohlc')
  .description('Get OHLCV price data for liquidity pools')
  .requiredOption('--network <network>', 'SVM network')
  .requiredOption('--amm-pool <address>', 'AMM pool address')
  .option('--interval <interval>', 'Time interval (1h, 4h, 1d, 1w)')
  .option('--start-time <time>', 'Start time (ISO 8601)')
  .option('--end-time <time>', 'End time (ISO 8601)')
  .option('--page <number>', 'Page number', parseInt)
  .option('--limit <number>', 'Results per page', parseInt)
  .action(async (options) => {
    try {
      const result = await client.svm.dexs.getPoolOHLC({
        network: options.network,
        amm_pool: options.ammPool,
        interval: options.interval,
        start_time: options.startTime,
        end_time: options.endTime,
        page: options.page,
        limit: options.limit,
      });
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// ============================================================================
// Monitoring Commands
// ============================================================================
const monitoring = program
  .command('monitoring')
  .description('API monitoring and status');

monitoring
  .command('health')
  .description('Check API health status')
  .action(async () => {
    try {
      const result = await client.getHealth();
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

monitoring
  .command('version')
  .description('Get API version information')
  .action(async () => {
    try {
      const result = await client.getVersion();
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

monitoring
  .command('networks')
  .description('Get list of supported networks')
  .action(async () => {
    try {
      const result = await client.getNetworks();
      outputJSON(result);
    } catch (error) {
      handleError(error);
    }
  });

// ============================================================================
// Parse CLI arguments
// ============================================================================
program.parse(process.argv);
