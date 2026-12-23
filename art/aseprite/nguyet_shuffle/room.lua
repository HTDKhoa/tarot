-- Bối cảnh và tay áo dùng chung cho hai cảnh cận: cửa sổ trăng, Bấc và nến trên bàn, tay áo lụa, xuất dải khung.
return function(M, root)
  local R = {}
  local hex, px, clamp = M.hex, M.px, M.clamp
  local CLOTH, GOLD = M.CLOTH, M.GOLD
  local W, H = M.W, M.H
  local B4 = { { 0, 8, 2, 10 }, { 12, 4, 14, 6 }, { 3, 11, 1, 9 }, { 15, 7, 13, 5 } }
  function R.bayer(x, y) return B4[y % 4 + 1][x % 4 + 1] / 16 end

  -- Bấc đứng trên bàn: bỏ phần đuôi thõng xuống dưới vuốt
  local owl = Image(M.rgbImage(root, "characters/bac_0.png"), Rectangle(0, 0, 40, 69))
  local owlEyes = Image(M.rgbImage(root, "characters/bac_glow_0.png"), Rectangle(0, 0, 40, 69))
  local candle = M.rgbImage(root, "table/candle_a_face.png")
  local candleB = M.rgbImage(root, "table/candle_b_face.png")
  R.flames = {}
  for i = 0, 3 do R.flames[i + 1] = M.rgbImage(root, "interior/flame_" .. i .. ".png") end

  R.TABLE_Y = 330
  local SKY = { hex("#141228"), hex("#1a1833"), hex("#211f40"), hex("#2a284f") }
  local WALL = { hex("#120c18"), hex("#1a1120"), hex("#2b1822"), hex("#432328"), hex("#66342c") }
  local STARS = { { 22, 74, 1 }, { 60, 22, 1 }, { 92, 38, 2 }, { 108, 14, 1 }, { 150, 26, 1 }, { 176, 44, 2 }, { 184, 20, 1 }, { 26, 20, 2 }, { 186, 128, 1 }, { 82, 66, 1 }, { 186, 84, 1 }, { 52, 88, 2 }, { 12, 46, 1 }, { 132, 32, 1 }, { 190, 160, 1 }, { 166, 12, 1 } }

  -- cửa sổ tròn nhìn ra trời đêm, tường tối, mép bàn; nền phẳng và tối để bàn tay nổi lên
  function R.window(img, i)
    local cx, cy, r = 104, R.TABLE_Y - 204, 150
    for y = 0, H - 1 do
      for x = 0, W - 1 do
        local d = math.sqrt((x - cx) ^ 2 + (y - cy) ^ 2)
        local c
        if d < r - 9 then
          c = SKY[clamp(math.floor(y / 74 + 1 + (R.bayer(x, y) - 0.5) * 0.5), 1, 4)]
        elseif d < r - 7 then c = hex("#5a3532") elseif d < r then c = hex("#2c1820")
        else c = WALL[1] end
        -- hơi ấm của nến hắt lên từ góc phải, theo nấc
        local g = 1.05 + (i % 2) * 0.04 - math.sqrt((x - 172) ^ 2 + ((y - R.TABLE_Y + 54) * 0.95) ^ 2) / 96
        local n = math.floor(clamp(g, 0, 1) * 4 + R.bayer(x, y) * 0.9)
        if n > 0 then
          local w = hex("#8a4630")
          local k = n * 0.13
          c = { math.floor(c[1] + (w[1] - c[1]) * k), math.floor(c[2] + (w[2] - c[2]) * k), math.floor(c[3] + (w[3] - c[3]) * k) }
        end
        if y >= R.TABLE_Y then
          local t = y - R.TABLE_Y
          c = t == 0 and hex("#6a4048") or t < 5 and hex("#3a2136") or t == 5 and x % 5 < 4 and GOLD[2] or t == 5 and hex("#3a2136") or hex("#241629")
        end
        img:drawPixel(x, y, px(c))
      end
    end
    for k, s in ipairs(STARS) do
      if s[2] < R.TABLE_Y - 8 and (s[1] - cx) ^ 2 + (s[2] - cy) ^ 2 < (r - 12) ^ 2 and (k + i) % 7 ~= 0 then img:drawPixel(s[1], s[2], px(s[3] == 2 and hex("#d8d2ec") or hex("#7d78a6"))) end
    end
    -- trăng khuyết
    if R.TABLE_Y > 300 then for y = 20, 80 do for x = 20, 80 do
      local a, b = (x + 0.5 - 47) ^ 2 + (y + 0.5 - 50) ^ 2, (x + 0.5 - 40) ^ 2 + (y + 0.5 - 45) ^ 2
      if a < 17 ^ 2 and b > 16.5 ^ 2 then img:drawPixel(x, y, px(a > 15.6 ^ 2 and hex("#b9b0dc") or hex("#e8e2f2"))) end
    end end end
    -- liễu rủ ở góc phải, đu đưa 1 px
    for k, b in ipairs({ { 196, 62 }, { 188, 44 }, { 179, 30 }, { 171, 18 } }) do
      for y = 0, b[2] do
        local sway = math.floor(math.sin(i * 1.256 + k) * y / b[2] + 0.5)
        local x = b[1] + math.floor(math.sin(y * 0.05 + k) * 2) + sway
        if x < W then
          img:drawPixel(x, y, px(hex("#0f0d1e")))
          if y % 5 == 0 and x > 1 then img:drawPixel(x - 1, y + 1, px(hex("#0f0d1e"))); img:drawPixel(x - 2, y + 2, px(hex("#0f0d1e"))) end
          if y % 5 == 2 and x + 2 < W then img:drawPixel(x + 1, y + 1, px(hex("#0f0d1e"))); img:drawPixel(x + 2, y + 2, px(hex("#0f0d1e"))) end
        end
      end
    end
  end

  -- vòng bụi trên khăn quanh chỗ vật vừa chạm (tâm cx, cy, bán kính rx, ry; bỏ trên hàng top): mảng đặc, vành, vành rách, rồi mảnh vụn; méo theo góc như nét cọ
  local RING = { { 0.96, 1.16, 0 }, { 1.24, 1.42, 0.12 }, { 1.46, 1.6, 0.4 }, { 1.62, 1.74, 0.62 }, { 1.74, 1.83, 0.8 } }
  local DUST = { hex("#a8705a"), hex("#94604f"), hex("#84544c"), hex("#7a4d4c"), hex("#6d4549") }
  function R.dust(img, k, cx, cy, rx, ry, top)
    local r0, r1, gap = RING[k][1], RING[k][2], RING[k][3]
    for y = top, H - 1 do
      for x = 0, W - 1 do
        local dx, dy = (x - cx) / rx, (y - cy) / ry
        local a, r = math.atan(dy, dx), math.sqrt(dx * dx + dy * dy)
        local wob = math.sin(a * 5 + 1.3) * 0.05 + math.sin(a * 11 + k) * 0.035
        local torn = 0.5 + 0.5 * math.sin(a * 7 + 2.1 + math.sin(a * 3) * 1.6)
        local thin = (r1 - r0) * (gap > 0 and clamp((torn - gap) * 2.4, 0, 1) or 1)
        -- càng về sau bụi càng thưa, rời thành hạt
        if r < r1 + wob and r > r1 + wob - thin and r > r0 - 0.2 and R.bayer(x, y) > (k - 1) * 0.17 then
          img:drawPixel(x, y, M.px(k < 4 and r > r1 + wob - 0.045 and GOLD[4 - k] or DUST[k]))
        end
      end
    end
  end

  -- dán một ảnh PNG cùng khổ vào khung
  function R.paste(img, path)
    local s = app.open(path)
    app.command.ChangePixelFormat { format = "rgb" }
    img:drawSprite(s, 1)
    s:close()
  end

  -- Bấc ngồi trên bàn bên hai cây nến; khung chạy 85 ms nên nó ngồi yên (thở theo khung là giật), chỉ lửa động
  function R.friends(img, i)
    local oy = R.TABLE_Y + 4 - 71
    M.stamp(img, owl, 112, oy, 0.9, 0.78, 0.86)
    M.stamp(img, owlEyes, 112, oy, 1, 0.86, 0.6)
    for c, p in ipairs({ { candle, 165, 6 }, { candleB, 187, 10 } }) do
      local top = R.TABLE_Y + p[3] - p[1].height
      M.stamp(img, p[1], p[2] - math.floor(p[1].width / 2), top, 1, 0.88, 0.8)
      M.stamp(img, R.flames[(i + c * 2) % 4 + 1], p[2] - 5, top - 13, 1, 1, 1)
    end
  end

  -- tay áo lụa: một mảng lớn, vài nếp dài thon, viền thêu vàng ở miệng tay áo
  local function sleeve(img, body, cuff, folds, tones, ox, oy)
    local own = M.blob(img, body, tones[1], folds, ox, oy)
    M.line(img, cuff, GOLD[2], own, ox - 3, oy + 1)
    M.line(img, cuff, tones[2], own, ox, oy)
    M.line(img, cuff, tones[2], own, ox - 1, oy)
    return own
  end
  local function curveOpen(pts)
    local all = M.curve(pts)
    local out = {}
    for k = 1, (#pts - 1) * 12 + 1 do out[k] = all[k] end
    return out
  end

  function R.sleeveFar(img, ox, oy)
    sleeve(img, { { -14, 116, "c" }, { 6, 128 }, { 22, 146 }, { 33, 170 }, { 38, 200 }, { 37, 236 }, { 32, 280 }, { 24, 330, "c" }, { -14, 340, "c" } },
      curveOpen({ { -14, 116, "c" }, { 6, 128 }, { 22, 146 }, { 33, 170 }, { 38, 200 }, { 37, 236 }, { 32, 280 }, { 24, 330, "c" } }),
      {
        { { { 4, 132 }, { 14, 160 }, { 16, 210 }, { 10, 270 }, { 4, 210 }, { 2, 160 } }, CLOTH[2] },
        { { { 20, 152 }, { 27, 186 }, { 27, 230 }, { 21, 290 }, { 21, 230 }, { 19, 186 } }, CLOTH[2] },
        { { { -14, 150 }, { -4, 180 }, { -4, 250 }, { -14, 300 } }, CLOTH[4] },
      }, { CLOTH[3], CLOTH[5] }, ox, oy)
  end

  function R.sleeveNear(img, ox, oy)
    sleeve(img, { { -14, 226, "c" }, { 4, 234 }, { 20, 250 }, { 31, 272 }, { 36, 298 }, { 38, 330 }, { 46, 370 }, { 48, 446, "c" }, { -14, 446, "c" } },
      curveOpen({ { -14, 226, "c" }, { 4, 234 }, { 20, 250 }, { 31, 272 }, { 36, 298 }, { 38, 330 }, { 46, 370 }, { 48, 446, "c" } }),
      {
        { { { 2, 242 }, { 13, 270 }, { 16, 310 }, { 14, 360 }, { 18, 440 }, { 8, 440 }, { 6, 350 }, { 5, 290 } }, CLOTH[4] },
        { { { 19, 262 }, { 26, 296 }, { 27, 336 }, { 34, 390 }, { 32, 440 }, { 26, 400 }, { 21, 340 }, { 21, 300 } }, CLOTH[4] },
        { { { -14, 262 }, { -6, 290 }, { -2, 340 }, { -4, 440 }, { -14, 440 } }, CLOTH[6] },
        { { { 26, 278 }, { 31, 300 }, { 32, 330 }, { 38, 366 }, { 34, 360 }, { 29, 326 }, { 28, 300 } }, CLOTH[6] },
      }, { CLOTH[5], CLOTH[7] }, ox, oy)
  end

  function R.sleevePlace(img, ox, oy)
    sleeve(img, { { -40, -60, "c" }, { 10, -20 }, { 34, 30 }, { 46, 72 }, { 50, 104 }, { 44, 138 }, { 33, 170 }, { 26, 214 }, { 14, 262 }, { -8, 300, "c" }, { -40, 310, "c" } },
      curveOpen({ { -40, -60, "c" }, { 10, -20 }, { 34, 30 }, { 46, 72 }, { 50, 104 }, { 44, 138 }, { 33, 170 }, { 26, 214 }, { 14, 262 }, { -8, 300, "c" } }),
      {
        { { { 2, -10 }, { 22, 50 }, { 28, 104 }, { 18, 170 }, { 8, 250 }, { 8, 180 }, { 16, 108 }, { 10, 50 } }, CLOTH[4] },
        { { { 28, 40 }, { 38, 84 }, { 38, 116 }, { 28, 160 }, { 20, 214 }, { 22, 160 }, { 31, 112 }, { 30, 80 } }, CLOTH[4] },
        { { { -40, 20 }, { -6, 70 }, { 0, 130 }, { -8, 230 }, { -40, 260 } }, CLOTH[6] },
      }, { CLOTH[5], CLOTH[7] }, ox, oy)
  end

  -- dải khung cho web: xếp ngang, chuyển sang bảng màu cho nhẹ
  function R.export(spr, n, path)
    local sheet = Image(W * n, H, ColorMode.RGB)
    for i = 1, n do sheet:drawSprite(spr, i, Point((i - 1) * W, 0)) end
    local out = Sprite(W * n, H, ColorMode.RGB)
    out.cels[1].image = sheet
    app.sprite = out
    app.command.ColorQuantization { ui = false, withAlpha = false, maxColors = 160 }
    app.command.ChangePixelFormat { format = "indexed", dithering = "none" }
    out:saveCopyAs(path)
  end
  return R
end
