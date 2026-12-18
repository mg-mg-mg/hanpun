// 자동 생성: scripts/scenario.ts (실제 테스트넷 실행 결과)
import type { Trace } from "./types";

export const TRACE = {
  "sample": false,
  "nowIso": "2026-12-18T04:31:06.226Z",
  "deadlineIso": "2026-12-18T05:31:03.344Z",
  "deadlineLabel": "18 Dec 2026, 14:31 KST",
  "university": "Seorae University (서라대학교)",
  "term": "2027 Spring",
  "parentPubkey": "03c78acbe05f1644fd5ad727cd5596d6e0014532c09581370176f1355f3d213ba4",
  "registrarPubkey": "025a716c53b74bd41fea5e10ec5151918a4b0727b18803869fbc7adfd08cd32d5c",
  "channelId": "0xbf51ed698ea117ee979a303e6fc19acf072b22d97e5bc031a740356d7e0cec7f",
  "fundingOutpoint": "0xe72712adcdf693dfb7124b6f5c352c09b4894e29a436172a68690da054f5a0fb00000000",
  "fundingConfirmMs": 51111,
  "fundingOpenedAt": "2026-12-18T04:30:12.209Z",
  "fundingReadyAt": "2026-12-18T04:31:03.328Z",
  "payments": [
    {
      "studentId": "20261234",
      "studentIdMatch": true,
      "amountKrw": 4860000,
      "paymentHash": "0x226560fcde46ea27e9bb5ef4a3c56af433fc22f13998596537361f9f16bd3a56",
      "arrivedIso": "2026-12-18T04:31:04.106Z"
    },
    {
      "studentId": "20261324",
      "studentIdMatch": false,
      "amountKrw": 4860000,
      "paymentHash": "0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc84058432d6c79d32a4647ad1b",
      "arrivedIso": "2026-12-18T04:31:05.521Z"
    }
  ],
  "steps": [
    {
      "phase": "posting",
      "atMs": 0
    },
    {
      "phase": "locked",
      "atMs": 771
    },
    {
      "phase": "waiting",
      "atMs": 1475
    },
    {
      "phase": "paid",
      "atMs": 1475
    },
    {
      "phase": "cancelled",
      "atMs": 2890
    }
  ],
  "rpc": [
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03c78acbe05f1644fd5ad727cd5596d6e0014532c09581370176f1355f3d",
      "ms": 14
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 025a716c53b74bd41fea5e10ec5151918a4b0727b18803869fbc7adfd08c",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "node_info",
      "params": "",
      "result": "pubkey 03c78acbe05f1644fd5ad727cd5596d6e0014532c09581370176f1355f3d",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "node_info",
      "params": "",
      "result": "pubkey 025a716c53b74bd41fea5e10ec5151918a4b0727b18803869fbc7adfd08c",
      "ms": 1
    },
    {
      "node": "parent",
      "method": "connect_peer",
      "params": "address /ip4/127.0.0.1/tcp/8238/p2p/QmS1SG6fpi52NS, save true",
      "result": "null",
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
      "ms": 0
    },
    {
      "node": "parent",
      "method": "open_channel",
      "params": "pubkey 025a716c53b74bd41fea5e10ec5151918a4b0727b1, funding_amount 0xba43b7400, public false",
      "result": "temporary_channel_id 0xf642aba06de4626d408fd6eef562de781da395678c431866c91b1b759f",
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
      "ms": 23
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
      "ms": 8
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
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261234 2027 Spring, payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn8",
      "ms": 29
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
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0",
      "result": "status Created",
      "ms": 28
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn8",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn8",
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
      "method": "settle_invoice",
      "params": "payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1, payment_preimage 0x…(held off-node)",
      "result": "ok",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn8",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0x226560fcde46ea27e9bb5ef4a3c56af433fc22f1",
      "result": "status Paid, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn8",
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
      "params": "amount 0x5f5e100, currency Fibt, description Tuition 20261324 2027 Spring, payment_hash 0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc8, hash_algorithm sha256, expir",
      "result": "invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz",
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
      "method": "send_payment",
      "params": "invoice fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d2",
      "result": "status Created",
      "ms": 3
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc8",
      "result": "status Open, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz",
      "ms": 0
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc8",
      "result": "status Received, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz",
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
      "params": "payment_hash 0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc8",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz",
      "ms": 1
    },
    {
      "node": "registrar",
      "method": "get_invoice",
      "params": "payment_hash 0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc8",
      "result": "status Cancelled, invoice_address fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz",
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
        "atMs": 5
      },
      {
        "state": "CollaboratingFundingTx",
        "atMs": 3011
      },
      {
        "state": "AwaitingTxSignatures",
        "atMs": 6013
      },
      {
        "state": "ChannelReady",
        "atMs": 51111
      }
    ],
    "finalLocalBalance": "39900000000",
    "finalRemoteBalance": "100000000",
    "offeredTlcClearedMs": 703,
    "refundShortfallShannons": "0",
    "invoiceAmountShannons": "0x5f5e100",
    "fundingCkb": 500,
    "invoiceExpirySec": 3600,
    "invoiceIssuedAt": "2026-12-18T04:31:03.344Z",
    "startBalancesCkb": {
      "parent": 9499,
      "registrar": 9899
    },
    "peerId": "QmS1SG6fpi52NScRXVRHCE8qWBJZo82DHNqCRYKjRmzWk8",
    "scenarios": [
      {
        "studentId": "20261234",
        "matched": true,
        "hash": "0x226560fcde46ea27e9bb5ef4a3c56af433fc22f13998596537361f9f16bd3a56",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vkuk2hle0kz9e2v0rzvyd669tn83x2su640k0h6k76ehgsxzaa3drj6rsu5nqm6wky59lllmmepqarj5tkmpajytzskwnfps6p82zp04rs5wfe3wudytzfm3lcet9vlanmtu8lltg7fpchqhggx9lyj74wqn0tgaslqhmjvzl9c272fe69eet0yjaprwm5da994fu2c80xss5g84gymkepmyawwh5ms024x97vh2dvyfxrzj980ws0hkaafyeg90rfwp42ltxs0kmg60s3up0hr46qa7cku8fm6adkk03y877srx5teqgmeahjzw5cxrhqr472tdkk32nqe4gl42jxk9pahcq6caks5",
        "arrivedIso": "2026-12-18T04:31:04.106Z",
        "lockMs": 732,
        "outcome": "Paid",
        "outcomeMs": 704,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000",
        "offeredTlcAfter": "0",
        "payerLocalBefore": "40000000000",
        "payerLocalAfter": "39900000000"
      },
      {
        "studentId": "20261324",
        "matched": false,
        "hash": "0xb0edddcf4a4866a5ac553ec9f6db8d3121d43bc84058432d6c79d32a4647ad1b",
        "invoiceAddress": "fibt1000000001p6yhdzteuhjgfw0pnm6vkngp67d25agduj2s2jps9shuxz5muv4v53le0p9ujks7ygcx5u3mzcluny8s6hdddj6p7r2h0584e8rt8et8t92ferd2k72rnvqyfegrc8d0n2vfxqajpsqunh7etzshsya2pucyv3g0vzf5x75r0are3d35valua08q3tjck9rctatd7prauq39l3y2vy47gk9kmnwn66rlk7gzp6cx6jwkpvpus8h65g2rw3pe4xje4m32v3m7ssk5v73zhuzghtayq0fgx325jmaq2tgsntn6z684akww2fnmapxt3tzwdac39mmsrq79xxwfpu4vl6mmasfqwp2svmq7qedfxg78yewqquyptyc",
        "arrivedIso": "2026-12-18T04:31:05.521Z",
        "lockMs": 705,
        "outcome": "Cancelled",
        "outcomeMs": 1,
        "offeredTlcBefore": "0",
        "offeredTlcHeld": "100000000",
        "offeredTlcAfter": "0",
        "payerLocalBefore": "39900000000",
        "payerLocalAfter": "39900000000"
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
