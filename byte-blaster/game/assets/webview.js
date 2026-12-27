(function(){"use strict";const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,FILE_RE=/\.(exe|apk|zip|7z|rar|dmg|pkg|msi|appimage|tar|gz|iso)(\?|#|$)/i;let ov=null,frame=null,stylesDone=!1,waitTimer=0,current="";function ensureStyles(){if(stylesDone)return;stylesDone=!0;const css=document.createElement("style");css.textContent=`
      /* z-index выше экрана аккаунта (70) и выбора слотов (2500): браузер
         открывают ИЗ них, и он должен ложиться сверху, а не под. */
      #bbWeb{position:fixed;inset:0;z-index:3000;display:none;
        flex-direction:column;background:#04040f}
      #bbWeb .wbBar{display:flex;align-items:center;gap:8px;padding:8px 10px;
        background:linear-gradient(180deg,#0b1424,#050a14);border-bottom:2px solid #0ff5}
      #bbWeb .wbBtn{font-family:var(--bbFontDisplay);
        font-size:calc(8px * var(--bbFix, 1));padding:9px 11px;background:#0ff1;
        color:#0ff;border:2px solid #0ff8;cursor:pointer;letter-spacing:1px;
        white-space:nowrap;transition:background .15s,box-shadow .15s}
      #bbWeb .wbBtn:hover{background:#0ff3;box-shadow:0 0 14px #0ff8}
      #bbWeb .wbBtn.wbClose{color:#f88;border-color:#f888;background:#f881}
      #bbWeb .wbBtn.wbClose:hover{background:#f883;box-shadow:0 0 14px #f886}
      /* Адрес показываем целиком, но ужимаем: он информирует, а не кликается.
         Игрок должен видеть, на каком сайте находится, — это защита от
         «куда меня увели» не хуже адресной строки настоящего браузера. */
      #bbWeb .wbUrl{flex:1;min-width:0;font-family:var(--bbFontMono);
        font-size:calc(12px * var(--bbFix, 1));color:#9fd;letter-spacing:1px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        padding:0 6px;direction:rtl;text-align:left}
      #bbWeb .wbHost{color:#0ff}
      #bbWeb iframe{flex:1;width:100%;border:0;background:#fff}
      /* Подсказка поверх пустой страницы: сайт запретил встраивание. */
      #bbWeb .wbHint{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);
        display:none;max-width:90vw;padding:12px 16px;text-align:center;
        background:#04101acc;border:2px solid #0ff6;color:#9fd;
        font-family:var(--bbFontMono);font-size:calc(12px * var(--bbFix, 1));
        line-height:1.7}
      #bbWeb.waiting .wbHint{display:block}
      @media (max-width:640px){
        #bbWeb .wbBtn{font-size:calc(7px * var(--bbFix, 1));padding:8px 9px}
        #bbWeb .wbUrl{font-size:calc(10px * var(--bbFix, 1))}
      }`,document.head.appendChild(css)}function toSystem(url){if(!(!url||!/^https?:\/\//i.test(String(url)))){try{if(window.electronAPI&&typeof window.electronAPI.openExternal=="function"){window.electronAPI.openExternal(url);return}}catch{}try{window.open(url,"_blank","noopener,noreferrer")}catch{}}}function build(){ensureStyles(),ov=document.createElement("div"),ov.id="bbWeb",ov.innerHTML='<div class="wbBar"><button class="wbBtn" id="wbBack"></button><button class="wbBtn" id="wbReload"></button><span class="wbUrl" id="wbUrl"></span><button class="wbBtn" id="wbExternal"></button><button class="wbBtn wbClose" id="wbClose"></button></div><iframe id="wbFrame" referrerpolicy="no-referrer-when-downgrade" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe><div class="wbHint" id="wbHint"></div>',document.body.appendChild(ov),frame=ov.querySelector("#wbFrame"),ov.querySelector("#wbClose").onclick=close,ov.querySelector("#wbExternal").onclick=()=>{toSystem(current)},ov.querySelector("#wbReload").onclick=()=>{load(current)},ov.querySelector("#wbBack").onclick=()=>{try{frame.contentWindow.history.back()}catch{load(current)}},["keydown","keyup","keypress"].forEach(type=>{ov.addEventListener(type,e=>e.stopPropagation(),!0)}),frame.addEventListener("load",()=>{clearTimeout(waitTimer),ov.classList.remove("waiting"),syncUrl()}),window.addEventListener("message",e=>{if(!frame||e.source!==frame.contentWindow)return;const d=e.data;!d||d.type!=="bb-nav"||typeof d.url!="string"||/^https?:/i.test(d.url)&&(current=d.url,paintUrl(d.url))})}function syncUrl(){try{const href=frame.contentWindow.location.href;href&&href!=="about:blank"&&(current=href,paintUrl(href))}catch{}}function labels(){ov.querySelector("#wbBack").textContent="←",ov.querySelector("#wbReload").textContent="⟳",ov.querySelector("#wbExternal").textContent=T("webOpenOutside"),ov.querySelector("#wbClose").textContent=T("close"),ov.querySelector("#wbHint").textContent=T("webBlocked")}function paintUrl(url){const box=ov.querySelector("#wbUrl");try{const u=new URL(url);box.innerHTML='<span class="wbHost">'+esc(u.host)+"</span>"+esc(u.pathname+u.search)}catch{box.textContent=url}}function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}function load(url){current=url,paintUrl(url),clearTimeout(waitTimer),ov.classList.remove("waiting"),frame.src=url,waitTimer=setTimeout(()=>{ov.classList.add("waiting")},6e3)}function onKey(e){e.key==="Escape"&&(e.preventDefault(),e.stopPropagation(),close())}let backHandle=null,backWanted=!1;function grabBackButton(){backWanted=!0;try{const App=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(!App||typeof App.addListener!="function")return;Promise.resolve(App.addListener("backButton",()=>{close()})).then(h=>{if(backWanted)backHandle=h;else try{h&&h.remove&&h.remove()}catch{}}).catch(()=>{})}catch{}}function releaseBackButton(){backWanted=!1;try{backHandle&&backHandle.remove&&backHandle.remove()}catch{}backHandle=null}function close(){ov&&(clearTimeout(waitTimer),ov.style.display="none",ov.classList.remove("waiting"),frame.src="about:blank",window.removeEventListener("keydown",onKey,!0),releaseBackButton(),window.SFX&&window.SFX.back&&window.SFX.back())}function open(url,opts){const u=String(url||"").trim();if(u){if(window.SFX&&window.SFX.menu&&window.SFX.menu(),opts&&opts.external||FILE_RE.test(u)||!/^https?:/i.test(u)){toSystem(u);return}ov||build(),labels(),ov.style.display="flex",load(u),window.addEventListener("keydown",onKey,!0),grabBackButton()}}window.BBBrowser={open,close,isOpen:()=>!!ov&&ov.style.display==="flex",external:toSystem},console.log("[Browser] In-game browser loaded")})();
