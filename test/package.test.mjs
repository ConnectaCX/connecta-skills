// Abre os .zip com um leitor próprio e confere que a skill chega inteira, com a pasta dela na raiz.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { crc32, packageSkills } from "../scripts/package.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Lê o índice do .zip, no fim do arquivo, e abre cada item a partir dele. */
function unzip(bytes) {
  const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.notEqual(end, -1, "o .zip não tem o registro do fim");
  const total = bytes.readUInt16LE(end + 10);
  let offset = bytes.readUInt32LE(end + 16);
  const files = new Map();
  for (let index = 0; index < total; index += 1) {
    assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
    const check = bytes.readUInt32LE(offset + 16);
    const packed = bytes.readUInt32LE(offset + 20);
    const size = bytes.readUInt32LE(offset + 24);
    const nameLength = bytes.readUInt16LE(offset + 28);
    const start = bytes.readUInt32LE(offset + 42);
    const name = bytes.toString("utf8", offset + 46, offset + 46 + nameLength);
    assert.equal(bytes.readUInt32LE(start), 0x04034b50, name);
    const body = start + 30 + bytes.readUInt16LE(start + 26) + bytes.readUInt16LE(start + 28);
    const data = inflateRawSync(bytes.subarray(body, body + packed));
    assert.equal(data.length, size, name);
    assert.equal(crc32(data), check, name);
    files.set(name, data);
    offset += 46 + nameLength + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
  }
  return files;
}

const filesOf = folder =>
  readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.name !== ".DS_Store")
    .flatMap(entry => (entry.isDirectory() ? filesOf(join(folder, entry.name)) : [join(folder, entry.name)]));

describe("o empacotamento", () => {
  let work;
  before(() => {
    work = mkdtempSync(join(tmpdir(), "skills-zip-"));
  });
  after(() => rmSync(work, { recursive: true, force: true }));

  it("a conferência dos bytes segue o padrão do .zip", () => {
    assert.equal(crc32(Buffer.from("123456789")), 0xcbf43926);
    assert.equal(crc32(Buffer.alloc(0)), 0);
  });

  it("gera um .zip por skill, com a pasta na raiz e os mesmos arquivos", () => {
    const paths = packageSkills(ROOT, join(work, "a"));
    const skills = readdirSync(join(ROOT, "skills")).filter(name => !name.startsWith("."));
    assert.deepEqual(paths.map(path => basename(path, ".zip")).sort(), skills.sort());

    for (const path of paths) {
      const name = basename(path, ".zip");
      const files = unzip(readFileSync(path));
      const expected = filesOf(join(ROOT, "skills", name)).map(file => relative(join(ROOT, "skills"), file).split("\\").join("/"));
      assert.deepEqual([...files.keys()].sort(), expected.sort());
      assert.ok(files.has(`${name}/SKILL.md`));
      for (const [inside, data] of files) assert.ok(data.equals(readFileSync(join(ROOT, "skills", inside))), inside);
    }
  });

  it("o mesmo conteúdo gera o mesmo arquivo", () => {
    const [first, second] = ["b", "c"].map(folder => packageSkills(ROOT, join(work, folder)).map(path => readFileSync(path)));
    first.forEach((bytes, index) => assert.ok(bytes.equals(second[index])));
  });
});
