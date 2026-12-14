// 达叔 926: 橙啦 2025 考研英语 926 高效记忆单词本 (Scribd 757308416),
// checked against 926 核心词汇 (653728374). 雅思精选 is a local selection
// from ECDICT's IELTS tag. Glosses and phonetics adapted from
// https://github.com/skywind3000/ECDICT (see public/ECDICT-LICENSE.txt).
import da from "./da926.json";
import extra from "./ielts.json";
import ielts from "./ieltsIndex.json";
import annotations from "./morphology.json";
import { prefixes, suffixes, stems } from "./morphemes";
import { notes } from "./wordFamilies";

type Kind = "词根" | "前缀" | "后缀";
type Part = { key: string; meaning: string; kind: Kind; text: string };
// Hand-labelled spelling boundaries. ":" ends a prefix, "." starts a
// suffix, "+" separates bases and "/" introduces a related form.
function parse(line: string) {
  const [annotation, relativeMeaning] = line.split("=");
  const [form, relative] = annotation.split("/");
  const [head, ...ends] = form.split(".");
  const starts = head.split(":");
  const bases = starts.pop()!.split("+");
  const word = form.replace(/[:+.]/g, "");
  const parts: Part[] = [];
  for (const text of starts) {
    const negative =
      /^(inability|incomplete|independen(t|ce)|indifferent|indispensable|inedible|inevitable|infirm|innocent|intangible|immediate|immense|immune)$/;
    const meaning = ["in", "im", "il"].includes(text)
      ? negative.test(word)
        ? "不、无"
        : "进入、加强"
      : prefixes[text];
    if (!meaning) throw Error("Unknown prefix " + line);
    parts.push({ key: text + "-", text, meaning, kind: "前缀" });
  }
  for (const text of bases) {
    parts.push({
      key: text,
      text,
      meaning:
        stems[text] ??
        (relative ? "整词" : bases.length > 1 ? "构词成分" : "词干"),
      kind: "词根",
    });
  }
  for (const text of ends) {
    const meaning = suffixes[text];
    if (!meaning) throw Error("Unknown suffix " + line);
    parts.push({ key: "-" + text, text, meaning, kind: "后缀" });
  }
  if (
    parts.map((p) => p.text).join("") !== word ||
    (!relative && parts.length < 2) ||
    Boolean(relative) !== Boolean(relativeMeaning)
  )
    throw Error("Incomplete morphology " + line);
  return { word, parts, relative, relativeMeaning };
}
const analysis = new Map(
  annotations.map((line) => {
    const info = parse(line);
    return [info.word, info];
  }),
);
if (analysis.size !== annotations.length)
  throw Error("Duplicate word analysis");
const dictionary = new Map([...da, ...extra].map((row) => [row[0], row]));
function createBook(title: string, words: string[], size: number) {
  if (words.length !== size || new Set(words).size !== size)
    throw Error(title + " 词表编号异常");
  const entries = words.map((word, id) => {
    const row = dictionary.get(word);
    const info = analysis.get(word);
    if (!row?.[1] || !row[2] || !info) throw Error("Missing entry " + word);
    return { ...info, id, ipa: row[1], gloss: row[2], ...notes[word] };
  });
  type Group = Part & { words: typeof entries; id: number; part: string };
  const index = new Map<string, Group>();
  for (const entry of entries) {
    for (const part of entry.parts) {
      let g = index.get(part.key);
      if (!g) {
        g = {
          ...part,
          meaning: part.kind === "前缀" ? prefixes[part.text] : part.meaning,
          id: -1,
          part: part.text,
          words: [],
        };
        index.set(part.key, g);
      }
      g.words.push(entry);
    }
  }
  const groups = [...index.values()]
    .filter((g) => g.words.length > 1)
    .sort((a, b) => a.key.localeCompare(b.key, "en"));
  groups.forEach((g, i) => (g.id = i));
  const links = entries.map((e) =>
    e.parts
      .map((p) => index.get(p.key)!)
      .filter((g) => g.id >= 0)
      .sort((a, b) => Number(b.kind === "词根") - Number(a.kind === "词根")),
  );
  return { entries, groups, links, title };
}
export const books = [
  createBook(
    "达叔 926",
    da.map((row) => row[0]),
    926,
  ),
  createBook("雅思精选", ielts.flat(), 1000),
];
export type Book = (typeof books)[number];
