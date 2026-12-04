/* Living knowledge: approved reference texture with continuous Canvas animation. */
(() => {
  'use strict';
  const panel = document.querySelector('.hero-art');
  if (!panel) return;
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d', {alpha:false});
  if (!g) return;
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',pointerEvents:'none',zIndex:'1'});
  const caption=panel.querySelector('.art-caption');
  const old=Array.from(panel.querySelectorAll('.orbit,.core'));
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let seed=12051;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const TAU=Math.PI*2;
  const particles=[], nodes=[], links=[];
  const point=()=>{const z=random()*2-1,a=random()*TAU,r=Math.sqrt(1-z*z);return {x:r*Math.cos(a),y:r*Math.sin(a),z};};
  for(let i=0;i<1650;i++){
    const p=point(), k=i<850 ? .96+random()*.045 : .30+Math.pow(random(),.38)*.69;
    particles.push({x:p.x*k,y:p.y*k,z:p.z*k,phase:random()*TAU,size:.45+random()*.85,light:.22+random()*.55});
  }
  // Two flowing ribbons crossing inside the spherical shell.
  for(let i=0;i<950;i++){
    const a=random()*TAU, lane=i%2, u=(random()-.5)*.8, r=.55+random()*.43;
    const y=.43*Math.sin(a*1.6+lane*Math.PI)+u*.45;
    particles.push({x:r*Math.cos(a),y,z:r*Math.sin(a),phase:random()*TAU,size:.45+random()*.75,light:.36+random()*.52});
  }
  for(let i=0;i<38;i++){const p=point(),r=.68+random()*.29;nodes.push({x:p.x*r,y:p.y*r,z:p.z*r,phase:random()*TAU});}
  nodes.forEach((p,i)=>{
    const close=nodes.map((q,j)=>({j,d:(p.x-q.x)**2+(p.y-q.y)**2+(p.z-q.z)**2})).filter(q=>q.j!==i).sort((a,b)=>a.d-b.d).slice(0,3);
    close.forEach(q=>{if(i<q.j)links.push([i,q.j]);});
  });
  const glyphs='01{}[]<>/|:+−Σπ∞⌁⋅';
  const streams=Array.from({length:44},(_,i)=>({x:(i+.3+random()*.5)/44,offset:random()*1.8,speed:.035+random()*.075,len:5+Math.floor(random()*12),phase:random()*TAU,chars:Array.from({length:20},()=>glyphs[Math.floor(random()*glyphs.length)])}));
  const orbits=[{angle:-.66,ry:.50,phase:.1,speed:.29},{angle:.52,ry:.48,phase:2.4,speed:-.24},{angle:1.43,ry:.52,phase:4.2,speed:.21}];
  let w=0,h=0,ratio=1,visible=true,frame=0,last=0,elapsed=0,px=0,py=0,tx=0,ty=0;
  let backdrop=null, texture=null;
  const image=new Image();
  image.onload=()=>{
    const layer=document.createElement('canvas');layer.width=image.naturalWidth;layer.height=image.naturalHeight;
    const c=layer.getContext('2d');const r=layer.width/2;
    c.drawImage(image,0,0);
    c.globalCompositeOperation='destination-in';
    const mask=c.createRadialGradient(r,r,r*.88,r,r,r*.96);
    mask.addColorStop(0,'#fff');mask.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=mask;c.fillRect(0,0,layer.width,layer.height);
    texture=layer;draw(motion.matches?0:elapsed);
  };
  image.src='/assets/knowledge-core-texture.webp?v=1';
  // The anchors correspond to visible stars in the approved sphere, not random dust.
  const stars=[[-.53,-.42],[-.18,-.56],[.25,-.61],[.51,-.37],[-.67,-.05],[-.46,.21],[-.12,.28],[.28,.35],[.63,.19],[.48,.63],[-.31,.64],[.08,.72],[-.65,.43],[.06,-.21],[.4,-.14],[-.36,-.14],[.23,.04]];
  function drawReference(t,cx,cy,radius,breathing){
    const roll=.10*Math.sin(t*.30)+px*.085;
    const scale=1+.016*Math.sin(t*.88);
    g.save();g.translate(cx,cy);g.rotate(roll);g.scale(scale*(1-.025*Math.sin(t*.36)),scale);
    const r=radius/.925;
    g.drawImage(texture,-r,-r,r*2,r*2);
    // Highlight the exact luminous wave and let it breathe without changing the silhouette.
    g.globalCompositeOperation='screen';
    const pulse=.40+.32*Math.sin(t*1.65)+.12*Math.sin(t*.69);
    glow(-radius*.025,radius*.035,radius*.52,Math.max(.06,pulse*.62),'rgba(220,255,190,'+Math.max(.025,pulse*.30)+')');
    glow(0,0,radius*.15,Math.max(.06,pulse*.78),'rgba(240,255,213,'+Math.max(.04,pulse*.55)+')');
    for(let i=0;i<stars.length;i++){
      const [x,y]=stars[i],phase=i*2.399963;
      const light=.12+.88*Math.pow(.5+.5*Math.sin(t*(.95+(i%5)*.24)+phase),5);
      if(light<.23)continue;
      glow(x*radius,y*radius,radius*(.045+light*.065),light*.68);
      g.fillStyle='rgba(232,255,215,'+(light*.88)+')';
      g.beginPath();g.arc(x*radius,y*radius,Math.max(.45,radius*(.004+light*.009)),0,TAU);g.fill();
    }
    // A very fine sweep follows the existing S-shaped ribbon.
    const u=.5+.5*Math.sin(t*.65);
    const sx=(u-.5)*radius*1.25,sy=-.34*sx;
    glow(sx,sy,radius*.34,.16+.10*breathing,'rgba(170,245,188,.12)');
    g.restore();
  }
  function resize(){
    const b=panel.getBoundingClientRect();
    if(!b.width||!b.height)return;
    w=b.width;h=b.height;ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    g.setTransform(ratio,0,0,ratio,0,0);
    backdrop=g.createRadialGradient(w*.50,h*.48,0,w*.5,h*.48,Math.max(w,h)*.70);
    backdrop.addColorStop(0,'#142d21');backdrop.addColorStop(.46,'#0d2017');backdrop.addColorStop(1,'#09140f');
    draw(elapsed);start();
  }
  function glow(x,y,r,alpha,inner){
    if(r<=0)return;
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,inner||'rgba(215,255,199,'+alpha+')');
    grad.addColorStop(.22,'rgba(151,236,163,'+(alpha*.33)+')');
    grad.addColorStop(1,'rgba(105,220,150,0)');
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function draw(t){
    if(!w||!h||!backdrop)return;
    const m=Math.min(w,h),cx=w*.50+px*m*.013,cy=h*.47+py*m*.013;
    const radius=m*.218,orb=m*.430;
    g.globalCompositeOperation='source-over';g.fillStyle=backdrop;g.fillRect(0,0,w,h);
    // Faint cascading glyphs, with no grid and no flashing.
    const fs=Math.max(9,Math.min(14,m*.025));
    g.font=fs+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.textBaseline='middle';
    for(const s of streams){
      const y0=((s.offset+t*s.speed)%1.8-.25)*h;
      const x=s.x*w;
      const centerFade=.52+.48*Math.min(1,Math.abs(x-w*.5)/(w*.4));
      for(let j=0;j<s.len;j++){
        const y=y0-j*fs*1.42;
        if(y<0||y>h)continue;
        const a=(1-j/s.len)*centerFade*(.12+.15*(.5+.5*Math.sin(s.phase+t*.42)));
        g.fillStyle='rgba(115,210,149,'+a.toFixed(3)+')';
        g.fillText(s.chars[(j+Math.floor(t*.65+s.phase))%s.chars.length],x,y);
      }
    }
    const breathing=.5+.5*Math.sin(t*.8);
    glow(cx,cy,m*.37,.18+breathing*.04,'rgba(58,149,91,.09)');
    // Orbit curves and travelling light pulses.
    for(const o of orbits){
      const a=o.angle+.045*Math.sin(t*.16+o.phase)+px*.025;
      g.beginPath();g.ellipse(cx,cy,orb,orb*o.ry,a,0,TAU);
      g.lineWidth=Math.max(.65,m*.0018);g.strokeStyle='rgba(169,227,177,.44)';g.stroke();
      const p=t*o.speed+o.phase;
      for(let k=9;k>=0;k--){
        const q=p-k*.045*Math.sign(o.speed),u=orb*Math.cos(q),v=orb*o.ry*Math.sin(q);
        const x=cx+u*Math.cos(a)-v*Math.sin(a),y=cy+u*Math.sin(a)+v*Math.cos(a);
        if(k===0){glow(x,y,m*.032,.58);g.fillStyle='#ddffce';g.beginPath();g.arc(x,y,Math.max(1.2,m*.0035),0,TAU);g.fill();}
        else{g.fillStyle='rgba(163,244,183,'+((1-k/10)*.24)+')';g.fillRect(x,y,1.3,1.3);}
      }
    }
    if(texture){drawReference(t,cx,cy,radius,breathing);}else{
    // Procedural fallback if the approved texture cannot load.
    const theta=t*.19+px*.18, tilt=.27+py*.12;
    const co=Math.cos(theta),si=Math.sin(theta),ct=Math.cos(tilt),st=Math.sin(tilt);
    function project(p){
      const x=p.x*co+p.z*si,z0=p.z*co-p.x*si;
      const y=p.y*ct-z0*st,z=p.y*st+z0*ct;
      const k=1/(1-z*.12), pulse=1+.016*Math.sin(t*.8+p.phase*.18);
      return {x:cx+x*radius*k*pulse,y:cy+y*radius*k*pulse,z,k};
    }
    const projected=nodes.map(project);
    g.lineWidth=.6;
    for(const [a,b] of links){
      const p=projected[a],q=projected[b];
      g.strokeStyle='rgba(155,226,179,'+(.10+.11*(p.z+q.z+2)/4)+')';
      g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
    }
    for(const p of particles){
      const q=project(p),tw=.64+.36*Math.sin(t*(.45+p.light*.8)+p.phase),depth=(q.z+1)/2;
      const a=Math.max(.035,p.light*tw*(.22+.78*depth));
      g.fillStyle='rgba(169,236,190,'+a.toFixed(3)+')';
      const size=p.size*(.65+m/650)*q.k;
      g.fillRect(q.x-size/2,q.y-size/2,size,size);
    }
    glow(cx,cy,radius*.92,.29+breathing*.13);
    for(let i=0;i<projected.length;i++){
      const q=projected[i],a=.42+.31*(.5+.5*Math.sin(t*.85+nodes[i].phase));
      glow(q.x,q.y,m*.018,a);
      g.fillStyle='rgba(225,255,209,'+a+')';g.beginPath();g.arc(q.x,q.y,Math.max(.8,m*.0024)*q.k,0,TAU);g.fill();
    }
    }
    // A soft bottom fade keeps the existing caption legible.
    const fade=g.createLinearGradient(0,h*.79,0,h);
    fade.addColorStop(0,'rgba(8,19,14,0)');fade.addColorStop(1,'rgba(8,19,14,.50)');
    g.fillStyle=fade;g.fillRect(0,h*.79,w,h*.21);
  }
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  function tick(now){
    frame=0;if(!visible||document.hidden||motion.matches)return;
    if(last)elapsed+=Math.min(.05,(now-last)/1000);last=now;
    px+=(tx-px)*.055;py+=(ty-py)*.055;draw(elapsed);start();
  }
  function start(){if(!frame&&visible&&!document.hidden&&!motion.matches&&w&&h)frame=requestAnimationFrame(tick);}
  function sync(){stop();if(motion.matches){px=py=tx=ty=0;draw(0);}else start();}
  panel.prepend(canvas);
  try{resize();}catch(e){canvas.remove();return;}
  old.forEach(x=>{x.hidden=true;x.style.display='none';});
  if(caption){caption.style.zIndex='2';caption.style.color='#b8d1c1';}
  panel.style.background='#0d1b14';
  panel.addEventListener('pointermove',e=>{if(motion.matches)return;const b=panel.getBoundingClientRect();tx=2*(e.clientX-b.left)/b.width-1;ty=2*(e.clientY-b.top)/b.height-1;});
  panel.addEventListener('pointerleave',()=>{tx=ty=0;});
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(panel);else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:0}).observe(panel);
  document.addEventListener('visibilitychange',sync);
  if(motion.addEventListener)motion.addEventListener('change',sync);else motion.addListener(sync);
  sync();
})();
