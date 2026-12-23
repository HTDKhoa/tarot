-- Cảnh xào xong đặt xuống luôn: nối từ khung cuối của vòng xào (shuffle.lua). Tay ôm cả bộ hạ xuống khăn, máy quay cúi theo: mép bàn dâng
-- lên, căn phòng, Bấc và nến trôi lên cùng nó. 24 khung, chạy một lần (layDeck trong Cinema.tsx). Tay, bài, khăn và bóng do
-- art/blender/dat_bo.py vẽ; ghép ở đây với căn phòng, Bấc, nến và vòng bụi lúc bộ bài chạm khăn.
--
--   aseprite -b --script-param root=E:/Web/tarot --script-param src=<thư mục dat_bo.py và cine_bg.py ghi ra> \
--     --script art/aseprite/nguyet_shuffle/dat_bo.lua
local root, src = app.params.root or ".", app.params.src
local out = app.params.out or root .. "/public/assets/table/laydown.png"
local M = dofile(root .. "/art/aseprite/nguyet_shuffle/hands.lua")
local R = dofile(root .. "/art/aseprite/nguyet_shuffle/room.lua")(M, root)
local W, H, N = M.W, M.H, 24
local CHAM = 15                    -- khung bộ bài nằm hẳn xuống khăn (đếm từ 0), khớp dat_bo.py

local spr = Sprite(W, H, ColorMode.RGB)
spr.filename = root .. "/art/aseprite/nguyet_shuffle/dat_bo.aseprite"
local names = { "nen", "khan", "bui", "bong", "bac_va_nen", "tay_xa", "ao_xa", "bai", "tay_gan", "ao_gan" }
local layers = {}
spr.layers[1].name = names[1]; layers[names[1]] = spr.layers[1]
for i = 2, #names do local l = spr:newLayer(); l.name = names[i]; layers[names[i]] = l end
for i = 2, N do spr:newEmptyFrame(i) end

local room = Image(W, H, ColorMode.RGB)
R.paste(room, src .. "/nen_xao.png")
local WALL = R.TABLE_Y             -- mép bàn lúc xào; phòng luôn dính vào mép bàn
for i = 1, N do
  local f = i - 1
  spr.frames[i].duration = 0.0625
  local im = {}
  for _, n in ipairs(names) do im[n] = Image(W, H, ColorMode.RGB) end
  local h = io.open(("%s/mep_%02d.txt"):format(src, f))
  local mep, x, y = h:read("n", "n", "n")
  h:close()
  R.TABLE_Y = mep
  im.nen:drawImage(Image(room, Rectangle(0, WALL - mep, W, mep)), Point(0, 0))
  R.friends(im.bac_va_nen, i)
  local k = (f - CHAM) * 2 // 3 + 1
  if k >= 1 and k <= 5 then R.dust(im.bui, k, x, y, 62, 36, mep + 16) end
  for _, n in ipairs({ "khan", "bong", "tay_xa", "ao_xa", "bai", "tay_gan", "ao_gan" }) do R.paste(im[n], ("%s/%s_%02d.png"):format(src, n, f)) end
  for _, n in ipairs(names) do
    if not im[n]:isEmpty() then spr:newCel(layers[n], i, im[n], Point(0, 0)) end
  end
end
local tag = spr:newTag(1, N); tag.name = "dat_bo"
spr:saveAs(spr.filename)
R.export(spr, N, out)
