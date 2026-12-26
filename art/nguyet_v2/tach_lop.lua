local s=app.open(app.params.src); local out=app.params.out
for _,l in ipairs(s.layers) do
  for _,c in ipairs(l.cels) do local im=Image(s.width,s.height,ColorMode.RGB); im:drawImage(c.image,c.position); im:saveAs(("%s/%s_%s_%02d.png"):format(out,app.params.tag,l.name,c.frameNumber-1)) end
end
