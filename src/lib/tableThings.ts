// Sinh bởi art/blender/canh/ve_vat.py: đồ vật đứng trên bàn. (u, v) là điểm chân trên khăn (px khăn);
// mỗi thứ có bản nhìn từ trên (top) và bản nhìn ngang (face), foot là điểm chân trong ảnh, flame là đáy ngọn lửa so với chân.
export interface ThingArt { w: number; h: number; foot: number[]; flame?: number[] }
export type ThingName = "teapot" | "cup" | "book" | "candle_a" | "candle_b";
export const TABLE_THINGS: Record<ThingName, { u: number; v: number; top: ThingArt; face: ThingArt }> = {
  "teapot": {
    "u": 83,
    "v": 59,
    "top": {
      "w": 83,
      "h": 55,
      "foot": [
        45,
        36
      ]
    },
    "face": {
      "w": 55,
      "h": 31,
      "foot": [
        28,
        29
      ]
    }
  },
  "cup": {
    "u": 53,
    "v": 165,
    "top": {
      "w": 43,
      "h": 36,
      "foot": [
        22,
        17
      ]
    },
    "face": {
      "w": 30,
      "h": 16,
      "foot": [
        14,
        12
      ]
    }
  },
  "book": {
    "u": 563,
    "v": 245,
    "top": {
      "w": 160,
      "h": 118,
      "foot": [
        87,
        58
      ]
    },
    "face": {
      "w": 84,
      "h": 28,
      "foot": [
        47,
        15
      ]
    }
  },
  "candle_a": {
    "u": 560,
    "v": 56,
    "top": {
      "w": 35,
      "h": 52,
      "foot": [
        18,
        34
      ],
      "flame": [
        1,
        -33
      ]
    },
    "face": {
      "w": 19,
      "h": 64,
      "foot": [
        9,
        59
      ],
      "flame": [
        0,
        -58
      ]
    }
  },
  "candle_b": {
    "u": 608,
    "v": 101,
    "top": {
      "w": 36,
      "h": 54,
      "foot": [
        19,
        35
      ],
      "flame": [
        -1,
        -35
      ]
    },
    "face": {
      "w": 19,
      "h": 53,
      "foot": [
        9,
        48
      ],
      "flame": [
        0,
        -47
      ]
    }
  }
};
