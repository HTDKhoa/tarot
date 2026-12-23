-- Cảnh đặt bài cận cảnh của Nguyệt: tay nàng hạ một lá úp xuống khăn. Dải dọc 200×432, 16 khung. Tay, tay áo, lá và bóng dựng khối
-- trong Blender rồi ép về bảng màu của Nguyệt (art/blender/place.py); khăn thêu và vòng bụi vẽ ở đây.
--
-- Khung 1-5 kẹp hai mép lá hạ xuống, cạnh gần khách chạm khăn trước; 6 hạ nốt cạnh kia; 7 lá nằm phẳng và loé; 8-13 mở ngón, rút tay về
-- theo hướng cẳng tay, vòng bụi vàng bung rồi rời thành mảnh; 10-16 máy lia êm đúng một chỗ lá, 14 tay đã cầm lá kế quay lại. Cả khung là
-- mặt khăn: mọi thứ thấy được đều trôi cùng một phép phối cảnh, nên máy lia ra máy lia chứ không phải bàn trượt; thêu lặp đúng một bước lia
-- nên khung 16 nối liền khung 1. Cinema.tsx cho lặp mỗi lá một vòng; lá trên bàn hạ xuống đúng lúc khung 7 hiện (lib/cinema.ts).
--
--   aseprite -b --script-param root=E:/Web/tarot --script-param src=<thư mục place.py ghi ra> \
--     --script art/aseprite/nguyet_shuffle/place.lua
local root, src = app.params.root or ".", app.params.src
local out = app.params.out or root .. "/public/assets/table/place.png"
local M = dofile(root .. "/art/aseprite/nguyet_shuffle/hands.lua")
local R = dofile(root .. "/art/aseprite/nguyet_shuffle/room.lua")(M, root)
local W, H = M.W, M.H
local hex, clamp = M.hex, M.clamp
local GOLD = M.GOLD
local N, PAN, DI = 16, 200, 8      -- khớp F, PAN, DI trong place.py

local spr = Sprite(W, H, ColorMode.RGB)
spr.filename = root .. "/art/aseprite/nguyet_shuffle/place.aseprite"
local names = { "khan", "bui", "bong", "bai", "tay", "ao" }
local layers = {}
spr.layers[1].name = names[1]; layers[names[1]] = spr.layers[1]
for i = 2, #names do local l = spr:newLayer(); l.name = names[i]; layers[names[i]] = l end
for i = 2, N do spr:newEmptyFrame(i) end
for i = 1, N do spr.frames[i].duration = 0.07 end

-- máy lia (px ở hàng tâm lá), đếm khung từ 0 như pan() trong place.py
local function pan(f)
  local s = math.max(0, (f - DI) / (N - DI))
  return math.floor(PAN * s * s * (3 - 2 * s) + 0.5)
end

local MID = { 120, 284 }
local V = { hex("#26172c"), hex("#301d37"), hex("#3b2542"), hex("#48304c"), hex("#5c3f56") }
-- phối cảnh của máy cúi 45 độ, chân trời ở hàng -141: một đơn vị trên khăn dài `deep(y)` điểm ảnh ở hàng y
local deep = function(y) return (y + 141) / 470 end
local STEP = PAN / deep(MID[2])

-- khăn nhung: sáng dần về phía nến ở góc trên phải, một dải thêu ngang và hoa sao thêu
local function cloth(img, f)
  local shift = pan(f) / deep(MID[2])
  local flick = ({ 0, 0.03, 0.01, 0.04 })[f // 4 + 1]        -- lửa nến lay nhẹ
  for y = 0, H - 1 do
    local d = deep(y)
    for x = 0, W - 1 do
      local g = 1.14 + flick - math.sqrt((x - 190) ^ 2 + ((y - 40) * 0.8) ^ 2) / 215
      local c = V[clamp(math.floor(g * 4 + 1 + (R.bayer(x, y) - 0.5) * 0.8), 1, 5)]
      local z = ((x - 100) / d + shift) % (STEP / 11)
      if (y == 52 or y == 62) and z < STEP / 11 * 0.7 then c = GOLD[2]
      elseif y > 52 and y < 62 and math.abs(z - STEP / 22) / 5 + math.abs(y - 57) / 3.6 < 1 then c = GOLD[2] end
      img:drawPixel(x, y, M.px(c))
    end
  end
  for _, s in ipairs({ { 8, 96, 2 }, { 130, 122, 3 }, { 60, 158, 3 }, { 196, 186, 3 }, { 18, 232, 4 }, { 150, 366, 5 }, { 40, 388, 5 }, { 96, 414, 5 } }) do
    local r = s[3]
    for q = -2, 3 do
      local cx = math.floor((s[1] + q * STEP - shift) * deep(s[2]) + 100.5)
      for d = -r, r do
        for _, p in ipairs({ { cx + d, s[2] }, { cx, s[2] + math.floor(d * 0.7) } }) do
          if p[1] >= 0 and p[1] < W then img:drawPixel(p[1], p[2], M.px(math.abs(d) <= 1 and GOLD[2] or GOLD[1])) end
        end
      end
    end
  end
end

for i = 1, N do
  local f = i - 1
  local im = {}
  for _, n in ipairs(names) do im[n] = Image(W, H, ColorMode.RGB) end
  cloth(im.khan, f)
  if f >= 6 and f < 11 then R.dust(im.bui, f - 5, MID[1] - pan(f), MID[2], 50, 47, 0) end
  for _, n in ipairs({ "bong", "bai", "tay", "ao" }) do R.paste(im[n], ("%s/dat_%s_%02d.png"):format(src, n, f)) end
  -- chỉ vàng trong bóng tay vẫn thấy, chỉ sẫm đi
  for y = 0, H - 1 do
    for x = 0, W - 1 do
      if app.pixelColor.rgbaA(im.bong:getPixel(x, y)) > 0 and im.khan:getPixel(x, y) == M.px(GOLD[2]) then im.bong:drawPixel(x, y, M.px(GOLD[1])) end
    end
  end
  for _, n in ipairs(names) do
    if not im[n]:isEmpty() then spr:newCel(layers[n], i, im[n], Point(0, 0)) end
  end
end
local tag = spr:newTag(1, N); tag.name = "dat"
spr:saveAs(spr.filename)
R.export(spr, N, out)
