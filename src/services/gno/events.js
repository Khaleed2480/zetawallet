// Reads the events a node returns, using the small part of protobuf they need.
const utf8 = new TextDecoder();

function readFields(bytes) {
  const fields = [];
  let at = 0;
  const varint = () => {
    let value = 0n;
    for (let shift = 0n; ; shift += 7n) {
      if (at >= bytes.length || shift > 63n) throw new Error("BAD_EVENT");
      const byte = bytes[at++];
      value |= BigInt(byte & 0x7f) << shift;
      if (byte < 0x80) return value;
    }
  };
  while (at < bytes.length) {
    const tag = Number(varint());
    const wire = tag & 7;
    if (wire === 0) fields.push({ id: tag >> 3, value: varint() });
    else if (wire === 2) {
      const size = Number(varint());
      if (at + size > bytes.length) throw new Error("BAD_EVENT");
      fields.push({ id: tag >> 3, value: bytes.subarray(at, at + size) });
      at += size;
    } else throw new Error("BAD_EVENT");
  }
  return fields;
}

const textOf = (fields, id) => {
  const field = fields.find((f) => f.id === id);
  return field && typeof field.value !== "bigint" ? utf8.decode(field.value) : "";
};

function decodeOne({ type_url: type, value }) {
  const fields = readFields(value);
  switch (type) {
    case "/bank.TransferEvent":
      return { kind: "transfer", from: textOf(fields, 1), to: textOf(fields, 2), amount: textOf(fields, 3) };
    case "/tm.StorageDepositEvent":
      return { kind: "deposit", amount: textOf(fields, 2), pkgPath: textOf(fields, 3) };
    case "/tm.StorageUnlockEvent":
      return { kind: "refund", amount: textOf(fields, 2), pkgPath: textOf(fields, 3) };
    case "/tm.Event": {
      const attrs = {};
      for (const field of fields.filter((f) => f.id === 2)) {
        const pair = readFields(field.value);
        attrs[textOf(pair, 1)] = textOf(pair, 2);
      }
      return { kind: "event", name: textOf(fields, 1), attrs, pkgPath: textOf(fields, 3) };
    }
    default:
      return { kind: "unknown", type };
  }
}

// An event that cannot be read is reported as unknown, never dropped.
export function decodeEvents(events = []) {
  return events.map((event) => {
    try {
      return decodeOne(event);
    } catch {
      return { kind: "unknown", type: event?.type_url ?? "" };
    }
  });
}
