(function(){"use strict";const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,GAME_SLUG="byte-blaster";function isOn(){return window.License?window.License.isReady()?!window.License.hasGame(GAME_SLUG):!0:!1}const LEVELS=Math.max(1,Math.min(110,parseInt(window.BB_FREE_LEVELS,10)||10)),URL=String(window.BB_STORE_URL||"");function totalLevels(fullValue){return isOn()?LEVELS:fullValue}function beyond(n){return isOn()&&n>LEVELS}function capMax(n){return isOn()?Math.min(n,LEVELS):n}function worldCount(fullValue){return isOn()?Math.ceil(LEVELS/10):fullValue}function lockCard(card,descKey){if(!isOn()||!card)return!1;card.classList.add("locked");const icon=card.querySelector(".mIcon"),desc=card.querySelector(".mDesc");return icon&&(window.BBIcons&&window.BBIcons.svg?icon.innerHTML=window.BBIcons.svg("lock",24,{color:"#88a"}):icon.textContent="LOCK"),desc&&(desc.innerHTML=T(descKey)),!0}function refuse(el){return isOn()?(window.SFX&&window.SFX.back&&window.SFX.back(),el&&(el.classList.remove("demoRefuse"),el.offsetWidth,el.classList.add("demoRefuse"),setTimeout(()=>el.classList.remove("demoRefuse"),420)),!0):!1}function tagVersion(text){return isOn()?text+" · "+T("demoTag"):text}let stylesDone=!1;function ensureStyles(){if(stylesDone)return;stylesDone=!0;const css=document.createElement("style");css.textContent=`
      @keyframes demoShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}
        40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
      .demoRefuse{animation:demoShake .38s ease}
      /* The player-count toggle has no locked state in the base stylesheet
         (nothing ever locked it before the demo), so it gets one here. */
      .ptBtn.locked{opacity:.45;cursor:not-allowed;filter:grayscale(.7)}
      .ptBtn.locked:hover{background:transparent;color:#4af}
      #bbDemoEnd{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;
        align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;
        background:radial-gradient(ellipse at 50% 40%,#12002a 0%,#04040f 70%);
        font-family:var(--bbFontDisplay);overflow-y:auto}
      #bbDemoEnd .deTitle{font-size:calc(20px * var(--bbText, 1));color:#0ff;text-shadow:0 0 18px #0ff,0 0 40px #0ff6;
        letter-spacing:4px;line-height:1.6}
      #bbDemoEnd .deSub{font-family:var(--bbFontMono);font-size:calc(13px * var(--bbText, 1));color:#ff0;
        letter-spacing:2px;text-shadow:0 0 10px #ff08}
      #bbDemoEnd .deBody{font-family:var(--bbFontMono);font-size:calc(12px * var(--bbText, 1));color:#9fd;
        line-height:2;max-width:520px}
      #bbDemoEnd .deBody b{color:#0ff}
      #bbDemoEnd .deCta{font-size:calc(9px * var(--bbText, 1));color:#f0f;text-shadow:0 0 12px #f0f;line-height:2;
        letter-spacing:2px;max-width:520px;margin-top:2px}
      #bbDemoEnd .deUrl{font-family:var(--bbFontMono);font-size:calc(11px * var(--bbText, 1));color:#0ff8;
        letter-spacing:1px;word-break:break-all}
      #bbDemoEnd .deBtn{font-family:var(--bbFontDisplay);font-size:calc(9px * var(--bbText, 1));padding:12px 20px;
        background:#0ff1;color:#0ff;border:2px solid #0ff;cursor:pointer;letter-spacing:2px;
        text-shadow:0 0 8px #0ff;transition:background .15s,box-shadow .15s}
      #bbDemoEnd .deBtn:hover{background:#0ff3;box-shadow:0 0 18px #0ff8}
      #bbDemoEnd .deBtn.deGet{color:#f0f;border-color:#f0f;background:#f0f1;text-shadow:0 0 8px #f0f}
      #bbDemoEnd .deBtn.deGet:hover{background:#f0f3;box-shadow:0 0 18px #f0f8}
      #bbDemoEnd .deRow{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:6px}
      #bbDemoEnd .deScore{font-family:var(--bbFontMono);font-size:calc(12px * var(--bbText, 1));color:#0f8;letter-spacing:2px}
      @media (max-width:640px){
        #bbDemoEnd .deTitle{font-size:calc(13px * var(--bbText, 1))}
        #bbDemoEnd .deBody,#bbDemoEnd .deSub{font-size:calc(11px * var(--bbText, 1))}
        #bbDemoEnd .deCta{font-size:calc(8px * var(--bbText, 1))}
      }`,document.head.appendChild(css)}let ov=null;function buildOverlay(){ensureStyles(),ov=document.createElement("div"),ov.id="bbDemoEnd",ov.innerHTML='<div class="deTitle" id="deTitle"></div><div class="deSub" id="deSub"></div><div class="deScore" id="deScore"></div><div class="deBody" id="deBody"></div><div class="deCta" id="deCta"></div><div class="deUrl" id="deUrl"></div><div class="deRow"><button class="deBtn deGet" id="deGetBtn" style="display:none"></button><button class="deBtn" id="deAccBtn"></button><button class="deBtn" id="deMenuBtn"></button></div>',document.body.appendChild(ov),ov.querySelector("#deMenuBtn").onclick=()=>{window.SFX&&window.SFX.menu&&window.SFX.menu(),hide(),typeof window.showMain=="function"&&window.showMain()},ov.querySelector("#deGetBtn").onclick=()=>{window.SFX&&window.SFX.menu&&window.SFX.menu(),openStore()},ov.querySelector("#deAccBtn").onclick=()=>{window.AccountUI&&window.AccountUI.open()}}function openStore(){if(!(!URL||!/^https?:\/\//i.test(String(URL)))){if(window.BBBrowser){window.BBBrowser.open(URL);return}try{if(window.electronAPI&&typeof window.electronAPI.openExternal=="function"){window.electronAPI.openExternal(URL);return}}catch{}try{window.open(URL,"_blank","noopener,noreferrer")}catch{}}}function showEnd(){if(!isOn())return!1;ov||buildOverlay(),typeof window.hideAll=="function"&&window.hideAll(),typeof window.stopMusic=="function"&&window.stopMusic();try{gState="menu",navScr="demoEnd"}catch{}try{_goNextTimer&&(clearTimeout(_goNextTimer),_goNextTimer=0)}catch{}ov.querySelector("#deTitle").textContent=T("demoEndTitle"),ov.querySelector("#deSub").textContent=T("demoEndSub",LEVELS),ov.querySelector("#deBody").innerHTML=T("demoEndBody"),ov.querySelector("#deCta").textContent=T("demoEndCta");let sc=0;try{sc=typeof score=="number"?score:0}catch{}const scEl=ov.querySelector("#deScore");scEl.textContent=sc?T("finalScore",sc):"",scEl.style.display=sc?"":"none";const urlEl=ov.querySelector("#deUrl"),getBtn=ov.querySelector("#deGetBtn");return urlEl.textContent=URL,urlEl.style.display=URL?"":"none",getBtn.style.display=URL?"":"none",getBtn.innerHTML=window.BBIcons?window.BBIcons.btnHtml("star",T("demoEndGet"),14):T("demoEndGet"),ov.querySelector("#deAccBtn").innerHTML=window.BBIcons?window.BBIcons.btnHtml("user",T("accHaveAccount"),14):T("accHaveAccount"),ov.querySelector("#deMenuBtn").innerHTML=window.BBIcons?window.BBIcons.btnHtml("exit",T("demoEndMenu"),14):T("demoEndMenu"),ov.style.display="flex",!0}function hide(){ov&&(ov.style.display="none")}window.Demo={get on(){return isOn()},get levels(){return LEVELS},get url(){return URL},totalLevels,beyond,capMax,worldCount,lockCard,refuse,tagVersion,showEnd,hide},ensureStyles()})();
