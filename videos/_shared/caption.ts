// Bottom reading line. Contrast belongs to the scene, captions have no backing plate.
export function drawCaption(ctx:CanvasRenderingContext2D,str?:string){
 if(!str)return;
 ctx.save();
 ctx.textAlign='center';ctx.textBaseline='middle';
 // Preserve legibility on archived dark covers, without a background rectangle.
 const rgb=ctx.getImageData(960,1002,1,1).data;
 ctx.fillStyle=(rgb[0]*.21+rgb[1]*.72+rgb[2]*.07<115)?'#fffdf6':'#111516';ctx.globalAlpha=1;
 ctx.font='500 40px "Inter","Noto Sans SC"';
 const width=ctx.measureText(str).width;
 if(width>1740)ctx.font='500 '+Math.max(32,Math.floor(40*1740/width))+'px "Inter","Noto Sans SC"';
 ctx.fillText(str,960,1002,1740);
 ctx.restore();
}
