// src/lib/agentkit.js
import { createSmartAccountClient } from "@0xgasless/smart-account";
import { createWalletClient, custom, encodeFunctionData, parseAbi, parseUnits } from "viem";
import { avalancheFuji } from "viem/chains";

// USDC contract address on Avalanche Fuji testnet
const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65";

// Contract ABI for USDC escrow functions
const ESCROW_ABI = parseAbi([
  "function fundWithToken(uint256 taskId, address worker, address token, uint256 amount)",
  "function release(uint256 taskId)",
  "function cancel(uint256 taskId)",
  "function getEscrow(uint256 taskId) view returns (address poster, address worker, address token, uint256 amount, bool funded, bool released, bool cancelled)"
]);

// USDC Token ABI
const USDC_ABI = parseAbi([
  "function balanceOf(address owner) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)"
]);

// Configuration
const CHAIN_ID = 43113; // Avalanche Fuji
const RPC_URL = "https://api.avax-test.network/ext/bc/C/rpc";

/**
 * Initialize 0xGasless Smart Account Client
 * Note: Using user funds for gas since paymaster is not available on Fuji
 */
export async function initSmartAccount() {
  if (!window.ethereum) {
    throw new Error("Wallet not found. Please install MetaMask or another Web3 wallet.");
  }

  // Create wallet client from window.ethereum
  const walletClient = createWalletClient({
    chain: avalancheFuji,
    transport: custom(window.ethereum)
  });

  // Get the connected account
  const [account] = await walletClient.getAddresses();
  if (!account) {
    throw new Error("No wallet account connected. Please connect your wallet first.");
  }

  // Create smart account client (user-funded for Fuji testnet)
  const smartAccountClient = await createSmartAccountClient({
    signer: walletClient,
    bundlerUrl: `https://bundler.0xgasless.com/${CHAIN_ID}`, // This may not be available for Fuji
    paymasterUrl: null, // No paymaster support on Fuji
    chain: avalancheFuji,
  });

  return {
    smartAccountClient,
    walletClient,
    account,
    smartAccountAddress: await smartAccountClient.getAddress()
  };
}

/**
 * Fund an escrow with USDC (gasless transaction)
 * @param {Object} smartAccountClient - The smart account client
 * @param {string} contractAddress - The escrow contract address
 * @param {number} taskId - The task ID
 * @param {string} workerAddress - The worker's wallet address
 * @param {string} amountInUSDC - Amount in USDC (e.g., "50")
 */
export async function fundEscrowGasless(smartAccountClient, contractAddress, taskId, workerAddress, amountInUSDC) {
  try {
    // First, approve USDC spending
    const amountInWei = parseUnits(amountInUSDC, 6); // USDC has 6 decimals
    
    const approveData = encodeFunctionData({
      abi: USDC_ABI,
      functionName: "approve",
      args: [contractAddress, amountInWei],
    });

    // Send approve transaction
    const approveResponse = await smartAccountClient.sendTransaction({
      to: USDC_ADDRESS,
      data: approveData,
    });
    
    await approveResponse.wait(); // Wait for approval to complete

    // Then fund the escrow
    const fundData = encodeFunctionData({
      abi: ESCROW_ABI,
      functionName: "fundWithToken",
      args: [BigInt(taskId), workerAddress, USDC_ADDRESS, amountInWei],
    });

    const userOpResponse = await smartAccountClient.sendTransaction({
      to: contractAddress,
      data: fundData,
    });

    // Wait for transaction hash
    const transactionHash = await userOpResponse.waitForTxHash();
    
    // Wait for receipt
    const receipt = await userOpResponse.wait();

    return {
      success: true,
      transactionHash,
      receipt,
      userOpHash: userOpResponse.userOpHash,
    };
  } catch (error) {
    console.error("Error funding escrow:", error);
    return {
      success: false,
      error: error.message || "Failed to fund escrow",
    };
  }
}

/**
 * Release escrow funds to worker (gasless transaction)
 * @param {Object} smartAccountClient - The smart account client
 * @param {string} contractAddress - The escrow contract address
 * @param {number} taskId - The task ID
 */
export async function releaseEscrowGasless(smartAccountClient, contractAddress, taskId) {
  try {
    const data = encodeFunctionData({
      abi: ESCROW_ABI,
      functionName: "release",
      args: [BigInt(taskId)],
    });

    const userOpResponse = await smartAccountClient.sendTransaction({
      to: contractAddress,
      data,
    });

    const transactionHash = await userOpResponse.waitForTxHash();
    const receipt = await userOpResponse.wait();

    return {
      success: true,
      transactionHash,
      receipt,
      userOpHash: userOpResponse.userOpHash,
    };
  } catch (error) {
    console.error("Error releasing escrow:", error);
    return {
      success: false,
      error: error.message || "Failed to release escrow",
    };
  }
}

/**
 * Cancel escrow and refund poster (gasless transaction)
 * @param {Object} smartAccountClient - The smart account client
 * @param {string} contractAddress - The escrow contract address
 * @param {number} taskId - The task ID
 */
export async function cancelEscrowGasless(smartAccountClient, contractAddress, taskId) {
  try {
    const data = encodeFunctionData({
      abi: ESCROW_ABI,
      functionName: "cancel",
      args: [BigInt(taskId)],
    });

    const userOpResponse = await smartAccountClient.sendTransaction({
      to: contractAddress,
      data,
    });

    const transactionHash = await userOpResponse.waitForTxHash();
    const receipt = await userOpResponse.wait();

    return {
      success: true,
      transactionHash,
      receipt,
      userOpHash: userOpResponse.userOpHash,
    };
  } catch (error) {
    console.error("Error canceling escrow:", error);
    return {
      success: false,
      error: error.message || "Failed to cancel escrow",
    };
  }
}

/**
 * Check transaction status by UserOp hash
 * @param {Object} smartAccountClient - The smart account client
 * @param {string} userOpHash - The UserOperation hash
 */
export async function checkTransactionStatus(smartAccountClient, userOpHash) {
  try {
    // This would typically query the bundler for UserOp status
    // For now, we'll return a basic implementation
    return {
      status: "pending", // or "confirmed", "failed"
      userOpHash,
      transactionHash: null,
    };
  } catch (error) {
    console.error("Error checking transaction status:", error);
    return {
      status: "error",
      error: error.message,
    };
  }
}

/**
 * Fallback to regular wallet transactions if smart account fails
 * This ensures the app works even without 0xGasless infrastructure
 */
export async function fundEscrowFallback(contractAddress, taskId, workerAddress, amountInUSDC) {
  if (!window.ethereum) {
    throw new Error("Wallet not found");
  }

  const { ethers } = await import("ethers");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  // First approve USDC
  const usdcContract = new ethers.Contract(USDC_ADDRESS, [
    "function approve(address spender, uint256 amount) returns (bool)"
  ], signer);
  
  const amountInWei = ethers.parseUnits(amountInUSDC, 6);
  const approveTx = await usdcContract.approve(contractAddress, amountInWei);
  await approveTx.wait();
  
  // Then fund escrow
  const contract = new ethers.Contract(contractAddress, [
    "function fundWithToken(uint256 taskId, address worker, address token, uint256 amount)"
  ], signer);

  const tx = await contract.fundWithToken(taskId, workerAddress, USDC_ADDRESS, amountInWei);
  const receipt = await tx.wait();

  return {
    success: true,
    transactionHash: receipt.hash,
    receipt,
  };
}

export async function releaseEscrowFallback(contractAddress, taskId) {
  if (!window.ethereum) {
    throw new Error("Wallet not found");
  }

  const { ethers } = await import("ethers");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  const contract = new ethers.Contract(contractAddress, [
    "function release(uint256 taskId)"
  ], signer);

  const tx = await contract.release(taskId);
  const receipt = await tx.wait();

  return {
    success: true,
    transactionHash: receipt.hash,
    receipt,
  };
}

export async function cancelEscrowFallback(contractAddress, taskId) {
  if (!window.ethereum) {
    throw new Error("Wallet not found");
  }

  const { ethers } = await import("ethers");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  const contract = new ethers.Contract(contractAddress, [
    "function cancel(uint256 taskId)"
  ], signer);

  const tx = await contract.cancel(taskId);
  const receipt = await tx.wait();

  return {
    success: true,
    transactionHash: receipt.hash,
    receipt,
  };
}
