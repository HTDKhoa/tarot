-- Cánh tay chỉ bài của Nguyệt (tay trái, ngón trỏ duỗi, ba ngón gập, ngón cái buông), cùng lối vẽ phẳng với hai cảnh cận.
--
-- Một bàn tay duy nhất vẽ trong hệ toạ độ riêng: gốc ở đầu ngón trỏ, trục y âm chạy ngược lên cổ tay và cẳng tay. Mỗi hướng uốn
-- hệ ấy theo một cung (góc bàn tay ở đầu ngón, góc cẳng tay ở vai), nên ba hướng và hai cỡ luôn là cùng một bàn tay.
--   table_*.png  156×144, góc mặt bàn: cả cẳng tay và ống tay áo ra khỏi mép trên
--   face_*.png   104×96, góc mặt Nguyệt: chỉ da; build_web.py lồng vào ống tay áo của dáng ngồi
--
--   aseprite -b --script-param root=E:/Web/tarot --script art/aseprite/nguyet_shuffle/point.lua
-- rồi chạy lại: python -X utf8 art/nguyet_v2/build_web.py
local root = app.params.root or "."
local M = dofile(root .. "/art/aseprite/nguyet_shuffle/hands.lua")
local GOLD, CLOTH = M.GOLD, M.CLOTH
-- hai góc máy này nằm trong cảnh có đèn, cạnh gương mặt nàng: lấy đúng ba sắc da của sprite ngồi
local SKIN = { M.hex("#6d434c"), M.hex("#916363"), M.hex("#a67d7a"), M.hex("#ba9791") }

-- uốn điểm (x, y) theo cung: góc h ở đầu ngón, dần sang góc a ở quãng cổ tay trở lên
local function bender(tx, ty, k, h, a)
  local px, py, s = { [0] = tx }, { [0] = ty }, 0
  local function ang(q) local t = M.clamp((q - 26) / 44, 0, 1); return math.rad(h + (a - h) * t * t * (3 - 2 * t)) end
  for i = 1, 260 do
    local g = ang(i - 0.5)
    px[i], py[i] = px[i - 1] + math.sin(g) * k, py[i - 1] - math.cos(g) * k
  end
  local function pt(x, y)
    local q = M.clamp(-y, 0, 259)
    local i = math.floor(q)
    local f = q - i
    local g = ang(q)
    local ox = px[i] + (px[i + 1] - px[i]) * f
    local oy = py[i] + (py[i + 1] - py[i]) * f
    if y > 0 then ox, oy = ox - math.sin(g) * y * k, oy + math.cos(g) * y * k end
    return ox + math.cos(g) * x * k, oy + math.sin(g) * x * k, math.deg(g)
  end
  return function(pts)
    local out = {}
    for i, p in ipairs(pts) do local X, Y = pt(p[1], p[2]); out[i] = { X, Y, p[3] } end
    return out
  end, pt
end

local function arm(img, tx, ty, k, h, a, sleeve)
  local L = sleeve and 140 or 114      -- góc mặt: cẳng tay dừng trong ống tay áo
  local B, pt = bender(tx, ty, k, h, a)
  local function blob(pts, base, layers, edge)
    local L = {}
    for i, l in ipairs(layers or {}) do L[i] = { B(l[1]), l[2] } end
    return M.blob(img, B(pts), base, L, 0, 0, edge)
  end
  if sleeve then blob({ { -19, -92 }, { -12, -83 }, { 3, -79 }, { 17, -83 }, { 24, -92 }, { 18, -106 }, { -12, -106 } }, CLOTH[1]) end
  -- ngón cái
  local th = M.finger(-3.4, -60, -12.6, -31, 8.8, 6.8, -2.4)
  blob(th, SKIN[3], { { { { -1.6, -58 }, { -4.8, -46 }, { -9, -29 }, { -3, -29 }, { 3, -58 } }, SKIN[2] } })
  -- út, áp út, giữa gập vào lòng tay: chỉ thấy đốt đầu
  for _, g in ipairs({ { 17, -48, -32, 7.4, 6.6 }, { 11.8, -48, -28, 7.6, 7 }, { 6, -48, -26, 7.6, 7 } }) do
    local x, y0, y1 = g[1], g[2], g[3]
    local f = M.finger(x, y0, x - 0.6, y1, g[4], g[5], 0)
    blob(f, SKIN[3], { { { { x - 6, y1 - 2 }, { x, y1 - 3 }, { x + 6, y1 - 2 }, { x + 6, y1 + 5 }, { x - 6, y1 + 5 } }, SKIN[2] }, { { { x + 1.6, -48 }, { x + 6, -48 }, { x + 6, y1 + 4 }, { x + 1.6, y1 } }, SKIN[2] } })
  end
  -- ngón trỏ: dài và thon hơn hẳn mu bàn tay
  local ix = M.finger(-1.4, -46, 0, -1.6, 8.6, 5, 0.8)
  blob(ix, SKIN[3], { { { { 1.2, -46 }, { 7, -46 }, { 6, -2 }, { 1.5, -7 } }, SKIN[2] } })
  -- mu bàn tay, cổ tay và cẳng tay một mảng liền
  local own = blob({ { -9, -L, "c" }, { -7.4, -106 }, { -6, -90 }, { -5.6, -80 }, { -6.6, -70 }, { -7.6, -60 }, { -6.6, -50 }, { -3.6, -43.5 }, { 2, -41 }, { 9, -40.5 }, { 16, -42.5 }, { 20, -48.5 }, { 19.6, -58 }, { 16, -69 }, { 11, -80 }, { 10, -90 }, { 12.4, -106 }, { 15.4, -L, "c" } }, SKIN[3],
    {
      { { { 7, -140 }, { 6.4, -106 }, { 5.4, -90 }, { 6.6, -80 }, { 11, -69 }, { 14.6, -58 }, { 15.4, -48 }, { 15, -38 }, { 26, -38 }, { 27, -60 }, { 20, -140 } }, SKIN[2] },
      { { { -5.6, -74 }, { -3.4, -70 }, { -4.4, -60 }, { -4.4, -53 }, { -6.6, -55 }, { -7.4, -62 } }, SKIN[4] },
    })
  -- móng và nhẫn
  local nx, ny, g0 = pt(0, -3)
  M.nail(img, nx, ny, 90 + g0, 7.8 * k, 4.4 * k)
  nx, ny, g0 = pt(-13, -33.2)
  M.nail(img, nx, ny, 106 + g0, 6.8 * k, 4 * k)
  for _, r in ipairs({ { -0.6, -33, 4, 2 }, { 11.6, -36, 2.8, 1 } }) do
    for d = -r[3], r[3], 0.4 do
      for w = 0, k > 0.7 and r[4] or 0.8, 0.4 do
        local X, Y = pt(r[1] + d, r[2] + w)
        X, Y = math.floor(X), math.floor(Y)
        if X >= 0 and X < M.W and Y >= 0 and Y < M.H and app.pixelColor.rgbaA(img:getPixel(X, Y)) > 0 then img:drawPixel(X, Y, M.px(GOLD[d < -1.6 and 3 or d < 1 and 4 or 2])) end
      end
    end
  end
  -- trăng xăm: cỡ nhỏ thì đóng đúng khuôn 4×5, thu nhỏ hình tròn ra mấy điểm rời
  local mx, my, mg = pt(4.6, -62)
  if k > 0.7 then
    M.tattoo(img, mx, my, 6.6 * k, 150 + mg, own, M.INKED)
  else
    for j, row in ipairs({ "..XX", "XX..", "XX..", "XX..", "..XX" }) do
      for i = 1, 4 do
        if row:sub(i, i) == "X" then img:drawPixel(math.floor(mx) - 3 + i, math.floor(my) - 3 + j, M.px(M.INKED)) end
      end
    end
  end

  if sleeve then
    local lip = { { -21, -88 }, { -14, -97 }, { -3, -101 }, { 8, -101 }, { 18, -97 }, { 26, -87 } }
    local body = { { -21, -88, "c" }, { -14, -97 }, { -3, -101 }, { 8, -101 }, { 18, -97 }, { 26, -87, "c" }, { 27, -114 }, { 25, -150 }, { 24, -240, "c" }, { -19, -240, "c" }, { -20, -150 }, { -22, -110 } }
    local so = blob(body, CLOTH[5], {
      { { { -15, -101 }, { -11, -120 }, { -12, -240 }, { -16, -240 }, { -17, -130 } }, CLOTH[4] },
      { { { -4, -104 }, { 0, -130 }, { -1, -240 }, { -6, -240 }, { -5, -140 } }, CLOTH[4] },
      { { { 8, -104 }, { 11, -130 }, { 10, -240 }, { 5, -240 }, { 7, -140 } }, CLOTH[4] },
      { { { 21, -97 }, { 20, -130 }, { 17, -240 }, { 30, -240 }, { 32, -90 } }, CLOTH[4] },
      { { { -9, -102 }, { -6, -130 }, { -8, -200 }, { -10, -150 } }, CLOTH[6] },
      { { { 3, -104 }, { 5, -130 }, { 3, -200 }, { 2, -150 } }, CLOTH[6] },
    })
    local c = M.curve(B(lip))
    local edge = {}
    for q = 1, (#lip - 1) * 12 + 1 do edge[q] = c[q] end
    M.line(img, edge, CLOTH[7], so)
    M.line(img, edge, CLOTH[7], so, 0, -1)
    M.line(img, edge, GOLD[2], so, 0, -4)
  end
end

local out = root .. "/art/nguyet_v2/arm_flat"
app.fs.makeAllDirectories(out)
for _, v in ipairs({
  { "table_left", 156, 144, 34, 135, 0.86, 16, 44, true },
  { "table_center", 156, 144, 78, 140, 0.86, 0, 0, true },
  { "table_right", 156, 144, 124, 135, 0.86, -14, -43, true },
  { "face_left", 104, 96, 10, 82, 0.54, 18, 46, false },
  { "face_center", 104, 96, 46, 85, 0.54, 0, 2, false },
  { "face_right", 104, 96, 82, 83, 0.54, -11, -42, false },
}) do
  M.W, M.H = v[2], v[3]
  local s = Sprite(v[2], v[3], ColorMode.RGB)
  arm(s.cels[1].image, v[4], v[5], v[6], v[7], v[8], v[9])
  s:saveCopyAs(out .. "/" .. v[1] .. ".png")
  s:saveAs(root .. "/art/aseprite/nguyet_shuffle/point_" .. v[1] .. ".aseprite")
end
