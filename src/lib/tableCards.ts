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
}

export const tableCards = {
  /** chỗ nằm của từng lá, đo từ DOM lúc máy đứng yên ở góc mặt bàn */
  spots: [] as (CardSpot | undefined)[],
  cards: [] as DrawnCard[],
  revealed: new Set<number>() as ReadonlySet<number>,
  active: null as number | null,
  /** tăng mỗi lần có gì đổi: cảnh chỉ vẽ lại khi số này khác */
  version: 0,
  setState(cards: DrawnCard[], revealed: ReadonlySet<number>, active: number | null) {
    if (!cards.length) this.spots = [];
    this.cards = cards;
    this.revealed = revealed;
    this.active = active;
    this.version++;
  },
  setSpots(spots: (CardSpot | undefined)[]) {
    this.spots = spots;
    this.version++;
  },
};
