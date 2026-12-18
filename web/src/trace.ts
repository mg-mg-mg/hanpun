// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T04:50:45.601Z",
  "deadlineIso": "2026-12-18T05:50:42.732Z",
  "deadlineLabel": "18 Dec 2026, 14:50 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "03a4607f1e6200ca20c86556a6de1684c97486c1d627dbddbceb72d27403e1c0a5",
  "registrarPubkey": "03976484c15369155f46f211062d957530756fabc01ba4de86b523d093ee5df8d2",
  "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
  "fundingOutpoint": "0x1dbb6b53a7ff6ce0f67fd9670fc55de0bd46c4b03d10e18b5fccc399222323a800000000",
  "fundingConfirmMs": 96123,
  "fundingOpenedAt": "2026-12-18T04:49:06.598Z",
  "fundingReadyAt": "2026-12-18T04:50:42.725Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0xaf56bab0b276e290c8f4a63f990f2b6638ed511a56ebf39fc03ad71c5adfbc03",
      "arrivedIso": "2026-12-18T04:50:43.445Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b4660910d964677ac989cba2dbb4",
      "arrivedIso": "2026-12-18T04:50:44.891Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 720
    },
    {
      "phase": "waiting",
      "atMs": 1445
    },
    {
      "phase": "paid",
      "atMs": 1445
    },
    {
      "phase": "cancelled",
      "atMs": 2874
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03a4607f1e6200ca20c86556a6de1684c97486c1d627dbddbceb72d27403",
      "ms": 4
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03976484c15369155f46f211062d957530756fabc01ba4de86b523d093ee",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03a4607f1e6200ca20c86556a6de1684c97486c1d627dbddbceb72d27403",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03976484c15369155f46f211062d957530756fabc01ba4de86b523d093ee",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmW8FMvia5iVxm, save true",
      "result": "null",
      "ms": 5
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
      "params": "pubkey 03976484c15369155f46f211062d957530756fabc0, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0xb53366997bcb8e754a58c1ea81ea5f194a71ef478a929b90161089dd47",
      "ms": 17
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
      "node": "registrar",
      "method": "new_invoice",
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234 2027 Spring, payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dn",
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
      "node": "registrar",
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 0
    },
    {
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq050",
      "result": "status Created",
      "ms": 8
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dn",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dn",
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
      "ms": 2
    },
    {
      "node": "registrar",
      "method": "settle_invoice",
      "params": "payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 2
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dn",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xaf56bab0b276e290c8f4a63f990f2b6638ed511a",
      "result": "status Paid, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dn",
      "ms": 9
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
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324 2027 Spring, payment_hash 0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b466, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsay",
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
      "node": "parent",
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mm",
      "result": "status Created",
      "ms": 4
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b466",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsay",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b466",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsay",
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
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "cancel_invoice",
      "params": "payment_hash 0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b466",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsay",
      "ms": 3
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b466",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsay",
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
      "method": "list_channels",
      "params": "",
      "result": "ok",
      "ms": 1
    }
  ],
  "evidence": {
    "channelStates": [
      {
        "state": "NegotiatingFunding",
        "atMs": 23
      },
      {
        "state": "CollaboratingFundingTx",
        "atMs": 3029
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 9037
      },
      {
        "state": "ChannelReady",
        "atMs": 96123
      }
    ],
    "finalLocalBalance": "39900000000",
    "finalRemoteBalance": "100000000",
    "offeredTlcClearedMs": 707,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "invoiceIssuedAt": "2026-12-18T04:50:42.732Z",
    "startBalancesCkb": {
      "parent": 10000,
      "registrar": 10000
    },
    "peerId": "QmW8FMvia5iVxm9aXemyFzVSUSpaCqh4zqcnpiRdVJHAf2",
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0xaf56bab0b276e290c8f4a63f990f2b6638ed511a56ebf39fc03ad71c5adfbc03",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vk6jkq0507kajc74dw0906px4dnfvx4tzvgeps6pnvtllqrjth49rvdn3h2p6uumln5uzqj8hm6v4r0n5sq7c7q4ph8l9c792rp33ra80ylgurtah5nq37d6vlld0lmrhheqyhffunyy26r6a0cnvlmcgpf4aypzlwacxvpne3j0r00lm47c6u9ayhs4xy4fcr44typh4rvc6l63h56rmfjhnellfunshcdl4vevwqlylz7zujlgvqe8jq5ajve67uvsuqzkvux7ctptxjsrmxk5jcalpv9z7afrayslhhrjptpwclgs749j3xr8gu4zj53au6spvgdx2yxuv04uyfv8uc36gqmwg70n",
        "invoiceIssuedAt": "2026-12-18T04:50:42.732Z",
        "invoiceDeadlineIso": "2026-12-18T05:50:42.732Z",
        "arrivedIso": "2026-12-18T04:50:43.445Z",
        "lockMs": 712,
        "outcome": "Paid",
        "outcomeMs": 725,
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
        "hash": "0x4ea3fa2f0f89d586f2b666bbb8583a01cc15b4660910d964677ac989cba2dbb4",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vksyjn4mmfa823ur47vqctcrsayyhtkdrp8tclcszrg6l4g3ujsjvujzn8sv5yw46njqw7u2x34kuzwjjt975fqjmc6066z6qvqv5sj9qdxsw2gvzpkmn3c26s09xz0uldwwnnrfu80rsf093dq79gjkcqu0ewzg80w03cu8a3y06fm9y36w83yl3e66nf6svr66kku2jkv3ck4ydh6eh69lnc402upync6w5x8rarja6c00s83xqnvk4lmavd8ngwampv3k77kz47lh9raaujsgx9mh073e4aa2gsfq38mldkc3ch203dux8lh2m0r34scdh77auwa9hg0jrquswwqpfcssqnygjfu",
        "invoiceIssuedAt": "2026-12-18T04:50:44.183Z",
        "invoiceDeadlineIso": "2026-12-18T05:50:44.183Z",
        "arrivedIso": "2026-12-18T04:50:44.891Z",
        "lockMs": 707,
        "outcome": "Cancelled",
        "outcomeMs": 4,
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
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "40000000000",
        "remoteBalance": "0",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "before",
        "studentId": "20261234",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "0",
        "remoteBalance": "40000000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "held",
        "studentId": "20261234",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "40000000000",
        "remoteBalance": "0",
        "offeredTlcBalance": "100000000"
      },
      {
        "node": "registrar",
        "phase": "held",
        "studentId": "20261234",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "0",
        "remoteBalance": "40000000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "after",
        "studentId": "20261234",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "after",
        "studentId": "20261234",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "before",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "before",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "held",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "100000000"
      },
      {
        "node": "registrar",
        "phase": "held",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "100000000",
        "remoteBalance": "39900000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "parent",
        "phase": "after",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
        "state": "ChannelReady",
        "localBalance": "39900000000",
        "remoteBalance": "100000000",
        "offeredTlcBalance": "0"
      },
      {
        "node": "registrar",
        "phase": "after",
        "studentId": "20261324",
        "channelId": "0x6d7762cc416bb4e1a5ae578a00d1469a377ad89426466e4607e653534fc7edff",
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
