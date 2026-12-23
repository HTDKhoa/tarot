-- Bộ vẽ dùng chung cho cảnh xào bài (shuffle.lua) và cảnh đặt bài (place.lua).
--
-- Lối vẽ học từ The Cosmic Wheel Sisterhood: tay là mảng phẳng viền trơn, hai sắc độ (da và bóng), không gân, không nếp, không
-- đốt; điểm nhấn chỉ có móng tím khói, nhẫn vàng và trăng xăm. Mỗi khối là một đường cong khép kín đi qua vài điểm neo, tô kín,
-- rồi các mảng bóng cắt gọn trong khối ấy.
local M = {}
M.W, M.H = 200, 432

function M.hex(s) return { tonumber(s:sub(2, 3), 16), tonumber(s:sub(4, 5), 16), tonumber(s:sub(6, 7), 16) } end
local hex = M.hex
function M.px(c, a) return app.pixelColor.rgba(c[1], c[2], c[3], a or 255) end
local px = M.px
function M.clamp(v, a, b) return math.max(a, math.min(b, v)) end

-- da: nét tách khối, bóng, da, sáng
M.SKIN = { hex("#6d434c"), hex("#96696a"), hex("#bd9187"), hex("#d3aa9a") }
-- da khuất sau xấp bài hay ở xa: cùng họ màu, tối hơn một bậc
M.FAR = { hex("#4d2f3c"), hex("#764f57"), hex("#a0766f"), hex("#b98f84") }
M.NAIL = { hex("#5c4f86"), hex("#8375ae"), hex("#b9acd8") }
M.INKED = hex("#6f5f92")
M.GOLD = { hex("#6a4526"), hex("#a97a3c"), hex("#dcb463"), hex("#f8e3a6") }
M.CLOTH = {}
for i, c in ipairs({ "#322a45", "#4b4160", "#665d7f", "#857f9d", "#a6a3b9", "#c6c3d4", "#e2deea" }) do M.CLOTH[i] = hex(c) end
M.INK = hex("#0f0915")
local GOLD, CLOTH, INK, clamp = M.GOLD, M.CLOTH, M.INK, M.clamp

-- đường cong khép kín qua các điểm neo {x, y, "c" nếu là góc nhọn}
function M.curve(pts, ox, oy)
  ox, oy = ox or 0, oy or 0
  local out, n = {}, #pts
  local function tan(i)
    if pts[i][3] then return 0, 0 end
    local a, b = pts[(i - 2) % n + 1], pts[i % n + 1]
    return (b[1] - a[1]) / 2, (b[2] - a[2]) / 2
  end
  for i = 1, n do
    local p, q = pts[i], pts[i % n + 1]
    local ax, ay = tan(i)
    local bx, by = tan(i % n + 1)
    for s = 0, 11 do
      local t = s / 12
      local t2, t3 = t * t, t * t * t
      local h1, h2, h3, h4 = 2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2
      out[#out + 1] = { h1 * p[1] + h2 * ax + h3 * q[1] + h4 * bx + ox, h1 * p[2] + h2 * ay + h3 * q[2] + h4 * by + oy }
    end
  end
  return out
end

-- tô kín đa giác bằng từng dòng quét; put(x, y) quyết định màu (trả nil thì bỏ qua)
function M.scan(img, poly, put)
  local y0, y1 = math.huge, -math.huge
  for _, p in ipairs(poly) do y0, y1 = math.min(y0, p[2]), math.max(y1, p[2]) end
  for y = math.max(0, math.floor(y0)), math.min(M.H - 1, math.ceil(y1)) do
    local xs, cy = {}, y + 0.5
    for i = 1, #poly do
      local a, b = poly[i], poly[i % #poly + 1]
      if (a[2] > cy) ~= (b[2] > cy) then xs[#xs + 1] = a[1] + (cy - a[2]) * (b[1] - a[1]) / (b[2] - a[2]) end
    end
    table.sort(xs)
    for i = 1, #xs - 1, 2 do
      for x = math.max(0, math.ceil(xs[i] - 0.5)), math.min(M.W - 1, math.ceil(xs[i + 1] - 0.5) - 1) do
        local c = put(x, y)
        if c then img:drawPixel(x, y, px(c)) end
      end
    end
  end
end

-- một khối phẳng: viền ngoài, màu nền, các mảng {điểm neo, màu} cắt gọn trong khối; edge {dx, dy, màu}: nét 1 px ở mép phía ấy
function M.blob(img, pts, base, layers, ox, oy, edge)
  local W, H = M.W, M.H
  local own = {}
  M.scan(img, M.curve(pts, ox, oy), function(x, y) own[y * W + x] = true; return base end)
  for _, l in ipairs(layers or {}) do
    M.scan(img, M.curve(l[1], ox, oy), function(x, y) return own[y * W + x] and l[2] or nil end)
  end
  if edge then
    for k in pairs(own) do
      local x, y = k % W, k // W
      for _, e in ipairs(edge) do
        local xx, yy = x + e[1], y + e[2]
        if xx >= 0 and xx < W and yy >= 0 and yy < H and not own[yy * W + xx] then img:drawPixel(x, y, px(e[3])) end
      end
    end
  end
  return own
end

-- nét mảnh 1 px qua các điểm, chỉ đè lên khối `own`
function M.line(img, pts, c, own, ox, oy)
  ox, oy = ox or 0, oy or 0
  for i = 1, #pts - 1 do
    local a, b = pts[i], pts[i + 1]
    local n = math.max(1, math.ceil(math.max(math.abs(b[1] - a[1]), math.abs(b[2] - a[2]))))
    for s = 0, n do
      local x, y = math.floor(a[1] + (b[1] - a[1]) * s / n + ox + 0.5), math.floor(a[2] + (b[2] - a[2]) * s / n + oy + 0.5)
      if x >= 0 and x < M.W and y >= 0 and y < M.H and (not own or own[y * M.W + x]) then img:drawPixel(x, y, px(c)) end
    end
  end
end

-- móng: hình hạnh nhân phẳng, nửa trên bắt sáng
function M.nail(img, cx, cy, deg, len, wid, ox, oy)
  local a = math.rad(deg)
  local ca, sa = math.cos(a), math.sin(a)
  cx, cy = cx + (ox or 0), cy + (oy or 0)
  for y = math.floor(cy - len), math.ceil(cy + len) do
    for x = math.floor(cx - len), math.ceil(cx + len) do
      local dx, dy = x + 0.5 - cx, y + 0.5 - cy
      local u, v = (dx * ca + dy * sa) / len, (-dx * sa + dy * ca) / wid
      if u * u + v * v <= 0.25 and x >= 0 and x < M.W and y >= 0 and y < M.H then
        img:drawPixel(x, y, px(v < -0.12 and u > -0.3 and M.NAIL[3] or M.NAIL[2]))
      end
    end
  end
end

-- trăng xăm: khuyết phẳng, đầu nhọn; dir là hướng bụng trăng (độ)
function M.tattoo(img, cx, cy, r, deg, own, c, ox, oy)
  cx, cy = cx + (ox or 0), cy + (oy or 0)
  local a = math.rad(deg)
  local bx, by = cx - math.cos(a) * r * 0.5, cy - math.sin(a) * r * 0.5
  for y = math.floor(cy - r), math.ceil(cy + r) do
    for x = math.floor(cx - r), math.ceil(cx + r) do
      local X, Y = x + 0.5, y + 0.5
      if (X - cx) ^ 2 + (Y - cy) ^ 2 < r * r and (X - bx) ^ 2 + (Y - by) ^ 2 > (r * 0.86) ^ 2 and own[y * M.W + x] then img:drawPixel(x, y, px(c)) end
    end
  end
end

-- sprite của cảnh dán vào, nhân màu
function M.rgbImage(root, path)
  local s = app.open(root .. "/public/assets/" .. path)
  app.command.ChangePixelFormat { format = "rgb" }
  local im = Image(s.spec)
  im:drawSprite(s, 1)
  s:close()
  return im
end
function M.stamp(img, src, x0, y0, kr, kg, kb)
  local P = app.pixelColor
  for y = 0, src.height - 1 do
    for x = 0, src.width - 1 do
      local v = src:getPixel(x, y)
      local X, Y = x + x0, y + y0
      if P.rgbaA(v) > 127 and X >= 0 and X < M.W and Y >= 0 and Y < M.H then
        img:drawPixel(X, Y, px({ math.floor(P.rgbaR(v) * kr), math.floor(P.rgbaG(v) * kg), math.floor(P.rgbaB(v) * kb) }))
      end
    end
  end
end

---------------------------------------------------------------- lưng lá Nguyệt Môn (lá nằm ngang, toạ độ u 0..L, v 0..S)
local L0, S0 = 94, 51
M.L0, M.S0 = L0, S0
local PLUM = { hex("#150d1c"), hex("#211630"), hex("#2f2044"), hex("#4c3a72"), hex("#7a67a6") }
function M.cardColor(u, v)
  local e = math.min(u, v, L0 - u, S0 - v)
  if e < 1.2 then return GOLD[2] end
  if e < 2.3 then return PLUM[1] end
  local cu, cv = math.min(u, L0 - u), math.min(v, S0 - v)
  local cd = math.sqrt((cu - 3) ^ 2 + (cv - 3) ^ 2)
  if e >= 3.4 and e < 4.6 and cd > 9 then return GOLD[2] end          -- khung trong, lõm ở bốn góc
  if cd > 7.8 and cd < 9 and cu > 3 and cv > 3 then return GOLD[2] end
  if math.abs(cu - 5.6) + math.abs(cv - 5.6) < 2 then return GOLD[3] end  -- sao góc
  local x, y = u - L0 / 2, v - S0 / 2
  local r = math.sqrt(x * x + y * y)
  -- trăng khuyết lớn, mặt cong quay lên
  if r < 12.5 then
    local r2 = math.sqrt((x - 1.5) ^ 2 + (y + 5.6) ^ 2)
    if r2 > 11.2 then
      if r > 11.3 then return GOLD[3] end
      return r2 < 12.4 and CLOTH[5] or CLOTH[7]
    end
  end
  if r > 15.2 and r < 16.3 then return GOLD[2] end
  local a = math.atan(y, x)
  if r > 17.4 and r < 19.6 and math.abs(((a / math.pi * 12) % 1) - 0.5) < 0.17 then return GOLD[3] end
  -- hai nhành oải hương hai bên
  local ax = math.abs(x)
  if ax > 20.5 and ax < 38 then
    local stem = math.sin((ax - 20) * 0.22) * 1.6
    if math.abs(y - stem) < 0.6 then return PLUM[4] end
    local q = (ax - 21) % 4.2
    local w = (38 - ax) * 0.42
    if q < 2.6 and math.abs(math.abs(y - stem) - (1.4 + q * 0.9)) < 1.05 and math.abs(y - stem) < w + 1 then return q < 1.3 and PLUM[4] or PLUM[5] end
  end
  if (math.floor(u) * 7 + math.floor(v) * 13) % 61 == 0 and r > 21 then return GOLD[1] end
  if r < 15 then return PLUM[3] end
  -- nền tím loang từ góc trên trái (phía trăng), chuyển bậc bằng chấm so le
  local g = (u * 0.6 + v * 1.1) / 60 + ((math.floor(u) + math.floor(v)) % 2) * 0.12
  return g < 0.62 and PLUM[3] or PLUM[2]
end

-- xấp bài: tâm, góc (độ, dương là quay xuống), tỉ lệ, số nấc bề dày ở cạnh dưới và cạnh phải
function M.card(img, cx, cy, deg, scale, thick, shade)
  local a = math.rad(deg)
  local ca, sa = math.cos(a), math.sin(a)
  local function uv(x, y)
    local dx, dy = (x + 0.5 - cx) / scale, (y + 0.5 - cy) / scale
    return dx * ca + dy * sa + L0 / 2, -dx * sa + dy * ca + S0 / 2
  end
  local function inside(x, y) local u, v = uv(x, y); return u >= 0 and u < L0 and v >= 0 and v < S0, u, v end
  local W, H = M.W, M.H
  for y = 0, H - 1 do
    for x = 0, W - 1 do
      local ok, u, v = inside(x, y)
      if ok then
        local c = M.cardColor(u, v)
        local k = shade and shade(x, y) or 1
        img:drawPixel(x, y, px({ math.floor(c[1] * k), math.floor(c[2] * k), math.floor(c[3] * k) }))
      else
        for t = 1, thick + 1 do
          if inside(x - math.floor(t * 0.5), y - t) then
            local q = u >= L0 and math.floor((u - L0) * scale) or t
            local c = t == thick + 1 and INK or (q % 2 == 1 and hex("#c2ab93") or hex("#594252"))
            local k = shade and shade(x, y) or 1
            img:drawPixel(x, y, px({ math.floor(c[1] * k), math.floor(c[2] * k), math.floor(c[3] * k) }))
            break
          end
        end
      end
    end
  end
end

-- ngón tay thon: trục cong từ gốc tới đầu, trả các điểm neo của viền; bend lệch giữa trục sang bên
function M.finger(x0, y0, x1, y1, w0, w1, bend)
  local dx, dy = x1 - x0, y1 - y0
  local n = math.sqrt(dx * dx + dy * dy)
  local tx, ty = dx / n, dy / n
  local nx, ny = -ty, tx
  local function at(t, side)
    local b = math.sin(t * math.pi) * (bend or 0)
    local w = (w0 + (w1 - w0) * t) / 2 * side
    return { x0 + dx * t + nx * (b + w), y0 + dy * t + ny * (b + w) }
  end
  return { at(0, 1), at(0.35, 1), at(0.68, 1), at(0.92, 0.92), { x1 + tx * w1 * 0.18, y1 + ty * w1 * 0.18 }, at(0.92, -0.92), at(0.68, -1), at(0.35, -1), at(0, -1) },
    { at(0, 1.6), at(0.4, 1.6), at(0.8, 1.6), at(1.05, 0.9), at(0.95, 0.1), at(0.7, 0.3), at(0.35, 0.35), at(0, 0.3) }
end

-- lá nằm trong phối cảnh: bốn góc trên-trái, trên-phải, dưới-phải, dưới-trái; cạnh dài của lưng lá chạy từ xa tới gần
function M.quad(img, q, thick, glow, tint)
  local function solve(p)
    -- biến đổi phối cảnh từ ô vuông đơn vị ra bốn góc, rồi lấy nghịch đảo
    local x0, y0, x1, y1, x2, y2, x3, y3 = p[1][1], p[1][2], p[2][1], p[2][2], p[3][1], p[3][2], p[4][1], p[4][2]
    local sx, sy = x0 - x1 + x2 - x3, y0 - y1 + y2 - y3
    local dx1, dx2, dy1, dy2 = x1 - x2, x3 - x2, y1 - y2, y3 - y2
    local den = dx1 * dy2 - dx2 * dy1
    local g, h = (sx * dy2 - dx2 * sy) / den, (dx1 * sy - sx * dy1) / den
    local a, b, c = x1 - x0 + g * x1, x3 - x0 + h * x3, x0
    local d, e, f = y1 - y0 + g * y1, y3 - y0 + h * y3, y0
    return function(x, y)
      local A, B, C = e - f * h, c * h - b, b * f - c * e
      local D, E, F = f * g - d, a - c * g, c * d - a * f
      local G, I, J = d * h - e * g, b * g - a * h, a * e - b * d
      local w = G * x + I * y + J
      return (A * x + B * y + C) / w, (D * x + E * y + F) / w
    end
  end
  local inv = solve(q)
  local w = tint or { 255, 238, 205 }
  local low = { { q[4][1], q[4][2] }, { q[3][1], q[3][2] }, { q[3][1], q[3][2] + thick }, { q[4][1], q[4][2] + thick } }
  M.scan(img, low, function() return hex("#c2ab93") end)
  M.scan(img, q, function(x, y)
    local u, v = inv(x + 0.5, y + 0.5)
    local c = M.cardColor(clamp(v, 0, 0.999) * L0, clamp(1 - u, 0, 0.999) * S0)
    if glow and glow > 0 then c = { math.floor(c[1] + (w[1] - c[1]) * glow), math.floor(c[2] + (w[2] - c[2]) * glow), math.floor(c[3] + (w[3] - c[3]) * glow) } end
    return c
  end)
end

return M
