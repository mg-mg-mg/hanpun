// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T03:33:21.081Z",
  "deadlineIso": "2026-12-18T04:33:21.081Z",
  "deadlineLabel": "18 Dec 2026, 13:33 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "0374ba14f3e96c3d65e5b1c6c3162ca1ae4b4adb0d214f11d4a81c0a3075ca4f10",
  "registrarPubkey": "03332785ae1e2848030c9e16cf7960e4465b12356a56d05d775678ffc0193ecfbb",
  "channelId": "0x76020760c2168550949bc61affccb67d961c85ece71696fa29a34c94ff0ed1ab",
  "fundingOutpoint": "0xcaee37f8a7f0dd43c8dd3a19633b0b7fabdd075f6208d9b66869d39e965b82a100000000",
  "fundingConfirmMs": 75125,
  "fundingOpenedAt": "2026-12-18T03:32:03.065Z",
  "fundingReadyAt": "2026-12-18T03:33:18.196Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b17a974f61cf65b9f6d8a889d",
      "arrivedIso": "2026-12-18T03:33:18.957Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0x9194da10d696d32b8bf8036a306fab1aaf2b4914c96a894a0d35e8ddd8eae7bf",
      "arrivedIso": "2026-12-18T03:33:20.375Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 755
    },
    {
      "phase": "waiting",
      "atMs": 1460
    },
    {
      "phase": "paid",
      "atMs": 1460
    },
    {
      "phase": "cancelled",
      "atMs": 2877
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 0374ba14f3e96c3d65e5b1c6c3162ca1ae4b4adb0d214f11d4a81c0a3075",
      "ms": 6
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03332785ae1e2848030c9e16cf7960e4465b12356a56d05d775678ffc019",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 0374ba14f3e96c3d65e5b1c6c3162ca1ae4b4adb0d214f11d4a81c0a3075",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03332785ae1e2848030c9e16cf7960e4465b12356a56d05d775678ffc019",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmfCZ6tHn78kMo, save true",
      "result": "null",
      "ms": 0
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
      "ms": 0
    },
    {
      "node": "parent",
      "method": "open_channel",
      "params": "pubkey 03332785ae1e2848030c9e16cf7960e4465b12356a, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0x71bb4b78594e633e9439373c3e9ae95e87c2f6b9cb5398f0b94186ad61",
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
      "ms": 3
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
      "ms": 1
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
      "ms": 11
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
      "ms": 5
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
      "ms": 7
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
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234, payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b, hash_algorithm sha256, expiry 0xe10, fin",
      "result": "invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2an",
      "ms": 28
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxq",
      "result": "status Created",
      "ms": 14
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b",
      "result": "status Open, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2an",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2an",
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
      "method": "settle_invoice",
      "params": "payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2an",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b",
      "result": "status Paid, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2an",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324, payment_hash 0x9194da10d696d32b8bf8036a306fab1aaf2b4914, hash_algorithm sha256, expiry 0xe10, fin",
      "result": "invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5",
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
      "method": "send_payment",
      "params": "invoice fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdt",
      "result": "status Created",
      "ms": 4
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x9194da10d696d32b8bf8036a306fab1aaf2b4914",
      "result": "status Open, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x9194da10d696d32b8bf8036a306fab1aaf2b4914",
      "result": "status Received, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5",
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
      "params": "payment_hash 0x9194da10d696d32b8bf8036a306fab1aaf2b4914",
      "result": "status Cancelled, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x9194da10d696d32b8bf8036a306fab1aaf2b4914",
      "result": "status Cancelled, invoice_address fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5",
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
        "atMs": 3013
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 6020
      },
      {
        "state": "ChannelReady",
        "atMs": 75125
      }
    ],
    "finalLocalBalance": "0x94a39af00",
    "finalRemoteBalance": "0x5f5e100",
    "offeredTlcClearedMs": 702,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0x1269d3486cfdc4e6ce8236bcb10ded7b9973121b17a974f61cf65b9f6d8a889d",
        "invoiceAddress": "fibt1000000001pc5av2wesezgfw0pnm6vkxwu9pxqktgf8tcfxds2r6y2anpg5gjflgpklepw3re706a8r7qtwxva02njhep0sml5tu9rj9hmk08y36qpgjl8veztxl3e9chaxlvcxw24n0qfl44snyl3tr9cmz9lmhs0f5s78th4rpa9mgndmy5n2q7mzdzg853v9kcmvfwr3m9fjfv22gwu0d3w4qcur92qz5dxmg9ncl0mueakrresjaa5ezlyuqdf0nqaekjw4c9t6crv2w9l9pxd32t70prnx2d4kwqcfuytqfz6ynqzw0fwm09yllprn3khq830st9qhuwqyr93azj3v3ew97y2rd2ygpg88d79",
        "arrivedIso": "2026-12-18T03:33:18.957Z",
        "lockMs": 703,
        "outcome": "Paid",
        "outcomeMs": 705
      },
      {
        "studentId": "20261324",
        "matched": false,
        "hash": "0x9194da10d696d32b8bf8036a306fab1aaf2b4914c96a894a0d35e8ddd8eae7bf",
        "invoiceAddress": "fibt1000000001pc5av2wesezgfw0pnm6vkm0fkjdtql3y7yr47vpg5e4ef5fyls7jl7sy5zlr47zg8khvatck4mpwpnpplgnj3ufhlefe8mfcrhvs3my5usdeyhhgmvgzkxee87ps5czy4wd498qlvde474t353fj7246rs0qe2dvdjs5drj529w6fshsqgf74vjt8kylhqs6tvjze88hvv2s8kupsyzfc535cggfp3dggp9qhpffx7saarz4w5fkdqffcfczudr4nltp6geujxn77hentx4390hxwxgj0guxthgtrarwa4czanjvv0vg24zu3vpcwnuvv05c7d7v0aulqrkyfdldr3y3ltf8cqk3j23n",
        "arrivedIso": "2026-12-18T03:33:20.375Z",
        "lockMs": 703,
        "outcome": "Cancelled",
        "outcomeMs": 2
      }
    ]
  }
} as const satisfies Trace;
