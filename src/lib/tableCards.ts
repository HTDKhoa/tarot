import type { DrawnCard } from "./tarot/types";

/**
 * Lá bài đang nằm trên khăn, chia sẻ từ lớp DOM sang cảnh 3D. Ở góc mặt bàn lá là phần tử DOM; ngẩng lên nhìn Nguyệt thì lớp
 * DOM gỡ đi, cảnh vẽ lại chính các lá ấy lên khăn (TablePlane) ở đúng chỗ cũ, để tay nàng vẫn có lá mà chỉ.
 */
export interface CardSpot {
  /** tâm lá và cỡ lá trên khăn (px khăn, xem tableSpace.ts) */
  u: number;
  v: number;
  w: number;
  h: number;
  /** góc nằm nghiêng của lá (độ) */
  rot: number;
}

export const tableCards = {
  /** chỗ nằm của từng lá, đo từ DOM lúc máy đứng yên ở góc mặt bàn */
  spots: [] as (CardSpot | undefined)[],
  /** các lá của dải bài đang thấy trên màn, đo lúc khách ngẩng lên giữa chừng chọn lá; rỗng khi bài đã nằm thành hình trải */
  fan: [] as CardSpot[],
  /** mép trái và mép phải (u) của khung dải bài: hai đầu dải mờ dần vào đó */
  fanEdge: [0, 0],
  /** khách đã kéo dải tới đâu, để nhìn xuống lại thì dải vẫn ở đó */
  fanScroll: null as number | null,
  cards: [] as DrawnCard[],
  revealed: new Set<number>() as ReadonlySet<number>,
  active: null as number | null,
  /** tăng mỗi lần có gì đổi: cảnh chỉ vẽ lại khi số này khác */
  version: 0,
  setState(cards: DrawnCard[], revealed: ReadonlySet<number>, active: number | null) {
    if (!cards.length) this.spots = this.fan = [];
    this.cards = cards;
    this.revealed = revealed;
    this.active = active;
    this.version++;
  },
  setSpots(spots: (CardSpot | undefined)[]) {
    this.spots = spots;
    this.fan = [];
    this.version++;
  },
  setFan(fan: CardSpot[], edge: number[]) {
    this.fan = fan;
    this.fanEdge = edge;
    this.version++;
  },
};
