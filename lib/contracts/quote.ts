// Pure CPMM quote math. Mirrors PolyMarket.buy() exactly.
//
// Unit convention: reserves are stored in USDC raw units (6 decimals).
// sharesOut is returned in the same raw-integer scale as collateralIn —
// 1 share raw-unit = 1 USDC raw-unit on resolution payout. The OutcomeToken
// ERC-20 reports 18 decimals but the contract mints shares = collateral
// raw units, so "shares" and "USDC" share the same magnitude.
//
// Sanity: reserveYes=5_000_000, reserveNo=5_000_000, collateralIn=1_000_000
// (1 USDC), yesSide=true →
//   lpFee=20_000, creatorFee=10_000, protocolFee=5_000
//   amountForSwap=965_000, amountForReserve=985_000
//   newReserveYes = 25e12 / 5_965_000 = 4_191_115
//   sharesOut     = 808_885 (≈ $0.8089 max payout)
//   newReserveNo  = 5_985_000
//   newYesPrice   ≈ 0.5881e18 (~58.8¢)

export const LP_FEE_BPS = 200n;
export const CREATOR_FEE_BPS = 100n;
export const PROTOCOL_FEE_BPS = 50n;
export const BPS_DENOM = 10_000n;
export const ONE_E18 = 1_000_000_000_000_000_000n;

export interface QuoteBuyParams {
  yesSide: boolean;
  collateralIn: bigint;
  reserveYes: bigint;
  reserveNo: bigint;
}

export interface QuoteBuyResult {
  sharesOut: bigint;
  amountForSwap: bigint;
  amountForReserve: bigint;
  creatorFee: bigint;
  protocolFee: bigint;
  lpFee: bigint;
  newReserveYes: bigint;
  newReserveNo: bigint;
  newYesPrice: bigint;
  priceImpactBps: bigint;
  avgPrice: bigint;
  maxPayout: bigint;
}

function absBig(x: bigint): bigint {
  return x < 0n ? -x : x;
}

export function quoteBuy(params: QuoteBuyParams): QuoteBuyResult {
  const { yesSide, collateralIn, reserveYes, reserveNo } = params;

  const lpFee = (collateralIn * LP_FEE_BPS) / BPS_DENOM;
  const creatorFee = (collateralIn * CREATOR_FEE_BPS) / BPS_DENOM;
  const protocolFee = (collateralIn * PROTOCOL_FEE_BPS) / BPS_DENOM;
  const amountForSwap = collateralIn - lpFee - creatorFee - protocolFee;
  const amountForReserve = collateralIn - creatorFee - protocolFee;

  const reserveOut = yesSide ? reserveYes : reserveNo;
  const reserveIn = yesSide ? reserveNo : reserveYes;

  let sharesOut = 0n;
  let newReserveYes = reserveYes;
  let newReserveNo = reserveNo;

  if (reserveIn + amountForSwap > 0n && reserveOut > 0n) {
    const newReserveOut = (reserveIn * reserveOut) / (reserveIn + amountForSwap);
    sharesOut = reserveOut - newReserveOut;
    const newReserveInFinal = reserveIn + amountForReserve;
    if (yesSide) {
      newReserveYes = newReserveOut;
      newReserveNo = newReserveInFinal;
    } else {
      newReserveNo = newReserveOut;
      newReserveYes = newReserveInFinal;
    }
  }

  const currentSum = reserveYes + reserveNo;
  const newSum = newReserveYes + newReserveNo;
  const currentYesPrice =
    currentSum > 0n ? (reserveNo * ONE_E18) / currentSum : ONE_E18 / 2n;
  const newYesPrice =
    newSum > 0n ? (newReserveNo * ONE_E18) / newSum : currentYesPrice;

  const priceImpactBps =
    (absBig(newYesPrice - currentYesPrice) * BPS_DENOM) / ONE_E18;

  const avgPrice =
    sharesOut > 0n ? (collateralIn * ONE_E18) / sharesOut : 0n;

  return {
    sharesOut,
    amountForSwap,
    amountForReserve,
    creatorFee,
    protocolFee,
    lpFee,
    newReserveYes,
    newReserveNo,
    newYesPrice,
    priceImpactBps,
    avgPrice,
    maxPayout: sharesOut,
  };
}
