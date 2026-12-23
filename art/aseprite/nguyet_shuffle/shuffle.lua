-- Cảnh xào bài: tay, tay áo và bài dựng khối trong Blender rồi ép về bảng màu của Nguyệt (art/blender/shuffle.py), ghép ở đây với cửa
-- trăng của căn phòng, Bấc và nến. Mỗi thứ một lớp để sửa tay được. khan_xao.png là khan_00.png của dat_bo.py: cảnh đặt bộ bài nối thẳng
-- từ vòng này nên hai cảnh phải cùng một mặt khăn.
--
--   aseprite -b --script-param root=E:/Web/tarot --script-param src=<thư mục shuffle.py và cine_bg.py ghi ra> \
--     --script art/aseprite/nguyet_shuffle/shuffle.lua
local root, src = app.params.root or ".", app.params.src
local out = app.params.out or root .. "/public/assets/table/shuffle.png"
local M = dofile(root .. "/art/aseprite/nguyet_shuffle/hands.lua")
local R = dofile(root .. "/art/aseprite/nguyet_shuffle/room.lua")(M, root)
local W, H, N = M.W, M.H, 12

local spr = Sprite(W, H, ColorMode.RGB)
spr.filename = root .. "/art/aseprite/nguyet_shuffle/shuffle.aseprite"
local names = { "nen", "khan", "bac_va_nen", "tay_xa", "ao_xa", "bai", "tay_gan", "ao_gan" }
local layers = {}
spr.layers[1].name = names[1]; layers[names[1]] = spr.layers[1]
for i = 2, #names do local l = spr:newLayer(); l.name = names[i]; layers[names[i]] = l end
for i = 2, N do spr:newEmptyFrame(i) end
for i = 1, N do
  spr.frames[i].duration = 0.0833
  local im = {}
  for _, n in ipairs(names) do im[n] = Image(W, H, ColorMode.RGB) end
  R.paste(im.nen, src .. "/nen_xao.png")
  R.paste(im.khan, src .. "/khan_xao.png")
  R.friends(im.bac_va_nen, i)
  for _, n in ipairs({ "tay_xa", "ao_xa", "bai", "tay_gan", "ao_gan" }) do R.paste(im[n], ("%s/%s_%02d.png"):format(src, n, i - 1)) end
  for _, n in ipairs(names) do
    if not im[n]:isEmpty() then spr:newCel(layers[n], i, im[n], Point(0, 0)) end
  end
end
local tag = spr:newTag(1, N); tag.name = "xao_bai"
spr:saveAs(spr.filename)
R.export(spr, N, out)
