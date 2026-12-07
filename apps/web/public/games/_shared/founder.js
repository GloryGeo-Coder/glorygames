// Original vector lettering for WebGameArena certificates. Shared by the
// standalone printable awards and both downloadable championship canvases.
(function(root){
  'use strict';
  const caption='Glory Mulopo CEO/Founder WebGameArena';
  const ink=[
    // Glory
    'M58 36 C87 3 56 4 25 34 C-5 63 7 84 39 61 C52 52 63 39 65 35 C57 51 39 99 17 94 C-3 88 44 60 86 48',
    'M46 54 Q62 48 77 48 M60 64 C76 52 107 11 98 13 C89 15 57 76 81 61 L90 53',
    'M102 47 C93 41 76 69 91 65 C105 61 108 43 99 48 C94 52 106 58 118 46 L109 65 Q124 43 127 47 Q124 59 139 47',
    'M140 46 C120 77 145 62 156 45 C147 64 134 99 116 94 C100 89 149 64 172 51',
    // Mulopo
    'M171 39 C191 14 220 0 211 19 L180 71 C195 47 246 -1 237 20 L213 63 C229 42 271 -1 262 17 C250 36 220 88 261 53',
    'M266 45 C245 76 268 63 281 44 C265 71 278 69 294 49 C322 13 317 1 301 25 C291 40 273 81 304 52',
    'M317 46 C308 41 290 69 306 64 C319 60 323 43 313 48 C308 52 324 57 336 44 L311 91 M329 57 C349 34 357 48 337 62 C327 69 335 56 342 58 Q349 60 361 51',
    'M373 46 C364 39 345 71 362 64 C375 59 378 43 370 47 C362 53 384 61 411 41',
    // Closing flourish
    'M187 86 Q257 66 400 71'
  ].join(' ');
  const downstrokes='M64 36 Q50 72 32 89 Q46 77 64 36 M96 16 Q74 45 73 60 Q77 47 96 16 M156 45 Q145 77 129 90 Q141 76 156 45 M211 19 L180 71 Q202 40 211 19 M237 20 L213 63 Q231 39 237 20 M262 17 Q237 51 243 64 Q243 48 262 17 M312 13 Q291 39 289 60 Q294 39 312 13 M336 44 L311 91 Q332 58 336 44';
  const transform='translate(0 10) skewY(-1.4)';
  function element(){
    const block=document.createElement('div');
    block.className='wgaFounder';
    block.style.cssText='display:block;break-inside:avoid;text-align:center;margin:12px auto;color:#172e57;max-width:330px;font:600 13px/1.35 Arial,sans-serif';
    block.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 420 110" style="display:block;width:212px;max-width:100%;height:auto;margin:0 auto 2px"><g transform="'+transform+'"><path d="'+ink+'" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/><path d="'+downstrokes+'" fill="currentColor"/></g></svg>';
    const label=document.createElement('div');
    label.style.cssText='border-top:1px solid currentColor;padding-top:5px';
    label.textContent=caption;
    block.append(label);
    return block;
  }
  function draw(ctx,x,lineY){
    ctx.save();
    ctx.strokeStyle=ctx.fillStyle='#ffdf89';
    ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(x-255,lineY);ctx.lineTo(x+255,lineY);ctx.stroke();
    ctx.font='600 21px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    ctx.fillText(caption,x,lineY+29,510);
    ctx.translate(x-147,lineY-77);
    ctx.scale(.7,.7);
    ctx.transform(1,Math.tan(-1.4*Math.PI/180),0,1,0,10);
    ctx.lineWidth=3.1;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.stroke(new Path2D(ink));ctx.fill(new Path2D(downstrokes));
    ctx.restore();
  }
  const api={caption,element,draw};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.WgaFounder=api;
})(globalThis);
