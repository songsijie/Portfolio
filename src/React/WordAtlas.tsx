import { useState, useEffect, useRef } from "react";
import { books, type Book } from "./lexicon";
import "./word-atlas.css";

const paths = {
  search: "M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  back: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  fit: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  x: "M5 5l14 14M19 5 5 19",
};
function Icon({
  name,
  fill = false,
}: {
  name: keyof typeof paths;
  fill?: boolean;
}) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Sketch({ family }: { family: number }) {
  return (
    <svg
      className="atlas-sketch"
      viewBox="0 0 320 112"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="223" cy="44" r="34" fill="#a476ff52" stroke="none" />
      <path d="M23 55h55m-47-5q8-8 16-4 6-14 22-3 8-2 15 7h14M228 64h71m-41-5q11-12 20-3h10M99 16q6-2 9 5 3-7 11-7m13 14q4-2 8 3 2-5 8-5m107 2q4-3 9 2 2-6 9-6" />
      {family === 0 ? (
        <g>
          <path d="M51 75l8 15h186l25-28-63 10z" fill="#543b78" />
          <path d="M62 79l141-2 54-9M68 85l158-2" stroke="#17151c" />
          <path d="M68 74V47h33v27m-40-27h46l-4-6H65zM75 41V29h10v12m5 0V23m0 0 14 4-14 4M74 56h20v18M69 62h35m-37 6h37M118 71V34l-15 30m15-29 35 31M222 70V33l-34 32m34-31 27 29" />
          <path d="M72 50h5m4 0h5m4 0h5" strokeWidth="3" />
          {Array.from({ length: 8 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${123 + (i % 4) * 23} ${i < 4 ? 59 : 46})`}
            >
              <rect
                width="21"
                height="12"
                fill={i % 3 === 1 ? "#a9ff5b" : "#392d4b"}
              />
              <path d="M4 2v8m4-8v8m4-8v8m4-8v8" strokeWidth=".7" />
            </g>
          ))}
          <path d="M60 33q-13 1-19-6m23 2q-15-5-20-3m9-5-18-3" />
        </g>
      ) : (
        <g transform="translate(160 56)" strokeWidth="1.8">
          {family === 1 ? (
            <>
              <path d="M-85 0Q0-76 85 0 0 76-85 0Z" fill="#161319" />
              <circle r="29" />
              <circle r="15" fill="currentColor" />
              <circle cx="6" cy="-7" r="5" fill="white" />
              {Array.from({ length: 24 }, (_, i) => (
                <path key={i} d="M0-19v-6" transform={`rotate(${i * 15})`} />
              ))}
            </>
          ) : family === 2 ? (
            <>
              <path
                d="M-75-12l36-20 36 20v32l-36 19-36-19zM-75-12l36 19 36-19M-39 7v32"
                fill="#352945"
              />
              <circle cx="43" cy="3" r="34" fill="#17151c" />
              {Array.from({ length: 6 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="43"
                  cy="3"
                  rx={4 + i * 5}
                  ry="34"
                  strokeWidth=".8"
                />
              ))}
            </>
          ) : (
            <>
              <path d="M-88 18L88-38 15 38-6 6z" fill="#2f2542" />
              <path d="M-6 6L88-38 0 18l-6 15V6m0 27 16-8" />
              <path d="M-124 1l61-19m-41 51 42-5" strokeDasharray="4 5" />
            </>
          )}
        </g>
      )}
      {[90, 96, 102].map((y, i) => (
        <path
          key={y}
          d={`M${12 + i * 31} ${y} ` + "q6 -3 12 0t12 0 ".repeat(12 - i * 3)}
          strokeWidth=".9"
        />
      ))}
    </svg>
  );
}

function fragment(entry: Book["entries"][number], key: string) {
  return (
    entry.parts
      .filter((p) => p.key !== key)
      .map((p) => p.key)
      .join(" ") || "原形"
  );
}
export default function WordAtlas() {
  const [bookId, switchBook] = useState(0);
  useEffect(() => {
    try {
      if (localStorage.getItem("words:book") === "1") switchBook(1);
    } catch {}
  }, []);
  return (
    <Atlas
      key={bookId}
      bookId={bookId}
      onBook={(id) => {
        switchBook(id);
        try {
          localStorage.setItem("words:book", String(id));
        } catch {}
      }}
    />
  );
}
function Atlas({
  bookId,
  onBook,
}: {
  bookId: number;
  onBook: (id: number) => void;
}) {
  const { groups, links, entries, title } = books[bookId];
  const suffix = bookId ? ":ielts" : "";
  const storageKey = "words:bookmarks" + suffix;
  const lastKey = "words:last" + suffix;
  const initial = groups.find((g) => g.key === "spect")!;
  const [selected, select] = useState(
    initial.words.find((w) => w.word === "prospect")!.id,
  );
  const [groupId, setGroup] = useState(initial.id);
  const [limit, setLimit] = useState(40);
  const [testing, test] = useState(false);
  const [revealed, reveal] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [menu, setMenu] = useState<"saved" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(1);
  const [tip, setTip] = useState("");
  const [audioError, setAudioError] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const graph = useRef<HTMLDivElement>(null);
  const e = entries[selected];
  const group = groups[groupId];

  const source = group?.words ?? entries;
  const page = Math.floor(source.indexOf(e) / 6);
  const pageCount = Math.ceil(source.length / 6);
  const family = source.slice(page * 6, page * 6 + 6);
  const half = Math.ceil(family.length / 2);
  const y = (i: number) =>
    50 + ((i % half) - ((i < half ? half : family.length - half) - 1) / 2) * 32;
  const hidden = testing && !revealed;
  const related = links[selected].filter((g) => g !== group);
  useEffect(() => {
    setLimit(40);
  }, [query, menu]);
  const marked = saved.includes(e.word);
  useEffect(() => {
    try {
      const previous = localStorage.getItem(lastKey);
      const index = entries.findIndex((w) => w.word === previous);
      if (index >= 0) {
        select(index);
        setGroup(-1);
      }
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(stored))
        setSaved(stored.filter((w) => entries.some((e) => e.word === w)));
    } catch {}
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(null);
      if (event.key === "/" && document.activeElement !== search.current) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  function choose(
    index: number,
    detail = false,
    map = links[index][0]?.id ?? -1,
  ) {
    setGroup(map);
    try {
      localStorage.setItem(lastKey, entries[index].word);
    } catch {}
    reveal(false);
    select(index);
    setMenu(null);
    setQuery("");
    setTip("");
    setAudioError(false);
    if (panel.current) panel.current.scrollTop = 0;
    if (detail && window.innerWidth < 900)
      panel.current?.scrollIntoView({ behavior: "smooth" });
  }
  function bookmark() {
    const next = marked
      ? saved.filter((w) => w !== e.word)
      : [...saved, e.word];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }
  function speak() {
    if (!window.speechSynthesis) {
      setAudioError(true);
      return;
    }
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(e.word);
    voice.lang = "en-US";
    voice.rate = 0.83;
    voice.onerror = (event) => {
      if (!["canceled", "interrupted"].includes(event.error))
        setAudioError(true);
    };
    speechSynthesis.speak(voice);
  }
  const term = query.trim().toLowerCase();
  const matching = groups.filter(
    (g) => term && (g.key === term || g.meaning.includes(term)),
  );
  const results = entries
    .filter((w) =>
      menu === "saved"
        ? saved.includes(w.word)
        : w.word.includes(term) ||
          w.gloss.includes(term) ||
          w.parts.some((p) => p.key === term || p.meaning.includes(term)) ||
          matching.some((g) => g.words.includes(w)),
    )
    .sort((a, b) => Number(b.word === term) - Number(a.word === term));
  function step(by: number) {
    choose(
      (selected + by + entries.length) % entries.length,
      true,
      group ? undefined : -1,
    );
  }
  const changeZoom = (value: number) => {
    setZoom(value);
    requestAnimationFrame(() => {
      const g = graph.current;
      if (g) {
        g.scrollLeft = (g.scrollWidth - g.clientWidth) / 2;
        g.scrollTop = (g.scrollHeight - g.clientHeight) / 2;
      }
    });
  };
  return (
    <main className="atlas" onClick={() => setMenu(null)}>
      <header>
        <a href="/" title="返回首页">
          <svg
            viewBox="0 0 40 40"
            width="38"
            height="38"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <path d="M20 34Q12 26 2 29V9q12-1 18 9 6-10 18-9v20q-10-3-18 5Zm0 0V18M8 16l6 5m18-5-6 5" />
            <circle cx="20" cy="7" r="4" fill="currentColor" />
          </svg>
          Word Atlas
        </a>
        <div className="book-tabs" aria-label="词典">
          {books.map((b, id) => (
            <button
              key={id}
              aria-pressed={id === bookId}
              onClick={() => onBook(id)}
            >
              {b.title}
            </button>
          ))}
        </div>
        <section onClick={(ev) => ev.stopPropagation()}>
          <label>
            <Icon name="search" />
            <input
              ref={search}
              placeholder="搜索单词、词根或词缀"
              value={query}
              onFocus={() => setMenu("search")}
              onClick={() => setMenu("search")}
              onChange={(ev) => {
                setQuery(ev.target.value);
                setMenu("search");
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" && results[0]) {
                  choose(
                    results[0].id,
                    true,
                    matching.find((g) => g.words.includes(results[0]))?.id,
                  );
                  search.current?.blur();
                }
              }}
            />
            <kbd>/</kbd>
          </label>
          <button
            className="saved"
            onClick={() => setMenu(menu === "saved" ? null : "saved")}
          >
            <Icon name="bookmark" />
            <span>生词本</span>
            <b>{saved.length}</b>
          </button>
          {menu && (
            <div className="results">
              <strong>
                {menu === "saved"
                  ? "我的生词本"
                  : title + " · " + results.length + " 词"}
              </strong>
              {menu === "search" &&
                !hidden &&
                matching.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => choose(g.words[0].id, false, g.id)}
                  >
                    {g.kind} · {g.key}
                    <small>{g.meaning} ↗</small>
                  </button>
                ))}
              {results.slice(0, limit).map((w) => (
                <button key={w.word} onClick={() => choose(w.id, true)}>
                  {w.word}
                  <small>{w.gloss}</small>
                </button>
              ))}
              {limit < results.length && (
                <button onClick={() => setLimit(limit + 40)}>加载更多</button>
              )}
              {!results.length && (
                <p>
                  {menu === "saved"
                    ? "点击单词旁的书签，即可收藏。"
                    : "没有找到，试试 port 或 -able。"}
                </p>
              )}
            </div>
          )}
        </section>
      </header>
      <div className="workspace">
        <div className="map">
          <div className="mapbar">
            <h1>{group ? group.kind + "地图" : "顺序学习"}</h1>
            <div className="legend">
              <select
                aria-label="跳转词表"
                value={group ? "" : selected}
                onChange={(ev) => choose(Number(ev.target.value), false, -1)}
              >
                {group && (
                  <option value="" disabled>
                    跳转词表
                  </option>
                )}
                {entries
                  .filter((w) => w.id % 6 === 0 || w.id === selected)
                  .map((w) => (
                    <option key={w.id} value={w.id}>
                      #{w.id + 1} · {w.word}
                    </option>
                  ))}
              </select>
              <button
                aria-pressed={testing}
                onClick={() => {
                  test(!testing);
                  reveal(false);
                }}
              >
                {testing ? "退出自测" : "遮义自测"}
              </button>
            </div>
          </div>
          <div className="viewport" ref={graph} data-pet-lane>
            <div
              className="stage"
              style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
            >
              <svg
                className="branches"
                viewBox="0 0 1000 600"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {family.map((w, i) => {
                  const right = i >= half,
                    height = y(i) * 6;
                  return (
                    <path
                      key={w.word}
                      d={`M500 300 C${right ? 635 : 365} 300 ${right ? 590 : 410} ${height} ${right ? 700 : 300} ${height} H${right ? 866 : 134}`}
                      stroke={w === e ? "var(--sec)" : "var(--edge)"}
                      strokeWidth={w === e ? 2.4 : 1.3}
                      fill="none"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </svg>
              <button
                className="root"
                onClick={() =>
                  setTip(
                    tip
                      ? ""
                      : group
                        ? group.kind + " · " + group.key + " · " + group.meaning
                        : "按原词表编号排列",
                  )
                }
              >
                <em
                  style={{
                    fontSize: group
                      ? "min(4.8cqw," + 25 / group.key.length + "cqw)"
                      : undefined,
                  }}
                >
                  {group?.key ?? entries.length}
                </em>
                {group?.meaning ?? title}
              </button>
              {family.map((w, i) => (
                <div
                  key={w.word}
                  data-side={i < half ? "left" : "right"}
                  className={w === e ? "branch chosen" : "branch"}
                  style={{ top: y(i) + "%" }}
                >
                  <button
                    style={{
                      left: i < half ? "30%" : "70%",
                      fontSize: group
                        ? "min(2cqw," +
                          22 / fragment(w, group.key).length +
                          "cqw)"
                        : undefined,
                    }}
                    className={
                      "affix " +
                      (!group
                        ? "number"
                        : group.kind === "词根" && w.word.startsWith(group.part)
                          ? "suffix"
                          : "")
                    }
                    onClick={() => {
                      choose(w.id, false, groupId);
                      setTip(
                        group
                          ? w.parts.map((p) => p.text).join(" · ")
                          : "第 " + (w.id + 1) + " 词",
                      );
                    }}
                  >
                    {group ? fragment(w, group.key) : "#" + (w.id + 1)}
                  </button>
                  <button
                    className="leaf"
                    style={{ left: i < half ? "12%" : "88%" }}
                    onClick={() => choose(w.id, true, groupId)}
                  >
                    <em
                      style={{
                        fontSize:
                          "min(var(--label,2.35cqw),calc(var(--space,27cqw) / " +
                          w.word.length +
                          "))",
                      }}
                    >
                      {w.word}
                    </em>
                    <span>
                      {testing && (!revealed || w !== e)
                        ? "•••"
                        : w.gloss
                            .replace(/^[a-z.]+ /, "")
                            .split(/[,，；、]/)[0]}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="bottomline">
            {tip ? (
              <button className="hint" onClick={() => setTip("")}>
                {tip}
                <Icon name="x" />
              </button>
            ) : (
              <div className="subset">
                <button
                  aria-label="上一组"
                  disabled={!page}
                  onClick={() =>
                    choose(source[(page - 1) * 6].id, false, groupId)
                  }
                >
                  <Icon name="back" />
                </button>
                <span>
                  {group ? group.words.length + " 词 · " : ""}
                  {page + 1} / {pageCount} 组
                </span>
                <button
                  aria-label="下一组"
                  disabled={page + 1 === pageCount}
                  onClick={() =>
                    choose(source[(page + 1) * 6].id, false, groupId)
                  }
                >
                  <Icon name="next" />
                </button>
              </div>
            )}
            <div className="tools">
              {(["minus", "fit", "plus"] as const).map((name, i) => (
                <button
                  key={name}
                  aria-label={["缩小", "复位", "放大"][i]}
                  disabled={
                    i === 0 ? zoom <= 0.8 : i === 2 ? zoom >= 1.6 : false
                  }
                  onClick={() =>
                    changeZoom(
                      i === 1
                        ? 1
                        : Math.round((zoom + (i - 1) * 0.2) * 10) / 10,
                    )
                  }
                >
                  <Icon name={name} />
                </button>
              ))}
            </div>
          </div>
          <nav>
            <button
              aria-pressed={!group}
              onClick={() => choose(selected, false, -1)}
            >
              顺序学习
            </button>
            {["词根", "前缀", "后缀"].map((kind) => (
              <select
                aria-label={kind}
                key={kind}
                value={group?.kind === kind ? groupId : ""}
                onChange={(ev) => {
                  const g = groups[Number(ev.target.value)];
                  choose(g.words[0].id, false, g.id);
                  changeZoom(1);
                }}
              >
                <option disabled value="">
                  {kind}探索
                </option>
                {groups
                  .filter((g) => g.kind === kind)
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.key} · {g.meaning}
                    </option>
                  ))}
              </select>
            ))}
          </nav>
        </div>
        <div className="detail" ref={panel}>
          <div className="detailtop">
            <span>
              <Icon name="book" />
              {title} · 第 {selected + 1} 词
            </span>
            <button
              aria-label={marked ? "取消收藏" : "收藏单词"}
              aria-pressed={marked}
              onClick={bookmark}
            >
              <Icon name="bookmark" fill={marked} />
            </button>
          </div>
          <article key={e.word}>
            <h2
              style={{
                fontSize:
                  e.word.length > 10
                    ? "min(42px," + 158 / e.word.length + "cqi)"
                    : undefined,
              }}
            >
              {e.word}
            </h2>
            <div className="pron">
              /{e.ipa}/{" "}
              <button aria-label="朗读单词" onClick={speak}>
                <Icon name="sound" />
              </button>
              {audioError && <small>当前设备无法朗读</small>}
            </div>
            {hidden ? (
              <Quiz
                entries={entries}
                index={selected}
                onAnswer={() => reveal(true)}
              />
            ) : (
              <>
                <p className="gloss">{e.gloss}</p>
                {e.sketch !== undefined && <Sketch family={e.sketch} />}
                <h3>
                  {e.relative
                    ? "整词与关联词形"
                    : e.parts.filter((p) => p.kind === "词根").length > 1
                      ? "复合构词"
                      : "构词拆解"}
                </h3>
                <div className="formula">
                  {e.parts.map((p, i) => (
                    <div
                      key={i}
                      className={
                        p.kind === "词根"
                          ? "focus"
                          : p.kind === "后缀"
                            ? "suffix"
                            : ""
                      }
                    >
                      <em>{p.key}</em>
                      {p.meaning}
                    </div>
                  ))}
                  {e.relative && (
                    <>
                      <Icon name="next" />
                      <div className="suffix">
                        <em>{e.relative}</em>
                        {e.relativeMeaning}
                      </div>
                    </>
                  )}
                </div>
                {e.hint && <p className="cue">{e.hint}</p>}
                {related.map((g) => (
                  <button
                    key={g.id}
                    className="related"
                    onClick={() => choose(selected, false, g.id)}
                  >
                    {g.kind} · {g.key} · {g.meaning}（{g.words.length}）
                    <Icon name="next" />
                  </button>
                ))}
                {e.relative && entries.some((w) => w.word === e.relative) && (
                  <button
                    className="related"
                    onClick={() =>
                      choose(entries.findIndex((w) => w.word === e.relative))
                    }
                  >
                    查看 {e.relative}
                    <Icon name="next" />
                  </button>
                )}
                {e.en && (
                  <>
                    <h3>例句</h3>
                    <p className="example">
                      {e.en
                        .split(new RegExp("(" + e.word + ")", "ig"))
                        .map((bit, i) =>
                          i % 2 ? <mark key={i}>{bit}</mark> : bit,
                        )}
                    </p>
                    <p className="translation">{e.zh}</p>
                  </>
                )}
              </>
            )}
          </article>
          <div className="pager">
            <button aria-label="上一个单词" onClick={() => step(-1)}>
              <Icon name="back" />
            </button>
            <span>
              {selected + 1} / {entries.length}
            </span>
            <button onClick={() => step(1)}>
              下一个单词 <Icon name="next" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

function Quiz({
  entries,
  index,
  onAnswer,
}: {
  entries: Book["entries"];
  index: number;
  onAnswer: () => void;
}) {
  const [misses, miss] = useState<number[]>([]);
  const [ids] = useState(() => {
    const choices = new Set([index]);
    while (choices.size < 4)
      choices.add(Math.floor(Math.random() * entries.length));
    const items = [...choices];
    const pos = Math.floor(Math.random() * 4);
    [items[0], items[pos]] = [items[pos], items[0]];
    return items;
  });
  return (
    <>
      <h3>选出正确的释义</h3>
      {ids.map((id) => (
        <button
          key={id}
          disabled={misses.includes(id)}
          className="answer"
          onClick={() => (id === index ? onAnswer() : miss([...misses, id]))}
        >
          {entries[id].gloss}
        </button>
      ))}
      {misses.length > 0 && <p role="status">再想想，试试其他选项。</p>}
      <button className="related" onClick={onAnswer}>
        查看答案
      </button>
    </>
  );
}
