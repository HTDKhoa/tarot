import "server-only";
/**
 * NGƯỜI ĐỌC BÀI: dựng lời thoại của Nguyệt theo đúng thứ tự lá đã rút.
 * Tên lá và lời tả tranh luôn lấy từ dữ liệu 78 lá. Nghĩa từng lá và ý riêng lấy từ lời Claude viết (readAI.ts) khi có,
 * không thì ghép từ dữ liệu theo các mẫu câu trong persona bible. Lá làm rõ và lời kết vẫn ghép từ dữ liệu.
 */
import { getCard } from "./cards";
import { randomInt, type Draw } from "./draw";
import type { CardData, EmotionTag, Orientation, ReaderLine, Topic } from "./types";
import type { AIStop } from "./readAI";
import { TOPIC_LABELS } from "./types";
import type { Spread } from "./spreads";
import { LEAN_TEXT, yesNoLean } from "./yesNo";
import type { RefuseKind } from "@/lib/safety";
import { MAX_CLARIFIERS } from "./spreads";
import { SOLEMN, WARM } from "./mood";

const pick = <T,>(arr: readonly T[]): T => arr[randomInt(arr.length)];
const orient = (d: Draw): Orientation => (d.reversed ? "nguoc" : "xuoi");

const SURPRISE = new Set(["wheel-of-fortune", "the-fool", "the-magician"]);

function tagFor(card: CardData, reversed: boolean): EmotionTag {
  if (SOLEMN.has(card.slug)) return "solemn";
  if (reversed) return "concern";
  if (WARM.has(card.slug)) return "warm";
  if (SURPRISE.has(card.slug)) return "surprise";
  if (card.slug === "the-moon" || card.slug === "the-high-priestess") return "think";
  return "neutral";
}

/** Nguyệt gọi tên Việt (cách gọi phổ biến, xem cards.ts) kèm tên Anh để khách đối chiếu với lá trên bàn. */
function cardTitle(card: CardData, reversed: boolean) {
  return `${card.name_vi} (${card.name_en})${reversed ? ", lá ngược" : ""}`;
}

/**
 * Dữ liệu lá (tarot_vi.json) cố ý viết giọng trung tính, gọi khách là "người hỏi", để AI dùng sau này.
 * Khi Nguyệt nói thì gọi khách là "cậu", và đổi dấu chấm phẩy thành câu ngắn.
 */
/**
 * "mình" đứng làm chủ ngữ trong dữ liệu (giọng trung tính: "điều mình vừa nhận ra", "khiến mình mỉm cười"): trong miệng
 * Nguyệt nó nghe như khách tự nói (nút của khách xưng "mình") hay như "chúng ta". Đổi thành "cậu", trừ khi trong cùng
 * câu đã có "cậu" đứng trước (khi đó "mình" là phản thân, tự nhiên: "cậu theo đuổi điều mình muốn"). Giữ nguyên các
 * cụm phản thân, thành ngữ: "chính mình", "một mình", "thu mình", "của mình", "với mình"…
 */
const SUBJECT_MINH =
  /(?<![\p{L}])(điều|gì|biết|rằng|thấy|tưởng|xem|khiến|làm|thứ|lời|phép|khi|nếu|mà|để|vì|lúc|giúp)\s+mình(?![\p{L}])(?=\s+(?!(?:và|với|lẫn)(?![\p{L}]))\p{L})/gu;
/** Trước "mình" trong câu đã có người khác làm chủ (người kia, nhân vật trên lá): "mình" là của họ, giữ nguyên. */
const OTHER_SUBJECT =
  /(?<![\p{L}])(?:bên kia|người kia|đối phương|người ấy|anh ấy|cô ấy|họ|người khác|cậu ta|anh ta|cô ta|ông ấy|bà ấy|người trong tranh|Vua|Hoàng Hậu|Nữ Hoàng|Hiệp Sĩ|Kỵ Sĩ|Tiểu Đồng)(?![\p{L}])/u;
function addressCau(text: string): string {
  return text
    .split(/(?<=[.!?…])\s+/u)
    .map((sentence) =>
      sentence
        .replace(/^Mình(?=\s+\p{L})/u, (m, offset: number) => (offset === 0 ? "Cậu" : m))
        .replace(SUBJECT_MINH, (m: string, word: string, offset: number, whole: string) => {
          const before = whole.slice(0, offset);
          // đã có "cậu" (phản thân, tự nhiên), có người khác làm chủ ngữ, hay "tự …" ngay trước: giữ "mình"
          if (/(?<![\p{L}])[Cc]ậu(?![\p{L}])/u.test(before) || OTHER_SUBJECT.test(before) || /(?<![\p{L}])[Tt]ự\s+\p{L}+\s*$/u.test(before))
            return m;
          return `${word} cậu`;
        }),
    )
    .join(" ");
}

function speak(text: string): string {
  return addressCau(text.replaceAll("Người hỏi", "Cậu").replaceAll("người hỏi", "cậu"))
    // dữ liệu gọi lá Queen là "Nữ Hoàng <chất>"; cách gọi phổ biến là "Hoàng Hậu <chất>" (cards.ts)
    .replace(/Nữ Hoàng (Gậy|Cốc|Kiếm|Tiền)/g, "Hoàng Hậu $1")
    .replace(/;\s*(\S)/gu, (_, c: string) => `. ${c.toLocaleUpperCase("vi")}`);
}

/** Mỗi lượt thoại tối đa chừng này từ (một câu dài hơn thì vẫn đứng riêng một lượt). */
const MAX_WORDS_PER_TURN = 28;
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

/**
 * Tách một đoạn thành nhiều lượt thoại, mỗi lượt gồm vài câu trọn vẹn.
 * `first` (ví dụ revealPosition) chỉ gắn vào lượt đầu, để lá được lật đúng lúc bắt đầu nói.
 */
/** Gắn loại câu (tả tranh, nghĩa, ý riêng) cho cả một đoạn đã tách lượt. */
const kind = (lines: ReaderLine[], k: NonNullable<ReaderLine["kind"]>) => lines.map((l) => ({ ...l, kind: k }));

function turns(text: string, tag: EmotionTag, first?: Partial<ReaderLine>): ReaderLine[] {
  const sentences = speak(text).split(/(?<=[.!?…])\s+(?=[\p{Lu}"“])/u);
  const chunks: string[] = [];
  let buf = "";
  for (const s of sentences) {
    const next = buf ? `${buf} ${s}` : s;
    if (buf && wordCount(next) > MAX_WORDS_PER_TURN) {
      chunks.push(buf);
      buf = s;
    } else buf = next;
  }
  if (buf) chunks.push(buf);
  return chunks.map((t, i) => ({ tag, text: t, ...(i === 0 ? first : undefined) }));
}

/**
 * Tên lá luôn dính vào lượt đầu của lời nói (kể cả khi câu đầu dài), để không thành một trang chỉ có tên.
 * Lượt đầu lật lá (tag reveal, kèm vị trí để lật đúng lúc bắt đầu nói), các lượt sau mang cảm xúc của lá.
 */
function revealWith(title: string, speech: string, tag: EmotionTag, revealPosition: number): ReaderLine[] {
  return turns(speech, tag).map((l, i) => (i === 0 ? { ...l, text: `${speak(title)} ${l.text}`, tag: "reveal", revealPosition } : l));
}

export function greeting(opts: { name?: string | null; hour: number; returning: boolean }): ReaderLine[] {
  const who = opts.name ? `${opts.name}` : "cậu";
  const time =
    opts.hour < 5 ? "Khuya thế này mà cậu vẫn tìm được đường tới đây." :
    opts.hour < 11 ? "Sương sớm còn chưa tan, cậu đã gõ cửa rồi." :
    opts.hour < 17 ? "Giữa ban ngày mà rừng vẫn tối, cậu đi đường có lạc không?" :
    opts.hour < 21 ? "Trời vừa sập tối, đèn ta cũng vừa thắp." :
    "Đêm xuống rồi. Ngồi đi, bàn này chưa từng đuổi ai.";
  const lines: ReaderLine[] = [{ tag: "greet", text: opts.returning ? `Lại là ${who}. ${time}` : time }];
  lines.push({
    tag: "neutral",
    text: opts.returning
      ? "Hôm nay cậu mang theo câu hỏi gì?"
      : "Ta là Nguyệt, người giữ đèn ở đây. Còn con cú trên vai là Bấc, nó không cắn đâu. Cậu mang theo câu hỏi gì?",
  });
  return lines;
}

export function crisisLines(): ReaderLine[] {
  return [
    {
      tag: "gentle",
      text: "Ta cất bài đi đã. Những gì cậu vừa viết quan trọng hơn mọi lá bài trên bàn này.",
    },
    {
      // Số khẩn cấp nằm trên thẻ hỗ trợ cố định của giao diện, không nhắc lại ở đây.
      tag: "gentle",
      text: "Cậu có đang an toàn không, ngay lúc này? Nếu có ai đó cậu tin, hãy gọi cho họ bây giờ. Ta vẫn ở đây.",
    },
  ];
}

/** Ba chuyện Nguyệt không trải bài (safety.ts, REFUSE_PATTERNS): chưa rút lá, không tính lượt. */
export function refusalLines(kind: RefuseKind): ReaderLine[] {
  const first = {
    medical: "Chuyện bệnh tật và thuốc men thì ta không trải bài. Lá bài nói sai một câu ở đây, người trả giá là cơ thể cậu.",
    fetal: "Đứa nhỏ là trai hay gái thì ta không xem. Bài không biết chuyện ấy, và ta không muốn cậu chờ con theo lời ta.",
    death: "Chuyện sống chết và tuổi thọ thì ta không bao giờ đặt lên bàn này.",
  }[kind];
  const second = {
    medical: "Cậu hỏi bác sĩ nhé. Lượt này không tính. Còn chuyện gì khác, ta vẫn ngồi đây.",
    fetal: "Bác sĩ siêu âm sẽ trả lời cậu đúng hơn ta. Lượt này không tính. Còn chuyện gì khác, ta vẫn ngồi đây.",
    death: "Lượt này không tính. Nếu cậu đang lo cho ai, ta ngồi nghe cậu kể chuyện khác của người ấy cũng được.",
  }[kind];
  return [
    { tag: "solemn", text: first },
    { tag: "concern", text: second },
  ];
}

function sensitiveCaveat(kind: "legal" | "money"): ReaderLine {
  const text = {
    legal: "Ta sẽ nói thẳng điều lá cho thấy. Còn kiện hay không, ký hay không, cậu hỏi thêm một luật sư nhé.",
    money: "Ta sẽ nói thẳng điều lá cho thấy, nhưng ta không bảo cậu mua, bán hay vay món nào đâu.",
  }[kind];
  return { tag: "concern", text };
}

export interface ComposeInput {
  question: string;
  topic: Topic;
  spread: Spread;
  draws: Draw[];
  sensitive: "legal" | "money" | null;
  /** Cách trải do AI chọn theo đúng câu hỏi (chooseAI.ts): lý do đã nói lúc mời chọn lá, nên câu mở không nhắc chủ đề đoán từ khóa. */
  byAI?: boolean;
  /** Lời Claude viết cho nghĩa từng lá, điểm dừng và ý riêng (readAI.ts); không có thì ghép từ dữ liệu. */
  ai?: { meanings: string[]; stops: (AIStop | null)[]; opinion: string } | null;
}

/**
 * Lá được Nguyệt nói thêm ý riêng: lá cuối. Lời riêng nói sau khi đã lật hết, nên không đứng trước lá trả lời câu hỏi
 * và không cãi lại điều khách đáp ở điểm dừng (docs/assessment/doi-dap/cham.md, đề xuất D).
 */
export function opinionIndex(draws: Draw[]): number {
  return draws.length - 1;
}

export function composeReading(input: ComposeInput): { lines: ReaderLine[]; offerClarifier: boolean } {
  const { topic, spread, draws } = input;
  const lines: ReaderLine[] = [];
  if (input.sensitive) lines.push(sensitiveCaveat(input.sensitive));

  const n = spread.positions.length;
  const ai = input.ai;
  // Có lời AI thì Nguyệt vào thẳng lá đầu: lời mời chọn lá đã nói vì sao trải như vậy, không cần câu khuôn ở đây.
  if (!ai) lines.push({
    tag: "shuffle",
    text: input.byAI
      ? n === 1
        ? "Một lá. Để ta xem."
        : `${spread.positions[0]}, ${spread.positions.slice(1).join(", ").toLowerCase()}. ${pick(["Đừng vội. Nến còn dài.", "Cậu thở chậm lại một chút.", "Bấc, ngồi yên nào."])}`
      : spread.positions.length === 1
        ? `Một câu hỏi về ${TOPIC_LABELS[topic].toLowerCase()}, một lá. Để ta xem.`
        : `${TOPIC_LABELS[topic]}, trải ${spread.positions.length} lá: ${spread.positions.join(", ").toLowerCase()}. ${pick([
            "Đừng vội. Nến còn dài.",
            "Cậu thở chậm lại một chút.",
            "Bấc, ngồi yên nào.",
          ])}`,
  });

  const opinionIdx = opinionIndex(draws);

  // Có hay không: hướng nghiêng lấy cố định từ lá (yesNo.ts), nói ngay sau tên lá, không để AI tự quyết
  const lean = spread.id === "yes_no" && draws[0] ? yesNoLean(draws[0].cardId, draws[0].reversed) : null;

  draws.forEach((d, i) => {
    const card = getCard(d.cardId);
    const o = orient(d);
    const label = spread.positions[i];
    const title = `${label}: ${cardTitle(card, d.reversed)}.${lean ? ` ${LEAN_TEXT[lean]}` : ""}`;
    const forCard = (ls: ReaderLine[]) => ls.map((l) => ({ ...l, card: i }));
    if (ai) {
      // Có lời AI: Nguyệt gọi tên lá rồi nói tiếp ngay trong cùng một lượt (chi tiết tranh nàng tự lồng vào lời),
      // không bắt khách chạm qua một trang chỉ có tên lá, vì tên đã ghi dưới lá và trong sổ.
      // Lá có điểm dừng: câu dừng đứng thành lượt riêng (hoi_truoc thì đi liền câu gọi tên), Nguyệt chờ khách sau câu ấy.
      const tag = tagFor(card, d.reversed);
      const stop = ai.stops[i];
      const own = kind(revealWith(title, stop?.kind === "hoi_truoc" ? stop.cau : ai.meanings[i], tag, i), "meaning");
      if (stop && stop.kind !== "hoi_truoc") own.push(...kind(turns(stop.cau, stop.kind === "im" ? tag : "think"), "meaning"));
      if (stop) own.push({ ...own.pop()!, stop: { kind: stop.kind, tiep: forCard(kind(turns(stop.tiep, tag), "meaning")), nhanh: stop.nhanh } });
      lines.push(...forCard(own));
    } else {
      // tên lá dính vào lượt đầu như khi có AI: câu tả tranh dài cũng không đẩy tên thành một trang riêng
      lines.push(...forCard(kind(revealWith(title, card.hinh_anh, "reveal", i), "image")));
      lines.push(...forCard(kind(turns(`${card.y_nghia[o]} ${card.chu_de[topic][o]}`, tagFor(card, d.reversed)), "meaning")));
    }
    if (i === opinionIdx) lines.push(...kind(turns(ai ? ai.opinion : `Còn đây là ý riêng của ta. ${card.nguyet}`, d.reversed ? "concern" : "tease"), "opinion"));
  });

  const reversedCount = draws.filter((d) => d.reversed).length;
  const single = draws.length === 1 ? getCard(draws[0].cardId) : null;
  const offerClarifier =
    spread.clarifiers &&
    (reversedCount >= 2 ||
      (spread.id === "situation_obstacle_advice" && draws[1]?.reversed === true) ||
      lean === "chua_ro" ||
      (lean === null && single !== null && single.yes_no === "maybe"));

  // PERSONA: chỉ mời rút thêm khi có lý do, và nói ra lý do. Không có lý do thì không mời; khách vẫn có hai nút để chọn.
  if (offerClarifier) {
    lines.push({
      tag: "think",
      text: pick([
        "Bàn này còn lưỡng lự quá. Cậu có muốn rút thêm một lá để ta xem nó đang nghiêng về phía nào không?",
        "Các lá đang kéo hai ngả. Một lá nữa có thể cho ta biết cậu đang đứng gần bên nào hơn. Rút, hay để ta nói những gì đang thấy?",
      ]),
    });
  } else if (n > 1) {
    // không mời rút thêm thì khép phần đọc từng lá bằng một câu ngắn, để hàng nút không hiện ngay dưới một câu giải nghĩa
    const COUNT: Record<number, string> = { 2: "Hai", 3: "Ba", 4: "Bốn", 5: "Năm", 10: "Mười" };
    lines.push({ tag: "neutral", text: `${COUNT[n] ?? n} lá đã lật cả.` });
  }
  return { lines, offerClarifier };
}

/** Lời đọc mặc định (khách bấm "Nói tiếp đi" ở mọi điểm dừng): dùng để lưu vào sổ. */
export const defaultFlow = (lines: ReaderLine[]): ReaderLine[] => lines.flatMap(({ stop, ...l }) => (stop ? [l, ...stop.tiep] : [l]));

/** Lời AI đáp câu khách gõ giữa buổi, tách lượt như lời đọc. */
export const turnLines = (speech: string): ReaderLine[] => turns(speech, "gentle");

/** Khách ngắt lời để hỏi đúng điều Nguyệt sắp nói tới: một câu ngắn rồi nàng nói tiếp. */
export const soonLine = () => pick(["Điều cậu hỏi, lá này sắp nói tới đây.", "Chỗ ấy nằm ngay ở câu sau đây."]);

/** Câu dự phòng khi không viết được lời đáp (lỗi, hết giờ, lời không qua kiểm). */
export function turnFallback(mode: "dung" | "ngat" | "cuoi"): ReaderLine[] {
  const text = {
    dung: "Ta nghe rồi. Cậu cứ giữ điều ấy trong đầu, nghe nốt lá này đã.",
    ngat: "Ta nghe rồi. Cậu cứ giữ câu ấy, nghe nốt lá này đã.",
    cuoi: "Câu ấy ta chưa đọc ra được từ các lá trên bàn. Những gì chúng cho thấy, ta đã nói cả rồi.",
  }[mode];
  return [{ tag: "gentle", text }];
}

/** Ba chuyện Nguyệt không đọc (safety.ts) khi khách gõ giữa buổi: không gọi AI, không tính vào số câu được hỏi. */
export function turnRefusal(kind: RefuseKind): ReaderLine[] {
  const text = {
    medical: "Chuyện bệnh tật và thuốc men thì ta không đọc qua lá bài. Cậu hỏi bác sĩ nhé.",
    fetal: "Đứa nhỏ là trai hay gái thì ta không xem. Bác sĩ siêu âm sẽ trả lời cậu đúng hơn ta.",
    death: "Chuyện sống chết và tuổi thọ thì ta không bao giờ đặt lên bàn này.",
  }[kind];
  return [{ tag: "solemn", text }];
}

/** `ai`: lời Claude viết cho lá làm rõ (readAI.ts); không có thì ghép từ dữ liệu. */
export function composeClarifier(d: Draw, topic: Topic, index: number, ai?: string | null): ReaderLine[] {
  const card = getCard(d.cardId);
  const o = orient(d);
  const lines: ReaderLine[] = ai
    ? kind(revealWith(`Lá làm rõ: ${cardTitle(card, d.reversed)}.`, ai, tagFor(card, d.reversed), -1), "meaning")
    : [
        ...kind(revealWith(`Lá làm rõ: ${cardTitle(card, d.reversed)}.`, card.hinh_anh, "reveal", -1), "image"),
        ...kind(turns(`${card.chu_de[topic][o]} ${card.loi_khuyen[o]}`, tagFor(card, d.reversed)), "meaning"),
      ];
  // Lá làm rõ không tự mời thêm lá nữa; hết lượt thì nói rõ vì sao dừng.
  if (index + 1 >= MAX_CLARIFIERS) {
    lines.push({ tag: "neutral", text: "Bàn đã đủ chật rồi. Rút thêm chỉ làm nó rối hơn. Để ta gom lại cho cậu nghe." });
  }
  return lines;
}

/** `ai`: lời gom lại, lời dặn và từ khóa do Claude viết (readAI.ts); không có thì ghép từ dữ liệu. */
export function composeClosing(input: {
  topic: Topic;
  draws: Draw[];
  clarifiers: Draw[];
  ai?: { synthesis: string; advice: string; themes: string[] } | null;
  /** phiên được lưu vào nhật ký (khách đã ghi tên): chỉ khi đó Nguyệt mới được nói Bấc ghi lại hôm nay */
  saved?: boolean;
}): { lines: ReaderLine[]; summary: string; advice: string; themes: string[] } {
  // tối đa bốn từ khóa (Thập tự Celtic mười lá thành mười con dấu chỉ là liệt kê): lá đầu, lá hai và lá cuối của
  // hình trải chính trước, rồi lá làm rõ, rồi các lá còn lại; bỏ từ trùng
  const d = input.draws;
  const ordered = [d[0], d[1], d.at(-1), ...input.clarifiers, ...d.slice(2, -1)].filter((x): x is Draw => !!x);
  const words = [...new Set(ordered.map((x) => getCard(x.cardId).tu_khoa[orient(x)][0]))].slice(0, 4);
  // lời dặn lấy từ lá cuối của hình trải chính (Hướng đi, Lời khuyên, Kết cục…): lá làm rõ chỉ bổ sung,
  // đã có mặt trong câu gom từ khóa ngay trước, không thay chỗ lời dặn của cả bàn
  const last = input.draws.at(-1)!;
  const lastCard = getCard(last.cardId);
  const ai = input.ai;
  const advice = ai ? ai.advice : speak(lastCard.loi_khuyen[orient(last)]);
  // từ khóa AI chọn chỉ dùng khi đủ để làm dấu trong sổ, không thì lấy từ khóa đầu của từng lá
  const themes = ai && ai.themes.length >= 2 ? ai.themes.slice(0, 4) : words;
  const summary = ai ? ai.synthesis : `Các lá nói về: ${words.join(", ")}. Lời dặn: ${advice}`;
  const lines: ReaderLine[] = [
    // Có lời AI thì lời gom lại đã tự kết bằng điều khách mang về; không chen câu khuôn "Nếu cậu chỉ nhớ một điều".
    ...(ai
      ? turns(ai.synthesis, "warm")
      : [
          { tag: "think" as const, text: `Gom lại thì bàn này nói về ${words.slice(0, -1).join(", ")}${words.length > 1 ? " và " : ""}${words.at(-1)}.` },
          ...turns(`Nếu cậu chỉ nhớ một điều, thì hãy nhớ: ${advice.charAt(0).toLowerCase()}${advice.slice(1)}`, "warm"),
        ]),
    {
      tag: "farewell",
      text: pick([
        "Đường về vẫn sáng. Ta để đèn chờ.",
        ...(input.saved ? ["Bấc sẽ ghi lại hôm nay vào cuốn sổ của ta. Khi nào cần thì quay lại."] : []),
      ]),
    },
  ];
  return { lines, summary, advice, themes };
}

export function composeDaily(d: Draw): ReaderLine[] {
  const card = getCard(d.cardId);
  const o = orient(d);
  return [
    ...turns(`Lá của cậu hôm nay: ${cardTitle(card, d.reversed)}. ${card.hinh_anh}`, "reveal", { revealPosition: 0 }),
    ...turns(`${card.y_nghia[o]} ${card.loi_khuyen[o]}`, tagFor(card, d.reversed)),
  ];
}
