// Chạy trọn một buổi đọc bằng đúng route của web (chế độ demo), chỉ thay Claude bằng tệp trả lời và lá bằng lá cho sẵn.
//   node lab.mjs <repo> <vòng> <bàn.json>   (đường dẫn tuyệt đối cho hai tham số đầu)
// Lời gọi nào chưa có câu trả lời thì ghi <vòng>/<bàn>/<n>-<việc>.{sys,user}.txt rồi dừng bàn ấy; tác tử viết <…>.json; chạy lại.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [repo, outDir, casesFile] = process.argv.slice(2);
// esbuild đi kèm các gói sẵn có trong node_modules (không phải phụ thuộc khai báo riêng)
const { build } = createRequire(repo + "/package.json")("esbuild");
const stub = {
  "server-only": "",
  "@/lib/claude": `export const NGUYET_MODEL="x", CHOOSE_MODEL="y"; export const claude=()=>({messages:{create:(p)=>globalThis.__stream(p)}}); export const logClaudeError=(w,e)=>{ if(!e?.pending) console.warn("["+w+"]",e?.message); };`,
  "@/lib/supabase/server": `export const getUser=async()=>({supabase:null,user:null});`,
  "@/lib/supabase/admin": `export const createAdminClient=()=>null;`,
};
const bundle = path.join(outDir, ".bundle.mjs");
fs.mkdirSync(outDir, { recursive: true });
await build({
  stdin: {
    contents: ["reading", "reading/turn", "reading/finish", "reading/clarify"].map((r, i) => `export {POST as p${i}} from "@/app/api/${r}/route";`).join("\n") + `export {scriptOf} from "@/lib/tarot/script";`,
    resolveDir: repo, loader: "ts",
  },
  bundle: true, platform: "node", format: "esm", outfile: bundle, logLevel: "error",
  banner: { js: `import {createRequire} from "node:module"; const require=createRequire(${JSON.stringify(repo + "/package.json")});` },
  external: ["next", "next/*", "@anthropic-ai/sdk"],
  plugins: [{
    name: "lab",
    setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => {
        if (a.path in stub) return { path: a.path, namespace: "stub" };
        if (/\/draw$/.test(a.path)) return { path: "draw", namespace: "draw" };
        if (a.path === "next/server") return { path: pathToFileURL(repo + "/node_modules/next/server.js").href, external: true };
        if (a.path.startsWith("@/")) return b.resolve("./src/" + a.path.slice(2), { resolveDir: repo, kind: a.kind });
        if (/^@anthropic-ai/.test(a.path) || a.path === "zod") return b.resolve(a.path, { resolveDir: repo, kind: a.kind, pluginData: 1 });
      });
      b.onLoad({ filter: /.*/, namespace: "stub" }, (a) => ({ contents: stub[a.path], loader: "js" }));
      b.onLoad({ filter: /.*/, namespace: "draw" }, () => ({ contents: `export const drawCards=(n)=>globalThis.__draws(n); export const randomInt=(n)=>0; export const dailyDraw=()=>{};`, loader: "js" }));
    },
  }].map((p) => ({ ...p, setup(b) {
    // tránh vòng lặp resolve cho gói trong node_modules
    const raw = b.onResolve.bind(b);
    p.setup({ ...b, resolve: b.resolve.bind(b), onLoad: b.onLoad.bind(b), onResolve: (o, f) => raw(o, (a) => (a.pluginData ? undefined : f(a))) });
  } })),
});
const { p0: reading, p1: turn, p2: finish, p3: clarify, scriptOf } = await import(pathToFileURL(bundle).href + "?" + Date.now());
const req = (b) => new Request("http://x/", { method: "POST", body: JSON.stringify(b) });
/** Mọi phần của một phản hồi (NDJSON hay JSON thường), gộp lời lại. */
const parts = async (res) => {
  const all = (await res.text()).trim().split("\n").map((x) => JSON.parse(x));
  return Object.assign({}, ...all, { lines: all.flatMap((p) => p.lines ?? []), parts: all.length });
};
const words = (t) => t.split(/\s+/).filter(Boolean).length;

for (const c of JSON.parse(fs.readFileSync(casesFile, "utf8"))) {
  const dir = path.join(outDir, c.id);
  fs.mkdirSync(dir, { recursive: true });
  let n = 0, pending = null, what = "doc";
  const warns = [];
  console.warn = (...a) => warns.push(a.join(" "));
  // trả lời như API lúc stream: chữ về từng khúc nhỏ, rồi lý do dừng
  globalThis.__stream = async (p) => {
    const base = path.join(dir, `${++n}-${what}`);
    fs.writeFileSync(base + ".sys.txt", typeof p.system === "string" ? p.system : p.system.map((s) => s.text).join(""));
    fs.writeFileSync(base + ".user.txt", p.messages[0].content);
    fs.writeFileSync(base + ".schema.json", JSON.stringify(p.output_config.format.schema));
    if (!fs.existsSync(base + ".json")) { pending ??= base; throw Object.assign(new Error("chưa có"), { pending: true }); }
    const raw = fs.readFileSync(base + ".json", "utf8").trim().replace(/^```json|```$/g, "");
    let v; for (const tail of ["", "}", "}}"]) try { v = JSON.parse(raw + tail); break; } catch {}
    if (!v) { warns.push(`JSON hỏng: ${base}`); throw new Error("JSON hỏng"); }
    if (v.cards?.opinion) { v.opinion = v.cards.opinion; delete v.cards.opinion; }
    const text = JSON.stringify(v);
    return (async function* () {
      for (let i = 0; i < text.length; i += 7) yield { type: "content_block_delta", delta: { type: "text_delta", text: text.slice(i, i + 7) } };
      yield { type: "message_delta", delta: { stop_reason: "end_turn" } };
    })();
  };
  const drawsQ = [c.draws, ...(c.clarify ?? []).map((x) => [x])];
  globalThis.__draws = () => drawsQ.shift().map(([cardId, reversed]) => ({ cardId, reversed: !!reversed }));
  const log = [`## ${c.id}`, `Câu hỏi: ${c.q}`, ""];
  const show = (ls) => ls.forEach((l) => log.push(`Nguyệt: ${l.text}`));
  await (async () => {
    const res = await reading(req({ question: c.q, spread: c.spread }));
    if (!res.body || !res.headers.get("content-type")?.includes("ndjson")) return log.push("(không trải bài) " + (await res.text()));
    const body = await parts(res);
    const head = body;
    if (pending) return;
    if (body.error) return log.push("LỖI " + JSON.stringify(body));
    if (!body.talk) log.push("(KHÔNG dùng được lời AI, đang đọc bằng câu ghép)");
    const { lines } = body;
    const script = scriptOf(lines, c.draws.length);
    const history = [];
    const demo = () => ({ question: c.q, spread: c.spread, draws: head.draws, script, history });
    const say = [...(c.guest ?? [])];
    const doTurn = async (mode, at, frame, text) => {
      what = "dap";
      const r = await parts(await turn(req({ demo: demo(), at, mode, frame, text })));
      if (pending) return false;
      log.push(`Khách${mode === "ngat" ? " (Khoan đã)" : ""}: ${text}`);
      if (r.error) { log.push("LỖI " + JSON.stringify(r)); return true; }
      if (r.fallback) log.push("(câu dự phòng)");
      show(r.lines);
      if (r.lines.at(-1)?.ask) log.push("(hỏi lại, mở ô gõ)");
      if (r.offerClarifier) log.push("(mời rút thêm)");
      log.push(`(còn ${r.left} câu)`);
      if (!r.fallback && !r.refused) history.push({ at: at === "end" ? -1 : at, frame: frame ?? 0, mode, khach: text, nguyet: r.lines.map((l) => l.text).join(" "), ...(r.lines.at(-1)?.ask ? { hoi: r.lines.at(-1).text } : {}) });
      return r.fallback ? "fallback" : true;
    };
    const frames = [];
    for (const l of lines) {
      show([l]);
      if (l.card === undefined) continue;
      const f = (frames[l.card] = (frames[l.card] ?? -1) + 1);
      if (l.stop) {
        const g = say.find((x) => x.at === "stop" && !x.used);
        if (g) {
          g.used = true;
          if (!g.text) { pending = `${dir}: chờ khách đáp ở điểm dừng lá ${l.card + 1}`; return; }
          const ok = await doTurn("dung", l.card, f, g.text);
          if (!ok) return;
          if (ok !== "fallback") continue;
        }
        log.push("Khách bấm: Nói tiếp đi");
        show(l.stop.tiep);
        history.push({ at: l.card, frame: f, mode: "tiep", khach: "", nguyet: l.stop.tiep.map((t) => t.text).join(" ") });
      } else {
        const g = say.find((x) => x.at === "ngat" && x.card === l.card + 1 && (x.frame ?? 0) === f);
        if (g && !(await doTurn("ngat", l.card, f, g.text))) return;
      }
    }
    if (body.offerClarifier) log.push("(mời rút thêm)");
    log.push("--- hết các lá");
    for (const g of say.filter((x) => x.at === "end")) if (!(await doTurn("cuoi", "end", undefined, g.text))) return;
    const clars = [];
    for (let k = 0; k < (c.clarify?.length ?? 0); k++) {
      what = "lamro";
      const r = await parts(await clarify(req({ demo: { question: c.q, topic: head.topic, spread: c.spread, draws: head.draws, clarifiers: clars, script, history } })));
      if (pending) return;
      show(r.lines); clars.push(r.draw);
    }
    if (c.close) {
      what = "gom";
      const r = await parts(await finish(req({ demo: { question: c.q, topic: head.topic, spread: c.spread, draws: head.draws, clarifiers: clars, script, history } })));
      if (pending) return;
      log.push("--- gom bàn"); show(r.lines);
      log.push(`Sổ: ${r.advice} | ${r.themes?.join(", ")}`);
    }
  })();
  if (warns.length) log.push("", "Máy chủ: " + warns.join(" | "));
  fs.writeFileSync(path.join(dir, "buoi.md"), log.join("\n") + "\n");
  console.log(`${c.id}: ${pending ? "CHỜ " + path.relative(outDir, pending) : "xong"} (${words(log.join(" "))} chữ)${warns.length ? " cảnh báo: " + warns.length : ""}`);
}
