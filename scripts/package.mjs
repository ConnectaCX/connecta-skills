// Gera um .zip por skill em dist/, com a pasta da skill na raiz: o formato que o app do Claude recebe em "Upload a skill".
// O mesmo conteúdo gera sempre o mesmo arquivo (a data dentro do zip é fixa).
//
// Uso: node scripts/package.mjs [pasta do repositório] [pasta de saída]
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";
import { validateRepository } from "./validate.mjs";

const FIXED_DATE = 0x21; // 1º de janeiro de 1980, a primeira data que o formato aceita.
const UTF8_NAMES = 0x800;
const DEFLATE = 8;

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

export function crc32(bytes) {
  let value = 0xffffffff;
  for (const byte of bytes) value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function record(signature, fields) {
  const buffer = Buffer.alloc(4 + fields.reduce((size, [bytes]) => size + bytes, 0));
  buffer.writeUInt32LE(signature, 0);
  let offset = 4;
  for (const [bytes, value] of fields) {
    buffer.writeUIntLE(value, offset, bytes);
    offset += bytes;
  }
  return buffer;
}

/** O .zip com os arquivos dados (`{ name, data }`), na ordem em que vieram. */
export function zip(files) {
  const body = [];
  const index = [];
  let offset = 0;

  for (const { name, data } of files) {
    const path = Buffer.from(name, "utf8");
    const packed = deflateRawSync(data, { level: 9 });
    // Versão, sinais, método, hora, data, conferência, tamanhos e o tamanho do nome: iguais nos dois registros.
    const shared = [[2, 20], [2, UTF8_NAMES], [2, DEFLATE], [2, 0], [2, FIXED_DATE], [4, crc32(data)], [4, packed.length], [4, data.length], [2, path.length], [2, 0]];
    const local = Buffer.concat([record(0x04034b50, shared), path, packed]);
    index.push(Buffer.concat([record(0x02014b50, [[2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), path]));
    body.push(local);
    offset += local.length;
  }

  const central = Buffer.concat(index);
  const end = record(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, central.length], [4, offset], [2, 0]]);
  return Buffer.concat([...body, central, end]);
}

const filesOf = (folder, prefix) =>
  readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.name !== ".DS_Store")
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap(entry =>
      entry.isDirectory() ? filesOf(join(folder, entry.name), `${prefix}/${entry.name}`) : [{ name: `${prefix}/${entry.name}`, data: readFileSync(join(folder, entry.name)) }]
    );

/** Escreve os .zip e devolve o caminho de cada um. */
export function packageSkills(root, output) {
  const skills = join(root, "skills");
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output, { recursive: true });
  return readdirSync(skills)
    .filter(name => statSync(join(skills, name)).isDirectory())
    .sort()
    .map(name => {
      const path = join(output, `${name}.zip`);
      writeFileSync(path, zip(filesOf(join(skills, name), name)));
      return path;
    });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
  const problems = validateRepository(root);
  if (problems.length) {
    problems.forEach(problem => console.error(`- ${problem}`));
    console.error("\nCorrija antes de empacotar.");
    process.exitCode = 1;
  } else {
    packageSkills(root, resolve(process.argv[3] ?? join(root, "dist"))).forEach(path => console.log(path));
  }
}
