// The Gno.land client expects Node's Buffer, which browsers do not have.
import { Buffer } from "buffer";

globalThis.Buffer ??= Buffer;
