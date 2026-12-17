// Puts the built extension into the website as a zip, so anyone can download it.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";

const root = join(import.meta.dirname, "..");
const source = join(root, "../dist-extension");
const files = readdirSync(source, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !f.name.endsWith(".map"))
  .map((f) => join(f.parentPath, f.name))
  .sort();

const head = [];
const body = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(`zetora-extension/${relative(source, file).replaceAll("\\", "/")}`);
  const raw = readFileSync(file);
  const data = deflateRawSync(raw);
  const info = Buffer.alloc(26);
  info.writeUInt16LE(20, 0); // version needed
  info.writeUInt16LE(8, 4); // deflate
  info.writeUInt16LE(0x21, 8); // fixed date, so the same build gives the same zip
  info.writeUInt32LE(crc32(raw), 10);
  info.writeUInt32LE(data.length, 14);
  info.writeUInt32LE(raw.length, 18);
  info.writeUInt16LE(name.length, 22);
  body.push(Buffer.from("PK\x03\x04", "latin1"), info, name, data);
  const tail = Buffer.alloc(14);
  tail.writeUInt32LE(offset, 10);
  head.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), info, tail, name);
  offset += 30 + name.length + data.length;
}
const directory = Buffer.concat(head);
const end = Buffer.alloc(22);
end.write("PK\x05\x06", "latin1");
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(directory.length, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/zetora-extension.zip"), Buffer.concat([...body, directory, end]));
console.log(`Packed ${files.length} extension files`);
