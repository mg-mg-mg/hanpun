// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T05:19:35.815Z",
  "deadlineIso": "2026-12-18T06:19:32.986Z",
  "deadlineLabel": "18 Dec 2026, 15:19 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "029541817c34ddbcd7ea918317b44f7dd3aa8a7a304bb5a81fa3ffc40d4706e2d7",
  "registrarPubkey": "02470ec8d0273a8697a5bb2995ede8f73460ac20ed1e83232c1943addb5b66bb56",
  "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
  "fundingOutpoint": "0x2ca187383510f1110f492c8d0519f80305dc261fbcb7b92e7de48da615f9002200000000",
  "fundingConfirmMs": 60074,
  "fundingOpenedAt": "2026-12-18T05:18:32.901Z",
  "fundingReadyAt": "2026-12-18T05:19:32.980Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0x4f4d2bceab18447dc06c396b57b2ef0e85dacc187b805144d6326e5367311cb7",
      "arrivedIso": "2026-12-18T05:19:33.695Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0x68d47f23246bce235631add316a0d64369935e966312f4d27141276d5369fbcd",
      "arrivedIso": "2026-12-18T05:19:35.109Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 715
    },
    {
      "phase": "waiting",
      "atMs": 1420
    },
    {
      "phase": "paid",
      "atMs": 1420
    },
    {
      "phase": "cancelled",
      "atMs": 2833
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 029541817c34ddbcd7ea918317b44f7dd3aa8a7a304bb5a81fa3ffc40d47",
      "ms": 57
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 02470ec8d0273a8697a5bb2995ede8f73460ac20ed1e83232c1943addb5b",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 029541817c34ddbcd7ea918317b44f7dd3aa8a7a304bb5a81fa3ffc40d47",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 02470ec8d0273a8697a5bb2995ede8f73460ac20ed1e83232c1943addb5b",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmPhK3bHgSs1sM, save true",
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
      "node": "registrar",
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
      "method": "open_channel",
      "params": "pubkey 02470ec8d0273a8697a5bb2995ede8f73460ac20ed, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0x4a11d1bf536fbd8bdc36d519ea97a34971988d75244b4c0edc35031628",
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
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234 2027 Spring, payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18, hash_algorithm sha256, expiry 0xe10, final_expiry_delta 0xdbba00",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen",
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
      "node": "registrar",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvc",
      "result": "status Created",
      "ms": 6
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen",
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
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "settle_invoice",
      "params": "payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4f4d2bceab18447dc06c396b57b2ef0e85dacc18",
      "result": "status Paid, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen",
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
      "node": "registrar",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324 2027 Spring, payment_hash 0x68d47f23246bce235631add316a0d64369935e96, hash_algorithm sha256, expiry 0xe10, final_expiry_delta 0xdbba00",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp",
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
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyj",
      "result": "status Created",
      "ms": 3
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x68d47f23246bce235631add316a0d64369935e96",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x68d47f23246bce235631add316a0d64369935e96",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp",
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
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "cancel_invoice",
      "params": "payment_hash 0x68d47f23246bce235631add316a0d64369935e96",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x68d47f23246bce235631add316a0d64369935e96",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp",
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
      "node": "registrar",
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
    }
  ],
  "evidence": {
    "channelStates": [
      {
        "state": "NegotiatingFunding",
        "atMs": 8
      },
      {
        "state": "CollaboratingFundingTx",
        "atMs": 3012
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 9017
      },
      {
        "state": "ChannelReady",
        "atMs": 60074
      }
    ],
    "finalLocalBalance": "39900000000",
    "finalRemoteBalance": "100000000",
    "offeredTlcClearedMs": 703,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "invoiceIssuedAt": "2026-12-18T05:19:32.986Z",
    "startBalancesCkb": {
      "parent": 9499,
      "registrar": 9899
    },
    "peerId": "QmPhK3bHgSs1sM4Xvrs6s8S4ybrX3wg22wwPQFxRiJ7gLX",
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0x4f4d2bceab18447dc06c396b57b2ef0e85dacc187b805144d6326e5367311cb7",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vk593ynvcqzlrj45wv0ycsmznen2snuc556wkdre9gdrr0pl27rlkjqg0jw3tf9tlhqyekyvwdms3ydcdu9qnrks9zcqrmk4y8t3zzuqtysdlclpgg2l4qud7ecgpaqpjhtefs8g37j3jk7d83epf04dw3fcyh24qsxnhz6yj4d3yt4usp442p93t8ue5fk7adetrc53zv9eev5u3h5d4j6gqr3phhg7cu20k6zqlfkhn78geyhsq337p3w35zfwturfuzagyy8uwky5vdsysentxft94lmlcmzltuhkhatmsj0szt2qtxq6q8uzzpy520w8nkexnn8fcycgvrt0lcyv2axspqe0unt",
        "invoiceIssuedAt": "2026-12-18T05:19:32.986Z",
        "invoiceDeadlineIso": "2026-12-18T06:19:32.986Z",
        "arrivedIso": "2026-12-18T05:19:33.695Z",
        "lockMs": 708,
        "outcome": "Paid",
        "outcomeMs": 705,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000",
        "offeredTlcAfter": "0",
        "payerLocalBefore": "40000000000",
        "payerLocalAfter": "39900000000",
        "registrarLocalBefore": "0",
        "registrarLocalAfter": "100000000"
      },
      {
        "studentId": "20261324",
        "matched": false,
        "hash": "0x68d47f23246bce235631add316a0d64369935e966312f4d27141276d5369fbcd",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vk9gxlwyjvz3dj453xvy7a5vkzp5xqxxjplkngjpy694twnyuzs828frmm50lkk9uzkudu4cwh54tj5eyqsdnltp326j2th0v2u2ncktttm3xvrvz556arymt4l688zcj4jgwxlpde8295lpydeg8fuhzrlcxq93adg8xpm0tjf29dk656q37kulecyt8wmtlwwrvkrew0uyd5ls5l9yp0f5ngu8c0x7vhrzehy6yr3q7ekl33r5qpw3eldf7w3vzzjcj7dqr464s5uvzcrfnw9ng8lrkcjdshjf0xk0953kgp253g4wrsx83hvcjqad6nkfvf02audgveymltd7k8z802asqtk4lc4",
        "invoiceIssuedAt": "2026-12-18T05:19:34.403Z",
        "invoiceDeadlineIso": "2026-12-18T06:19:34.403Z",
        "arrivedIso": "2026-12-18T05:19:35.109Z",
        "lockMs": 705,
        "outcome": "Cancelled",
        "outcomeMs": 1,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000",
        "offeredTlcAfter": "0",
        "payerLocalBefore": "39900000000",
        "payerLocalAfter": "39900000000",
        "registrarLocalBefore": "100000000",
        "registrarLocalAfter": "100000000"
      }
    ],
    "channelSnapshots": [
      {
        "node": "parent",
        "phase": "before",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "40000000000",
        "remoteBalance": "0",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "before",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "0",
        "remoteBalance": "40000000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "held",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "40000000000",
        "remoteBalance": "0",
        "offeredTlcBalance": "100000000"
      },
      {
        "node": "registrar",
        "phase": "held",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "0",
        "remoteBalance": "40000000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "after",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "after",
        "studentId": "20261234",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "before",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "before",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "held",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "100000000"
      },
      {
        "node": "registrar",
        "phase": "held",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "after",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "after",
        "studentId": "20261324",
        "channelId": "0xf0a4e2dc33dca0be2752c08b87fa280d2a4909c99064f5cf229f78fb209e00dd",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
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
