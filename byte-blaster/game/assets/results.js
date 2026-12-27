(function(){"use strict";const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,sfx=n=>{try{window.SFX&&window.SFX[n]&&window.SFX[n]()}catch{}},isTouch=()=>typeof window.bbWantsTouchUI=="function"?window.bbWantsTouchUI():"ontouchstart"in window||navigator.maxTouchPoints>0||window.gameSettings&&window.gameSettings.touchControls==="on";let ov=null,onKeyBound=null,raf=0;function styles(){if(document.getElementById("bbResCSS"))return;const st=document.createElement("style");st.id="bbResCSS",st.textContent=`
#bbResults{position:fixed;inset:0;z-index:2700;display:none;align-items:safe center;justify-content:center;
  padding:16px;box-sizing:border-box;background:radial-gradient(120% 120% at 50% 0%,#0b1030f2,#04040ff8);
  font-family:var(--bbFontDisplay);overflow-y:auto}
/* 94vw делится на масштаб интерфейса: окно увеличивается zoom-ом (см.
   ui-fix.css), и без деления оно вышло бы за края экрана. */
#bbResults .rsWin{width:min(520px,calc(94vw / var(--bbUI, 1)));max-height:calc(92dvh / var(--bbUI, 1));overflow-y:auto;box-sizing:border-box;background:#06061a;border:2px solid var(--rsAccent,#0ff);
  box-shadow:0 0 34px #0ff4,inset 0 0 60px #0ff08;padding:22px 20px;text-align:center;
  animation:rsPop .28s cubic-bezier(.2,1.3,.4,1) both}
@keyframes rsPop{from{opacity:0;transform:scale(.9) translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#bbResults .rsWin{animation:none}}
#bbResults .rsTitle{font-size:calc(14px * var(--bbText, 1));color:var(--rsAccent,#0ff);letter-spacing:3px;
  text-shadow:0 0 16px var(--rsAccent,#0ff);line-height:1.6;overflow-wrap:anywhere}
#bbResults .rsSub{font-family:var(--bbFontMono);font-size:calc(12px * var(--bbText, 1));
  color:#9fd;letter-spacing:2px;margin-top:8px;overflow-wrap:anywhere}

/* Звёзды загораются по очереди — задержка задаётся из JS через --d. */
#bbResults .rsStars{display:flex;gap:14px;justify-content:center;margin:16px 0 4px}
#bbResults .rsStar{font-size:calc(26px * var(--bbText, 1));line-height:1;color:#2a2a3a;
  display:inline-flex;align-items:center;justify-content:center;
  opacity:.2;filter:grayscale(1) brightness(.6);transform:scale(.88)}
#bbResults .rsStar.on{color:#ffd23f;text-shadow:0 0 14px #ffd23f;
  opacity:1;filter:drop-shadow(0 0 10px rgba(255,210,63,0.75));transform:none;
  animation:rsStar .42s cubic-bezier(.2,1.5,.4,1) both;animation-delay:var(--d,0s)}
@keyframes rsStar{from{opacity:0;transform:scale(2.2) rotate(-25deg)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#bbResults .rsStar.on{animation:none}}
#bbResults .rsBest{font-size:calc(8px * var(--bbText, 1));color:#ffd23f;letter-spacing:2px;
  text-shadow:0 0 10px #ffd23f;margin-top:2px}
#bbResults .rsChallenges{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0 4px}
#bbResults .rsCh{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:4px;
  border:1px solid #243248;background:#0a1024;color:#52657a;
  font-family:var(--bbFontMono);font-size:calc(10px * var(--bbText, 1));letter-spacing:1px;
  transition:transform .16s cubic-bezier(.16,1,.3,1),opacity .16s ease}
#bbResults .rsCh.on{border-color:var(--chCol,#0ff);color:var(--chCol,#0ff);box-shadow:0 0 10px color-mix(in srgb,var(--chCol,#0ff) 30%,transparent)}
#bbResults .rsCh.new{animation:rsStar .45s cubic-bezier(.2,1.4,.4,1) both;animation-delay:var(--d,0.2s)}

#bbResults .rsRows{margin:16px auto 4px;text-align:left;max-width:340px}
#bbResults .rsRow{display:flex;justify-content:space-between;align-items:baseline;gap:12px;
  font-family:var(--bbFontMono);font-size:calc(12px * var(--bbText, 1));
  color:#5a7a9a;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #0ff2}
#bbResults .rsRow:last-child{border-bottom:none}
#bbResults .rsRow b{color:#fff;font-weight:normal;white-space:nowrap}
#bbResults .rsRow.total b{color:#ffd23f}
#bbResults .rsRow span{min-width:0;overflow-wrap:anywhere}

#bbResults .rsBtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}
#bbResults .rsBtn{font-family:var(--bbFontDisplay);font-size:calc(9px * var(--bbText, 1));
  letter-spacing:1px;padding:12px 16px;cursor:pointer;background:#0a0a20;color:#4af;
  border:2px solid #4af;border-radius:4px;transition:all .15s;max-width:100%;overflow-wrap:anywhere}
#bbResults .rsBtn:hover{background:#4af2;color:#fff}
#bbResults .rsBtn.primary{color:var(--rsAccent,#0ff);border-color:var(--rsAccent,#0ff);
  box-shadow:0 0 14px #0ff4}
#bbResults .rsBtn.primary:hover{background:#0ff2;color:#fff}
#bbResults .rsHint{font-family:var(--bbFontMono);font-size:calc(10px * var(--bbText, 1));
  color:#456;letter-spacing:1px;margin-top:14px}

@media (max-width:900px){
  #bbResults .rsTitle{font-size:calc(18px * var(--bbText, 1))}
  #bbResults .rsSub{font-size:calc(14px * var(--bbText, 1))}
  #bbResults .rsRow{font-size:calc(14px * var(--bbText, 1));padding:9px 0}
  #bbResults .rsBtn{font-size:calc(13px * var(--bbText, 1));padding:18px 20px}
  /* Три звезды в ряд — единственное, что не переносится и не сжимается. При
     250% размера текста они вылезали за панель, поэтому у них свой потолок в
     долях ширины экрана: на 375px это ~49px на звезду, ряд помещается. */
  #bbResults .rsStar{font-size:min(calc(34px * var(--bbText, 1)), 13vw)}
}
@media (max-width:900px) and (max-height:460px){
  #bbResults .rsWin{padding:14px 16px}
  #bbResults .rsTitle{font-size:calc(14px * var(--bbText, 1))}
  #bbResults .rsStars{margin:10px 0 2px}
  #bbResults .rsBtn{padding:13px 16px}
}`,document.head.appendChild(st)}function build(){styles(),ov=document.createElement("div"),ov.id="bbResults",ov.innerHTML='<div class="rsWin"><div class="rsTitle" id="rsTitle"></div><div class="rsSub" id="rsSub"></div><div class="rsStars" id="rsStars" style="display:none"></div><div class="rsBest" id="rsBest" style="display:none"></div><div class="rsChallenges" id="rsChallenges" style="display:none"></div><div class="rsRows" id="rsRows"></div><div class="rsBtns" id="rsBtns"></div><div class="rsHint" id="rsHint"></div></div>',document.body.appendChild(ov)}let settleT=0;function animateNumbers(nodes,dur){cancelAnimationFrame(raf),clearTimeout(settleT);const done=()=>nodes.forEach(n=>{n.el.textContent=n.fmt(n.to)});if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches||!nodes.length){done();return}const t0=performance.now(),step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);nodes.forEach(n=>{n.el.textContent=n.fmt(Math.round(n.to*e))}),p<1?raf=requestAnimationFrame(step):(raf=0,done())};raf=requestAnimationFrame(step),settleT=setTimeout(()=>{cancelAnimationFrame(raf),raf=0,done()},dur+250)}function _fmtMmSs(sec){const s=Math.max(0,Math.floor(sec||0)),m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r}function row(label,value,cls,fmt){return'<div class="rsRow'+(cls?" "+cls:"")+'"><span>'+label+'</span><b data-to="'+value+'"'+(fmt?' data-fmt="'+fmt+'"':"")+">0</b></div>"}function buttons(list){const host=ov.querySelector("#rsBtns");host.innerHTML=list.map((b,i)=>{const icName=b.icon||(b.key==="retry"?"refresh":b.key==="leave"?"map":"play"),inner=window.BBIcons?window.BBIcons.btnHtml(icName,b.label,14):b.label;return'<button class="rsBtn'+(b.primary?" primary":"")+'" data-i="'+i+'">'+inner+"</button>"}).join(""),host.querySelectorAll("button").forEach(btn=>{btn.onclick=()=>{sfx("menu");const b=list[+btn.dataset.i];hide(),b.run()}})}function bindKeys(list){unbindKeys(),onKeyBound=e=>{const hit=name=>list.find(b2=>b2.key===name);let b=null;e.code==="Enter"||e.code==="Space"||e.code==="NumpadEnter"?b=list.find(x=>x.primary):e.code==="KeyR"?b=hit("retry"):e.code==="Escape"&&(b=hit("leave")),b&&(e.preventDefault(),sfx("menu"),hide(),b.run())},window.addEventListener("keydown",onKeyBound)}function unbindKeys(){onKeyBound&&window.removeEventListener("keydown",onKeyBound),onKeyBound=null}function hide(){unbindKeys(),cancelAnimationFrame(raf),raf=0,clearTimeout(settleT),settleT=0,ov&&(ov.style.display="none")}function open(opts){ov||build(),typeof window.hideAll=="function"&&window.hideAll(),ov.dataset.mode=opts.mode||"",ov.style.setProperty("--rsAccent",opts.accent||"#0ff"),ov.querySelector("#rsTitle").textContent=opts.title,ov.querySelector("#rsSub").textContent=opts.sub||"",ov.querySelector("#rsSub").style.display=opts.sub?"":"none";const starsHost=ov.querySelector("#rsStars"),bestHost=ov.querySelector("#rsBest"),chHost=ov.querySelector("#rsChallenges"),ic=(name,sz)=>window.BBIcons&&window.BBIcons.svg?window.BBIcons.svg(name,sz||14):"";if(opts.stars!=null?(starsHost.style.display="",starsHost.innerHTML=[0,1,2].map(i=>'<div class="rsStar'+(i<opts.stars?" on":"")+'" style="--d:'+(.12+i*.16)+'s">'+ic("star",26)+"</div>").join(""),bestHost.style.display=opts.starsNew?"":"none",bestHost.textContent=opts.starsNew?T("newBest"):""):(starsHost.style.display="none",bestHost.style.display="none"),chHost&&opts.challenges&&opts.challenges.merged){const m=opts.challenges.merged,nw=opts.challenges.newlyEarned||{},ev=opts.challenges.eval||{},speedLbl=ev.parSec?(T("chSpeedrun")!=="chSpeedrun"?T("chSpeedrun"):"SPEED")+" ≤"+ev.parSec+"s":"SPEED",listCh=[{on:m.noHit,isNew:nw.noHit,col:"#38e8ff",icon:"shield",lbl:T("chNoHit")!=="chNoHit"?T("chNoHit"):"NO HIT"},{on:m.allShards,isNew:nw.allShards,col:"#f06bff",icon:"crystal",lbl:T("chAllShards")!=="chAllShards"?T("chAllShards"):"ALL CRYSTALS"},{on:m.speedrun,isNew:nw.speedrun,col:"#ffd24a",icon:"timer",lbl:speedLbl}];chHost.style.display="flex",chHost.innerHTML=listCh.map((c,i)=>'<div class="rsCh'+(c.on?" on":"")+(c.isNew?" new":"")+'" style="--chCol:'+c.col+";--d:"+(.35+i*.12)+'s">'+ic(c.icon,13)+"<span>"+c.lbl+"</span></div>").join("")}else chHost&&(chHost.style.display="none");ov.querySelector("#rsRows").innerHTML=opts.rows.join(""),buttons(opts.buttons),bindKeys(opts.buttons);const hint=ov.querySelector("#rsHint");hint.textContent=isTouch()?"":T("resHint"),hint.style.display=isTouch()?"none":"",ov.style.display="flex";try{navScr="results"}catch{}const nodes=[];ov.querySelectorAll("#rsRows b[data-to]").forEach(el=>{const isTime=el.dataset.fmt==="mmss";nodes.push({el,to:parseInt(el.dataset.to,10)||0,fmt:isTime?_fmtMmSs:v=>v.toLocaleString()})}),animateNumbers(nodes,620)}function showLevel(data,actions){const rows=[];rows.push(row(data.tier||T("total"),data.flagBonus)),rows.push(row(T("resTimeBonus"),data.timeBonus)),data.coins&&rows.push(row(T("coins"),data.coins)),rows.push(row(T("resLevelScore"),data.levelScore)),rows.push(row(T("total"),data.score,"total"));const list=[{label:T("resNext"),primary:!0,run:actions.next},{label:T("retry"),key:"retry",run:actions.retry},{label:actions.leaveLabel,key:"leave",run:actions.leave}];open({accent:data.accent||"#0ff",title:data.title||T("resCleared",data.levelNum),sub:data.subtitle||"",stars:data.stars!=null?data.stars:null,starsNew:!!data.starsNew,challenges:data.challenges||null,rows,buttons:list})}function showGameOver(data,actions){const rows=[];data.timeSec!=null&&rows.push(row(T("bhTimeSurvived"),data.timeSec,"total","mmss")),data.bestTimeSec!=null&&rows.push(row(T("bhBestTime"),data.bestTimeSec,"","mmss")),data.wave&&rows.push(row(T("bhWaveReached"),data.wave)),data.levelNum&&rows.push(row(data.levelLabel||T("level"),data.levelNum)),data.coins&&rows.push(row(T("coins"),data.coins)),data.score!=null&&!data.hideScore&&rows.push(row(T("total"),data.score,data.timeSec!=null?"":"total")),data.best&&rows.push(row(T("resBest"),data.best));const list=[{label:actions.retryLabel||T("retry"),primary:!0,key:"retry",run:actions.retry},{label:actions.leaveLabel,key:"leave",run:actions.leave}];actions.menu&&list.push({label:T("menu"),run:actions.menu}),open({mode:data.mode||"gameover",accent:data.accent||"#f55",title:data.title||T("gameOver"),sub:data.sub||"",rows,buttons:list})}function isOpen(){return!!ov&&ov.style.display!=="none"}window.Results={showLevel,showGameOver,hide,isOpen}})();
