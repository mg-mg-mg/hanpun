// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T04:11:59.791Z",
  "deadlineIso": "2026-12-18T05:11:56.953Z",
  "deadlineLabel": "18 Dec 2026, 14:11 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "026922cab7e2db24d3dbe0a71b7995d446e7aca164a77a2cee5d71bc6d91b32744",
  "registrarPubkey": "034dfbcbec79557b40a4d28aea9dbdc1f1f2d6c3f79a4792e89a100c39a1622111",
  "channelId": "0x78f3bbe9763097d33e8cf9a7c6e135bd520f670a40bd2bb4fd31a6d2dd4b37fc",
  "fundingOutpoint": "0xa3de1324eb58921cb32e4dd6ac554a4751b6ed75e07d1da172b856c10ed6a67500000000",
  "fundingConfirmMs": 60087,
  "fundingOpenedAt": "2026-12-18T04:10:56.853Z",
  "fundingReadyAt": "2026-12-18T04:11:56.945Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f91a9b6b8a0d91173748fcb2c",
      "arrivedIso": "2026-12-18T04:11:57.675Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae7b6e0fc18fc8e80885769e3c",
      "arrivedIso": "2026-12-18T04:11:59.087Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 727
    },
    {
      "phase": "waiting",
      "atMs": 1430
    },
    {
      "phase": "paid",
      "atMs": 1430
    },
    {
      "phase": "cancelled",
      "atMs": 2843
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 026922cab7e2db24d3dbe0a71b7995d446e7aca164a77a2cee5d71bc6d91",
      "ms": 10
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 034dfbcbec79557b40a4d28aea9dbdc1f1f2d6c3f79a4792e89a100c39a1",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 026922cab7e2db24d3dbe0a71b7995d446e7aca164a77a2cee5d71bc6d91",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 034dfbcbec79557b40a4d28aea9dbdc1f1f2d6c3f79a4792e89a100c39a1",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmanDAFxeBT8t2, save true",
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
      "params": "pubkey 034dfbcbec79557b40a4d28aea9dbdc1f1f2d6c3f7, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0x120fe46b395394f14183f26891106beff26cef845114816c29000afcf1",
      "ms": 6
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
      "ms": 4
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
      "ms": 3
    },
    {
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234 2027 Spring, payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5q",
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
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dx",
      "result": "status Created",
      "ms": 10
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5q",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5q",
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
      "params": "payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5q",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f",
      "result": "status Paid, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5q",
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
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324 2027 Spring, payment_hash 0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6",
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
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7",
      "result": "status Created",
      "ms": 3
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6",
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
      "method": "cancel_invoice",
      "params": "payment_hash 0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6",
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
        "atMs": 7
      },
      {
        "state": "CollaboratingFundingTx",
        "atMs": 3013
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 9018
      },
      {
        "state": "ChannelReady",
        "atMs": 60087
      }
    ],
    "finalLocalBalance": "0x94a39af00",
    "finalRemoteBalance": "0x5f5e100",
    "offeredTlcClearedMs": 703,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "invoiceIssuedAt": "2026-12-18T04:11:56.953Z",
    "startBalancesCkb": {
      "parent": 10000,
      "registrar": 10000
    },
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0xdad42dfe6f0b5adedba3ed0a446f16dcd55b683f91a9b6b8a0d91173748fcb2c",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vkc49g5dxducyr35wv0p6v53z5qf5jlfw4kunesk6rgszhngnll2dyunw6q908tul8duyykdt8f73shjzy85dplymldqu8fuepu3erl9k5utryl6f544pcpxmnl28eeqrj8zp4pcx4z95tun64pwpranlawt5pjy60xupkzcta0t4ug8e6fgewk4pzdcw460dklhcfy84c0zzljtrs02e9xv7ffy2xgarduw5hx6002wah0agxjpjcmt2gmy4zmp88h4s8fuvn8rk9hstwc04st7g2rmsf9axenprmdu2nn0k4l65g09me40lvqqr07r4emlq74ttuay55483jgxxlwlq7k8qqkg2hn9",
        "arrivedIso": "2026-12-18T04:11:57.675Z",
        "lockMs": 714,
        "outcome": "Paid",
        "outcomeMs": 703,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000"
      },
      {
        "studentId": "20261324",
        "matched": false,
        "hash": "0x8eb26c41e873f32fd6a42bb69acd26bd6b4329ae7b6e0fc18fc8e80885769e3c",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vk2nkfth7eg7l7ncr7v9gxku3d6kd693l2sl0enuja3hp0ap8humxd2a0sxr45rv6s6k4eh9096m9hnd2sppwr40lfjru8gmfpkugmjdl02x6qjzm87mmm7feum3st35wu0c30mp0kc3gje4dd5mznf9u9xhgr9w7vsnejfy2c3f0dq9l24hkmf2vz6q52r3s2cryr9nd88cvej8a907jqnflyz52me6t6ve6s2zagdxfgv0f2gysqr46w3f5dnwxy22edwwf6fqqkg05x3h0yanulygvu8h54wcqcz7rss53aeavg8gtf3m9p8a097gaxj8jfdufpknh0q97uge7ug0vxh6gqaw24y0",
        "arrivedIso": "2026-12-18T04:11:59.087Z",
        "lockMs": 705,
        "outcome": "Cancelled",
        "outcomeMs": 1,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000"
      }
    ],
    "studentRecordFixture": {
      "records": [
        "20261234"
      ],
      "note": "test fixture — not real student data"
    }
  }
} as const satisfies Trace;
