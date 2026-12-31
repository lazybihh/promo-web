// One bounded pass after resizing. No per-frame processing while scrolling.
self.onmessage = ({data:{source,width,height,tilted}}) => {
  const surface = new OffscreenCanvas(width,height)
  const ctx = surface.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,0,0,width,height)
  source.close()
  const frame=ctx.getImageData(0,0,width,height)
  const pixels=frame.data, raw=pixels.slice(), stride=width*4
  const gain=tilted ? .98 : .72
  for(let y=1;y<height-1;y++){
    for(let i=y*stride+4;i<(y+1)*stride-4;i+=4){
      if(raw[i+3]!==255)continue
      const g=i+1
      const edge=raw[g]-(raw[g-4]+raw[g+4]+raw[g-stride]+raw[g+stride])*.25
      if(Math.abs(edge)<3)continue
      const boost=Math.max(-32,Math.min(32,edge*gain))
      pixels[i]+=boost
      pixels[g]+=boost
      pixels[i+2]+=boost
    }
  }
  ctx.putImageData(frame,0,0)
  const result=surface.transferToImageBitmap()
  self.postMessage(result,[result])
}
