(function(){"use strict";const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,_slotTotal=done=>done>100?110:100,sfx=()=>{window.SFX&&window.SFX.menu&&window.SFX.menu()};let overlay=null;function build(){overlay=document.createElement("div"),overlay.id="slotOv",overlay.className="fov",overlay.style.cssText=`
      position: fixed; inset: 0; display: none;
      flex-direction: column; align-items: center; justify-content: center;
      background: rgba(4,4,15,0.96); z-index: 2500;
      overflow: auto; -webkit-overflow-scrolling: touch;
      font-family: var(--bbFontDisplay);`,overlay.innerHTML=`
      <div id="slotInner" style="display:flex;flex-direction:column;align-items:center;transform-origin:center center;">
        <h2 class="slotTitle" data-i18n="selectSave">SELECT SAVE</h2>
        <div id="slotCards" style="display:flex;gap:20px;flex-wrap:nowrap;justify-content:center;"></div>
        <button id="slotBackBtn" class="mBack">${window.BBIcons?window.BBIcons.btnHtml("back","BACK [ESC]",13,{i18n:"back"}):"BACK [ESC]"}</button>
      </div>
    `,document.body.appendChild(overlay),overlay.querySelector("#slotBackBtn").onclick=()=>{sfx(),hide(),typeof showMain=="function"&&showMain()}}function fit(){if(!overlay)return;const inner=overlay.querySelector("#slotInner");if(!inner)return;inner.style.transform="none";const vv=window.visualViewport,vpW=vv&&vv.width?vv.width:window.innerWidth,vpH=vv&&vv.height?vv.height:window.innerHeight,w=inner.offsetWidth,h=inner.offsetHeight;if(!w||!h)return;const k=Math.min(vpW*.94/w,vpH*.94/h,1);inner.style.transform="scale("+k+")"}let _fitBound=!1;function bindFit(){if(_fitBound)return;_fitBound=!0;let raf=0;const onResize=()=>{cancelAnimationFrame(raf),raf=requestAnimationFrame(fit)};window.addEventListener("resize",onResize),window.addEventListener("orientationchange",()=>{onResize(),setTimeout(onResize,250),setTimeout(onResize,600)}),window.visualViewport&&(window.visualViewport.addEventListener("resize",onResize),window.visualViewport.addEventListener("scroll",onResize))}function card(i){const s=window.SaveSlots.summary(i),active=window.SaveSlots.getActive()===i,el=document.createElement("div");el.className="slotCard"+(active?" active":"")+(s.empty?" empty":"");const title=`<div class="slotCardHead">${window.BBIcons?window.BBIcons.svg("save",16):""}<span>${T("slot")} ${i+1}</span></div>`;let body,actions;const _btn=(ic,txt,sz)=>window.BBIcons?window.BBIcons.btnHtml(ic,txt,sz||13):txt;if(s.empty)body='<div class="slotEmptyTxt" data-i18n="slotEmpty">— EMPTY —</div>',actions=`<div class="slotActions"><button class="slotPlay ovBtn">${_btn("sparkles",T("slotNewGame"),13)}</button></div>`;else{const updated=s.updatedAt?new Date(s.updatedAt).toLocaleDateString():"",pct=Math.min(100,Math.round(s.done/_slotTotal(s.done)*100));body=`
        <div class="slotProg"><div class="slotProgBar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>
        <div class="slotStats">
          <div>${T("slotLevels",s.done,_slotTotal(s.done))}</div>
          <div>${T("slotHardcore",s.doneH,_slotTotal(s.doneH))}</div>
          <div>${T("slotAch",s.ach)}</div>
          <div>${T("slotBest",s.best)}</div>
          ${updated?`<div class="slotDate">${updated}</div>`:""}
        </div>`,actions=`
        <div class="slotActions">
          <button class="slotPlay ovBtn">${_btn("play",T("slotContinue"),13)}</button>
          <button class="slotDel pBtn">${_btn("close",T("slotDelete"),12)}</button>
        </div>`}el.innerHTML=title+body+actions,el.querySelector(".slotPlay").onclick=()=>{sfx(),window.SaveSlots.select(i),hide(),typeof window.bbEnterSoloFromMenu=="function"?window.bbEnterSoloFromMenu():typeof showDiff=="function"&&showDiff()};const del=el.querySelector(".slotDel");if(del){let armed=!1,armTimer=0;const origHtml=del.innerHTML;del.onclick=()=>{if(sfx(),!armed){armed=!0,del.innerHTML=_btn("warn",T("slotDeleteConfirm"),12),del.classList.add("armed"),clearTimeout(armTimer),armTimer=setTimeout(()=>{armed=!1,del.innerHTML=origHtml,del.classList.remove("armed")},5e3);return}clearTimeout(armTimer),window.SaveSlots.remove(i),render()}}return el}function render(){const wrap=overlay.querySelector("#slotCards");wrap.innerHTML="";for(let i=0;i<window.SaveSlots.count;i++)wrap.appendChild(card(i));typeof window.applyI18nDOM=="function"&&window.applyI18nDOM(),fit()}function onKey(e){!overlay||overlay.style.display==="none"||e.key==="Escape"&&(e.preventDefault(),e.stopPropagation(),sfx(),hide(),typeof showMain=="function"&&showMain())}function hide(){overlay&&(overlay.style.display="none"),window.removeEventListener("keydown",onKey,!0),window.bbSyncCornerChrome&&window.bbSyncCornerChrome()}let slotBtn=null,stylesDone=!1;function ensureStyles(){if(stylesDone)return;stylesDone=!0;const css=document.createElement("style");css.textContent=`
      /* Прямой ребёнок body с position:fixed — как и кнопка аккаунта: иначе
         масштабирование игрового поля утащит кнопку в леттербокс на телефоне. */
      #bbSlotBtn{position:fixed;top:16px;left:16px;z-index:55;display:none;
        flex-direction:column;align-items:stretch;justify-content:center;gap:6px;
        padding:11px 16px;min-width:150px;
        background:#0ff1;border:2px solid #0ff8;cursor:pointer;
        transition:background .15s,box-shadow .15s,border-color .15s}
      #bbSlotBtn:hover{background:#0ff3;border-color:#0ff;box-shadow:0 0 16px #0ff8}
      #bbSlotBtn .sbName{font-family:var(--bbFontDisplay);
        font-size:calc(9px * var(--bbFix, 1));letter-spacing:1px;color:#0ff;
        text-shadow:0 0 8px #0ff;white-space:nowrap}
      #bbSlotBtn .sbWhat{font-family:var(--bbFontMono);
        font-size:calc(10px * var(--bbFix, 1));letter-spacing:1px;color:#7a94a8;
        text-transform:uppercase;white-space:nowrap;margin-top:-3px}
      #bbSlotBtn .sbLine{display:flex;align-items:center;gap:8px}
      #bbSlotBtn .sbBar{flex:1;height:calc(7px * var(--bbFix, 1));min-width:60px;
        background:#04121c;border:1px solid #0ff6;overflow:hidden}
      #bbSlotBtn .sbBar>i{display:block;height:100%;width:0;background:#0ff;
        box-shadow:0 0 8px #0ff;transition:width .3s}
      #bbSlotBtn .sbPct{font-family:var(--bbFontMono);
        font-size:calc(11px * var(--bbFix, 1));color:#9fd;white-space:nowrap}
      /* Пустой слот не хвастается нулём — он честно пишет, что пуст. */
      #bbSlotBtn.empty{border-color:#4af8}
      #bbSlotBtn.empty .sbName{color:#4af;text-shadow:0 0 8px #4af}
      @media (max-width:640px){
        #bbSlotBtn{top:10px;left:10px;padding:9px 12px;gap:4px;min-width:112px}
        #bbSlotBtn .sbName{font-size:calc(7px * var(--bbFix, 1))}
        #bbSlotBtn .sbWhat{font-size:calc(8px * var(--bbFix, 1))}
        #bbSlotBtn .sbPct{font-size:calc(9px * var(--bbFix, 1))}
      }`,document.head.appendChild(css)}function progressPct(){try{const P=window.Profile;if(P&&typeof P.snapshot=="function"&&typeof P.completion=="function")return Math.round(P.completion(P.snapshot())*100)}catch{}try{const s=window.SaveSlots.summary(window.SaveSlots.getActive());if(s&&!s.empty)return Math.round(100*s.done/_slotTotal(s.done))}catch{}return 0}function buildSlotButton(){ensureStyles(),slotBtn=document.createElement("div"),slotBtn.id="bbSlotBtn",slotBtn.setAttribute("role","button"),slotBtn.setAttribute("tabindex","0"),slotBtn.setAttribute("aria-label","Save Slot");const saveIc=window.BBIcons?window.BBIcons.svg("save",14):"";slotBtn.innerHTML='<span class="sbName" style="display:inline-flex;align-items:center;gap:6px">'+saveIc+'<span class="sbTitleTxt"></span></span><span class="sbWhat"></span><span class="sbLine"><span class="sbBar"><i></i></span><span class="sbPct"></span></span>',slotBtn.onclick=()=>{sfx(),window.showSlots()},slotBtn.onkeydown=e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),slotBtn.click())},document.body.appendChild(slotBtn),window.bbRegisterCornerUpdater&&window.bbRegisterCornerUpdater(updateSlotButton),window.bbSyncCornerChrome?window.bbSyncCornerChrome():updateSlotButton()}function updateSlotButton(){if(!slotBtn||!window.SaveSlots)return;const acc=document.getElementById("bbAccBtn"),main=document.getElementById("mainOv"),visible=acc?getComputedStyle(acc).display!=="none":!!main&&getComputedStyle(main).display!=="none",nextDisp=visible?"flex":"none";if(slotBtn.style.display!==nextDisp&&(slotBtn.style.display=nextDisp),!visible)return;if(acc){const r=acc.getBoundingClientRect(),nxL=Math.round(r.right+10)+"px",nxT=Math.round(r.top)+"px",nxH=Math.round(r.height)+"px";slotBtn.style.left!==nxL&&(slotBtn.style.left=nxL),slotBtn.style.top!==nxT&&(slotBtn.style.top=nxT),slotBtn.style.minHeight!==nxH&&(slotBtn.style.minHeight=nxH)}const i=window.SaveSlots.getActive(),s=window.SaveSlots.summary(i),empty=!s||s.empty;slotBtn.classList.contains("empty")!==empty&&slotBtn.classList.toggle("empty",empty);const nameEl=slotBtn.querySelector(".sbTitleTxt")||slotBtn.querySelector(".sbName"),nextName=T("slot")+" "+(i+1);nameEl&&nameEl.textContent!==nextName&&(nameEl.textContent=nextName);const whatEl=slotBtn.querySelector(".sbWhat"),nextWhat=T("profileSecProgress");whatEl&&whatEl.textContent!==nextWhat&&(whatEl.textContent=nextWhat);const pct=empty?0:progressPct(),barEl=slotBtn.querySelector(".sbBar > i"),nextW=pct+"%";barEl&&barEl.style.width!==nextW&&(barEl.style.width=nextW);const pctEl=slotBtn.querySelector(".sbPct"),nextPct=empty?T("slotEmpty"):pct+"%";pctEl&&pctEl.textContent!==nextPct&&(pctEl.textContent=nextPct);const nextTitle=T("selectSave");slotBtn.title!==nextTitle&&(slotBtn.title=nextTitle)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",buildSlotButton,{once:!0}):buildSlotButton(),window.showSlots=function(){if(!window.SaveSlots){typeof showDiff=="function"&&showDiff();return}overlay||build(),typeof window.hideAll=="function"&&window.hideAll(),render(),overlay.style.display="flex",bindFit(),fit(),[60,200,500].forEach(t=>setTimeout(fit,t)),window.removeEventListener("keydown",onKey,!0),window.addEventListener("keydown",onKey,!0)},console.log("[SaveSlots] UI loaded")})();
