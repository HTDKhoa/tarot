"use client";
import dynamic from "next/dynamic";
import { sessionGet, sessionSet, storageGet, storageSet } from "@/lib/storage";
import { EMERGENCY, SUPPORT_LINES, isCrisis } from "@/lib/safety";
import { captureFlight } from "@/lib/cardFlight";
import { placeExtra, rearrange, rememberTalk, slideTalk, widenBook } from "@/lib/placeCards";
import { PageLink } from "@/components/ui/PageLink";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BootSplash } from "./BootSplash";
import { Cinema, layDeck, gatherRibbon } from "./Cinema";
import { Doorway } from "./Doorway";
import { ForestStill } from "./ForestStill";
import { doorway, meltDoorway, walkThrough } from "@/lib/doorway";
import { playSound, setHush, setupSound } from "@/lib/sound";
import { Spoken } from "./Spoken";
import { Dialogue } from "./Dialogue";
import { GoogleSignIn } from "./GoogleSignIn";
import { goToGoogle } from "@/lib/googleAuth";
import type { LogEntry } from "./Notebook";
import { Portrait } from "./Portrait";
import { Prologue } from "./Prologue";

// Bàn và sổ nạp chậm bằng React.lazy, mỗi phần MỘT lời import dùng chung cho lần làm nóng lúc rảnh (effect bên dưới)
// và lần dựng thật. next/dynamic tách chunk riêng cho lời import nằm trong nó, nên làm nóng bằng import() rời chỉ tải
// một bản sao không ai dùng, còn bản thật vẫn phải chờ mạng đúng lúc máy quay lia xuống bàn.
const loadTableView = () => import("./TableView").then((m) => ({ default: m.TableView }));
const loadNotebook = () => import("./Notebook").then((m) => ({ default: m.Notebook }));
const TableView = lazy(loadTableView);
const Notebook = lazy(loadNotebook);
import { TIGHT, useMedia } from "@/lib/useMedia";
import { TopBar, type Me } from "./TopBar";
import { TypeBox } from "./TypeBox";
import { NameForm } from "./NameForm";
import { sceneStore, useScene, whenPainted } from "@/lib/store";
import { calm } from "@/lib/motion";
import { tableCards } from "@/lib/tableCards";
import { tableRig } from "@/lib/tableRig";
import { isSupabaseConfigured, vnHour } from "@/lib/config";
import { NAME_KEY } from "@/lib/callName";
import { isStranger } from "@/lib/supabase/session";
import { ASK_AGAIN, ASK_TODAY, CHOOSE_INVITES, DRAW_INVITES, FORM_INVITES, LOOKING, RECALL_SKIP, SHUFFLED, feelsLikeAsking, greeting, niceToMeet, recallAnswer, recallAsk, vary, welcomeBack, welcomeNew, type Recall } from "@/lib/tarot/greeting";
import { MAX_TYPED, SELECTABLE_SPREADS, SPREADS, type SpreadId } from "@/lib/tarot/spreads";
import { claimInvite, inviteSeen, keepInvite, markInviteSeen } from "@/lib/invite";
import { InviteSlip } from "./InviteSlip";
import { INVITE_MAX, formatVnd, hasGift, payFor, priceOf, shortMessage, type Pay, type PlanStatus } from "@/lib/plans";
import type { DrawnCard, ReaderLine, Topic } from "@/lib/tarot/types";
import { scriptOf, type Exchange, type Script } from "@/lib/tarot/script";

// Cảnh 3D (hoặc ảnh tĩnh nếu không có WebGL) chỉ chạy ở trình duyệt. page.tsx đã tải trước mã cảnh và ảnh lớp rừng từ HTML; ở đây
// không import sớm, vì chạy mã three.js mất cả giây trên điện thoại yếu và chen lên trước lúc nút bấm được.
const SceneStage = dynamic(() => import("../scene/SceneStage"), { ssr: false });

type Phase =
  | "menu"
  // Nguyệt hỏi khách muốn được gọi là gì: ngay sau lời chào đầu tiên, hay khi khách bấm "Đổi tên gọi"
  | "naming"
  // khách quen: Nguyệt hỏi thăm chuyện lần trước, khách bấm một câu để đáp rồi mới tới menu
  | "recalling"
  | "form"
  // Nguyệt đọc câu hỏi, gợi ý cách trải; khách đồng ý (proposing) hay tự chọn (choosing) rồi mới rút lá
  | "suggesting"
  // câu hỏi mơ hồ quá: Nguyệt hỏi lại một câu trước khi gợi ý cách trải; khách đáp hay bỏ qua đều được
  | "asking"
  | "proposing"
  | "choosing"
  | "picking"
  | "reading"
  | "replying"
  | "deciding"
  | "closing"
  | "summary"
  | "shuffling"
  | "done"
  | "daily"
  | "crisis"
  | "message"
  | "quota"
  | "login";

const countWords = (n: number) => (n === 1 ? "một lá" : `${n} lá`);
/** Lời Nguyệt gợi ý cách trải: câu lý do (AI viết theo câu hỏi; không có thì câu viết sẵn của cách ấy) rồi tên và số lá. */
const proposalText = (id: SpreadId, reason: string | null) =>
  reason ?? SPREADS[id].reason;
/**
 * Thứ tự trong danh sách chọn: cách Nguyệt gợi ý, rồi những cách cùng chuyện với nó (hai cách trải tình yêu đi với nhau),
 * rồi các cách còn lại. Điện thoại chỉ hiện SHORT_LIST cách đầu, phần sau nằm sau một nút (globals.css .spread-choices).
 */
const isLove = (id: SpreadId) => id.startsWith("love_");
const rankSpreads = (first: SpreadId) => {
  const rank = (id: SpreadId) => (id === first ? 0 : isLove(id) === isLove(first) ? 1 : 2);
  return [...SELECTABLE_SPREADS].sort((a, b) => rank(a) - rank(b));
};
const SHORT_LIST = 3;
interface Draw { cardId: number; reversed: boolean }
interface Ctx {
  question: string;
  readingId: string | null;
  demo: boolean;
  topic: Topic;
  spread: SpreadId;
  draws: Draw[];
  clarifiers: Draw[];
  clarifiersLeft: number;
  pay?: Pay;
}

/** "còn 2 lượt tháng này" (gói cũ), "tiền trà còn 37.100đ", hay "còn một lượt xem thử". */
function statusText(s: PlanStatus): string {
  if (s.dev) return "không giới hạn (chế độ phát triển)";
  if (s.used < s.limit) return `còn ${s.limit - s.used} lượt tháng này`;
  if (hasGift(s)) return `còn ${s.gifts} lượt ta tặng`;
  return s.trial && s.balance < priceOf("yes_no").need ? "còn một lượt xem thử" : `tiền trà còn ${formatVnd(s.balance)}`;
}
/** Giá báo cho khách trước khi trải theo cách này. */
function priceText(s: PlanStatus, id: SpreadId): string {
  const pay = payFor(s, id);
  if (pay === "thu") return `${hasGift(s) ? "Lượt ta tặng vì cậu rủ bạn" : "Lượt xem thử"}, không mất tiền. Chưa có phần hỏi thêm và rút thêm lá.`;
  if (pay === "vi") return `Khoảng ${formatVnd(priceOf(id).from)}, hỏi thêm nhiều có thể tới ${formatVnd(priceOf(id).to)} · ${statusText(s)}`;
  return `${pay === "goi" ? "Tốn 1 lượt · " : ""}${statusText(s)}`;
}

/**
 * Khách lạ dừng trước cửa: người trong nhà chưa biết khách là ai nên hỏi tên trước.
 * Nút chỉ ghi "Ghi tên", không gắn tên nhà cung cấp: hiện chỉ có Google, sau này thêm cách khác.
 * "retry": vừa đi ghi tên mà sổ chưa ghi được (Google hay Supabase trả lỗi về /?loi=dang-nhap).
 */
type Gate = "stranger" | "retry";
const GATE_LINES: Record<Gate, ReaderLine[]> = {
  stranger: [
    { tag: "warm", text: "Lần đầu cậu tới đây nhỉ. Cho ta xin cái tên, để lần sau còn nhớ." },
  ],
  retry: [
    { tag: "concern", text: "Ta chưa ghi được tên cậu. Lỗi ở phía ta, không phải do cậu." },
    { tag: "warm", text: "Cậu thử lại giúp ta nhé." },
  ],
};

/** Các bước diễn ra trên mặt bàn: máy tự hạ xuống bàn khi bắt đầu, khách đổi góc được bất cứ lúc nào. */
const TABLE_PHASES: Phase[] = ["shuffling", "picking", "reading", "replying", "deciding", "closing", "summary", "daily"];
/** Từ lúc Nguyệt luận bài: tiếng nền lùi lại một nửa. */
const READING_PHASES: Phase[] = ["reading", "replying", "deciding", "closing", "summary", "daily"];
const toTable = () => {
  rememberTalk();
  sceneStore.set({ stage: "table" });
};
const toFace = () => {
  if (sceneStore.get().stage !== "table") return;
  rememberTalk();
  sceneStore.set({ stage: "inside" });
};
/**
 * Một trục dọc duy nhất: mặt Nguyệt ở trên, mặt bàn ở giữa, cuốn sổ ở dưới cùng.
 * Đi xuống: mặt → bàn → mở sổ (điện thoại). Đi lên: gập sổ → mặt Nguyệt.
 */
function verticalStep(dir: "up" | "down", o: { notebookOpen: boolean; docked: boolean; hasNotebook: boolean; setNotebookOpen: (v: boolean) => void }) {
  const onTable = sceneStore.get().stage === "table";
  if (dir === "up") {
    if (onTable && o.notebookOpen && !o.docked) o.setNotebookOpen(false);
    else toFace();
  } else if (!onTable) toTable();
  else if (o.hasNotebook && !o.docked) o.setNotebookOpen(true);
}
/** Nguyệt xào bài tối thiểu chừng này rồi mới trải dải (bỏ qua khi người dùng chọn giảm chuyển động). */
const SHUFFLE_MS = 1700;
const shuffleTime = () => new Promise((r) => setTimeout(r, window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : SHUFFLE_MS));
/** Vuốt / cuộn bắt đầu trên một nút, ô nhập hay vùng cuộn thì không tính là đổi góc máy. */
const isInteractive = (t: EventTarget | null) => t instanceof Element && !!t.closest("button, a, textarea, input, select, [data-scrollable]");
/**
 * Lăn chuột hay vuốt ở đây có được đổi góc máy không. Lá bài và nút thì được (chúng chiếm gần hết mặt bàn, bỏ qua là khách thấy
 * bàn đứng im); chỗ đang tự cuộn (sổ dài, lời thoại dài, dải bài), ô nhập và lớp phủ xem to lá thì không.
 */
const movesCamera = (t: EventTarget, root: Element) => {
  if (!(t instanceof Element) || !root.contains(t) || t.closest("textarea, input, select, .fan-zone")) return false;
  for (let el: Element | null = t; el && el !== root; el = el.parentElement)
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return false;
  return true;
};

/** Thời gian lớp phủ mờ vào/ra (khớp transition của .stage-fade). */
const FADE_MS = 550;

/** Một phần trả lời của máy chủ; `more` là còn phần nữa đang tới. Các ô khác tùy tuyến API. */
interface Part {
  more?: boolean;
  lines?: ReaderLine[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

/**
 * Lời đọc của bàn đang trải: máy chủ gửi từng lá một (từ lúc khách còn đang chọn lá), Nguyệt nói từng câu một.
 * `next`: câu kế chưa nói; `writing`: máy chủ còn viết; `awaited`: Nguyệt đã nói tới câu mới nhất, có câu mới thì nói luôn.
 */
interface Voice {
  lines: ReaderLine[];
  next: number;
  writing: boolean;
  awaited: boolean;
  /** đường đứt giữa chừng: đọc hết phần đã có rồi báo */
  cut: boolean;
  /** gọi khi có phần lời đầu tiên, hay biết chắc là không có */
  wake?: () => void;
}
const newVoice = (): Voice => ({ lines: [], next: 0, writing: false, awaited: false, cut: false });

/** Đọc phản hồi NDJSON từng dòng: mỗi lần gọi trả về đối tượng JSON kế tiếp. */
function ndjsonReader(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  return async function next() {
    for (;;) {
      const i = buf.indexOf("\n");
      if (i >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        return JSON.parse(line);
      }
      const { value, done } = await reader.read();
      if (done) throw new Error("hết dữ liệu");
      buf += decoder.decode(value, { stream: true });
    }
  };
}

/** Các phần của một trả lời: NDJSON thì mỗi dòng một phần, JSON thường (lỗi, từ chối, bản demo một file) là phần duy nhất. */
async function* partsOf(r: Response, wait: number): AsyncGenerator<Part, void> {
  if (!r.ok || !r.body || !r.headers.get("content-type")?.includes("ndjson")) {
    yield await r.json().catch(() => ({}));
    return;
  }
  const next = ndjsonReader(r.body);
  for (;;) {
    const part: Part = await timeout(next(), wait);
    yield part;
    if (!part.more) return;
  }
}

/** Đã dừng vì khủng hoảng thì khóa trải bài tới hết phiên (đóng tab). */
const CRISIS_KEY = "nguyet_crisis";
const CRISIS_RETURN: ReaderLine[] = [{ tag: "gentle", text: "Ta vẫn ở đây. Hôm nay ta cất bài rồi. Ta chỉ muốn biết cậu đang an toàn." }];
/** Lời báo lỗi: nói cái gì chưa xong, lỗi ở phía ai, và bước tiếp theo. Không hứa điều máy không biết chắc. */
const FAIL = {
  askNetwork: "Mạng vừa chập chờn nên ta chưa xào bài được. Câu hỏi của cậu vẫn còn đây, cậu gửi lại nhé.",
  askServer: "Ta chưa xào bài được, lỗi ở phía ta chứ không phải do cậu. Câu hỏi vẫn còn đây, cậu gửi lại nhé.",
  name: "Mạng vừa chập chờn nên ta chưa ghi được tên cậu. Lát nữa cậu nói lại ta nghe nhé.",
  daily: "Mạng vừa chập chờn nên ta chưa rút được lá hôm nay. Cậu thử lại nhé.",
  clarify: "Mạng vừa chập chờn nên chưa rút thêm được. Cậu rút lại, hoặc để ta tóm lại luôn cũng được.",
  finish: "Mạng vừa chập chờn nên ta chưa tóm lại được. Bài vẫn còn nguyên trên bàn, cậu bấm lại nhé.",
  /** lá đã rút (đã trừ tiền) mà lời đọc không tới: khách có sổ thì mở nhật ký, không bắt hỏi lại cho mất tiền lần nữa */
  linesSaved: "Mạng vừa chập chờn nên lời ta chưa tới đủ. Mấy lá cậu chọn đã có trong nhật ký, lát nữa cậu mở ra xem nhé, không cần hỏi lại đâu.",
  clarifyLost: "Lá đã nằm trên bàn, nhưng mạng vừa chập chờn nên lời ta chưa tới đủ.",
  linesLost: "Bài đã rút rồi nhưng mạng vừa chập chờn, lời ta chưa tới đủ. Câu hỏi vẫn còn đây, cậu gửi lại nhé.",
};
/** Chờ mỗi phần lâu hơn chừng này thì coi như đường đã đứt, Nguyệt báo và cho hỏi lại (không để sương trôi mãi). */
const WAIT = { name: 15000, suggest: 25000, draw: 30000, lines: 90000, turn: 35000 };

const ASK_NAME = "Cậu muốn ta gọi là gì?";

/**
 * Khách gõ chữ giữa buổi: đáp ở điểm dừng (dung), ngắt lời (ngat), hay hỏi thêm khi đã đọc xong (cuoi);
 * hoặc đáp câu Nguyệt hỏi lại về chính câu hỏi, trước khi trải (truoc: không gửi tới api/reading/turn).
 * `prompt` là câu Nguyệt vừa nói, hiện ngay trên ô gõ.
 */
interface Reply {
  mode: "dung" | "ngat" | "cuoi" | "truoc";
  at: number | "end";
  frame: number;
  prompt: string;
  /** lời nói tiếp khi khách bấm "Nói tiếp đi" ở điểm dừng */
  tiep: ReaderLine[];
  /** câu hiện lại khi khách thôi không hỏi thêm */
  back?: ReaderLine;
  /** Nguyệt vừa hỏi lại và khách đang đáp: không tính vào số câu được hỏi */
  asked?: boolean;
}
const ASK_MORE = "Cậu muốn hỏi thêm gì về mấy lá này?";
const ASK_SKIPPED = "Ừ, cậu không kể cũng không sao.";
const TURN_LINES = {
  fail: "Mạng vừa chập chờn, ta chưa nghe được câu cậu vừa nói.",
  done: "Hôm nay cậu hỏi ta đủ rồi. Mấy lá này cũng chỉ nói được tới đây thôi.",
};
/** Hết giờ thì từ chối, để chỗ gọi rơi vào nhánh lỗi mạng sẵn có. */
const timeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("hết giờ")), ms))]);
/** đã nghe chuyện bộ bài đi lạc (Prologue) */
const STORY_KEY = "nguyet_nghe_chuyen";
/** "Ngồi thêm một lúc": Nguyệt ở lại bầu bạn, không bài, không khuyên; lần lượt từng câu. */
const CRISIS_STAY: ReaderLine[] = [
  { tag: "gentle", text: "Ừ, cậu cứ ngồi đây. Ta không đi đâu cả." },
  { tag: "gentle", text: "Không cần nói gì cũng được. Ta vẫn ngồi đây với cậu." },
  { tag: "gentle", text: "Nếu thấy nặng quá, gọi cho một người cậu tin. Ta vẫn ở đây khi cậu quay lại." },
];

export default function HomeClient() {
  const stage = useScene((s) => s.stage);
  const fade = useScene((s) => s.fade);
  const [leavingTable, setLeavingTable] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [visited, setVisited] = useState(false);
  /** khách tới lần đầu: kể chuyện bộ bài đi lạc trước khi hiện bìa rừng */
  const [prologue, setPrologue] = useState(false);
  const [phase, setPhase] = useState<Phase>("menu");
  // more: lời còn đang tới, hộp thoại đọc hết phần đã có thì chờ chứ chưa khép
  const [script, setScript] = useState<{ id: number; lines: ReaderLine[]; more?: boolean }>({ id: 0, lines: [] });
  const setLines = (lines: ReaderLine[], more = false) => setScript((s) => ({ id: s.id + 1, lines, more }));
  /** nối thêm lời vào kịch bản Nguyệt đang nói */
  const addLines = (lines: ReaderLine[], more: boolean) => setScript((s) => ({ id: s.id, lines: [...s.lines, ...lines], more }));
  const [cards, setCards] = useState<DrawnCard[]>([]);
  /** bảng mời bạn đang mở */
  const [invite, setInvite] = useState<{ fresh: boolean } | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  /** đang bước qua cửa: hộp thoại chờ tới khi thấy mặt Nguyệt; walking: đang nhìn căn phòng qua khung cửa (Doorway) */
  const [entering, setEntering] = useState(false);
  /** khách bấm vào nhà khi cảnh 3D còn đang dựng: nút báo chờ */
  const [lighting, setLighting] = useState(false);
  const [walking, setWalking] = useState(false);
  // lá Nguyệt đang nói tới: tay chỉ vào, ánh nến thắp
  const [active, setActive] = useState<number | null>(null);
  const [ctx, setCtx] = useState<Ctx | null>(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  // lời đọc của bàn đang trải; dọn bàn thì thay cái mới, nên lời của buổi cũ tới muộn không lẫn vào buổi sau
  const voice = useRef<Voice>(newVoice());
  // Đối đáp giữa buổi: kịch bản theo lá (để gửi kèm ở chế độ demo) và chỗ của từng câu trong lá ("Khoan đã")
  const [talk, setTalk] = useState<{ script: Script; frames: Map<ReaderLine, number> } | null>(null);
  const [turnsLeft, setTurnsLeft] = useState(MAX_TYPED);
  const [reply, setReply] = useState<Reply | null>(null);
  /** các lần trao đổi, chỉ dùng ở chế độ demo (máy chủ không có sổ để ghi) */
  const exchanges = useRef<Exchange[]>([]);
  // Tổng kết cuối phiên: nằm ở trang cuối cuốn sổ trên bàn.
  const [recap, setRecap] = useState<{ themes: string[]; advice: string; paid?: { charged: number; balance: number } | null } | null>(null);
  // Cuốn sổ của Bấc: mọi câu Nguyệt nói trong phiên, gắn với lá đang được lật lúc đó.
  const [log, setLog] = useState<LogEntry[]>([]);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const currentCard = useRef<number | null>(null);
  // Câu chào ra về để dành tới lúc máy ngẩng lên mặt Nguyệt.
  const [farewell, setFarewell] = useState<ReaderLine | null>(null);
  // câu hỏi vừa gửi, để sổ đã ghi được câu hỏi ngay trong lúc xào bài (trước khi máy chủ trả lá)
  const [askedQuestion, setAskedQuestion] = useState("");
  const [lastAsk, setLastAsk] = useState<string | null>(null);
  // chỉ điền sẵn form khi "Hỏi lại" sau lỗi; "Trải bài", "Hỏi điều khác" luôn mở form trống
  const [prefill, setPrefill] = useState<string | null>(null);
  // lỗi vừa rồi đến từ đâu, để nút "thử lại" làm đúng việc đó
  // "diary": lá đã rút và đã lưu, chỉ lời đọc chưa tới: mời mở phiên trong nhật ký thay vì hỏi lại
  const [retry, setRetry] = useState<"ask" | "daily" | "diary" | null>(null);
  const drawing = useRef(false);
  // chữ chờ trong hộp thoại lúc chờ máy chủ: "xào bài" chỉ đúng khi đang rút lá thật; gom lại và lá của ngày nói khác
  const [waitNote, setWaitNote] = useState<string | undefined>(undefined);
  // Nguyệt vừa hỏi "có muốn rút thêm một lá không": nút ở bước quyết định trả lời đúng câu hỏi ấy
  const [invited, setInvited] = useState(false);
  // Desktop: sổ nằm mở sẵn bên phải khăn.
  const docked = useMedia("(min-width: 1024px) and (min-aspect-ratio: 4/3)");
  const tight = useMedia(TIGHT);

  // Máy chủ thiếu cấu hình (production): đóng cửa, không cho vào nhà.
  const [closed, setClosed] = useState(false);
  const [crisisLocked, setCrisisLocked] = useState(false);
  const [recall, setRecall] = useState<Recall | null>(null);
  /** mỗi lần mở trang chỉ xin câu hỏi thăm một lần */
  const recallAsked = useRef(false);
  const [gate, setGate] = useState<Gate | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [stayIndex, setStayIndex] = useState(0);
  // cách trải Nguyệt gợi ý cho câu hỏi vừa gửi, cùng số dư của khách (để báo giá và khoá cách trải chưa đủ tiền)
  // text: lời gợi ý Nguyệt đã nói, để "Quay lại" từ danh sách cách trải nói lại đúng câu ấy mà không hỏi máy chủ lần nữa
  const [proposal, setProposal] = useState<{ question: string; spread: SpreadId; status: PlanStatus | null; text: string } | null>(null);

  useEffect(() => {
    const warm = () => {
      void loadTableView();
      void loadNotebook();
    };
    if (stage !== "forest") {
      warm();
      return;
    }
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(warm, 2000);
    return () => clearTimeout(timer);
  }, [stage]);
  const [shortAsked, setShortAsked] = useState(false);
  /** Điện thoại: khách đã bấm xem đủ các cách trải. */
  const [allSpreads, setAllSpreads] = useState(false);
  const spreadList = useRef<HTMLDivElement>(null);

  /** lần hỏi "khách là ai" lúc mở trang: khách bấm vào nhà sớm thì chờ đúng lần này, không hỏi lại từ đầu */
  const firstMe = useRef<Promise<Me | null> | null>(null);
  const loadMe = useCallback(async () => {
    // khách lạ (đa số lượt mở trang): không có gì để hỏi máy chủ, lời chào soạn ngay ở đây
    if (isStranger()) {
      const j: Me = { configured: true, user: null, name: null, askName: false, status: null, greeting: greeting({ hour: vnHour(), returning: false }) };
      setMe(j);
      return j;
    }
    const r = await fetch("/api/me", { cache: "no-store" }).catch(() => null);
    if (!r?.ok) {
      setClosed(r?.status === 503);
      return null;
    }
    const j = (await r.json()) as Me;
    if (j.user) void claimInvite();
    if (!j.configured) {
      // không có sổ khách: tên nằm trong trình duyệt, nên lời chào cũng soạn ở đây
      const saved = storageGet(NAME_KEY);
      j.name = saved || null;
      j.askName = saved === null;
      j.greeting = greeting({ name: j.name, hour: vnHour(), returning: !j.askName, askName: j.askName });
    }
    setMe(j);
    return j;
  }, []);

  useEffect(() => {
    // Đọc trạng thái đăng nhập và localStorage (chỉ có ở trình duyệt) sau khi mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    firstMe.current = loadMe();
    setVisited(storageGet("nguyet_visited") === "1");
    if (sessionGet(CRISIS_KEY) === "1") {
      setCrisisLocked(true);
      setPhase("crisis");
      setScript((s) => ({ id: s.id + 1, lines: CRISIS_RETURN }));
    } else if (draft) {
      // rời trang giữa lúc viết câu hỏi (xem Quyền riêng tư, Bộ bài…) rồi quay lại: mở đúng ô ấy với câu còn dở
      setPrefill(draft);
      setPhase("form");
    }
    const params = new URLSearchParams(location.search);
    if (params.has("moi")) {
      keepInvite(params.get("moi"));
      history.replaceState(null, "", "/");
    }
    if (params.get("vao") === "1") {
      sceneStore.set({ stage: "inside" });
      history.replaceState(null, "", "/");
    } else if (params.get("loi") === "dang-nhap") {
      // ghi tên không thành: đưa khách về lại trước cửa, người trong nhà nói rõ chuyện và mời thử lại
      setGate("retry");
      sceneStore.set({ stage: "gate" });
      history.replaceState(null, "", "/");
    } else if (storageGet("nguyet_visited") !== "1" && storageGet(STORY_KEY) !== "1") setPrologue(true);
  }, [loadMe]);

  // Giữ lớp DOM mặt bàn sống thêm một nhịp khi ngẩng lên mặt Nguyệt để lá bài và sổ trượt theo mặt bàn 3D rồi mới gỡ
  useEffect(() => {
    let prev = sceneStore.get().stage;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = sceneStore.subscribe(() => {
      const next = sceneStore.get().stage;
      if (next === prev) return;
      const wasTable = prev === "table";
      prev = next;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (wasTable && next === "inside") {
        setLeavingTable(true);
        timer = setTimeout(() => setLeavingTable(false), 750);
      } else {
        setLeavingTable(false);
      }
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);

  // vừa vào nhà mà chưa nói gì thì Nguyệt chào
  const greetingNow = stage === "inside" && phase === "menu" && script.lines.length === 0 && me ? me.greeting : null;
  const lines = greetingNow ?? script.lines;
  /** lời chào kết bằng câu hỏi tên: nói xong thì mở ô gõ tên, chưa hiện menu */
  const askingName = !!greetingNow && !!me?.askName;

  const enterHouse = async (skip = false) => {
    // Mọi khách đều bước thẳng qua cửa vào gặp Nguyệt và rút được Lá bài của ngày;
    // chỉ mời ghi tên khi khách bấm "Trải bài" (startReading).
    const who = me ?? (await firstMe.current) ?? (await loadMe());
    await walkIn(who, skip);
  };

  /**
   * Khách quen: xin máy chủ câu hỏi thăm chuyện lần trước trong lúc khách còn đang đi vào. Trả về hàm gọi khi tới ghế: có câu rồi
   * thì Nguyệt hỏi thăm thay lời chào; chưa có thì chào như thường, không bắt khách chờ.
   */
  const fetchRecall = (who: Me | null) => {
    if (!who?.user || who.askName || crisisLocked || phase !== "menu" || script.lines.length || recallAsked.current) return () => {};
    recallAsked.current = true;
    if (!feelsLikeAsking()) return () => {};
    let got: Recall | null = null;
    void fetch("/api/recall", { method: "POST" })
      .then((r) => r.json())
      .then((j) => (got = j.recall ?? null))
      .catch(() => {});
    return () => {
      if (!got) return;
      setRecall(got);
      say(recallAsk(got, who.name), "recalling");
    };
  };

  const walkIn = async (who: Me | null, skip = false) => {
    storageSet("nguyet_visited", "1");
    const meet = fetchRecall(who);
    // máy yếu: khách bấm khi mới có ảnh tĩnh, chờ cảnh thật rồi mới cất bước; cảnh kẹt mạng thì 8 giây sau vẫn vào
    if (sceneStore.get().painted !== "forest") {
      setLighting(true);
      await whenPainted("forest", 8000);
      setLighting(false);
    }
    setEntering(true);
    // chờ cảnh trong nhà thật sự lên màn (dựng shader lần đầu có thể khựng) rồi mới cho sáng lên,
    // để lớp phủ không lui đi trên một khung hình cũ của bìa rừng; hộp thoại cũng chờ tới lúc ấy
    const arrive = () => {
      meet();
      sceneStore.set({ stage: "inside" });
      void whenPainted("house").then(() => {
        setEntering(false);
        sceneStore.set({ fade: 0 });
      });
    };
    const fadeIn = () => {
      doorway.since = null;
      sceneStore.set({ fade: 1 });
      setTimeout(arrive, FADE_MS);
    };
    // giảm chuyển động: bỏ cảnh máy tiến tới cửa, chỉ mờ đen rồi vào nhà
    if (skip || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return fadeIn();
    // Một cú máy liền: máy đi từ lối mòn qua khung cửa tới ghế khách (CameraRig, DoorRoom); tới nơi cảnh trong nhà mới thay vào bên dưới.
    setWalking(true);
    sceneStore.set({ stage: "door" });
    if (await walkThrough()) {
      meet();
      sceneStore.set({ stage: "inside" });
      await whenPainted("house");
      setEntering(false);
      await meltDoorway();
    } else fadeIn(); // không có cảnh 3D để đi
    setWalking(false);
  };

  const leave = () => {
    sceneStore.set({ fade: 1 });
    setTimeout(() => {
      resetTable();
      setLines(crisisLocked ? CRISIS_RETURN : []);
      setPhase(crisisLocked ? "crisis" : "menu");
      // ra rồi vào lại thì Nguyệt chào câu khác
      setMe((m) => m && !m.askName && (m.user || !m.configured) ? { ...m, greeting: greeting({ name: m.name, hour: vnHour(), returning: true }) } : m);
      sceneStore.set({ stage: "forest", tag: "neutral" });
      void whenPainted("forest").then(() => sceneStore.set({ fade: 0 }));
    }, calm() ? 0 : FADE_MS);
  };

  const resetTable = () => {
    setInvited(false);
    setCards([]);
    setRevealed(new Set());
    setActive(null);
    setCtx(null);
    setPicked([]);
    setRecap(null);
    setLog([]);
    setNotebookOpen(false);
    setFarewell(null);
    currentCard.current = null;
    setTalk(null);
    setTurnsLeft(MAX_TYPED);
    setReply(null);
    voice.current = newVoice();
    exchanges.current = [];
  };

  const say = (l: ReaderLine[], next: Phase, more = false) => {
    setPhase(next);
    setLines(l, more);
  };

  const showSignInRetry = () => {
    setSigningIn(false);
    if (sceneStore.get().stage === "inside") {
      say(GATE_LINES.retry, "login");
      return;
    }
    setGate("retry");
    sceneStore.set({ stage: "gate" });
  };

  const login = async () => {
    if (!isSupabaseConfigured()) return;
    setSigningIn(true);
    // thành công thì trình duyệt đã sang trang Google; lỗi thì ở lại đúng chỗ và mời thử lại
    if (!(await goToGoogle("/?vao=1").catch(() => false))) showSignInRetry();
  };

  // Ghi tên bằng nút Google ngay trên trang: phiên đã mở mà không rời trang, nên tự vào nhà (nếu đang ngoài thềm),
  // Nguyệt chào đã: khách mới thì nàng hỏi tên gọi, khách quen thì về menu để khách tự chọn.
  const afterSignIn = async () => {
    setSigningIn(false);
    setGate(null);
    const who = await loadMe();
    if (sceneStore.get().stage !== "inside") {
      say([], "menu");
      await walkIn(who);
      return;
    }
    if (who?.askName) {
      setMe({ ...who, greeting: welcomeNew() });
      say([], "menu");
      return;
    }
    resetTable();
    say(welcomeBack(who?.name ?? null), "menu");
  };
  const signInFailed = () => showSignInRetry();

  const backToForest = () => {
    setGate(null);
    sceneStore.set({ stage: "forest" });
  };

  // chuỗi rỗng: khách muốn cứ gọi "cậu". Không lưu được thì menu vẫn mở, lần sau vào nhà Nguyệt hỏi lại.
  const saveName = async (name: string) => {
    if (isCrisis(name)) return enterCrisis(name);
    const first = me?.askName;
    setBusy(true);
    try {
      if (me?.configured) {
        const r = await fetch("/api/me", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name }),
          signal: AbortSignal.timeout(WAIT.name),
        });
        if (!r.ok) throw new Error("name");
      } else storageSet(NAME_KEY, name);
      await loadMe();
      say(first ? niceToMeet(name) : [{ tag: "warm", text: `${name ? `${name} à, ta nhớ rồi.` : "Ừ, vậy ta cứ gọi là cậu."} ${vary(ASK_TODAY)}` }], "menu");
    } catch {
      say([{ tag: "concern", text: FAIL.name }], "menu");
    } finally {
      setBusy(false);
    }
  };

  // Khách chưa ghi tên đã vào tới phòng và chuẩn bị bấm "Trải bài": nạp sẵn gói Supabase lúc rảnh tay để bấm "Ghi tên" không bị khựng mạng.
  const warmAuth = () => {
    if (me?.configured && !me.user) void import("@/lib/supabase/client");
  };

  const startReading = () => {
    if (crisisLocked) return;
    if (me?.configured && !me.user) {
      // mời ghi tên mặt đối mặt: còn ở mặt bàn (vừa xem lá của ngày) thì ghi tên xong lại bị coi như đang ngoài cửa
      toFace();
      say([{ tag: "tease", text: "Khoan đã. Cậu cho ta xin cái tên rồi mình trải bài, để lần sau ta còn nhớ." }], "login");
      return;
    }
    resetTable();
    toFace();
    setPrefill(null);
    say([{ tag: "think", text: vary(FORM_INVITES) }], "form");
  };

  /**
   * Khủng hoảng: ở góc mặt Nguyệt, khóa bài tới hết phiên, thẻ hỗ trợ hiện ngay; lời của Nguyệt lấy từ máy chủ.
   * `given`: lời máy chủ đã trả (khách gõ giữa buổi đọc), không hỏi lại.
   */
  const enterCrisis = async (question: string, given?: ReaderLine[]) => {
    toFace();
    sessionSet(CRISIS_KEY, "1");
    setCrisisLocked(true);
    resetTable();
    setStayIndex(0);
    say(given ?? [], "crisis");
    if (given) return;
    try {
      const r = await fetch("/api/reading", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
      const j = await r.json();
      say(j.crisis && Array.isArray(j.lines) ? j.lines : CRISIS_RETURN, "crisis");
    } catch {
      say(CRISIS_RETURN, "crisis");
    }
  };

  // "Ngồi thêm một lúc": mỗi lần bấm, Nguyệt nói câu kế; hết câu thì lặp câu cuối
  const stay = () => {
    say([CRISIS_STAY[Math.min(stayIndex, CRISIS_STAY.length - 1)]], "crisis");
    setStayIndex((i) => i + 1);
  };

  // Khách gửi câu hỏi: Nguyệt đọc câu hỏi rồi gợi ý cách trải, mặt đối mặt. Chưa rút lá, chưa trừ tiền;
  // khách đồng ý hay tự chọn cách khác rồi mới rút (drawReading).
  // `asked`: khách đã qua một lần Nguyệt hỏi lại, không hỏi nữa.
  const submitQuestion = async (question: string, asked = false) => {
    // An toàn trước vai diễn: câu hỏi có dấu hiệu khủng hoảng thì không gợi ý, không rút, thẻ hỗ trợ hiện ngay.
    // Kiểm bằng đúng hàm máy chủ dùng; máy chủ vẫn kiểm lại (và có thể bắt thêm) ở dưới.
    if (isCrisis(question)) return enterCrisis(question);
    setBusy(true);
    setLastAsk(question);
    setRetry("ask");
    setShortAsked(false);
    say([], "suggesting");
    try {
      const r = await fetch("/api/reading/suggest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question }),
        signal: AbortSignal.timeout(WAIT.suggest),
      });
      const j = await r.json().catch(() => ({}));
      if (j.crisis) {
        sessionSet(CRISIS_KEY, "1");
        setCrisisLocked(true);
        return say(j.lines, "crisis");
      }
      // bệnh tật, giới tính thai nhi, sống chết: Nguyệt không trải bài, khách được hỏi lại chuyện khác
      if (j.refused && Array.isArray(j.lines)) return say(j.lines, "message");
      if (r.status === 401) return say([{ tag: "tease", text: j.error }], "login");
      if (j.error === "quota") return say([{ tag: "concern", text: j.message }], "quota");
      // 400 là lời nhắc về chính câu hỏi (ngắn quá, dài quá), 429 là hỏi dồn dập; còn lại là trục trặc phía máy chủ
      if (!r.ok || !SPREADS[j.spread as SpreadId]) {
        return say([{ tag: "concern", text: (r.status === 400 || r.status === 429) && j.error ? j.error : FAIL.askServer }], "message");
      }
      const text = proposalText(j.spread, typeof j.reason === "string" ? j.reason : null);
      setProposal({ question, spread: j.spread, status: j.status ?? null, text });
      if (typeof j.ask === "string" && !asked) {
        setReply({ mode: "truoc", at: "end", frame: 0, prompt: j.ask, tiep: [], back: { tag: "shuffle", text }, asked: true });
        return setPhase("asking");
      }
      say([{ tag: "shuffle", text }], "proposing");
    } catch {
      say([{ tag: "concern", text: FAIL.askNetwork }], "message");
    } finally {
      setBusy(false);
    }
  };

  // Rút lá theo cách trải khách đã đồng ý hay tự chọn: máy hạ xuống bàn, sương trôi trong lúc máy chủ rút.
  const drawReading = async (question: string, spread: SpreadId) => {
    // bấm hai lần liền (hay chạm đúp) không được rút hai lần: mỗi lần rút là một lần trả tiền. Dùng ref vì hai cú bấm
    // trong cùng một nhịp đều còn thấy `busy` cũ.
    if (drawing.current) return;
    if (isCrisis(question)) return enterCrisis(question);
    drawing.current = true;
    setWaitNote(undefined);
    setBusy(true);
    setLines([]);
    // Bấm "Xào bài" thì máy hạ xuống bàn ngay; trong lúc chờ máy chủ rút lá, ô cận cảnh cho thấy nàng xào bài.
    toTable();
    // form gập lại, hộp thoại báo Nguyệt đang xào bài
    setAskedQuestion(question);
    setLastAsk(question);
    setRetry("ask");
    setPhase("shuffling");
    const shuffled = shuffleTime();
    try {
      const r = await timeout(
        fetch("/api/reading", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, spread }) }),
        WAIT.draw,
      );
      // Máy chủ trả nhiều phần: lá bài trước, rồi lời đọc từng lá (bản demo một file trả cả một lần)
      const parts = partsOf(r, WAIT.lines);
      const j: Part = (await timeout(parts.next(), WAIT.draw)).value ?? {};
      if (j.crisis) {
        // Khủng hoảng luôn ở góc mặt đối mặt.
        toFace();
        sessionSet(CRISIS_KEY, "1");
        setCrisisLocked(true);
        resetTable();
        return say(j.lines ?? CRISIS_RETURN, "crisis");
      }
      if (j.refused && Array.isArray(j.lines)) {
        toFace();
        resetTable();
        return say(j.lines, "message");
      }
      if (!r.ok) toFace();
      // nghi thức: nàng xào ít nhất vài vòng rồi mới trải dải bài, kể cả khi máy chủ trả rất nhanh
      if (r.ok) await shuffled;
      if (r.status === 401) return say([{ tag: "tease", text: j.error }], "login");
      if (j.error === "quota") return say([{ tag: "concern", text: j.message }], "quota");
      // cách trải này chưa đủ số dư (máy chủ kiểm lại): về danh sách cách trải, Nguyệt nói rõ
      if (j.error === "locked") {
        setShortAsked(true);
        return say([{ tag: "tease", text: j.message }], "choosing");
      }
      // 400 là lời nhắc về chính câu hỏi (ngắn quá, dài quá), 429 là hỏi dồn dập; còn lại là trục trặc phía máy chủ
      if (!r.ok) return say([{ tag: "concern", text: (r.status === 400 || r.status === 429) && j.error ? j.error : FAIL.askServer }], "message");
      // xào xong đặt cả bộ xuống khăn ngay trong cùng cảnh cận, rồi dải bài mới trải ra
      await layDeck();
      setCtx({ question, readingId: j.readingId, demo: j.demo, topic: j.topic, spread: j.spread, draws: j.draws ?? [], clarifiers: [], clarifiersLeft: j.clarifiersLeft, pay: j.pay });
      setTurnsLeft(j.turnsLeft ?? MAX_TYPED);
      setCards(j.cards);
      void listen(parts, j);
      setPicked([]);
      say([{ tag: "shuffle", text: `${typeof j.reason === "string" ? j.reason : vary(SHUFFLED)} ${vary(DRAW_INVITES)(countWords(j.cards.length))}` }], "picking");
      loadMe();
    } catch {
      // mất mạng giữa chừng: ngẩng lên, Nguyệt báo và cho quay lại
      toFace();
      say([{ tag: "concern", text: FAIL.askNetwork }], "message");
    } finally {
      setBusy(false);
      drawing.current = false;
    }
  };

  /** Nghe lời đọc đang tới: phần nào tới thì cất, và nói luôn nếu Nguyệt đang chờ đúng chỗ ấy. */
  const listen = async (parts: AsyncIterable<Part>, head: Part) => {
    const v: Voice = { ...newVoice(), writing: true };
    voice.current = v;
    const n = head.cards.length;
    // chỗ của từng câu trong lời về lá của nó, đếm đúng như scriptOf (máy chủ dựng lại lời đã nói theo chỗ này)
    const frames = new Map<ReaderLine, number>();
    const seen: number[] = [];
    const hear = (part: Part) => {
      if (!Array.isArray(part.lines)) throw new Error("không có lời");
      v.lines.push(...part.lines);
      v.writing = part.more === true;
      if (part.offerClarifier) setInvited(true);
      if (part.talk) {
        for (const l of part.lines) if (l.card !== undefined) frames.set(l, (seen[l.card] = (seen[l.card] ?? -1) + 1));
        setTalk({ script: scriptOf(v.lines, n), frames });
      }
      if (v.awaited) addLines(...upToStop());
    };
    try {
      if (head.lines) hear(head);
      else
        for await (const part of parts) {
          if (voice.current !== v) return;
          hear(part);
          v.wake?.();
        }
    } catch {
      if (voice.current !== v) return;
      v.writing = false;
      v.cut = true;
      if (v.awaited) addLines(...upToStop());
    }
    v.wake?.();
  };

  /** Lời kế tiếp tới điểm dừng gần nhất, và có phải chờ thêm không (chưa gặp điểm dừng mà máy chủ còn viết). */
  const upToStop = (): [ReaderLine[], boolean] => {
    const v = voice.current;
    const stop = v.lines.findIndex((l, i) => i >= v.next && l.stop);
    const end = stop < 0 ? v.lines.length : stop + 1;
    const lines = v.lines.slice(v.next, end);
    v.next = end;
    v.awaited = stop < 0 && v.writing;
    return [lines, v.awaited];
  };

  const pickFromFan = (i: number) => {
    if (picked.includes(i) || picked.length >= cards.length) return;
    const next = [...picked, i];
    playSound("chon");
    setPicked(next);
    if (next.length === cards.length) setTimeout(() => showReading(next), 420);
  };

  /** Chọn đủ lá: đọc bài ngay nếu lời đã tới; chưa thì Nguyệt nhìn bài một lúc rồi mới đọc. */
  const showReading = async (pickedOrder: number[]) => {
    const v = voice.current;
    if (!v.lines.length && !v.cut) {
      setBusy(true);
      say([{ tag: "think", text: vary(LOOKING) }], "picking");
      await new Promise<void>((r) => (v.wake = r));
      if (voice.current !== v) return;
      setBusy(false);
    }
    if (!v.lines.length) return cutOff();
    // tay Nguyệt gom phần còn lại của bộ bài mang đi, chỉ còn các lá đã chọn
    await gatherRibbon(pickedOrder);
    if (voice.current !== v) return;
    // ghi chỗ các lá đã chọn ngay trước khi dải nhường chỗ cho hình trải; Nguyệt cầm từng lá đặt vào ô (placeCards), lời dẫn vẫn chạy
    captureFlight(pickedOrder);
    setWaitNote("…");
    play();
  };

  /** Lời đọc không tới, hay đứt giữa chừng: ngẩng lên báo, lá đã rút thì chỉ khách tới nhật ký. */
  const cutOff = () => {
    toFace();
    if (ctx?.readingId) {
      setRetry("diary");
      return say([{ tag: "concern", text: FAIL.linesSaved }], "message");
    }
    say([{ tag: "concern", text: FAIL.linesLost }], "message");
  };

  const onLine = (line: ReaderLine) => {
    if (line.revealPosition !== undefined) {
      const pos = line.revealPosition === -1 ? cards.length - 1 : line.revealPosition;
      setRevealed((s) => new Set(s).add(pos));
      setActive(pos);
      currentCard.current = pos;
    }
    if (line.point !== undefined) setActive(line.point);
  };

  // "Lá 1/10 · Hiện tại · The Emperor ngược": câu dài cuộn đi (hay bàn đông lá không có chú thích) vẫn biết đang ở lá nào
  const cardStepLabel = (revealPosition: number) => {
    const c = cards[revealPosition === -1 ? cards.length - 1 : revealPosition];
    return (
      c && (
        <>
          {c.positionLabel} · <span lang="en">{c.card.name_en}</span>
          {c.reversed ? " ngược" : ""}
        </>
      )
    );
  };

  // Ghi vào sổ mọi câu của phiên trải bài (không ghi lá của ngày), trừ câu thủ tục lúc xào/trải ("Ta xào xong rồi…").
  // Ghi khi câu đã hiện trọn, để sổ ghim trên desktop không in sẵn câu Nguyệt còn đang nói dở.
  const onShown = (line: ReaderLine, index: number) => {
    if (ctx && phase !== "daily" && line.tag !== "shuffle") {
      const key = `${script.id}:${index}`;
      const entry: LogEntry = { key, line, card: currentCard.current };
      // cùng một câu hiện lại (khách thôi không hỏi thêm, câu cuối hiện lại) thì không ghi hai lần
      setLog((l) => (l.some((e) => e.key === key || e.line === line) ? l : [...l, entry]));
    }
  };

  const openInvite = (fresh = false) => {
    if (!me?.user || !me.status) return;
    markInviteSeen(me.user.id, me.status.earned);
    setInvite({ fresh });
  };
  /** Nguyệt chào xong, khách đang rảnh ở menu: báo lượt vừa được tặng, hoặc (một lần duy nhất, khi khách đã từng trải bài) giới thiệu link mời. */
  const tellInvite = () => {
    if (!me?.user || !me.status || crisisLocked) return;
    const { earned, gifts, tried, balance } = me.status;
    const seen = inviteSeen(me.user.id);
    if (gifts > 0 && earned > (seen ?? 0)) openInvite(true);
    else if (seen === null && earned < INVITE_MAX && (tried || balance > 0)) openInvite();
  };

  const onDone = () => {
    if (askingName) return setPhase("naming");
    if (phase === "menu") tellInvite();
    if (phase === "reading") {
      const last = lines.at(-1);
      // Nguyệt nói xong câu dừng: chờ khách gõ đáp hay bấm "Nói tiếp đi"
      if (last?.stop && last.card !== undefined && talk) {
        setReply({ mode: "dung", at: last.card, frame: talk.frames.get(last) ?? 0, prompt: last.text, tiep: last.stop.tiep, back: last });
        return setPhase("replying");
      }
      // Nguyệt hỏi lại sau lời đáp: mở ô gõ ngay, khách không phải bấm "Hỏi Nguyệt thêm"
      if (last?.ask && talk) {
        setReply({ mode: "cuoi", at: "end", frame: 0, prompt: last.text, tiep: [], back: { tag: "gentle", text: ASK_SKIPPED }, asked: true });
        return setPhase("replying");
      }
      if (voice.current.cut) return cutOff();
      setPhase("deciding");
    }
    if (phase === "closing") {
      // gom xong thì sổ mở tới trang tổng kết; khách đọc xong mới ngẩng lên
      // (gọi từ effect của hộp thoại: flushSync phải chờ React xong lượt)
      queueMicrotask(() =>
        widenBook(() =>
          flushSync(() => {
            setPhase("summary");
            setNotebookOpen(true);
          }),
        ),
      );
    }
  };

  /** Nói `first` (nếu có) rồi đọc tiếp tới điểm dừng kế; phần sau để dành tới khi khách đáp hay bấm "Nói tiếp đi". */
  const play = (first: ReaderLine[] = [], back?: ReaderLine) => {
    const [lines, more] = upToStop();
    if (!first.length && !lines.length && !more) return say(back ? [back] : [], "deciding");
    say([...first, ...lines], "reading", more);
  };

  // "Khoan đã": chỉ ở câu thuộc lời về một lá (không ở câu dừng, lúc ấy ô gõ đã mở), khi còn câu được hỏi
  const canInterrupt = (l: ReaderLine) => !!talk?.frames.has(l) && !l.stop;
  const interrupt = (l: ReaderLine, index: number) => {
    if (!talk || l.card === undefined) return;
    // câu bị ngắt coi như đã nói: ghi vào sổ, và hiện trọn ngay trên ô gõ
    onShown(l, index);
    // lời sau câu này coi như chưa nói
    voice.current.next = voice.current.lines.indexOf(l) + 1;
    voice.current.awaited = false;
    setReply({ mode: "ngat", at: l.card, frame: talk.frames.get(l) ?? 0, prompt: l.text, tiep: [], back: l });
    setPhase("replying");
  };
  const askMore = () => {
    setReply({ mode: "cuoi", at: "end", frame: 0, prompt: ASK_MORE, tiep: [], back: lines.at(-1) });
    setPhase("replying");
  };

  /** Khách gửi câu gõ: Nguyệt nghĩ (hộp thoại "…"), nghĩ ra câu nào đáp câu ấy, rồi nói tiếp phần còn lại. */
  const sendTurn = async (text: string) => {
    const r0 = reply;
    if (r0?.mode === "truoc" && proposal) {
      setReply(null);
      const q = proposal.question;
      return submitQuestion(`${q}${/[.?!…]$/.test(q) ? "" : "."} ${text.charAt(0).toLocaleUpperCase("vi")}${text.slice(1)}`, true);
    }
    if (!r0 || r0.mode === "truoc" || !ctx || !talk) return;
    const v = voice.current;
    setReply(null);
    setWaitNote("…");
    sceneStore.set({ tag: "think" });
    say([], "reading", true);
    const said: ReaderLine[] = [];
    let last: Part = {};
    let status = 0;
    try {
      const r = await timeout(
        fetch("/api/reading/turn", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            readingId: ctx.readingId,
            demo: ctx.demo ? { question: ctx.question, spread: ctx.spread, draws: ctx.draws, clarifiers: ctx.clarifiers, script: talk.script, history: exchanges.current } : undefined,
            at: r0.at,
            mode: r0.mode,
            frame: r0.frame,
            text,
          }),
        }),
        WAIT.turn,
      );
      status = r.status;
      for await (const part of partsOf(r, WAIT.turn)) {
        if (voice.current !== v) return;
        last = part;
        if (status !== 200 || part.crisis || !part.lines?.length) continue;
        // câu khách gõ chỉ vào sổ khi là một lượt đối đáp hợp lệ (không bị từ chối hay lỗi mạng)
        if (!said.length && !part.fallback && !part.refused) {
          setLog((l) => [...l, { key: `khach:${l.length}`, line: { tag: "neutral", text }, card: null, khach: true }]);
        }
        said.push(...part.lines);
        addLines(part.lines, true);
      }
    } catch {
      // mất mạng: Nguyệt báo (nếu chưa đáp được câu nào) rồi nói tiếp, không bắt khách gõ lại
    }
    if (voice.current !== v) return;
    // khủng hoảng giữa buổi: máy chủ đã dừng buổi đọc và trả lại tiền; mất mạng thì vẫn dừng ở đây
    if (last.crisis || isCrisis(text)) return enterCrisis(ctx.question, last.crisis && Array.isArray(last.lines) ? last.lines : CRISIS_RETURN);
    // 429: hết câu được hỏi; 402: số dư chỉ còn đủ cho lời gom, máy chủ nói rõ
    if (status === 429 || status === 402) setTurnsLeft(0);
    else if (typeof last.left === "number") setTurnsLeft(last.left);
    const answered = said.length > 0 && !last.fallback && !last.refused;
    if (answered && ctx.demo) {
      exchanges.current.push({ at: r0.at === "end" ? -1 : r0.at, frame: r0.frame, mode: r0.mode, khach: text, nguyet: said.map((l) => l.text).join(" "), ...(said.at(-1)?.ask ? { hoi: said.at(-1)!.text } : {}) });
    }
    // câu cuối Nguyệt vừa nói có phải lời mời rút thêm không: hai nút là hai câu trả lời cho đúng câu ấy
    if (answered && r0.mode === "cuoi") setInvited(last.offerClarifier === true);
    const [rest, more] = upToStop();
    addLines(
      [
        ...(said.length ? [] : [{ tag: "concern" as const, text: status === 429 ? TURN_LINES.done : status === 402 ? last.error : TURN_LINES.fail }]),
        // ở điểm dừng mà không có lời đáp thật: Nguyệt nói tiếp như khi khách bấm "Nói tiếp đi"
        ...(answered ? [] : r0.tiep),
        ...rest,
      ],
      more,
    );
  };

  /** "Nói tiếp đi" (hay Esc): ở điểm dừng thì Nguyệt nói lời nói tiếp; ngắt lời thì nói nốt; hỏi thêm thì thôi. */
  const skipTurn = () => {
    const r0 = reply;
    if (r0?.mode === "truoc" && r0.back) {
      setReply(null);
      return say([r0.back], "proposing");
    }
    if (!r0 || !ctx) return;
    setReply(null);
    if (r0.mode === "cuoi") return say(r0.back ? [r0.back] : [], "deciding");
    if (r0.mode === "dung" && typeof r0.at === "number") {
      const nguyet = r0.tiep.map((l) => l.text).join(" ");
      // ghi lại để lời đáp sau dựng đúng những gì khách đã nghe; không chờ
      if (ctx.demo) exchanges.current.push({ at: r0.at, frame: r0.frame, mode: "tiep", khach: "", nguyet });
      else
        void fetch("/api/reading/turn", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ readingId: ctx.readingId, at: r0.at, mode: "tiep" }),
        }).catch(() => {});
    }
    play(r0.tiep, r0.back);
  };

  const clarify = async () => {
    if (!ctx) return;
    const v = voice.current;
    rearrange(() =>
      flushSync(() => {
        // nàng thu tay khỏi lá cuối để đi lấy lá mới
        setActive(null);
        setWaitNote("Nguyệt đang rút thêm một lá…");
        say([], "reading", true);
      }),
    );
    let drawn = false;
    let spoke = false;
    let done = false;
    try {
      const r = await fetch("/api/reading/clarify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ readingId: ctx.readingId, demo: ctx.demo ? { question: ctx.question, topic: ctx.topic, spread: ctx.spread, draws: ctx.draws, clarifiers: ctx.clarifiers, script: talk?.script, history: exchanges.current } : undefined }),
      });
      for await (const j of partsOf(r, WAIT.lines)) {
        if (voice.current !== v) return;
        // 409: phiên đã khép hoặc đủ lá, lời máy chủ nói đúng tình huống
        if (!r.ok) return say([{ tag: "concern", text: r.status === 409 && j.error ? j.error : FAIL.clarify }], "deciding");
        if (j.card) {
          drawn = true;
          // khách đang ngẩng lên nhìn nàng: máy xuống bàn trước đã, rồi lá mới được đặt trước mắt khách
          if (sceneStore.get().stage !== "table") {
            toTable();
            for (const late = performance.now() + 1500; tableRig.progress < 0.99 && performance.now() < late; ) await new Promise((r) => setTimeout(r, 50));
            if (voice.current !== v) return;
          }
          await placeExtra(() =>
            flushSync(() => {
              setCards((c) => [...c, j.card]);
              // lá làm rõ không tự mời thêm lá nữa: nút trở về dạng thường
              setInvited(false);
              setCtx({ ...ctx, clarifiers: [...ctx.clarifiers, j.draw ?? { cardId: j.card.card.id, reversed: j.card.reversed }], clarifiersLeft: j.clarifiersLeft });
            }),
          );
          if (voice.current !== v) return;
          setWaitNote("…");
        }
        if (j.lines?.length) {
          spoke = true;
          addLines(j.lines, true);
        }
        done = !j.more && !j.error;
      }
    } catch {
      // đứt giữa chừng: nói ở dưới
    }
    if (voice.current !== v) return;
    if (!drawn) return say([{ tag: "concern", text: FAIL.clarify }], "deciding");
    addLines(done ? [] : [{ tag: "concern", text: FAIL.clarifyLost, ...(spoke ? {} : { revealPosition: -1 }) }], false);
  };

  const finish = async () => {
    if (!ctx) return;
    const v = voice.current;
    currentCard.current = null;
    rearrange(() =>
      flushSync(() => {
        // gom lại là nói về cả bàn: thôi thắp lá cuối và thu tay chỉ về
        setActive(null);
        setWaitNote("Nguyệt đang xem lại mấy lá bài…");
        say([], "closing", true);
      }),
    );
    try {
      const r = await fetch("/api/reading/finish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ readingId: ctx.readingId, demo: ctx.demo ? { question: ctx.question, topic: ctx.topic, spread: ctx.spread, draws: ctx.draws, clarifiers: ctx.clarifiers, script: talk?.script, history: exchanges.current } : undefined }),
      });
      for await (const j of partsOf(r, WAIT.lines)) {
        if (voice.current !== v) return;
        if (r.status === 409 && j.error) return say([{ tag: "concern", text: j.error }], "done");
        if (!r.ok || !Array.isArray(j.lines)) break;
        if (j.more) {
          addLines(j.lines, true);
          setWaitNote("…");
          continue;
        }
        setRecap({ themes: j.themes ?? [], advice: j.advice ?? "", paid: j.paid });
        loadMe();
        // phần gom nói trên bàn; câu chào ra về để dành tới lúc ngẩng lên
        const last = j.lines.at(-1);
        const bye = last?.tag === "farewell" ? last : null;
        setFarewell(bye);
        return addLines(bye ? j.lines.slice(0, -1) : j.lines, false);
      }
    } catch {
      // mất mạng: nói ở dưới
    }
    if (voice.current === v) say([{ tag: "concern", text: FAIL.finish }], "deciding");
  };

  const daily = async () => {
    if (crisisLocked) return;
    resetTable();
    setBusy(true);
    setWaitNote("Nguyệt đang rút lá của hôm nay…");
    setLines([]);
    toTable();
    try {
      const r = await fetch("/api/daily", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.card) throw new Error("daily");
      setCards([j.card]);
      say(j.lines, "daily");
    } catch {
      // không để khách ngồi trước tấm khăn trống: ngẩng lên, Nguyệt báo và cho thử lại
      toFace();
      setRetry("daily");
      say([{ tag: "concern", text: FAIL.daily }], "message");
    } finally {
      setBusy(false);
    }
  };

  // Lùi một bước trước khi rút lá: từ lời gợi ý về ô câu hỏi (điền sẵn câu cũ), từ danh sách cách trải về lời gợi ý.
  // Chưa rút lá nên không mất tiền; lời gợi ý nói lại đúng câu cũ, không hỏi máy chủ lần nữa.
  const editQuestion = () => {
    if (!proposal) return;
    setPrefill(proposal.question);
    say([{ tag: "think", text: vary(FORM_INVITES) }], "form");
  };
  const backToProposal = () => {
    if (!proposal) return;
    setShortAsked(false);
    say([{ tag: "shuffle", text: proposal.text }], "proposing");
  };
  useEffect(() => {
    if (phase !== "proposing" && phase !== "choosing") return;
    const onKey = (e: KeyboardEvent) => {
      // Esc trong menu trên cùng là để đóng menu, không lùi bước
      if (e.key !== "Escape" || (e.target instanceof Element && e.target.closest(".topbar"))) return;
      if (phase === "proposing") editQuestion();
      else backToProposal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const backToMenu = () => {
    resetTable();
    toFace();
    say([{ tag: "neutral", text: vary(ASK_AGAIN) }], "menu");
  };

  useEffect(setupSound, []);
  // khủng hoảng: im hẳn tới khi khách ra về; từ lúc Nguyệt luận thì nền lùi lại một nửa; bài còn trên bàn thì không có nhạc
  useEffect(() => {
    if (stage === "forest") setHush("none");
    else if (phase === "crisis") setHush("off");
    else if (READING_PHASES.includes(phase)) setHush("half");
    else setHush(TABLE_PHASES.includes(phase) || phase === "done" ? "table" : "none");
  }, [phase, stage]);

  // Đổi góc máy: nút luôn hiện, vuốt dọc trên cảnh, bánh xe chuột, phím ↑/↓.
  const canToggle = TABLE_PHASES.includes(phase) || (phase === "done" && cards.length > 0);
  const onTable = stage === "table";
  const showTable = onTable || (leavingTable && stage === "inside");
  useLayoutEffect(slideTalk, [onTable]);
  // Khách có đang đi bằng bàn phím không: gửi câu hỏi bằng Enter thì trình duyệt cũng coi là "đang dùng phím" và vẽ khung quanh
  // lá mà focus tự nhảy tới, nên dải bài (globals.css .fan-zone) chỉ hiện khung khi khách đã bấm phím đi lại
  useEffect(() => {
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || (/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key) && !(e.target instanceof Element && e.target.matches("input, textarea")))) root.dataset.keys = "";
    };
    const onPointer = () => delete root.dataset.keys;
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);
  const touchY = useRef<number | null>(null);
  /** cú lăn đang diễn ra: quãng đã dồn, chiều và lúc đổi góc gần nhất */
  const wheel = useRef({ sum: 0, at: 0, dir: 0, moved: 0 });
  const hasNotebook = (!!ctx || phase === "shuffling") && phase !== "daily";
  useEffect(() => {
    if (!canToggle) return;
    const nav = { notebookOpen, docked, hasNotebook, setNotebookOpen };
    const onKey = (e: KeyboardEvent) => {
      if (isInteractive(e.target) && !(e.target instanceof HTMLButtonElement)) return;
      // đang đọc sổ bằng bàn phím: phím mũi tên cuộn sổ, không lia máy hay gập mở sổ
      if (e.target instanceof Element && e.target.closest(".notebook")) return;
      if (e.key === "ArrowUp") verticalStep("up", nav);
      if (e.key === "ArrowDown") verticalStep("down", nav);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canToggle, notebookOpen, docked, hasNotebook]);
  // Sổ nằm mở bên phải (desktop): camera lệch phải nửa bề rộng cột sổ, để vòng đọc bài nằm giữa phần bàn còn lại.
  // Cùng công thức với --nb-w trong globals.css (lúc tổng kết sổ rộng ra).
  // Chào xong sổ vẫn rộng: lúc máy ngẩng lên, bàn không dời ngược dưới mắt khách.
  const recapping = phase === "summary" || (phase === "done" && !!recap);
  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      const col = (recapping ? Math.min(vw * 0.36, 480) : Math.min(vw * 0.3, 360)) + 24;
      sceneStore.set({ shiftX: docked && hasNotebook ? col / 2 / vw : 0 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [docked, hasNotebook, recapping]);
  // Lá đang nằm trên khăn: cảnh 3D vẽ tiếp chính các lá ấy khi khách ngẩng lên nhìn Nguyệt
  useEffect(() => tableCards.setState(cards, revealed, active), [cards, revealed, active]);
  // Đồng bộ tư thế chỉ bài sang cảnh 3D: khi ngẩng lên nhìn Nguyệt lúc đang đọc lá, nàng vẫn duỗi ngón trỏ ra khăn
  const isPointing = active !== null && revealed.has(active) && !cards[active]?.clarifier;
  useEffect(() => {
    sceneStore.set({ pointing: isPointing });
    return () => sceneStore.set({ pointing: false });
  }, [isPointing]);
  const nav = { notebookOpen, docked, hasNotebook, setNotebookOpen };
  const gestures = canToggle
    ? {
        onTouchStart: (e: React.TouchEvent) => {
          touchY.current = movesCamera(e.target, e.currentTarget) ? e.touches[0].clientY : null;
        },
        onTouchEnd: (e: React.TouchEvent) => {
          if (touchY.current === null) return;
          const dy = e.changedTouches[0].clientY - touchY.current;
          touchY.current = null;
          // vuốt lên (ngón tay đi lên) thì đi lên trục: gập sổ / nhìn Nguyệt; vuốt xuống thì xuống bàn / mở sổ
          if (dy < -60) verticalStep("up", nav);
          else if (dy > 60) verticalStep("down", nav);
        },
        onWheel: (e: React.WheelEvent) => {
          if (!e.deltaY || !movesCamera(e.target, e.currentTarget)) return;
          const w = wheel.current;
          const now = performance.now();
          const pause = now - w.at > 250;
          w.at = now;
          // bàn di chuột gửi nhiều quãng nhỏ: dồn lại tới khi đủ một nấc
          w.sum = pause || w.sum * e.deltaY < 0 ? e.deltaY : w.sum + e.deltaY;
          if (Math.abs(w.sum) < 30) return;
          const dir = Math.sign(w.sum);
          // một cú lăn chỉ đi một bước (đà của bàn di chuột còn kéo dài); đổi chiều thì theo ngay
          if (dir === w.dir && (!pause || now - w.moved < 700)) return;
          w.dir = dir;
          w.moved = now;
          verticalStep(dir < 0 ? "up" : "down", nav);
        },
      }
    : {};

  const quotaText = me?.status ? statusText(me.status) : null;

  const shuffling = busy && cards.length === 0;
  const cinema = onTable && shuffling;
  return (
    <main className={`stage-root ${cinema ? "is-cinema" : ""} ${fade === 1 ? "is-dimmed" : ""}`} {...gestures}>
      {/* cảnh 3D là trang trí; nội dung đọc được nằm ở các lớp DOM bên trên */}
      <div className="stage-canvas" aria-hidden>
        <SceneStage />
        <ForestStill />
      </div>
      {(stage === "inside" || onTable) && <Cinema shuffling={cinema} />}
      {walking && <Doorway />}
      <div className="stage-fade" style={{ opacity: fade }} />
      <BootSplash />
      <TopBar me={me} onInvite={() => openInvite()} />
      {invite && me?.status && <InviteSlip status={me.status} fresh={invite.fresh} onClose={() => setInvite(null)} />}
      {/* nút giữa đỉnh chỉ ở góc mặt Nguyệt; ở góc mặt bàn, lối ngẩng lên là ô chân dung trong hộp thoại
          (cánh tay Nguyệt vươn từ mép xa của bàn đi qua đúng chỗ giữa đỉnh) */}
      {canToggle && !onTable && (
        <button type="button" className="shot-toggle" onClick={toTable} aria-keyshortcuts="ArrowDown">
          ▼ Xem bàn
        </button>
      )}

      {/* lúc máy đi tới cửa hay dừng trước thềm, khối chữ mờ dần đi chứ không biến mất ngay; inert để không bấm lại được */}
      {prologue && stage === "forest" && (
        <Prologue
          onDone={() => {
            storageSet(STORY_KEY, "1");
            setPrologue(false);
            // nút vừa bấm đã mất: đưa tiêu điểm bàn phím sang nút mời vào nhà
            requestAnimationFrame(() => document.querySelector<HTMLElement>(".hero-actions button")?.focus());
          }}
        />
      )}
      {!prologue && (stage === "forest" || stage === "gate" || stage === "door") && (
        <section className={`forest-hero ${stage !== "forest" ? "is-leaving" : ""}`} inert={stage !== "forest"}>
          <h1 className="title-pixel">Ngôi Nhà Bên Gốc Liễu</h1>
          <p className="hero-sub">Chuyện kể rằng bên gốc liễu già có một cô gái biết xem bài. Người ta đồn khách chưa kịp hỏi, cô đã biết họ đang lo chuyện gì.</p>
          {closed ? (
            <p className="hero-closed" role="status">Nguyệt đang tạm nghỉ. Cậu quay lại sau nhé.</p>
          ) : (
            <div className="hero-actions">
              <button className="btn-pixel btn-gold" onClick={() => enterHouse(false)} disabled={lighting}>
                {lighting ? "Đợi chút nhé…" : "Gặp Nguyệt"}
              </button>
              {visited && (
                <button className="btn-pixel" onClick={() => enterHouse(true)} disabled={lighting}>Vào luôn</button>
              )}
            </div>
          )}
          <p className="hero-note">
            Xem bài để giải trí và nghĩ lại chuyện của mình, không thay lời khuyên y tế, pháp lý hay tài chính. <PageLink href="/la-bai">Bộ bài</PageLink> · <PageLink href="/dieu-khoan">Điều khoản</PageLink> · <PageLink href="/rieng-tu">Quyền riêng tư</PageLink>
          </p>
        </section>
      )}

      {/* trước thềm: Nguyệt nói qua cánh cửa, khách chưa thấy mặt */}
      {/* tiêu đề nằm ngoài vùng chơi, như trong nhà: phần tử đầu của vùng chơi là thứ được dồn xuống đáy */}
      {stage === "gate" && gate && <h1 className="sr-only">Trước cửa nhà Nguyệt</h1>}
      {stage === "gate" && gate && (
        <div className="play-zone gate-zone">
          <div className="dialogue-zone">
            <Dialogue key={gate} speaker="Nguyệt" lines={GATE_LINES[gate]}>
              <GoogleSignIn
                onSignedIn={afterSignIn}
                onError={signInFailed}
                onFallback={login}
                fallback={
                  <button className="btn-pixel btn-gold" onClick={login} disabled={signingIn}>
                    {signingIn ? "Đang mở trang ghi tên…" : "Ghi tên"}
                  </button>
                }
              />
              <button className="btn-pixel btn-ghost" onClick={backToForest}>
                Để sau
              </button>
              {/* VT323 chỉ cho một dòng (Luật Hai Giọng): giữ câu đủ ngắn để không xuống dòng trên điện thoại */}
              <span className="hint">Ghi tên là đăng nhập, chỉ lưu tên và email.</span>
            </Dialogue>
          </div>
        </div>
      )}

      {(stage === "inside" || onTable) && (
        // tiêu đề cho trình đọc màn hình; nằm ngoài vùng chơi để không phá cột flex dồn đáy
        <h1 className="sr-only">
          {onTable ? "Bàn xem bài của Nguyệt" : "Ngồi trước mặt Nguyệt, con cú Bấc đậu trên vai nàng"}
        </h1>
      )}
      {(stage === "inside" || onTable) && !entering && (
        <div className={`play-zone ${showTable ? "is-table" : ""} ${recapping ? "is-recap" : ""}`} inert={fade === 1}>
          {showTable && (
            // mỗi phần một Suspense riêng: bàn hiện ngay khi mã của nó về, không chờ mã của sổ
            <Suspense fallback={null}>
              <TableView
                spread={phase === "daily" ? "daily" : (ctx?.spread ?? "one")}
                cards={cards}
                revealed={revealed}
                active={active}
                shuffling={shuffling}
                picking={phase === "picking"}
                picked={picked}
                onPick={pickFromFan}
                docked={docked && hasNotebook}
                exiting={!onTable}
              >
                {hasNotebook && (
                  <Suspense fallback={null}>
                    <Notebook
                      question={ctx?.question ?? askedQuestion}
                      cards={cards}
                      log={log}
                      recap={recap}
                      open={notebookOpen}
                      docked={docked}
                      toRecap={phase === "summary"}
                      onOpenChange={setNotebookOpen}
                      spread={ctx?.spread}
                    />
                  </Suspense>
                )}
              </TableView>
            </Suspense>
          )}

          {phase === "crisis" && <SupportCard onStay={stay} onLeave={leave} />}

          {/* màn chật: sổ mở phủ lên hộp thoại, nên Tab không được rơi vào nút đang bị che */}
          <div className="dialogue-zone" inert={tight && notebookOpen && hasNotebook && onTable}>
            {phase === "form" ? (
              // quay lại giữa lúc viết dở thì chưa có lời nào: dùng cách nói đầu
              <QuestionForm invite={script.lines[0]?.text ?? FORM_INVITES[0]} onSubmit={submitQuestion} onCancel={backToMenu} busy={busy} quotaText={quotaText} initial={prefill} saved={!!me?.user} />
            ) : phase === "naming" ? (
              <NameForm
                prompt={me?.askName ? me.greeting.at(-1)!.text : ASK_NAME}
                initial={me?.name ?? ""}
                busy={busy}
                onSave={saveName}
                onCancel={me?.askName ? undefined : backToMenu}
              />
            ) : (phase === "replying" || phase === "asking") && reply ? (
              <ReplyForm
                key={`${script.id}:${reply.mode}`}
                reply={reply}
                left={turnsLeft}
                onSend={sendTurn}
                onSkip={skipTurn}
                portrait={onTable ? <Portrait onLook={canToggle ? toFace : undefined} /> : undefined}
              />
            ) : (
              <Dialogue
                key={greetingNow ? "greet" : script.id}
                lines={lines}
                onLine={onLine}
                onShown={onShown}
                onDone={onDone}
                busy={busy}
                more={script.more}
                waitText={phase === "suggesting" ? "Nguyệt đang đọc câu hỏi của cậu…" : waitNote}
                // vị trí và tên lá ở hàng bước chỉ cho Thập tự Celtic (mười lá không có chú thích dưới lá); hình trải khác
                // đã có tên ở chú thích và ở câu đầu Nguyệt nói, ghi thêm một lần nữa chỉ lặp
                stepLabel={onTable && ctx?.spread === "celtic_cross" ? cardStepLabel : undefined}
                cardTotal={talk?.script.cards.length}
                onInterrupt={phase === "reading" && talk && turnsLeft > 0 ? interrupt : undefined}
                canInterrupt={canInterrupt}
                portrait={onTable ? <Portrait onLook={canToggle ? toFace : undefined} /> : undefined}
              >
                {phase === "menu" && !askingName && (
                  <>
                    <button className="btn-pixel btn-gold" onClick={startReading} onPointerEnter={warmAuth} onFocus={warmAuth}>Trải bài</button>
                    <button className="btn-pixel" onClick={daily}>Lá bài của ngày</button>
                    {me?.user && <PageLink className="btn-pixel" href="/nhat-ky">Nhật ký</PageLink>}
                    {(me?.user || me?.configured === false) && (
                      <button className="btn-pixel btn-ghost" onClick={() => setPhase("naming")}>Đổi tên gọi</button>
                    )}
                    <button className="btn-pixel btn-ghost" onClick={leave}>Ra về</button>
                    {quotaText && <span className="quota-chip">{quotaText.charAt(0).toUpperCase() + quotaText.slice(1)}</span>}
                  </>
                )}
                {phase === "recalling" && recall && (
                  <>
                    {recall.replies.map((r) => (
                      <button key={r.guest} className="btn-pixel" onClick={() => say(recallAnswer(r), "menu")}>
                        {r.guest}
                      </button>
                    ))}
                    <button className="btn-pixel btn-ghost" onClick={() => say(recallAnswer(), "menu")}>{RECALL_SKIP}</button>
                  </>
                )}
                {phase === "proposing" && proposal && (
                  <>
                    <button className="btn-pixel btn-gold" onClick={() => drawReading(proposal.question, proposal.spread)}>
                      Trải cách này
                    </button>
                    <button
                      className="btn-pixel btn-ghost"
                      onClick={() => {
                        setAllSpreads(false);
                        say([{ tag: "shuffle", text: vary(CHOOSE_INVITES) }], "choosing");
                      }}
                    >
                      Chọn cách khác
                    </button>
                    <button className="btn-pixel btn-ghost" onClick={editQuestion} aria-keyshortcuts="Escape">
                      Sửa câu hỏi
                    </button>
                    {proposal.status && <span className="hint price-hint">{priceText(proposal.status, proposal.spread)}</span>}
                  </>
                )}
                {phase === "choosing" && proposal && (
                  <>
                    {/* mọi cách trải khách chọn được, mỗi cách một dòng mô tả; cách Nguyệt gợi ý đứng đầu và tô vàng;
                        cách nào chưa đủ số dư thì màu khói sương. Danh sách viết sẵn, không hỏi AI thêm lần nào. */}
                    <div ref={spreadList} className={`spread-choices ${allSpreads ? "is-all" : ""}`} role="group" aria-label="Các cách trải">
                      {rankSpreads(proposal.spread).map((id) => {
                        const pay = proposal.status ? payFor(proposal.status, id) : "dev";
                        const locked = !pay;
                        const suggested = id === proposal.spread;
                        return (
                          <button
                            key={id}
                            className={`btn-pixel spread-choice ${suggested ? "btn-gold" : ""} ${locked ? "is-locked" : ""}`}
                            onClick={() => {
                              if (!locked) return drawReading(proposal.question, id);
                              setShortAsked(true);
                              say([{ tag: "tease", text: shortMessage(proposal.status!, id) }], "choosing");
                            }}
                          >
                            <span className="spread-choice-head">
                              {/* tên dài chỉ gãy dòng ở dấu gạch, không gãy giữa "Thử thách" */}
                              <span className="spread-choice-name">{SPREADS[id].name.replace(/([^–]) (?=[^–])/g, "$1\u00a0")}</span>
                              <span className="spread-choice-count">{locked ? `Cần ${formatVnd(priceOf(id).need)}` : pay === "vi" ? `~${formatVnd(priceOf(id).from)}` : `${SPREADS[id].positions.length} lá`}</span>
                            </span>
                            {/* mô tả viết vừa một dòng trên điện thoại (spreads.ts) */}
                            <span className="spread-choice-desc">{SPREADS[id].description}</span>
                            {suggested && <span className="sr-only">Nguyệt gợi ý cách này.</span>}
                          </button>
                        );
                      })}
                    </div>
                    {/* chỉ có trên điện thoại; bấm xong nút biến mất nên trao focus cho cách trải vừa hiện */}
                    {!allSpreads && (
                      <button
                        className="btn-pixel spread-more"
                        onClick={() => {
                          setAllSpreads(true);
                          requestAnimationFrame(() => (spreadList.current?.children[SHORT_LIST] as HTMLElement | undefined)?.focus());
                        }}
                      >
                        Thêm {SELECTABLE_SPREADS.length - SHORT_LIST} cách nữa
                      </button>
                    )}
                    {shortAsked && (
                      <PageLink className="btn-pixel btn-gold" href="/goi">
                        Gửi tiền trà
                      </PageLink>
                    )}
                    <button className="btn-pixel btn-ghost" onClick={backToProposal} aria-keyshortcuts="Escape">
                      Quay lại
                    </button>
                  </>
                )}
                {phase === "login" && (
                  <>
                    {me?.configured ? (
                      <GoogleSignIn
                        onSignedIn={afterSignIn}
                        onError={signInFailed}
                        onFallback={login}
                        fallback={<button className="btn-pixel btn-gold" onClick={login} disabled={signingIn}>{signingIn ? "Đang mở trang ghi tên…" : "Ghi tên"}</button>}
                      />
                    ) : (
                      <span className="hint">Lúc này chưa ghi tên được, cậu quay lại sau nhé.</span>
                    )}
                    <button className="btn-pixel btn-ghost" onClick={backToMenu}>Để sau</button>
                    <span className="hint">Ghi tên là đăng nhập, chỉ lưu tên và email.</span>
                  </>
                )}
                {phase === "deciding" && ctx && (
                  <>
                    {/* lời của khách (xưng "mình"), nói rõ bấm là Nguyệt gom lại và khép phiên. Nút chính đứng trước và nhận
                        focus: Enter không được rút thêm lá; Nguyệt chỉ mời rút thêm bằng lời khi có lý do */}
                    {/* Nguyệt vừa hỏi "có muốn rút thêm không" thì hai nút là hai câu trả lời ("Thôi…" / "Ừ…") */}
                    <button className="btn-pixel btn-gold" onClick={finish} disabled={busy}>
                      {invited && ctx.clarifiersLeft > 0 ? "Thôi, vậy tóm lại là sao?" : "Vậy tóm lại là sao?"}
                    </button>
                    {talk && turnsLeft > 0 && (
                      <button className="btn-pixel btn-ghost" onClick={askMore} disabled={busy}>
                        Hỏi Nguyệt thêm
                      </button>
                    )}
                    {ctx.clarifiersLeft > 0 && (
                      <>
                        <button className="btn-pixel btn-ghost" onClick={clarify} disabled={busy} aria-describedby="lam-ro-goi-y">
                          {invited ? "Ừ, rút thêm một lá" : "Rút thêm một lá"} · còn {ctx.clarifiersLeft}
                        </button>
                        <span id="lam-ro-goi-y" className="hint">
                          {ctx.pay === "vi" ? "Hỏi hay rút thêm, mỗi lần khoảng 4.500đ." : "Không tính lượt."}
                        </span>
                      </>
                    )}
                  </>
                )}
                {phase === "summary" && (
                  <button
                    className="btn-pixel btn-gold"
                    disabled={busy}
                    onClick={async () => {
                      // đọc xong trang tổng kết: gập sổ, nhìn các lá nằm dưới ánh nến thêm một nhịp, rồi máy mới
                      // ngẩng lên cho Nguyệt chào mặt đối mặt (giảm chuyển động thì ngẩng lên ngay)
                      setNotebookOpen(false);
                      if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
                        setBusy(true);
                        await new Promise((r) => setTimeout(r, 1400));
                        setBusy(false);
                      }
                      toFace();
                      say([farewell ?? { tag: "farewell", text: "Vậy nhé. Khi nào cần thì cứ quay lại tìm ta." }], "done");
                    }}
                  >
                    Chào Nguyệt
                  </button>
                )}
                {phase === "done" && (
                  <>
                    <button className="btn-pixel btn-gold" onClick={startReading}>Hỏi chuyện khác</button>
                    {me?.user && <PageLink className="btn-pixel" href="/nhat-ky">Xem nhật ký</PageLink>}
                    <button className="btn-pixel btn-ghost" onClick={leave}>Ra về</button>
                    {recap?.paid && <span className="hint price-hint">Buổi này trừ {formatVnd(recap.paid.charged)} · tiền trà còn {formatVnd(recap.paid.balance)}</span>}
                  </>
                )}
                {phase === "daily" && (
                  <>
                    <button className="btn-pixel btn-gold" onClick={startReading}>Hỏi một chuyện</button>
                    <button className="btn-pixel btn-ghost" onClick={backToMenu}>Quay lại</button>
                  </>
                )}
                {phase === "quota" && (
                  <>
                    {/* ai cũng còn lá bài của ngày */}
                    <PageLink className="btn-pixel btn-gold" href="/goi">Gửi tiền trà</PageLink>
                    {me?.status && me.status.earned < INVITE_MAX && <button className="btn-pixel" onClick={() => openInvite()}>Rủ bạn, nhận lượt</button>}
                    <button className="btn-pixel" onClick={daily}>Lá bài của ngày</button>
                    <button className="btn-pixel btn-ghost" onClick={backToMenu}>Quay lại</button>
                  </>
                )}
                {phase === "message" && (
                  <>
                    {retry === "ask" && lastAsk && (
                      <button
                        className="btn-pixel btn-gold"
                        onClick={() => {
                          resetTable();
                          setPrefill(lastAsk);
                          say([{ tag: "think", text: vary(FORM_INVITES) }], "form");
                        }}
                      >
                        Hỏi lại
                      </button>
                    )}
                    {retry === "daily" && (
                      <button className="btn-pixel btn-gold" onClick={daily}>
                        Thử lại
                      </button>
                    )}
                    {retry === "diary" && ctx?.readingId && (
                      <PageLink className="btn-pixel btn-gold" href={`/nhat-ky/${ctx.readingId}`}>
                        Mở nhật ký
                      </PageLink>
                    )}
                    <button className={`btn-pixel ${retry ? "btn-ghost" : "btn-gold"}`} onClick={backToMenu}>
                      Quay lại
                    </button>
                  </>
                )}
              </Dialogue>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

/** Thẻ hỗ trợ khi khủng hoảng: hiện ngay, cố định. Hai lối: ngồi lại với Nguyệt (không bài), hoặc ra về. */
function SupportCard({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  // thẻ hiện thì focus vào "Ngồi thêm một lúc", không để rơi về body (người dùng bàn phím, trình đọc màn hình)
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => stayRef.current?.focus({ preventScroll: true }), []);
  return (
    <section className="support-card pixel-frame" role="alert" aria-label="Hỗ trợ khẩn cấp">
      <p>
        Nếu cậu đang gặp nguy hiểm, hãy gọi <a href={`tel:${EMERGENCY.number}`}>{EMERGENCY.label.toLowerCase()} {EMERGENCY.number}</a> hoặc tới cơ sở y tế gần nhất. Hãy nói chuyện với một người cậu tin tưởng ngay lúc này.
      </p>
      {SUPPORT_LINES.length > 0 && (
        <ul className="support-lines">
          {SUPPORT_LINES.map((l) => (
            <li key={l.number}>
              {l.label}: <a href={`tel:${l.number}`}>{l.number}</a>
              {l.hours && ` (${l.hours})`}
            </li>
          ))}
        </ul>
      )}
      <div className="support-actions">
        <button ref={stayRef} className="btn-pixel btn-gold" onClick={onStay}>
          Ngồi thêm một lúc
        </button>
        <button className="btn-pixel btn-ghost" onClick={onLeave}>
          Ra về
        </button>
      </div>
    </section>
  );
}

/** Trần độ dài câu gõ, khớp với máy chủ (api/reading và api/reading/turn). */
const QUESTION_MAX = 500;
const REPLY_MAX = 300;
/** Câu hỏi đang viết dở. Chỉ nằm trong bộ nhớ của trang: gửi, bấm "Thôi" hay đóng trang là mất, không ghi vào đâu cả. */
let draft: string | null = null;

/**
 * Form câu hỏi nằm trong khung hộp thoại và vẫn là lượt nói của Nguyệt: thẻ tên "Nguyệt", lời mời của nàng làm nhãn ô nhập.
 * Khách chỉ viết câu hỏi; chủ đề và cách trải để Nguyệt chọn (máy chủ đoán từ câu hỏi).
 */
function QuestionForm({
  invite,
  onSubmit,
  onCancel,
  busy,
  quotaText,
  initial,
  saved,
}: {
  /** lời mời của Nguyệt, đứng ngay trên ô nhập */
  invite: string;
  onSubmit: (q: string) => void;
  onCancel: () => void;
  busy: boolean;
  quotaText: string | null;
  /** "Hỏi lại" sau lỗi: điền sẵn câu hỏi vừa gửi để khách không phải gõ lại */
  initial: string | null;
  /** khách đã ghi tên: câu hỏi được lưu vào nhật ký (khách xóa được); chưa thì không lưu gì */
  saved: boolean;
}) {
  const [q, setQ] = useState(initial ?? "");
  const formRef = useRef<HTMLFormElement>(null);
  const areaRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const tooShort = q.trim().length < 3;
  const tooLong = q.trim().length > QUESTION_MAX;

  useEffect(() => {
    draft = initial;
  }, [initial]);
  // hàm cố định: TypeBox không vẽ lại theo từng phím
  const write = useCallback((text: string) => {
    draft = text;
    setQ(text);
  }, []);

  // Chuột/bàn phím: vào thẳng ô nhập. Cảm ứng: không bật bàn phím ảo (nó che nút "Gửi Nguyệt"),
  // focus vào khung form để trình đọc màn hình vẫn đọc lời mời.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) areaRef.current?.focus();
    else formRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className="dialogue pixel-frame question-form"
      aria-labelledby="form-loi-moi"
      onSubmit={(e) => {
        e.preventDefault();
        if (tooShort || tooLong || busy) return;
        draft = null;
        onSubmit(q.trim());
      }}
    >
      <div className="dialogue-name" aria-hidden>
        Nguyệt
      </div>
      <label id="form-loi-moi" htmlFor="form-cau-hoi" className="question-invite">
        {invite}
      </label>
      <TypeBox
        ref={areaRef}
        id="form-cau-hoi"
        initial={initial ?? ""}
        onText={write}
        rows={3}
        enterKeyHint="send"
        placeholder="Ví dụ: Mình có nên nhận lời chuyển sang công việc mới không?"
        aria-describedby="form-rieng-tu"
      />
      {/* câu hỏi tarot thường riêng tư: nói rõ ngay tại chỗ viết là nó được giữ ở đâu (PRODUCT.md, nguyên tắc 5) */}
      <p id="form-rieng-tu" className="form-privacy">
        {saved ? "Câu hỏi được lưu vào nhật ký, cậu xóa lúc nào cũng được. " : "Cậu chưa ghi tên nên câu hỏi này không được lưu lại. "}
        <PageLink href="/rieng-tu">Ta lưu những gì</PageLink>
      </p>
      <div className="dialogue-actions">
        <button className="btn-pixel btn-gold" type="submit" disabled={busy || tooShort || tooLong} aria-describedby="form-goi-y">
          {busy ? "Đang gửi…" : "Gửi Nguyệt"}
        </button>
        <button
          className="btn-pixel btn-ghost"
          type="button"
          onClick={() => {
            draft = null;
            onCancel();
          }}
        >
          Thôi
        </button>
        {/* nút bị khóa thì nói lý do; viết đủ rồi thì đếm chữ */}
        <span id="form-goi-y" className="hint">
          {tooShort ? "Viết vài chữ trước đã" : `${q.trim().length}/${QUESTION_MAX}${tooLong ? ", cậu bớt lại chút" : ""}`}
        </span>
        {quotaText && <span className="quota-chip">{quotaText.charAt(0).toUpperCase() + quotaText.slice(1)}</span>}
      </div>
    </form>
  );
}

const REPLY_PLACEHOLDER: Record<Reply["mode"], string> = {
  dung: "Gõ vài chữ đáp Nguyệt…",
  ngat: "Cậu muốn hỏi gì?",
  cuoi: "Ví dụ: Lá giữa nói gì về người ấy?",
  truoc: "Kể thêm vài chữ…",
};

/**
 * Ô gõ một dòng khi Nguyệt dừng chờ, khi khách bấm "Khoan đã", hay khi hỏi thêm lúc đã đọc xong.
 * Câu Nguyệt vừa nói hiện ngay trên ô, để khách biết mình đang đáp câu nào. Enter gửi, Esc như "Nói tiếp đi".
 */
function ReplyForm({
  reply,
  left,
  onSend,
  onSkip,
  portrait,
}: {
  reply: Reply;
  left: number;
  onSend: (text: string) => void;
  onSkip: () => void;
  portrait?: React.ReactNode;
}) {
  const [t, setT] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const tooLong = t.trim().length > REPLY_MAX;
  // như form câu hỏi: chuột/bàn phím vào thẳng ô gõ; cảm ứng không tự bật bàn phím ảo (che mất câu Nguyệt vừa nói)
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    else formRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className={`dialogue pixel-frame reply-form ${portrait ? "has-portrait" : ""}`}
      aria-labelledby="dap-loi"
      onKeyDown={(e) => {
        // Esc lúc đang ghép dấu là của bàn phím
        if (e.key === "Escape" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSkip();
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (t.trim() && !tooLong) onSend(t.trim());
      }}
    >
      <div className="dialogue-name" aria-hidden>
        Nguyệt
      </div>
      {portrait}
      <p id="dap-loi" className="reply-prompt">
        {portrait && <span className="portrait-spacer" />}
        <Spoken text={reply.prompt} />
      </p>
      <TypeBox
        ref={inputRef}
        onText={setT}
        enterKeyHint="send"
        placeholder={REPLY_PLACEHOLDER[reply.asked && reply.mode === "cuoi" ? "dung" : reply.mode]}
        aria-labelledby="dap-loi"
        aria-describedby="dap-goi-y"
      />
      <div className="dialogue-actions">
        <button className="btn-pixel btn-gold" type="submit" disabled={!t.trim() || tooLong}>
          Gửi Nguyệt
        </button>
        <button className="btn-pixel btn-ghost" type="button" onClick={onSkip} aria-keyshortcuts="Escape">
          {reply.mode === "truoc" ? "Cứ trải bài đi" : reply.mode === "cuoi" ? "Thôi" : "Nói tiếp đi"}
        </button>
        {/* câu đáp ở điểm dừng không tính; "Khoan đã" và hỏi thêm thì có hạn */}
        <span id="dap-goi-y" className="hint">
          {tooLong ? `Dài quá ${REPLY_MAX} chữ, cậu bớt lại chút` : reply.mode === "dung" || reply.asked ? "Nguyệt đang chờ cậu" : `Còn hỏi được ${left} câu`}
        </span>
      </div>
    </form>
  );
}
