export type Phase = "posting" | "locked" | "waiting" | "paid" | "cancelled";

export interface Step {
  phase: Phase;
  atMs: number;
}

export interface Payment {
  studentId: string;
  studentIdMatch: boolean;
  amountKrw: number;
  paymentHash: string;
  arrivedIso: string;
}

export interface ScenarioRun {
  studentId: string;
  matched: boolean;
  hash: string;
  invoiceAddress: string;
  arrivedIso: string;
  lockMs: number;
  outcome: string;
  outcomeMs: number;
  offeredTlcBefore?: string;
  offeredTlcHeld?: string;
  offeredTlcAfter?: string;
  payerLocalBefore?: string;
  payerLocalAfter?: string;
  registrarLocalBefore?: string;
  registrarLocalAfter?: string;
  invoiceIssuedAt?: string;
  invoiceDeadlineIso?: string;
}
export type ChannelSnap = {
  node: "parent" | "registrar";
  phase: "before" | "held" | "after";
  studentId: string;
  channelId: string;
  state: string;
  localBalance: string;
  remoteBalance: string;
  offeredTlcBalance: string;
};

export interface Evidence {
  channelStates: { state: string; atMs: number }[];
  finalLocalBalance: string;
  finalRemoteBalance: string;
  offeredTlcClearedMs: number;
  refundShortfallShannons: string;
  invoiceAmountShannons: string;
  fundingCkb: number;
  invoiceExpirySec?: number;
  invoiceIssuedAt?: string;
  startBalancesCkb?: { parent: number; registrar: number };
  peerId?: string;
  scenarios: ScenarioRun[];
  channelSnapshots?: ChannelSnap[];
  studentRecordFixture?: { records: string[]; note: string };
}

export interface RpcCall {
  node?: string;
  method: string;
  params: string;
  result: string;
  ms: number;
}

export interface Trace {
  sample: boolean;
  nowIso: string;
  deadlineIso: string;
  deadlineLabel: string;
  university: string;
  term: string;
  parentPubkey: string;
  registrarPubkey: string;
  channelId: string;
  fundingOutpoint: string;
  fundingConfirmMs: number;
  fundingOpenedAt: string;
  fundingReadyAt?: string;
  payments: Payment[];
  steps: Step[];
  rpc: RpcCall[];
  evidence: Evidence;
}
