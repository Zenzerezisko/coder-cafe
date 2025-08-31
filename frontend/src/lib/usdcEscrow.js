// src/lib/usdcEscrow.js
import { ethers } from "ethers";

// USDC contract address on Avalanche Fuji testnet
export const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65"; // Fuji USDC

// Escrow contract address
export const ESCROW_ADDRESS =
  import.meta.env.VITE_ESCROW_ADDRESS || import.meta.env.VITE_CONTRACT_ADDRESS;

/** Expected network (Avalanche Fuji = 43113) */
const EXPECTED_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 43113);
const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc';

// USDC Token ABI (ERC20)
const USDC_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
];

// Escrow contract ABI (updated for USDC)
const ESCROW_ABI = [
  "function fundWithToken(uint256 taskId, address worker_, address token, uint256 amount)",
  "function release(uint256 taskId)",
  "function cancel(uint256 taskId)",
  "function getEscrow(uint256 taskId) view returns (address poster, address worker, uint256 amount, bool funded, bool released, bool cancelled)",
  "function escrows(uint256 taskId) view returns (address poster, address worker, uint256 amount, bool funded, bool released, bool cancelled)",
  "event Funded(uint256 indexed taskId, address indexed poster, address indexed worker, uint256 amount)",
  "event Released(uint256 indexed taskId, address indexed poster, address indexed worker, uint256 amount)",
];

// Helper functions
function requireWindowEth() {
  if (!window.ethereum) throw new Error("Wallet not found (window.ethereum).");
}

async function getProvider() {
  requireWindowEth();
  return new ethers.BrowserProvider(window.ethereum);
}

async function getSigner() {
  const p = await getProvider();
  return p.getSigner();
}

// Ensure wallet is on the expected chain
async function ensureExpectedNetwork(provider) {
  if (!EXPECTED_CHAIN_ID) return;
  const net = await provider.getNetwork();
  if (Number(net.chainId) === EXPECTED_CHAIN_ID) return;

  const hexChainId = "0x" + EXPECTED_CHAIN_ID.toString(16);
  try {
    await provider.send("wallet_switchEthereumChain", [{ chainId: hexChainId }]);
  } catch (e) {
    if (e?.code === 4902) {
      if (!RPC_URL) {
        throw new Error(`Wrong network. chainId=${Number(net.chainId)}, expected ${EXPECTED_CHAIN_ID}. Please switch in your wallet.`);
      }
      await provider.send("wallet_addEthereumChain", [{
        chainId: hexChainId,
        chainName: `Avalanche ${EXPECTED_CHAIN_ID === 43113 ? "Fuji Testnet" : "Network"}`,
        rpcUrls: [RPC_URL],
        nativeCurrency: { name: "AVAX", symbol: "AVAX", decimals: 18 },
        blockExplorerUrls: ["https://testnet.snowtrace.io/"],
      }]);
      await provider.send("wallet_switchEthereumChain", [{ chainId: hexChainId }]);
    } else {
      throw e;
    }
  }
}

async function assertContractAndNetwork(provider) {
  if (!ESCROW_ADDRESS) throw new Error("ESCROW_ADDRESS not set.");
  await ensureExpectedNetwork(provider);
  const net = await provider.getNetwork();
  const code = await provider.getCode(ESCROW_ADDRESS);
  if (!code || code === "0x") {
    throw new Error(`No contract code at ${ESCROW_ADDRESS} on chainId=${Number(net.chainId)}.`);
  }
}

function parseRewardUSDC(reward) {
  const s = String(reward ?? "0").trim();
  if (!s || Number(s) <= 0) throw new Error("Reward must be > 0.");
  // USDC has 6 decimals
  return ethers.parseUnits(s, 6);
}

function normalizeEntry(e) {
  return {
    poster: (e.poster ?? e[0] ?? "").toLowerCase?.() || "",
    worker: (e.worker ?? e[1] ?? "").toLowerCase?.() || "",
    amountWei: typeof e.amount === "bigint" ? e.amount : BigInt(e[2] || 0),
    fundedFlag: Boolean(e.funded ?? e[3]),
    released: Boolean(e.released ?? e[4]),
    cancelled: Boolean(e.cancelled ?? e[5]),
  };
}

// Read functions
export async function readEscrow(taskId) {
  const provider = await getProvider();
  await assertContractAndNetwork(provider);

  const c = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, await getSigner());
  try { return normalizeEntry(await c.getEscrow(taskId)); } catch {}
  try { return normalizeEntry(await c.escrows(taskId)); } catch {}
  throw new Error(`Cannot read escrow for task ${taskId}.`);
}

export async function isTaskFunded(task) {
  const e = await readEscrow(task.id);
  const needed = parseRewardUSDC(task.reward);
  return e.amountWei >= needed && !e.released && !e.cancelled;
}

// Get USDC balance
export async function getUSDCBalance(address) {
  const provider = await getProvider();
  await assertContractAndNetwork(provider);
  
  const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, provider);
  const balance = await usdcContract.balanceOf(address);
  return ethers.formatUnits(balance, 6); // USDC has 6 decimals
}

// Check USDC allowance
export async function getUSDCAllowance(owner, spender) {
  const provider = await getProvider();
  const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, provider);
  const allowance = await usdcContract.allowance(owner, spender);
  return ethers.formatUnits(allowance, 6);
}

// Approve USDC spending
export async function approveUSDC(spender, amount) {
  const provider = await getProvider();
  await assertContractAndNetwork(provider);
  
  const signer = await getSigner();
  const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, signer);
  const amountWei = parseRewardUSDC(amount);
  
  const tx = await usdcContract.approve(spender, amountWei);
  const receipt = await tx.wait();
  return receipt;
}

// Fund escrow with USDC
export async function fundEscrowUSDC(task) {
  if (!task?.worker_wallet) throw new Error("Assign a worker first, then fund.");
  
  const provider = await getProvider();
  await assertContractAndNetwork(provider);
  
  const signer = await getSigner();
  const signerAddress = await signer.getAddress();
  
  // Parse reward amount
  const amount = parseRewardUSDC(task.reward);
  
  // Check USDC balance
  const balance = await getUSDCBalance(signerAddress);
  const balanceWei = parseRewardUSDC(balance);
  if (balanceWei < amount) {
    throw new Error(`Insufficient USDC balance. Need ${task.reward} USDC, have ${balance} USDC`);
  }
  
  // Check allowance
  const allowance = await getUSDCAllowance(signerAddress, ESCROW_ADDRESS);
  const allowanceWei = parseRewardUSDC(allowance);
  
  // Approve if needed
  if (allowanceWei < amount) {
    console.log("Approving USDC spending...");
    await approveUSDC(ESCROW_ADDRESS, task.reward);
  }
  
  // Fund the escrow
  const escrowContract = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, signer);
  const tx = await escrowContract.fundWithToken(task.id, task.worker_wallet, USDC_ADDRESS, amount);
  const receipt = await tx.wait();
  
  return receipt;
}

// Release escrow (same as before, but for USDC)
export async function releaseEscrowUSDC(taskId) {
  const provider = await getProvider();
  await assertContractAndNetwork(provider);

  const c = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, await getSigner());
  const tx = await c.release(taskId);
  const receipt = await tx.wait();
  return receipt;
}

// Cancel escrow (same as before, but for USDC)
export async function cancelEscrowUSDC(taskId) {
  const provider = await getProvider();
  await assertContractAndNetwork(provider);

  const c = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, await getSigner());
  const tx = await c.cancel(taskId);
  const receipt = await tx.wait();
  return receipt;
}

// Fallback functions for direct wallet interaction
export async function fundEscrow(task) {
  // For now, use the USDC version
  return await fundEscrowUSDC(task);
}

export async function releaseEscrow(taskId) {
  return await releaseEscrowUSDC(taskId);
}

export async function cancelEscrow(taskId) {
  return await cancelEscrowUSDC(taskId);
}
