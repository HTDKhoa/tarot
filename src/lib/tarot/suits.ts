import type { Suit } from "./types";
import { assetUrl } from "@/lib/assets";

/** Tấm khăn dưới lá: mỗi chất một màu nhuộm theo nguyên tố (`DYES` trong art/table.py), Ẩn Chính nằm trên khăn mận của Nguyệt. */
export const clothOf = (suit: Suit | null) => `url("${assetUrl(suit ? `/assets/table/cloth_${suit}.png` : "/assets/table/cloth_tile.png")}")`;
