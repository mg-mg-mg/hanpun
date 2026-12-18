// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T03:53:41.451Z",
  "deadlineIso": "2026-12-18T04:53:38.622Z",
  "deadlineLabel": "18 Dec 2026, 13:53 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "03702c7977cbef560181f5e9fc7b88d07b98e55fc9f613f9f4c21392e6060e8acd",
  "registrarPubkey": "03fcbffa38b6bd8527c587c93a9a3e715ed2e82542a35423b1b66e44c5155de6cd",
  "channelId": "0x0f860450912290ada5f97bcae8a75ade24361bbc561fe700bd5f3c5e27ca6497",
  "fundingOutpoint": "0x03371939df8c51dc460bb0915c7b837764f1073359b746006941eb56ac6e634300000000",
  "fundingConfirmMs": 66088,
  "fundingOpenedAt": "2026-12-18T03:52:32.527Z",
  "fundingReadyAt": "2026-12-18T03:53:38.617Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0x85d09e53bbc9db6de985588212a5b877d7bb70c29507bfdd33a896130d93102d",
      "arrivedIso": "2026-12-18T03:53:39.332Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0x2c585fa778b1708874d8840694ff5881fb6bcd0721d8375ceb744caa86b80e87",
      "arrivedIso": "2026-12-18T03:53:40.746Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 714
    },
    {
      "phase": "waiting",
      "atMs": 1418
    },
    {
      "phase": "paid",
      "atMs": 1418
    },
    {
      "phase": "cancelled",
      "atMs": 2836
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03702c7977cbef560181f5e9fc7b88d07b98e55fc9f613f9f4c21392e606",
      "ms": 8
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03fcbffa38b6bd8527c587c93a9a3e715ed2e82542a35423b1b66e44c515",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03702c7977cbef560181f5e9fc7b88d07b98e55fc9f613f9f4c21392e606",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03fcbffa38b6bd8527c587c93a9a3e715ed2e82542a35423b1b66e44c515",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmY1tgEYG1MVR3, save true",
      "result": "null",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "open_channel",
      "params": "pubkey 03fcbffa38b6bd8527c587c93a9a3e715ed2e82542, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0x6db189bf5db3a74497fae25dd8b10715888aa88cb6b3823ad5c025c174",
      "ms": 4
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 3
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234, payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2, hash_algorithm sha256, expiry 0xe10, fin",
      "result": "invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgq",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5py",
      "result": "status Created",
      "ms": 5
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2",
      "result": "status Open, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgq",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgq",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "settle_invoice",
      "params": "payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgq",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x85d09e53bbc9db6de985588212a5b877d7bb70c2",
      "result": "status Paid, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgq",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324, payment_hash 0x2c585fa778b1708874d8840694ff5881fb6bcd07, hash_algorithm sha256, expiry 0xe10, fin",
      "result": "invoice_address fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvv",
      "ms": 2
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj3",
      "result": "status Created",
      "ms": 4
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x2c585fa778b1708874d8840694ff5881fb6bcd07",
      "result": "status Open, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvv",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x2c585fa778b1708874d8840694ff5881fb6bcd07",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvv",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "cancel_invoice",
      "params": "payment_hash 0x2c585fa778b1708874d8840694ff5881fb6bcd07",
      "result": "status Cancelled, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvv",
      "ms": 2
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x2c585fa778b1708874d8840694ff5881fb6bcd07",
      "result": "status Cancelled, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvv",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    }
  ],
  "evidence": {
    "channelStates": [
      {
        "state": "NegotiatingFunding",
        "atMs": 6
      },
      {
        "state": "CollaboratingFundingTx",
        "atMs": 3010
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 6014
      },
      {
        "state": "ChannelReady",
        "atMs": 66088
      }
    ],
    "finalLocalBalance": "0x94a39af00",
    "finalRemoteBalance": "0x5f5e100",
    "offeredTlcClearedMs": 705,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "invoiceIssuedAt": "2026-12-18T03:53:38.622Z",
    "startBalancesCkb": {
      "parent": 10000,
      "registrar": 10000
    },
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0x85d09e53bbc9db6de985588212a5b877d7bb70c29507bfdd33a896130d93102d",
        "invoiceAddress": "fibt1000000001pc5av2wesezgfw0pnm6vkdyzs5pygnrdt72nys494jfmgqzs6zz0qfrfx2ru96elp8ug8vwdq7sa5wpultjwckv8s77ng9e7phtsftsg2v0qpryedw4hrhuvrk3ffkppmues6vn86y89zaj2q3jvv6967zfvd7lhekfqxzqgk05ly4fllr4y3c5uy6axzzy549pvzd0n3kv80967uaxyyzfju50hymfp9rnv8e5kha6wme7x0cqscq5pc8gdth44azzh4f2ctp9792j7ch3eu43yfdkevc6naty7pfrfeyj2y7rpjwvsq44ghztwev4ppw8t3zy73jv7jfwmaw4gtym7d89ccptqvdc3",
        "arrivedIso": "2026-12-18T03:53:39.332Z",
        "lockMs": 707,
        "outcome": "Paid",
        "outcomeMs": 704
      },
      {
        "studentId": "20261324",
        "matched": false,
        "hash": "0x2c585fa778b1708874d8840694ff5881fb6bcd0721d8375ceb744caa86b80e87",
        "invoiceAddress": "fibt1000000001pc5av2wesezgfw0pnm6vk7yrmtj324s4s6cxxcpq2qgkvvanuee284zhv0fy2zequtunc753k6x6uektv0vfex4lxpej8kh27nnzr4jg0u5mgvj0ft0h5nkc450quka8kma48qkqsassfypvxlx7hlakauln6ecylas03j8jsvw0w8kxvayhgflm2rnahm0ghm6rszrgym7dhakc3wc59erasgqfxlsj0va9ulzcjcsju4sewqpvsqst0k7d8hyek4w4lew3k7x4c4zwj58va7fmwtm543d07dy2cj05tsf6d2xvu7jw080vu5aakt7eqet2amwgpv7ywlx700uhu6wk38cjgq6ylmhc",
        "arrivedIso": "2026-12-18T03:53:40.746Z",
        "lockMs": 706,
        "outcome": "Cancelled",
        "outcomeMs": 3
      }
    ]
  }
} as const satisfies Trace;
