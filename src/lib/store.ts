"use client";
import { useSyncExternalStore } from "react";
import type { Mouth } from "./mouth";
import type { EmotionTag } from "./tarot/types";

/**
 * "gate": khách lạ dừng trước cửa, chờ người trong nhà hỏi tên; "door": đang bước vào cửa;
 * "inside": góc máy nhìn mặt Nguyệt; "table": máy hạ xuống mặt bàn khi trải bài.
 */
export type Stage = "forest" | "gate" | "door" | "inside" | "table";
export type Quality = "high" | "low";

export interface SceneState {
  stage: Stage;
  tag: EmotionTag;
  /** đang nói dở một câu: Nguyệt giữ mặt nói suốt câu */
  speaking: boolean;
  /** khẩu hình theo chữ đang hiện trên hộp thoại; im thì khép */
  mouth: Mouth;
  quality: Quality;
  /** khách để tiếng bật; tiếng chỉ thật sự phát từ cú bấm đầu tiên (lib/sound.ts) */
  sound: boolean;
  /** 0..1, dùng cho hiệu ứng mờ dần khi chuyển cảnh */
  fade: number;
  /** cảnh bàn: lệch camera sang phải, tính theo phần bề ngang màn (sổ mở bên phải thì bàn lùi sang trái) */
  shiftX: number;
  /** đang đọc một lá: cánh tay Nguyệt vươn ra khăn chỉ lá (vẽ trong cảnh 3D, thấy được ở cả góc mặt nàng và góc mặt bàn) */
  pointing: boolean;
  /** khách đang gõ chữ: trên máy cảm ứng cảnh 3D vẽ thưa đi, nhường máy cho bàn phím ghép dấu */
  typing: boolean;
  /** cảnh đã vẽ xong khung đầu (hoặc đã hiện ảnh tĩnh) */
  loaded: boolean;
  /** ảnh tĩnh của bìa rừng đã hiện và nút đã bấm được: màn chờ lui đi, cảnh 3D tới sau (ForestStill) */
  still: boolean;
  /** cảnh nào đã thật sự vẽ lên màn: lớp tối lúc chuyển cảnh chỉ lui khi cảnh mới đã ở đây, không lui trên khung hình cũ */
  painted: "forest" | "house" | null;
}

let state: SceneState = { stage: "forest", tag: "neutral", speaking: false, mouth: "kep", quality: "high", sound: true, fade: 0, shiftX: 0, pointing: false, typing: false, loaded: false, still: false, painted: null };
const listeners = new Set<() => void>();

export const sceneStore = {
  get: () => state,
  set(patch: Partial<SceneState>) {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof SceneState)[]) {
      if (!Object.is(state[k], patch[k])) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

/** Chờ cảnh vẽ xong rồi mới mở màn; máy quá chậm thì sau `ms` cũng mở, không để khách đứng trong bóng tối. */
export const whenPainted = (place: "forest" | "house", ms = 4000) =>
  new Promise<void>((done) => {
    const finish = () => {
      clearTimeout(late);
      off();
      done();
    };
    const late = setTimeout(finish, ms);
    const off = sceneStore.subscribe(() => state.painted === place && finish());
    if (state.painted === place) finish();
  });

const serverSnapshot = state;
export function useScene<T>(select: (s: SceneState) => T): T {
  return useSyncExternalStore(
    sceneStore.subscribe,
    () => select(sceneStore.get()),
    () => select(serverSnapshot),
  );
}
