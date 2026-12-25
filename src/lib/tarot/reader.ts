import "server-only";
/**
 * NGƯỜI ĐỌC BÀI: dựng lời thoại của Nguyệt theo đúng thứ tự lá đã rút.
 * Tên lá luôn lấy từ dữ liệu 78 lá theo kết quả rút. Lời về từng lá, ý riêng, lá làm rõ và lời kết lấy từ lời Claude viết
 * (readAI.ts) khi có, không thì ghép từ dữ liệu theo các mẫu câu trong persona bible.
 */
import { getCard } from "./cards";
import { randomInt, type Draw } from "./draw";
import type { CardData, EmotionTag, Orientation, ReaderLine, Topic } from "./types";
import type { AICard } from "./readAI";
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

const speak = (text: string) => speakAI(addressCau(text.replaceAll("Người hỏi", "Cậu").replaceAll("người hỏi", "cậu")));

/** Lời AI viết đã gọi khách là "cậu": không đổi "mình" nữa, vì ở đó "mình" chỉ chính người đang được nói tới ("người ta biết mình muốn gì"). */
function speakAI(text: string): string {
  return text
    // dữ liệu gọi lá Queen là "Nữ Hoàng <chất>"; cách gọi phổ biến là "Hoàng Hậu <chất>" (cards.ts)
    .replace(/Nữ Hoàng (Gậy|Cốc|Kiếm|Tiền)/g, "Hoàng Hậu $1")
    .replace(/;\s*(\S)/gu, (_, c: string) => `. ${c.toLocaleUpperCase("vi")}`);
}

/** Mỗi lượt thoại tối đa chừng này từ (một câu dài hơn thì vẫn đứng riêng một lượt). */
const MAX_WORDS_PER_TURN = 28;
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Gắn loại câu (tả tranh, nghĩa, ý riêng) cho cả một đoạn đã tách lượt. */
const kind = (lines: ReaderLine[], k: NonNullable<ReaderLine["kind"]>) => lines.map((l) => ({ ...l, kind: k }));

/**
 * Tách một đoạn thành nhiều lượt thoại, mỗi lượt gồm vài câu trọn vẹn.
 * `first` (ví dụ revealPosition) chỉ gắn vào lượt đầu, để lá được lật đúng lúc bắt đầu nói.
 */
function turns(text: string, tag: EmotionTag, first?: Partial<ReaderLine>, say = speak): ReaderLine[] {
  const g = gather((t, i) => ({ tag, text: t, ...(i === 0 ? first : undefined) }));
  return [...say(text).split(/(?<=[.!?…])\s+(?=[\p{Lu}"“])/u).flatMap(g.add), ...g.end()];
}

/** Gom câu thành lượt thoại: `add` trả về lượt vừa đủ (nếu có), `end` trả về phần còn lại. */
function gather(line: (text: string, index: number) => ReaderLine) {
  let buf = "";
  let n = 0;
  return {
    add: (sentence: string): ReaderLine[] => {
      const next = buf ? `${buf} ${sentence}` : sentence;
      if (!buf || wordCount(next) <= MAX_WORDS_PER_TURN) {
        buf = next;
        return [];
      }
      const full = line(buf, n++);
      buf = sentence;
      return [full];
    },
    end: (): ReaderLine[] => (buf ? [line(buf, n)] : []),
  };
}

/** Như `gather`, cho lời AI viết tới đâu nói tới đó (từng câu một). */
function gatherAI(line: (text: string, index: number) => ReaderLine) {
  const g = gather(line);
  return { ...g, add: (sentence: string) => g.add(speakAI(sentence)) };
}

/**
 * Tên lá luôn dính vào lượt đầu của lời nói (kể cả khi câu đầu dài), để không thành một trang chỉ có tên.
 * Lượt đầu lật lá (tag reveal, kèm vị trí để lật đúng lúc bắt đầu nói), các lượt sau mang cảm xúc của lá.
 */
function revealWith(title: string, speech: string, tag: EmotionTag, revealPosition: number, say = speak): ReaderLine[] {
  return turns(speech, tag, undefined, say).map((l, i) => (i === 0 ? { ...l, text: `${speak(title)} ${l.text}`, tag: "reveal", revealPosition } : l));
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
}

/** Có hay không: hướng nghiêng lấy cố định từ lá (yesNo.ts), nói ngay sau tên lá, không để AI tự quyết. */
const leanOf = ({ spread, draws }: ComposeInput) => (spread.id === "yes_no" && draws[0] ? yesNoLean(draws[0].cardId, draws[0].reversed) : null);

/**
 * Lời đọc chia ba phần, để máy chủ gửi từng phần ngay khi có: lời mở (openingLines), lời từng lá (cardLines), lời sau lá
 * cuối (endingLines). `byAI`: lời do Claude viết, khi ấy Nguyệt vào thẳng lá đầu, vì lời mời chọn lá đã nói vì sao trải như vậy.
 */
export function openingLines(input: ComposeInput, byAI: boolean): ReaderLine[] {
  const { topic, spread } = input;
  const lines: ReaderLine[] = input.sensitive ? [sensitiveCaveat(input.sensitive)] : [];
  if (byAI) return lines;
  const n = spread.positions.length;
  const calm = () => pick(["Đừng vội. Nến còn dài.", "Cậu thở chậm lại một chút.", "Bấc, ngồi yên nào."]);
  lines.push({
    tag: "shuffle",
    text: input.byAI
      ? n === 1
        ? "Một lá. Để ta xem."
        : `${spread.positions[0]}, ${spread.positions.slice(1).join(", ").toLowerCase()}. ${calm()}`
      : n === 1
        ? `Một câu hỏi về ${TOPIC_LABELS[topic].toLowerCase()}, một lá. Để ta xem.`
        : `${TOPIC_LABELS[topic]}, trải ${n} lá: ${spread.positions.join(", ").toLowerCase()}. ${calm()}`,
  });
  return lines;
}

/** Lời về lá thứ `i`: `ai` là lời Claude viết cho lá ấy, null thì ghép từ dữ liệu. */
export function cardLines(input: ComposeInput, i: number, ai: AICard | null): ReaderLine[] {
  const d = input.draws[i];
  const card = getCard(d.cardId);
  const o = orient(d);
  const lean = leanOf(input);
  const title = `${input.spread.positions[i]}: ${cardTitle(card, d.reversed)}.${lean ? ` ${LEAN_TEXT[lean]}` : ""}`;
  const forCard = (ls: ReaderLine[]) => ls.map((l) => ({ ...l, card: i }));
  const tag = tagFor(card, d.reversed);
  if (!ai) {
    // tên lá dính vào lượt đầu như khi có AI: câu tả tranh dài cũng không đẩy tên thành một trang riêng
    return forCard([
      ...kind(revealWith(title, card.hinh_anh, "reveal", i), "image"),
      ...kind(turns(`${card.y_nghia[o]} ${card.chu_de[input.topic][o]}`, tag), "meaning"),
    ]);
  }
  // Có lời AI: Nguyệt gọi tên lá rồi nói tiếp ngay trong cùng một lượt (chi tiết tranh nàng tự lồng vào lời),
  // không bắt khách chạm qua một trang chỉ có tên lá, vì tên đã ghi dưới lá và trong sổ.
  // Lá có điểm dừng: câu dừng đứng thành lượt riêng (hoi_truoc thì đi liền câu gọi tên), Nguyệt chờ khách sau câu ấy.
  const { stop } = ai;
  const own = kind(revealWith(title, stop?.kind === "hoi_truoc" ? stop.cau : ai.meaning, tag, i, speakAI), "meaning");
  if (stop && stop.kind !== "hoi_truoc") own.push(...kind(turns(stop.cau, stop.kind === "im" ? tag : "think", undefined, speakAI), "meaning"));
  if (stop) own.push({ ...own.pop()!, stop: { kind: stop.kind, tiep: forCard(kind(turns(stop.tiep, tag, undefined, speakAI), "meaning")), nhanh: stop.nhanh } });
  return forCard(own);
}

/**
 * Lời sau lá cuối: ý riêng của Nguyệt, rồi lời mời rút thêm (chỉ khi có lý do) hay một câu khép.
 * Ý riêng nói sau khi đã lật hết, nên không đứng trước lá trả lời câu hỏi và không cãi lại điều khách đáp ở điểm dừng.
 */
export function endingLines(input: ComposeInput, ai: { opinion: string | null; invite: string | null } | null): { lines: ReaderLine[]; offerClarifier: boolean } {
  const { spread, draws } = input;
  const n = spread.positions.length;
  const last = draws[draws.length - 1];
  const lean = leanOf(input);
  const mood = last.reversed ? "concern" : "tease";
  const lines: ReaderLine[] = kind(
    ai?.opinion ? turns(ai.opinion, mood, undefined, speakAI) : turns(`Còn đây là ý riêng của ta. ${getCard(last.cardId).nguyet}`, mood),
    "opinion",
  );

  const single = draws.length === 1 ? getCard(draws[0].cardId) : null;
  // Lá có hay không chưa nghiêng về bên nào thì luôn mời. Còn lại do Nguyệt tự thấy bàn thiếu gì (readAI.ts);
  // không có lời AI thì đoán bằng lá ngược.
  const offerClarifier =
    spread.clarifiers &&
    (lean === "chua_ro" ||
      (lean === null && single !== null && single.yes_no === "maybe") ||
      (ai
        ? ai.invite !== null
        : draws.filter((d) => d.reversed).length >= 2 || (spread.id === "situation_obstacle_advice" && draws[1]?.reversed === true)));

  // PERSONA: chỉ mời rút thêm khi có lý do, và nói ra lý do. Không có lý do thì không mời; khách vẫn có hai nút để chọn.
  if (offerClarifier) {
    lines.push({
      tag: "think",
      // là lời của chính nàng: có mặt trong kịch bản (scriptOf), để lá rút thêm trả lời đúng điều nàng vừa muốn xem
      kind: "opinion",
      text:
        ai?.invite ??
        (n === 1
          ? "Một lá này chưa đủ để ta nói chắc. Cậu có muốn rút thêm một lá để xem nó nghiêng về bên nào không?"
          : "Mấy lá này đang nói ngược nhau. Cậu có muốn rút thêm một lá để ta biết nên nghe bên nào hơn không?"),
    });
  } else if (n > 1) {
    // không mời rút thêm thì khép phần đọc từng lá bằng một câu ngắn, để hàng nút không hiện ngay dưới một câu giải nghĩa
    const COUNT: Record<number, string> = { 2: "Hai", 3: "Ba", 4: "Bốn", 5: "Năm", 10: "Mười" };
    lines.push({ tag: "neutral", text: `${COUNT[n] ?? n} lá đã lật hết rồi.` });
  }
  return { lines, offerClarifier };
}

/** Cả bàn ghép từ dữ liệu, khi không có lời AI. */
export function composeReading(input: ComposeInput): { lines: ReaderLine[]; offerClarifier: boolean } {
  const end = endingLines(input, null);
  return { lines: [...openingLines(input, false), ...input.draws.flatMap((_, i) => cardLines(input, i, null)), ...end.lines], offerClarifier: end.offerClarifier };
}

/** Lời đọc mặc định (khách bấm "Nói tiếp đi" ở mọi điểm dừng): dùng để lưu vào sổ. */
export const defaultFlow = (lines: ReaderLine[]): ReaderLine[] => lines.flatMap(({ stop, ...l }) => (stop ? [l, ...stop.tiep] : [l]));

/** Lời AI đáp câu khách gõ giữa buổi, gom dần thành lượt như lời đọc. */
export const turnVoice = () => gatherAI((text) => ({ tag: "gentle", text }));

/** Khách ngắt lời để hỏi đúng điều Nguyệt sắp nói tới: một câu ngắn rồi nàng nói tiếp. */
export const soonLine = (): ReaderLine => ({ tag: "gentle", text: pick(["Ta sắp nói tới chuyện cậu hỏi đây.", "Cậu hỏi đúng lúc, ta đang định nói chuyện đó."]) });

/** Câu dự phòng khi không viết được lời đáp (lỗi, hết giờ, lời không qua kiểm). */
export function turnFallback(mode: "dung" | "ngat" | "cuoi"): ReaderLine[] {
  const text = {
    dung: "Ừ, ta nghe rồi. Cậu cứ nhớ điều đó, giờ nghe ta nói nốt lá này đã.",
    ngat: "Ừ, ta nghe rồi. Để ta nói nốt lá này đã, rồi cậu hỏi lại ta nhé.",
    cuoi: "Câu này thì mấy lá trên bàn chưa trả lời được. Những gì thấy ở đây, ta đã nói hết với cậu rồi.",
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

/** Lời AI về lá làm rõ, gom dần thành lượt; lượt đầu gọi tên lá và lật nó. */
export function clarifierVoice(d: Draw) {
  const card = getCard(d.cardId);
  const title = speak(`Lá làm rõ: ${cardTitle(card, d.reversed)}.`);
  const tag = tagFor(card, d.reversed);
  return gatherAI((text, i) => (i === 0 ? { tag: "reveal", text: `${title} ${text}`, revealPosition: -1, kind: "meaning" } : { tag, text, kind: "meaning" }));
}

/** Lá làm rõ không tự mời thêm lá nữa; hết lượt thì nói rõ vì sao dừng. */
export const clarifierEnd = (index: number): ReaderLine[] =>
  index + 1 >= MAX_CLARIFIERS ? [{ tag: "neutral", text: "Bàn đã đủ chật rồi. Rút thêm chỉ làm nó rối hơn. Để ta gom lại cho cậu nghe." }] : [];

/** Lá làm rõ ghép từ dữ liệu, khi không có lời AI. */
export function composeClarifier(d: Draw, topic: Topic, index: number): ReaderLine[] {
  const card = getCard(d.cardId);
  const o = orient(d);
  return [
    ...kind(revealWith(`Lá làm rõ: ${cardTitle(card, d.reversed)}.`, card.hinh_anh, "reveal", -1), "image"),
    ...kind(turns(`${card.chu_de[topic][o]} ${card.loi_khuyen[o]}`, tagFor(card, d.reversed)), "meaning"),
    ...clarifierEnd(index),
  ];
}

/** Lời AI gom cả bàn, gom dần thành lượt. */
export const closingVoice = () => gatherAI((text) => ({ tag: "warm", text }));

/** `ai`: lời gom Claude viết (`lines`: các lượt đã nói), lời dặn và từ khóa (readAI.ts); không có thì ghép từ dữ liệu. */
export function composeClosing(input: {
  topic: Topic;
  draws: Draw[];
  clarifiers: Draw[];
  ai?: { lines: ReaderLine[]; synthesis: string; advice: string | null; themes: string[] } | null;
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
  const advice = ai?.advice ?? speak(lastCard.loi_khuyen[orient(last)]);
  // từ khóa AI chọn chỉ dùng khi đủ để làm dấu trong sổ, không thì lấy từ khóa đầu của từng lá
  const themes = ai && ai.themes.length >= 2 ? ai.themes.slice(0, 4) : words;
  const summary = ai ? ai.synthesis : `Các lá nói về: ${words.join(", ")}. Lời dặn: ${advice}`;
  const lines: ReaderLine[] = [
    // Có lời AI thì lời gom lại đã tự kết bằng điều khách mang về; không chen câu khuôn "Nếu cậu chỉ nhớ một điều".
    ...(ai
      ? ai.lines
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
