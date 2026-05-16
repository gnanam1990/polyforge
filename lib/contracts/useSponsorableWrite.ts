"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  useAccount,
  useChainId,
  useWriteContract,
  useWaitForTransactionReceipt,
  useSendCalls,
  useCallsStatus,
  useCapabilities,
} from "wagmi";
import { encodeFunctionData, type Abi } from "viem";
import {
  PAYMASTER_URL,
  SPONSORED_LIMIT,
  getSponsoredCount,
  incrementSponsoredCount,
  subscribeSponsoredCount,
} from "@/lib/paymaster";

export interface SponsorabilityState {
  /** Wallet advertises EIP-5792 paymasterService capability AND PAYMASTER_URL is set. */
  paymasterSupported: boolean;
  /** Sponsored transactions still available for this wallet (0..SPONSORED_LIMIT). */
  remaining: number;
  /** The next call will go through the paymaster (supported AND remaining > 0). */
  willSponsor: boolean;
}

function readCount(address: string | undefined): number {
  if (!address) return 0;
  return getSponsoredCount(address);
}

export function useSponsorability(): SponsorabilityState {
  const { address } = useAccount();
  const chainId = useChainId();
  const { data: capabilities } = useCapabilities({
    query: { enabled: !!address },
  });

  const count = useSyncExternalStore(
    (notify) => subscribeSponsoredCount(address, notify),
    () => readCount(address),
    () => 0,
  );

  const chainCaps = capabilities as
    | Record<number, { paymasterService?: { supported?: boolean } }>
    | undefined;
  const paymasterAdvertised =
    !!chainCaps?.[chainId]?.paymasterService?.supported;
  const paymasterSupported = paymasterAdvertised && !!PAYMASTER_URL;
  const remaining = Math.max(0, SPONSORED_LIMIT - count);
  const willSponsor = paymasterSupported && remaining > 0;

  return { paymasterSupported, remaining, willSponsor };
}

export interface SponsorableCall {
  address: `0x${string}`;
  abi: Abi;
  functionName: string;
  args?: readonly unknown[];
}

export function useSponsorableWrite() {
  const { address } = useAccount();
  const sponsorability = useSponsorability();

  const sendCalls = useSendCalls();
  const writeContract = useWriteContract();

  const [activeMode, setActiveMode] = useState<"sponsored" | "normal" | null>(
    null,
  );
  const countedCallsRef = useRef<string | undefined>(undefined);

  const callsId = sendCalls.data?.id;
  const callsStatus = useCallsStatus({
    id: (callsId ?? "") as string,
    query: {
      enabled: !!callsId,
      refetchInterval: 1500,
    },
  });

  const receipt = useWaitForTransactionReceipt({ hash: writeContract.data });

  const isSponsored = activeMode === "sponsored";

  const sponsoredReceipt = (callsStatus.data as
    | { receipts?: ReadonlyArray<{ transactionHash: `0x${string}`; logs: ReadonlyArray<{ address: `0x${string}`; data: `0x${string}`; topics: readonly `0x${string}`[] }> }> }
    | undefined)?.receipts?.[0];
  const sponsoredStatus = (callsStatus.data as { status?: string } | undefined)
    ?.status;

  const hash = isSponsored
    ? sponsoredReceipt?.transactionHash
    : writeContract.data;

  const isPending = isSponsored ? sendCalls.isPending : writeContract.isPending;

  const isConfirming = isSponsored
    ? !!callsId && (sponsoredStatus === "PENDING" || sponsoredStatus === undefined)
    : receipt.isLoading;

  const isSuccess = isSponsored
    ? sponsoredStatus === "CONFIRMED"
    : receipt.isSuccess;

  const error = isSponsored
    ? sendCalls.error ?? callsStatus.error ?? null
    : writeContract.error ?? receipt.error ?? null;

  const decodableReceipt = isSponsored ? sponsoredReceipt : receipt.data;

  useEffect(() => {
    if (!isSponsored || !isSuccess || !address || !callsId) return;
    if (countedCallsRef.current === callsId) return;
    incrementSponsoredCount(address);
    countedCallsRef.current = callsId;
  }, [isSponsored, isSuccess, address, callsId]);

  function execute(call: SponsorableCall) {
    countedCallsRef.current = undefined;
    sendCalls.reset();
    writeContract.reset();

    if (sponsorability.willSponsor && PAYMASTER_URL) {
      setActiveMode("sponsored");
      const data = encodeFunctionData({
        abi: call.abi,
        functionName: call.functionName as never,
        args: (call.args ?? []) as never,
      });
      sendCalls.sendCalls({
        calls: [{ to: call.address, data }],
        capabilities: { paymasterService: { url: PAYMASTER_URL } },
      });
    } else {
      setActiveMode("normal");
      writeContract.writeContract({
        address: call.address,
        abi: call.abi,
        functionName: call.functionName,
        args: call.args,
      } as Parameters<typeof writeContract.writeContract>[0]);
    }
  }

  function reset() {
    setActiveMode(null);
    countedCallsRef.current = undefined;
    sendCalls.reset();
    writeContract.reset();
  }

  return {
    execute,
    reset,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    isSponsored,
    receipt: decodableReceipt,
    sponsorability,
  };
}
