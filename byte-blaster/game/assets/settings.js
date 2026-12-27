(function(){"use strict";console.log("[Settings] Loading settings system...");const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,touchDevice=()=>typeof window.bbIsTouchDevice=="function"?window.bbIsTouchDevice():"ontouchstart"in window||navigator.maxTouchPoints>0,wantsTouchUI=()=>typeof window.bbWantsTouchUI=="function"?window.bbWantsTouchUI():touchDevice()||!!(window.gameSettings&&window.gameSettings.touchControls==="on");function nonBlockingConfirm(message,onYes,onNo){const tt=(k,fb)=>{const v=typeof window.t=="function"?window.t(k):k;return v&&v!==k?v:fb};let ov=document.getElementById("nbConfirmOv");ov&&ov.remove(),ov=document.createElement("div"),ov.id="nbConfirmOv",ov.style.cssText="position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:rgba(2,4,14,.84);font-family:inherit;";const box=document.createElement("div");box.style.cssText="max-width:420px;width:86%;background:#0d1117;border:2px solid #2dd4bf;border-radius:12px;padding:24px 22px;box-shadow:0 0 24px rgba(45,212,191,.35);color:#e6edf3;text-align:center;";const p=document.createElement("p");p.textContent=message,p.style.cssText="margin:0 0 20px;font-size:calc(16px * var(--bbText, 1));line-height:1.5;";const row=document.createElement("div");row.style.cssText="display:flex;gap:12px;justify-content:center;";const mkBtn=(label,primary)=>{const b=document.createElement("button");return b.textContent=label,b.style.cssText="flex:1;max-width:160px;padding:10px 14px;border-radius:8px;font-size:calc(15px * var(--bbText, 1));cursor:pointer;border:2px solid "+(primary?"#2dd4bf":"#444c56")+";background:"+(primary?"#0f766e":"transparent")+";color:#e6edf3;transition:all .12s;",b.onmouseenter=()=>{b.style.transform="scale(1.05)",b.style.boxShadow="0 0 12px currentColor"},b.onmouseleave=()=>{b.style.transform="scale(1)",b.style.boxShadow="none"},b},yes=mkBtn(tt("restartNow","Restart now"),!0),no=mkBtn(tt("later","Later"),!1),close=()=>{ov.remove()};yes.onclick=()=>{close(),window.SFX&&window.SFX.menu&&window.SFX.menu(),typeof onYes=="function"&&onYes()},no.onclick=()=>{close(),window.SFX&&window.SFX.menu&&window.SFX.menu(),typeof onNo=="function"&&onNo()},ov.onclick=e=>{e.target===ov&&no.onclick()},row.appendChild(yes),row.appendChild(no),box.appendChild(p),box.appendChild(row),ov.appendChild(box),(document.getElementById("stage")||document.body).appendChild(ov)}window.nonBlockingConfirm=nonBlockingConfirm;const defaultSettings={resolution:"1920x1080",customResolution:"1920x1080",gameScale:0,mobileZoom:0,textScale:1,textScaleAuto:!0,uiScale:1,uiScaleAuto:!0,showFPS:!1,fpsLimit:"auto",adaptiveQuality:"auto",vsync:!0,graphicsQuality:"auto",prismFx:"auto",notifications:!0,gfx:{glow:1,particleMul:1,bgDetail:1,trails:1,bossFx:1,decorMul:1,renderScale:2},windowMode:"windowed",mapEnvironment:"themed",bossAutoScrollCamera:!1,bossTowerMode:!1,newEnemyBossArt:!1,enemyEffects:"on",language:"auto",voiceEnabled:!1,voiceLang:"auto",debugMode:!1,cutscenes:!0,legacyBg:!1,legacyTextures:!1,legacyMenu:!1,masterVolume:100,musicVolume:100,sfxVolume:100,musicStyle:"modern",screenShake:!0,hitStop:!0,showWinScreen:!0,showGameOverScreen:!0,gameMode:"normal",ghost:"off",shakeIntensity:100,particles:!0,combatText:!0,autoSave:!0,showHints:!0,touchControls:"auto",touchStyle:"arrows",touchArrowsSplit:!1,touchJoyFloat:!1,touchLayout:null,touchScale:1,touchScales:null,gamepadEnabled:!0,gamepadDeadzone:18,gamepadVibration:!0,gamepadVibStrength:100,gamepadBindings:{jump:0,shoot:2,shootAlt:7,grab:3,grabAlt:6,spin:1,pause:9,confirm:0,back:1,prevTab:4,nextTab:5},gamepadAssignments:{},controls:{p1Left:"KeyA",p1Right:"KeyD",p1Down:"KeyS",p1Jump:"Space",p1Shoot:"KeyZ",p1Grab:"KeyE",p1Spin:"KeyC",p2Left:"ArrowLeft",p2Right:"ArrowRight",p2Down:"ArrowDown",p2Jump:"ArrowUp",p2Shoot:"Period",p2Grab:"ShiftRight",p2Spin:"ControlRight"}};function keyLabel(code){if(!code)return"—";const map={Space:"SPACE",Enter:"ENTER",Escape:"ESC",Tab:"TAB",Backspace:"⌫",ArrowLeft:"←",ArrowRight:"→",ArrowUp:"↑",ArrowDown:"↓",Period:".",Comma:",",Slash:"/",Backslash:"\\",Semicolon:";",Quote:"'",BracketLeft:"[",BracketRight:"]",Minus:"-",Equal:"=",ControlLeft:"L-CTRL",ControlRight:"R-CTRL",ShiftLeft:"L-SHIFT",ShiftRight:"R-SHIFT",AltLeft:"L-ALT",AltRight:"R-ALT"};return map[code]?map[code]:/^Key[A-Z]$/.test(code)?code.slice(3):/^Digit\d$/.test(code)?code.slice(5):/^Numpad/.test(code)?"NUM "+code.slice(6):code.toUpperCase()}function loadSettings(){try{const saved=localStorage.getItem("bbSettings");if(saved){const settings=JSON.parse(saved);if(settings&&typeof settings=="object"&&!Array.isArray(settings)){const merged={...defaultSettings,...settings};merged.controls={...defaultSettings.controls,...settings.controls||{}},merged.gamepadBindings={...defaultSettings.gamepadBindings,...settings.gamepadBindings||{}},merged.gamepadAssignments=settings.gamepadAssignments&&typeof settings.gamepadAssignments=="object"&&!Array.isArray(settings.gamepadAssignments)?{...settings.gamepadAssignments}:{},merged.gfx={...defaultSettings.gfx,...settings.gfx||{}};const glowMax=typeof window.GLOW_MAX=="number"?window.GLOW_MAX:1;return merged.gfx.glow>=0||(merged.gfx.glow=glowMax),merged.gfx.glow>glowMax&&(merged.gfx.glow=glowMax),["masterVolume","musicVolume","sfxVolume"].forEach(k=>{const v=parseInt(merged[k],10);merged[k]=isNaN(v)?100:Math.max(0,Math.min(v,100))}),merged}}}catch(e){console.error("Failed to load settings:",e)}return{...defaultSettings}}function saveSettings(settings){try{localStorage.setItem("bbSettings",JSON.stringify(settings)),console.log("[Settings] Saved:",settings)}catch(e){console.error("Failed to save settings:",e)}}window.gameSettings=loadSettings(),window.saveGameSettings=function(){saveSettings(window.gameSettings)};function applyWindowMode(mode){window.electronAPI&&window.electronAPI.setWindowMode?window.electronAPI.setWindowMode(mode).catch(()=>{}):mode==="fullscreen"&&document.documentElement.requestFullscreen?document.documentElement.requestFullscreen().catch(()=>{}):mode==="windowed"&&document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}function detectGraphicsQuality(){let score=0;const cores=navigator.hardwareConcurrency||2;cores>=16?score+=3:cores>=8?score+=2:cores>=4&&(score+=1);const ram=navigator.deviceMemory||0;ram>=16?score+=3:ram>=8?score+=2:ram>=4?score+=1:ram>0&&ram<=2&&(score-=2);const coarse=touchDevice(),smallVp=Math.min(window.innerWidth||9999,window.innerHeight||9999)<480;coarse&&(score-=2),smallVp&&(score-=1);try{const bc=document.createElement("canvas");bc.width=128,bc.height=128;const bx=bc.getContext("2d");if(bx){const t0=performance.now();for(let i=0;i<200;i++){const g=bx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"#ff0"),g.addColorStop(1,"#00f"),bx.fillStyle=g,bx.fillRect(0,0,128,128)}const ms=performance.now()-t0;ms<20?score+=3:ms<50?score+=2:ms<120?score+=1:ms>260&&(score-=2)}}catch{score+=1}return score>=8?"ultra":score>=6?"high":score>=4?"medium":score>=2?"low":"verylow"}function applyGfxSettings(){const g=window.gameSettings&&window.gameSettings.gfx||window.GFX_TIERS&&window.GFX_TIERS.high||{},pm=g.particleMul!=null?g.particleMul:1;window.GFX_MAX_PARTICLES=Math.max(20,Math.round(160*pm)),typeof window.applyGfxValues=="function"?window.applyGfxValues(g):typeof window.applyGfxTier=="function"&&window.applyGfxTier(window.gameSettings.graphicsQuality||"high"),typeof window._aqResetBaseline=="function"&&window._aqResetBaseline(),console.log("[Settings] Graphics applied:",g,"| max particles:",window.GFX_MAX_PARTICLES)}function applyGraphicsQuality(){applyGfxSettings()}function applyResolution(resolution){let resString=resolution;resolution==="custom"&&(resString=window.gameSettings.customResolution||"1920x1080"),/^\d{3,4}x\d{3,4}$/.test(resString)||(console.warn("Invalid resolution, falling back to 1920x1080:",resString),resString="1920x1080");let[width,height]=resString.split("x").map(Number);width=Math.max(800,Math.min(width,3840)),height=Math.max(600,Math.min(height,2160)),window.electronAPI&&window.electronAPI.resizeWindow&&window.electronAPI.resizeWindow(width,height).then(()=>{console.log("[Settings] Window resolution applied:",width+"x"+height)}).catch(e=>{console.log("Could not change window size:",e.message)})}function clampTextScale(v){const n=parseFloat(v);return isNaN(n)?1:Math.max(.8,Math.min(n,2.5))}function clampUiScale(v){const n=parseFloat(v);return isNaN(n)?1:Math.max(.8,Math.min(n,2))}function viewport(){const vv=window.visualViewport;let w=vv&&vv.width?vv.width:window.innerWidth,h=vv&&vv.height?vv.height:window.innerHeight;return(!w||w<100)&&(w=document.documentElement.clientWidth||1280),(!h||h<100)&&(h=document.documentElement.clientHeight||720),{w,h}}function stageScale(){const st=document.getElementById("stage");if(!st)return 1;try{const m=new DOMMatrixReadOnly(getComputedStyle(st).transform);return m.a>.05&&m.a<=1?m.a:1}catch{return 1}}function autoUiScale(){const{w,h}=viewport(),s=Math.min(w/1280,h/720);return s<=1?1:clampUiScale(1+(s-1)*.5)}function autoTextScale(){const k=stageScale();return k<.95?clampTextScale(Math.min(1.28,.94/Math.max(k,.55))):clampTextScale(autoUiScale())}function autoFixedScale(){const{w,h}=viewport(),k=Math.min(w/1280,h/720);if(k>=1)return clampUiScale(1+(k-1)*.5);const sw=Math.min(1,w/520),sh=Math.min(1,h/560);return Math.max(.56,Math.min(sw,sh))}function effectiveTextScale(){const s=window.gameSettings||{};return s.textScaleAuto!==!1?autoTextScale():clampTextScale(s.textScale)}function effectiveUiScale(){const s=window.gameSettings||{};return s.uiScaleAuto!==!1?autoUiScale():clampUiScale(s.uiScale)}function setTextVar(v){const n=clampTextScale(v);return document.documentElement.style.setProperty("--bbText",String(n)),n}function setUiVar(v){const n=clampUiScale(v);return document.documentElement.style.setProperty("--bbUI",String(n)),n}function setFixVar(){const n=autoFixedScale();return document.documentElement.style.setProperty("--bbFix",String(n)),n}function refit(){typeof window.refitGame=="function"&&window.refitGame()}function applyTextScale(v){const n=setTextVar(v);return refit(),n}function applyUiScale(v){const n=setUiVar(v);return refit(),n}function applyScales(){setTextVar(effectiveTextScale()),setUiVar(effectiveUiScale()),setFixVar(),refit()}function syncAutoScales(){const s=window.gameSettings||{};let changed=!1;if(s.textScaleAuto!==!1){const want=String(autoTextScale());document.documentElement.style.getPropertyValue("--bbText")!==want&&(setTextVar(want),changed=!0)}if(s.uiScaleAuto!==!1){const want=String(autoUiScale());document.documentElement.style.getPropertyValue("--bbUI")!==want&&(setUiVar(want),changed=!0)}{const want=String(autoFixedScale());document.documentElement.style.getPropertyValue("--bbFix")!==want&&(setFixVar(),changed=!0)}return changed}window.applyTextScale=applyTextScale,window.applyUiScale=applyUiScale,window.applyScales=applyScales,window.bbSyncAutoScales=syncAutoScales,window.bbAutoScales=()=>({text:autoTextScale(),ui:autoUiScale()});function applyGameScale(scale){const canvas=document.getElementById("c");if(!canvas){setTimeout(()=>applyGameScale(scale),100);return}const baseW=800,baseH=420;function _uiHeight(ui){if(!ui)return 0;const h=ui.getBoundingClientRect().height;return h?h+12:0}function layoutCanvas(availW,availH,useCeiling){const ui=document.getElementById("ui");let s=Math.min(availW/baseW,availH/baseH);if(useCeiling){const ceiling=typeof scale=="number"&&scale>0?scale:99;s=Math.min(s,ceiling)}const dispW=Math.floor(baseW*s),dispH=Math.floor(baseH*s);if(canvas.style.width=dispW+"px",canvas.style.height=dispH+"px",canvas.style.display="block",canvas.style.margin="0 auto",canvas.style.maxWidth="",canvas.style.maxHeight="",canvas.style.objectFit="",canvas.style.imageRendering="auto",ui){const uz=effectiveUiScale();ui.style.zoom=String(uz),ui.style.width=dispW/uz+"px",ui.style.boxSizing="border-box"}return window._gameScale=s,typeof window.applyRenderResolution=="function"&&window.applyRenderResolution(),dispW}function fit(){const ui=document.getElementById("ui"),stage=document.getElementById("stage"),vv=window.visualViewport;let vpW=vv&&vv.width?vv.width:window.innerWidth,vpH=vv&&vv.height?vv.height:window.innerHeight;if((!vpW||vpW<100)&&(vpW=document.documentElement.clientWidth||window.innerWidth||800),(!vpH||vpH<100)&&(vpH=document.documentElement.clientHeight||window.innerHeight||420),!!stage&&(wantsTouchUI()||vpW<760)){const uiH3=_uiHeight(ui);layoutCanvas(1280,720-uiH3,!1),stage.style.position="fixed",stage.style.left="0",stage.style.top="0",stage.style.transformOrigin="top left",stage.style.transform="none",stage.style.width="";const sw=stage.offsetWidth||1280,sh=stage.offsetHeight||720,k=Math.min(vpW/sw,vpH/sh),tx=Math.max(0,(vpW-sw*k)/2),ty=Math.max(0,(vpH-sh*k)/2);stage.style.width=sw+"px",stage.style.transform="translate("+tx+"px,"+ty+"px) scale("+k+")",typeof window.applyRenderResolution=="function"&&window.applyRenderResolution();return}stage&&(stage.style.position="",stage.style.transform="none",stage.style.left="",stage.style.top="",stage.style.width="");const availW=Math.max(200,vpW);let uiH=_uiHeight(ui);layoutCanvas(availW,Math.max(140,vpH-uiH),!0);const uiH2=_uiHeight(ui);Math.abs(uiH2-uiH)>4&&layoutCanvas(availW,Math.max(140,vpH-uiH2),!0)}function fitAuto(){fit(),typeof window.bbSyncAutoScales=="function"&&window.bbSyncAutoScales()&&fit()}if(fitAuto(),!window._fitBound){window._fitBound=!0;let raf=0;const onResize=()=>{cancelAnimationFrame(raf),raf=requestAnimationFrame(fitAuto)};window.addEventListener("resize",onResize),window.addEventListener("orientationchange",()=>{onResize(),setTimeout(onResize,250),setTimeout(onResize,600)}),window.visualViewport&&(window.visualViewport.addEventListener("resize",onResize),window.visualViewport.addEventListener("scroll",onResize)),[150,450,900,1600].forEach(t=>setTimeout(fitAuto,t))}}window.refitGame=function(){window.gameSettings&&applyGameScale(window.gameSettings.gameScale)};let fpsCounter=null,fpsDotEl=null,fpsMainEl=null,fpsSubEl=null,lastFrameAt=performance.now(),lastHudUpdate=performance.now(),fps=0,lastLimitTime=performance.now();const FPS_BUF_LEN=90,_ftBuf=new Float32Array(FPS_BUF_LEN),_ftSort=new Float32Array(FPS_BUF_LEN);let _ftIdx=0,_ftCount=0,_ftSum=0;const FPS_UPDATE_MS=250;function createFPSCounter(){fpsCounter||(fpsCounter=document.createElement("div"),fpsCounter.id="fpsCounter",fpsCounter.style.cssText=`
      position: fixed;
      top: calc(10px + env(safe-area-inset-top, 0px));
      left: calc(10px + env(safe-area-inset-left, 0px));
      display: inline-flex;
      align-items: baseline;
      gap: 7px;
      padding: 4px 9px;
      border-radius: 6px;
      background: rgba(6, 12, 24, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.24);
      font-family: var(--bbFontMono, 'JetBrains Mono', monospace);
      font-variant-numeric: tabular-nums;
      line-height: 1;
      z-index: 10000;
      pointer-events: none;
      white-space: nowrap;
      user-select: none;
    `,fpsDotEl=document.createElement("span"),fpsDotEl.style.cssText="width:6px;height:6px;border-radius:50%;background:#4ade80;align-self:center;flex-shrink:0;",fpsMainEl=document.createElement("span"),fpsMainEl.style.cssText="font-size:calc(13px * var(--bbText, 1));font-weight:700;color:#4ade80;letter-spacing:0.4px;",fpsMainEl.textContent="-- FPS",fpsSubEl=document.createElement("span"),fpsSubEl.style.cssText="font-size:calc(11px * var(--bbText, 1));font-weight:500;color:rgba(203,213,225,0.85);letter-spacing:0.2px;",fpsSubEl.textContent="",fpsCounter.appendChild(fpsDotEl),fpsCounter.appendChild(fpsMainEl),fpsCounter.appendChild(fpsSubEl),document.body.appendChild(fpsCounter),resetFpsWindow())}function removeFPSCounter(){fpsCounter&&(fpsCounter.remove(),fpsCounter=null,fpsDotEl=null,fpsMainEl=null,fpsSubEl=null)}function resetFpsWindow(){_ftIdx=0,_ftCount=0,_ftSum=0;const now=performance.now();lastFrameAt=now,lastHudUpdate=now,lastLimitTime=now}function updateFPS(){if(!window.gameSettings.showFPS)return;const now=performance.now(),dt=now-lastFrameAt;if(lastFrameAt=now,dt<=0||dt>500){dt>500&&resetFpsWindow();return}if(_ftCount===FPS_BUF_LEN?_ftSum-=_ftBuf[_ftIdx]:_ftCount++,_ftBuf[_ftIdx]=dt,_ftSum+=dt,_ftIdx=(_ftIdx+1)%FPS_BUF_LEN,now-lastHudUpdate<FPS_UPDATE_MS||_ftCount<3)return;lastHudUpdate=now;const avgMs=_ftSum/_ftCount;fps=Math.max(1,Math.round(1e3/avgMs));for(let i=0;i<_ftCount;i++)_ftSort[i]=_ftBuf[i];const slice=_ftSort.subarray(0,_ftCount);slice.sort();const lowIdx=Math.max(0,Math.min(_ftCount-1,Math.floor(_ftCount*.99))),lowMs=slice[lowIdx],lowFps=lowMs>0?Math.max(1,Math.round(1e3/lowMs)):fps;if(window._bbCurrentFps=fps,window._bbFpsStats={fps,avgMs,lowFps,samples:_ftCount},fpsCounter&&fpsMainEl&&fpsSubEl&&fpsDotEl){const limit=typeof window.gameSettings.fpsLimit=="number"?window.gameSettings.fpsLimit:0,good=limit>0?Math.max(1,limit-5):55,meh=limit>0?Math.max(1,limit*.6):30,col=fps>=good?"#4ade80":fps>=meh?"#facc15":"#f87171";fpsDotEl.style.background=col,fpsMainEl.style.color=col,fpsMainEl.textContent=limit>0?`${fps}/${limit} FPS`:`${fps} FPS`,fpsSubEl.textContent=`${avgMs.toFixed(1)} ms · 1% ${lowFps}`}}function shouldSkipFrame(){const limit=typeof window.gameSettings.fpsLimit=="number"?window.gameSettings.fpsLimit:0;if(limit<=0)return!1;const now=performance.now(),targetFrameTime=1e3/limit,elapsed=now-lastLimitTime;return elapsed>500?(lastLimitTime=now,!1):elapsed<targetFrameTime?!0:(lastLimitTime=now-elapsed%targetFrameTime,!1)}function detectRefreshRate(callback){const samples=[];let last=null;const COMMON_HZ=[30,60,75,90,120,144,165,180,240];function tick(t){if(last!==null&&samples.push(t-last),last=t,samples.length<40)requestAnimationFrame(tick);else{samples.sort((a,b)=>a-b);const median=samples[Math.floor(samples.length/2)],hz=median>0?Math.round(1e3/median):60;let best=60,bestDiff=1/0;for(const c of COMMON_HZ){const d=Math.abs(c-hz);d<bestDiff&&(bestDiff=d,best=c)}callback(best)}}requestAnimationFrame(tick)}const _AQ_MAX=4,_AQ_FACTORS=[1,.7,.45,.25,.25],_AQ_RENDER_SCALE=[null,null,null,null,1];let _aqLevel=0,_aqFrames=0,_aqWinStart=performance.now(),_aqLowStreak=0,_aqHighStreak=0;function adaptiveEnabled(){const s=window.gameSettings;if(!s)return!1;const m=s.adaptiveQuality;if(m==="on")return!0;if(m==="off")return!1;const lowRam=(navigator.deviceMemory||8)<=4;return touchDevice()||lowRam}function applyAdaptiveLevel(){const s=window.gameSettings;if(!s||!s.gfx)return;const f=_AQ_FACTORS[_aqLevel]!=null?_AQ_FACTORS[_aqLevel]:1,base=s.gfx,g=Object.assign({},base,{particleMul:base.particleMul*f,glow:base.glow*f,bgDetail:base.bgDetail*(.45+.55*f),bossFx:base.bossFx*f,decorMul:base.decorMul*f}),rsCap=_AQ_RENDER_SCALE[_aqLevel];rsCap!=null&&(g.renderScale=Math.min(base.renderScale||2,rsCap)),window.GFX_MAX_PARTICLES=Math.max(20,Math.round(160*g.particleMul)),typeof window.applyGfxValues=="function"&&window.applyGfxValues(g)}function _aqResetBaseline(){_aqLevel=0,_aqLowStreak=0,_aqHighStreak=0,_aqFrames=0,_aqWinStart=performance.now()}window._aqResetBaseline=_aqResetBaseline;function adaptiveSample(){if(!adaptiveEnabled()){_aqLevel!==0&&(_aqLevel=0,applyAdaptiveLevel());return}_aqFrames++;const now=performance.now(),dt=now-_aqWinStart;if(dt<1e3)return;const measured=_aqFrames*1e3/dt;_aqFrames=0,_aqWinStart=now;const fl=window.gameSettings.fpsLimit,cap=typeof fl=="number"&&fl>0?fl:60,low=cap*.75,good=cap*.92;if(measured<low?(_aqLowStreak++,_aqHighStreak=0):measured>good?(_aqHighStreak++,_aqLowStreak=0):(_aqLowStreak=0,_aqHighStreak=0),_aqLowStreak>=2&&_aqLevel<_AQ_MAX){_aqLevel++,_aqLowStreak=0,applyAdaptiveLevel();try{console.log("[adaptive] ↓ level",_aqLevel,"@",Math.round(measured),"fps")}catch{}}else if(_aqHighStreak>=6&&_aqLevel>0){_aqLevel--,_aqHighStreak=0,applyAdaptiveLevel();try{console.log("[adaptive] ↑ level",_aqLevel,"@",Math.round(measured),"fps")}catch{}}}window._fpsShouldSkip=shouldSkipFrame,window._fpsTick=function(){updateFPS(),adaptiveSample()};function applySettings(){const settings=window.gameSettings;if(settings.graphicsQuality==="auto"||!settings.gfx){const tiers=window.GFX_TIERS||{};let q=settings.graphicsQuality;(q==="auto"||q==="custom"||!tiers[q])&&(q=detectGraphicsQuality()),touchDevice()&&(q==="ultra"||q==="veryhigh")&&(q="high"),settings.graphicsQuality==="auto"&&(settings.graphicsQuality=q),settings.gfx||(settings.gfx=Object.assign({},tiers[q]||tiers.high||{})),saveSettings(settings)}if(!settings.language||settings.language==="auto"){let sys="en";try{sys=(navigator.language||"en").toLowerCase().startsWith("ru")?"ru":"en"}catch{}settings.language=sys,saveSettings(settings)}settings.fpsLimit==="auto"&&detectRefreshRate(function(hz){settings.fpsLimit=hz,saveSettings(settings);const fpsLimitSelect=document.getElementById("fpsLimitSelect");fpsLimitSelect&&(fpsLimitSelect.value=String(hz))}),typeof window.setLanguage=="function"&&window.setLanguage(settings.language),applyScales(),applyGfxSettings(),applyLegacyVisuals(),applyDebugMode(),applyWindowMode(settings.windowMode||"windowed"),applyResolution(settings.resolution),setTimeout(()=>applyGameScale(settings.gameScale),200),settings.showFPS?createFPSCounter():removeFPSCounter(),typeof window.applyGameplaySettings=="function"&&window.applyGameplaySettings()}function applyLegacyVisuals(){const s=window.gameSettings||defaultSettings;try{document.documentElement&&(document.documentElement.dataset.bbLegacyMenu=s.legacyMenu?"1":"0")}catch{}if(window.BBBackdrop&&typeof window.BBBackdrop.invalidate=="function")try{window.BBBackdrop.invalidate()}catch{}if(window.BBMenuDemo&&typeof window.BBMenuDemo.draw=="function")try{!s.legacyMenu&&document.getElementById("mainOv")&&document.getElementById("mainOv").style.display!=="none"&&window.BBMenuDemo.draw()}catch{}}window.applyLegacyVisuals=applyLegacyVisuals;function resolveVoiceLang(){const s=window.gameSettings||defaultSettings;if(s.voiceLang==="ru"||s.voiceLang==="en")return s.voiceLang;let active="";try{typeof window.i18nLang=="function"?active=String(window.i18nLang()||""):window.i18n&&typeof window.i18n.getLang=="function"?active=String(window.i18n.getLang()||""):typeof window.getLang=="function"?active=String(window.getLang()||""):s.language&&s.language!=="auto"?active=String(s.language):active=String(typeof localStorage<"u"&&localStorage.getItem("bbLang")||"")}catch{}return!active&&typeof navigator<"u"&&navigator.language&&(active=String(navigator.language).toLowerCase()),/^ru\b/i.test(active)||active.toLowerCase().startsWith("ru")?"ru":"en"}function isVoiceEnabled(){return(window.gameSettings||defaultSettings).voiceEnabled===!0}window.isVoiceEnabled=isVoiceEnabled,window.getVoiceLang=resolveVoiceLang;function applyDebugMode(){if(window.DevMenu&&typeof window.DevMenu.refresh=="function")try{window.DevMenu.refresh()}catch{}try{window.dispatchEvent(new CustomEvent("bb-debug-mode",{detail:{enabled:!!(window.gameSettings&&window.gameSettings.debugMode)}}))}catch{}}window.applyDebugMode=applyDebugMode;function createSettingsOverlay(){const overlay=document.createElement("div");overlay.id="settingsOv",overlay.style.cssText=`
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(4, 4, 15, 0.95);
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 4100;
      font-family: var(--bbFontDisplay);
    `,overlay.innerHTML=`
      <!-- max-height делится на масштаб интерфейса: окно увеличивается zoom-ом,
           и без деления «88% высоты экрана» превратились бы в 176%. Ширина в
           процентах считается от уже уменьшенного контейнера — её делить не
           надо, а max-width в пикселях как раз и должен расти. -->
      <div style="max-width: min(980px, calc(94vw / var(--bbUI, 1))); width: 94%; max-height: calc(90dvh / var(--bbUI, 1)); box-sizing: border-box; background: rgba(10, 10, 32, 0.95); padding: 20px 24px; border: 2px solid #4af; border-radius: 8px; display: flex; flex-direction: column;">
        <!-- Заголовок — единственное слово, которое не переносится: на телефоне
             при крупном тексте оно вылезало за панель. Ограничиваем его долей
             ширины экрана — на ПК ограничение никогда не срабатывает. -->
        <h2 data-i18n="settingsTitle" style="color: #0ff; text-align: center; font-size: min(calc(22px * var(--bbText, 1)), 8vw); margin-bottom: 18px; text-shadow: 0 0 10px #0ff;">SETTINGS</h2>

        <!-- Tab navigation -->
        <div id="settingsTabs" style="display: flex; gap: 8px; justify-content: center; margin-bottom: 18px; flex-wrap: wrap;">
          <button class="setTab active" data-tab="display" data-ic="eye" data-i18n="tabDisplay" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;">DISPLAY</button>
          <button class="setTab" data-tab="graphics" data-ic="sparkles" data-i18n="tabGraphics" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">GRAPHICS</button>
          <button class="setTab" data-tab="gameplay" data-ic="sword" data-i18n="tabGameplay" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">GAMEPLAY</button>
          <button class="setTab" data-tab="audio" data-ic="volume" data-i18n="tabAudio" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">AUDIO</button>
          <button class="setTab" data-tab="controls" data-ic="gamepad" data-i18n="tabControls" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">CONTROLS</button>
          <button class="setTab" data-tab="general" data-ic="gear" data-i18n="tabGeneral" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">GENERAL</button>
        </div>

        <div style="flex: 1; min-height: 0; min-width: 0; overflow-y: auto; padding-right: 6px;">

        <!-- DISPLAY TAB -->
        <div class="setPanel" data-panel="display">
          <!-- PHONE / TABLET ONLY. Replaces the window-resolution control, which
               does nothing without a window. Magnifies the game world so it is
               not physically tiny on a small screen; resolution itself is picked
               automatically from the device. Shown/hidden by _syncDisplayRows(). -->
          <div id="mobileZoomRow" style="display: none; margin-bottom: 20px;">
            <label data-i18n="mobileZoom" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Game Magnification:</label>
            <select id="mobileZoomSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="0" data-i18n="zoomAuto">Auto (by screen size)</option>
              <option value="1">1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="1.75">1.75x</option>
              <option value="2">2.0x</option>
              <option value="custom" data-i18n="zoomCustom">Custom...</option>
            </select>
            <div id="zoomCustomDiv" style="display: none; margin-top: 10px;">
              <input type="number" id="zoomCustomInput" step="0.05" min="1" max="2.5" placeholder="1.0 – 2.5" style="width: 100%; padding: 8px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px;">
            </div>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="zoomNote">* Bigger picture, less of the level visible at once. Resolution is set automatically.</div>
          </div>

          <!-- Размер текста интерфейса. Стоит первым в «Экране» и показывается
               на всех устройствах: на телефоне это главная жалоба («мелко»), а
               на большом мониторе кому-то нужен шрифт крупнее. -->
          <div style="margin-bottom: 20px;">
            <label data-i18n="textSize" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Text Size:</label>
            <label style="color: #4af; font-size: calc(10px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 8px;">
              <input type="checkbox" id="textAutoCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="scaleAutoFit">Fit to screen automatically</span>
            </label>
            <input type="range" id="textSizeSlider" min="80" max="250" step="5" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="textSizeVal">100</span>%</div>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="textSizeNote">* Size of all interface text: HUD, menus, map and lobby.</div>
          </div>

          <!-- Размер самих окон: отступы, ширины карточек и кнопок. Текст без
               этого растёт в неизменной коробке — на большом экране меню всё
               равно оставалось маленьким островком. -->
          <div style="margin-bottom: 20px;">
            <label data-i18n="uiSize" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Interface Size:</label>
            <label style="color: #4af; font-size: calc(10px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 8px;">
              <input type="checkbox" id="uiAutoCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="scaleAutoFit">Fit to screen automatically</span>
            </label>
            <input type="range" id="uiSizeSlider" min="80" max="200" step="5" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="uiSizeVal">100</span>%</div>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="uiSizeNote">* Size of menus, panels and buttons — not the game world.</div>
          </div>

          <div id="windowResRow" style="margin-bottom: 20px;">
            <label data-i18n="windowRes" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Window Resolution:</label>
            <select id="resolutionSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="1280x720">1280 x 720</option>
              <option value="1600x900">1600 x 900</option>
              <option value="1920x1080" data-i18n="resDefault">1920 x 1080 (Default)</option>
              <option value="2560x1440" data-i18n="res2K">2560 x 1440 (2K)</option>
              <option value="custom" data-i18n="resCustom">Custom</option>
            </select>
            <div id="customResDiv" style="display: none; margin-top: 10px; gap: 10px;">
              <input type="number" id="customWidth" placeholder="Width" min="800" max="3840" style="width: 48%; padding: 8px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px;">
              <span style="color: #4af;">x</span>
              <input type="number" id="customHeight" placeholder="Height" min="600" max="2160" style="width: 48%; padding: 8px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px;">
            </div>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="resNote">* Changes window size</div>
          </div>

          <div id="gameScaleRow" style="margin-bottom: 20px;">
            <label data-i18n="gameScale" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Game Scale:</label>
            <select id="scaleSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="0" data-i18n="scaleAuto">Auto-Fit (Recommended)</option>
              <option value="1.0">1.0x (Native 800x420)</option>
              <option value="1.5">1.5x (1200x630)</option>
              <option value="2.0">2.0x (1600x840)</option>
              <option value="2.5">2.5x (2000x1050)</option>
              <option value="3.0">3.0x (2400x1260)</option>
            </select>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="scaleNote">* Auto-Fit fills the window while keeping aspect ratio</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label data-i18n="windowMode" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Window Mode:</label>
            <select id="windowModeSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="windowed" data-i18n="windowed">Windowed</option>
              <option value="fullscreen" data-i18n="fullscreen">Fullscreen</option>
              <option value="frameless" data-i18n="borderless">Borderless</option>
            </select>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="showHintsCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="showHints">Show Hint Bar</span>
            </label>
          </div>

        </div>

        <!-- GRAPHICS TAB -->
        <div class="setPanel" data-panel="graphics" style="display:none;">
          <div style="margin-bottom: 14px;">
            <label data-i18n="gfxQuality" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Graphics Quality:</label>
            <select id="graphicsSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="verylow" data-i18n="gfxVeryLow">Very Low</option>
              <option value="low" data-i18n="gfxLow">Low</option>
              <option value="medium" data-i18n="gfxMedium">Medium</option>
              <option value="high" data-i18n="gfxHigh">High</option>
              <option value="veryhigh" data-i18n="gfxVeryHigh">Very High</option>
              <option value="ultra" data-i18n="gfxUltra">Ultra</option>
              <option value="custom" data-i18n="gfxCustom">Custom</option>
            </select>
            <div style="margin-top:5px;color:#888;font-size:calc(8px * var(--bbText, 1));" data-i18n="gfxPresetNote">* A preset only fills the sliders below — tune any of them yourself.</div>
          </div>

          <!-- Отдельная настройка для 11-го мира: там каждый кирпич, шип и враг
               проходит через canvas-фильтр, а это самая дорогая операция 2D —
               на телефоне мир становится неиграбельным. См. prismFxOn(). -->
          <div style="margin-bottom: 14px;">
            <label data-i18n="prismFx" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Prism World Refraction:</label>
            <select id="prismFxSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="auto" data-i18n="prismFxAuto">Auto (off on phones)</option>
              <option value="on" data-i18n="prismFxFull">Full</option>
              <option value="off" data-i18n="prismFxNone">Off (fastest)</option>
            </select>
            <div style="margin-top:5px;color:#888;font-size: calc(8px * var(--bbText, 1));" data-i18n="prismFxNote">* Secret 11th world only. Affects enemies and some hazards only: the sky, prism, platforms, bricks, coins, springs and spikes stay rainbow either way. Off gives a big FPS boost.</div>
          </div>

          <!-- Individually tunable graphics parameters -->
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxRenderScale" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Render Resolution:</label>
            <input type="range" id="gfxRenderScaleSlider" min="100" max="300" value="200" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxRenderScaleVal">200</span>%</div>
          </div>
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxGlow" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Glow / Bloom:</label>
            <!-- Потолок ровно 100%: выше свечение перестаёт быть свечением и
                 заливает картинку — уровень читается хуже, чем без него. -->
            <input type="range" id="gfxGlowSlider" min="0" max="100" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxGlowVal">100</span>%</div>
          </div>
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxParticleAmt" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Particle Amount:</label>
            <input type="range" id="gfxParticleMulSlider" min="0" max="200" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxParticleMulVal">100</span>%</div>
          </div>
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxBgDetail" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Background Detail:</label>
            <input type="range" id="gfxBgDetailSlider" min="20" max="200" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxBgDetailVal">100</span>%</div>
          </div>
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxTrails" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Trails:</label>
            <input type="range" id="gfxTrailsSlider" min="0" max="200" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxTrailsVal">100</span>%</div>
          </div>
          <div style="margin-bottom: 12px;">
            <label data-i18n="gfxBoss" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Boss Effects:</label>
            <input type="range" id="gfxBossFxSlider" min="0" max="200" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxBossFxVal">100</span>%</div>
          </div>
          <div style="margin-bottom: 16px;">
            <label data-i18n="gfxDecor" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Decorations:</label>
            <input type="range" id="gfxDecorMulSlider" min="20" max="200" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gfxDecorMulVal">100</span>%</div>
          </div>

          <!-- Visual effect toggles -->
          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 14px;">
            <input type="checkbox" id="particlesCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="particles">Particles</span>
          </label>
          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 14px;">
            <input type="checkbox" id="screenShakeCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="screenShake">Screen Shake</span>
          </label>

          <div style="margin-bottom: 18px;">
            <label data-i18n="shakeIntensity" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Shake Intensity:</label>
            <input type="range" id="shakeIntensitySlider" min="0" max="150" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="shakeIntensityVal">100</span>%</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label data-i18n="mapEnvironment" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">World Map Environment:</label>
            <select id="mapEnvSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="themed" data-i18n="mapEnvThemed">Normal (per-world)</option>
              <option value="space" data-i18n="mapEnvSpace">Space (classic)</option>
            </select>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="mapEnvNote">* Normal gives each world its own map backdrop (jungle, lava, ice…). Space keeps the original orbit-in-space look for every world.</div>
          </div>

          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 16px;">
            <input type="checkbox" id="adaptiveQualityCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="adaptiveQuality">Adaptive Quality (auto-lower on FPS drops)</span>
          </label>

          <div style="margin-bottom: 20px;">
            <label data-i18n="fpsLimit" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">FPS Limit:</label>
            <select id="fpsLimitSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="auto" data-i18n="fpsAuto">Auto (match screen Hz)</option>
              <option value="0" data-i18n="fpsNoLimit">No Limit (Unlimited)</option>
              <option value="30">30 FPS</option>
              <option value="60">60 FPS</option>
              <option value="90">90 FPS</option>
              <option value="120">120 FPS</option>
              <option value="144">144 FPS</option>
              <option value="custom" data-i18n="fpsCustom">Custom...</option>
            </select>
            <div id="fpsCustomDiv" style="display:none; margin-top:10px; align-items:center; gap:8px;">
              <input type="number" id="fpsCustomInput" min="10" max="1000" placeholder="60" style="width: 100%; padding: 8px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px;">
              <span style="color:#4af; font-size:calc(9px * var(--bbText, 1));">FPS</span>
            </div>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="fpsNote">* Limits maximum frame rate</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="fpsCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="showFps">Show FPS Counter</span>
            </label>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="vsyncCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="vsync">V-Sync</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="vsyncNote">* On = smooth, capped at refresh. Off = uncapped FPS (may tear). Restart required.</div>
          </div>

          <hr style="border-color: #4af3; margin: 18px 0;">
          <div style="color: #4af; font-size: calc(11px * var(--bbText, 1)); margin-bottom: 12px;" data-i18n="legacySection">Classic Appearance</div>
          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="legacyBgCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="legacyBg">Classic Backgrounds</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="legacyBgNote">Use the original procedural world backgrounds instead of painted backdrops</div>
          </div>
          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="legacyTexturesCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="legacyTextures">Classic Textures</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="legacyTexturesNote">Use the original pixel and vector tiles, blocks, items, hazards and exit bases</div>
          </div>
          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="legacyMenuCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="legacyMenu">Classic Menu</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="legacyMenuNote">Restore the original dark neon wireframe menu style without live gameplay behind it</div>
          </div>
          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; gap: 10px; cursor: pointer; flex-wrap: wrap;">
              <input type="checkbox" id="newEnemyBossArtCheckbox" style="width: 18px; height: 18px; margin-right: 2px; cursor: pointer;">
              <span data-i18n="newEnemyBossArtExp">New Boss &amp; Enemy Look</span>
              <span data-i18n="experimentalBadge" style="font-family: var(--bbFontMono); font-size: calc(9px * var(--bbText, 1)); letter-spacing: 0.08em; padding: 2px 6px; border: 1px solid #f59e0b; color: #fbbf24; background: rgba(245,158,11,0.12); border-radius: 3px; text-transform: uppercase;">EXPERIMENTAL</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="newEnemyBossArtExpNote">* Experimental (off by default). On = animated world-tinted sprite bosses and enemies. Off = classic unique enemies and bosses for every world.</div>
          </div>
        </div>

        <!-- GAMEPLAY TAB -->
        <div class="setPanel" data-panel="gameplay" style="display:none;">
          <div style="margin-bottom: 20px;">
            <label data-i18n="gameMode" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Game Mode:</label>
            <select id="gameModeSelect" style="width: 100%; padding: 10px; background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); cursor: pointer;">
              <option value="normal" data-i18n="gameModeNormal">Normal</option>
              <option value="easy" data-i18n="gameModeEasy">Relaxed</option>
            </select>
            <div style="margin-top: 6px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="gameModeNote">* Relaxed keeps your checkpoint even after losing all lives</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="bossCamCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="bossAutoCam">Boss Fight Auto-Scroll Camera</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="bossAutoCamNote">* On = camera advances on its own during boss fights (falling behind is fatal). Off = camera follows you as normal.</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; gap: 10px; cursor: pointer; flex-wrap: wrap;">
              <input type="checkbox" id="bossTowerCheckbox" style="width: 18px; height: 18px; margin-right: 2px; cursor: pointer;">
              <span data-i18n="bossTowerExp">Boss Tower Mode (Rising Hazard)</span>
              <span data-i18n="experimentalBadge" style="font-family: var(--bbFontMono); font-size: calc(9px * var(--bbText, 1)); letter-spacing: 0.08em; padding: 2px 6px; border: 1px solid #f59e0b; color: #fbbf24; background: rgba(245,158,11,0.12); border-radius: 3px; text-transform: uppercase;">EXPERIMENTAL</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="bossTowerExpNote">* Experimental (off by default). On = 3-stage boss tower climb with rising hazard. Off = classic corridor and boss arena.</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="enemyFxCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="enemyEffects">Enemy Status Effects</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="enemyEffectsNote">* On = a hit also leaves you burning, chilled, EMP-fried or corroded for a few seconds. Effects never deal extra damage, and the matching power-up makes you immune.</div>
          </div>

          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 14px;">
            <input type="checkbox" id="combatTextCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="combatText">Floating Combat Text</span>
          </label>
          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 6px;">
            <input type="checkbox" id="hitStopCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="hitStop">Impact Freeze</span>
          </label>
          <div style="margin-bottom: 16px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="hitStopNote">* Brief pause on a hit — makes blows feel heavier</div>

          <div style="margin-bottom: 18px;">
            <label data-i18n="ghostSetting" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Best-run Ghost:</label>
            <select id="ghostSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="off" data-i18n="ghostOff">Off</option>
              <option value="mine" data-i18n="ghostMineOpt">My own record</option>
              <option value="dailyLeader" data-i18n="ghostDailyOpt">Daily leader</option>
              <option value="anyLeader" data-i18n="ghostAnyOpt">Leader of any level</option>
            </select>
            <div style="margin-top:5px;color:#888;font-size: calc(8px * var(--bbText, 1));" data-i18n="ghostNote">* A translucent robot replays a past run. It cannot touch you or the level.</div>
          </div>

          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 6px;">
            <input type="checkbox" id="winScreenCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="showWinScreen">Level Results Screen</span>
          </label>
          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 6px;">
            <input type="checkbox" id="gameOverScreenCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="showGameOverScreen">Defeat Screen</span>
          </label>
          <div style="margin-bottom: 16px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="resultScreensNote">* Turn off to go straight on without the summary</div>

          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="cutscenesCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="showDialogues">Story Dialogues</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="showDialoguesNote">* Turn off to skip all story cutscenes</div>
          </div>
        </div>

        <!-- AUDIO TAB -->
        <div class="setPanel" data-panel="audio" style="display:none;">
          <div style="margin-bottom: 20px;">
            <label data-i18n="masterVolume" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Master Volume:</label>
            <input type="range" id="masterVolumeSlider" min="0" max="100" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 5px;"><span id="masterVolumeVal">100</span>%</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label data-i18n="musicVolume" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Music Volume:</label>
            <input type="range" id="musicVolumeSlider" min="0" max="100" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 5px;"><span id="musicVolumeVal">100</span>%</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label data-i18n="sfxVolume" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">SFX Volume:</label>
            <input type="range" id="sfxVolumeSlider" min="0" max="100" value="100" style="width: 100%; cursor: pointer;">
            <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 5px;"><span id="sfxVolumeVal">100</span>%</div>
          </div>

          <!-- Стиль музыки. Те же композиции, но записанные двумя разными
               составами: обычный звук и чиптюн. -->
          <div style="margin-bottom: 20px;">
            <label data-i18n="musicStyle" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Music Style:</label>
            <select id="musicStyleSelect" style="width: 100%; padding: 8px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;">
              <option value="modern" data-i18n="musicStyleModern">Modern</option>
              <option value="chip" data-i18n="musicStyleChip">8-bit</option>
            </select>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="musicStyleNote">* Same tunes, different instruments</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; gap: 10px; cursor: pointer; flex-wrap: wrap;">
              <input type="checkbox" id="voiceEnabledCheckbox" style="width: 18px; height: 18px; margin-right: 2px; cursor: pointer;">
              <span data-i18n="voiceEnabled">Character Voiceover</span>
              <span data-i18n="experimentalBadge" style="font-family: var(--bbFontMono); font-size: calc(9px * var(--bbText, 1)); letter-spacing: 0.08em; padding: 2px 6px; border: 1px solid #f59e0b; color: #fbbf24; background: rgba(245,158,11,0.12); border-radius: 3px; text-transform: uppercase;">EXPERIMENTAL</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="voiceEnabledNote">* Experimental feature (off by default). Plays spoken dialogue for story cutscenes.</div>
          </div>
          <div id="voiceLangRow" style="margin-bottom: 20px; display: none;">
            <label for="voiceLangSelect" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;" data-i18n="voiceLanguage">Voice Language:</label>
            <select id="voiceLangSelect" style="width: 100%; padding: 8px 10px; font-family: var(--bbFontMono); font-size: calc(12px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <option value="auto" data-i18n="voiceLangAuto">Auto (Russian for RU, English for others)</option>
              <option value="ru" data-i18n="voiceLangRu">Russian</option>
              <option value="en" data-i18n="voiceLangEn">English</option>
            </select>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="voiceLanguageNote">* Active voice language follows the game language by default (RU -&gt; Russian, others -&gt; English)</div>
          </div>
        </div>

        <!-- CONTROLS TAB -->
        <div class="setPanel" data-panel="controls" style="display:none;">
          <!-- Sub-tabs: PC keyboard vs Phone/Tablet touch -->
          <div id="ctrlSubTabs" style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-bottom: 12px;">
            <button class="ctrlSubTab active" data-ctrlsub="pc" data-ic="gamepad" data-i18n="ctrlTabPC" style="padding: 7px 14px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;">PC</button>
            <button class="ctrlSubTab" data-ctrlsub="gamepad" data-ic="gamepad" data-i18n="ctrlTabGamepad" style="padding: 7px 14px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">GAMEPAD</button>
            <button class="ctrlSubTab" data-ctrlsub="touch" data-ic="signal" data-i18n="ctrlTabTouch" style="padding: 7px 14px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #4af; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">PHONE / TABLET</button>
          </div>

          <!-- ===== PC (keyboard) ===== -->
          <div id="ctrlPcPanel">
          <div style="margin-bottom: 12px;">
            <h3 data-i18n="controlsP1" style="color: #0ff; font-size: calc(11px * var(--bbText, 1)); margin-bottom: 6px; text-shadow: 0 0 8px #0ff;">PLAYER 1 / SINGLE PLAYER</h3>
            <div style="font-family: var(--bbFontMono); font-size: calc(10px * var(--bbText, 1)); color: #aaa; line-height: 1.65;">
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlMoveLeft" style="color: #4af;">Move Left:</span>
                <button class="keyBtn" data-key="p1Left" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 1px solid #0ff; border-radius: 3px; cursor: pointer;">A</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlMoveRight" style="color: #4af;">Move Right:</span>
                <button class="keyBtn" data-key="p1Right" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 1px solid #0ff; border-radius: 3px; cursor: pointer;">D</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlJump" style="color: #4af;">Jump:</span>
                <button class="keyBtn" data-key="p1Jump" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 1px solid #0ff; border-radius: 3px; cursor: pointer;">SPACE</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlShoot" style="color: #4af;">Shoot:</span>
                <button class="keyBtn" data-key="p1Shoot" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 1px solid #0ff; border-radius: 3px; cursor: pointer;">Z</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlGrab" style="color: #7ef6ff;">Ice Grab / Throw:</span>
                <button class="keyBtn" data-key="p1Grab" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #7ef6ff; border: 1px solid #7ef6ff; border-radius: 3px; cursor: pointer;">E</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlSpin" style="color: #ffd24a;">Spin Attack:</span>
                <button class="keyBtn" data-key="p1Spin" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #ffd24a; border: 1px solid #ffd24a; border-radius: 3px; cursor: pointer;">C</button>
              </div>
            </div>
          </div>

          <div style="margin-bottom: 12px;">
            <h3 data-i18n="controlsP2" style="color: #f55; font-size: calc(11px * var(--bbText, 1)); margin-bottom: 6px; text-shadow: 0 0 8px #f55;">PLAYER 2 (2-Player Mode)</h3>
            <div style="font-family: var(--bbFontMono); font-size: calc(10px * var(--bbText, 1)); color: #aaa; line-height: 1.65;">
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlMoveLeft" style="color: #4af;">Move Left:</span>
                <button class="keyBtn" data-key="p2Left" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #f55; border: 1px solid #f55; border-radius: 3px; cursor: pointer;">LEFT</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlMoveRight" style="color: #4af;">Move Right:</span>
                <button class="keyBtn" data-key="p2Right" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #f55; border: 1px solid #f55; border-radius: 3px; cursor: pointer;">RIGHT</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlJump" style="color: #4af;">Jump:</span>
                <button class="keyBtn" data-key="p2Jump" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #f55; border: 1px solid #f55; border-radius: 3px; cursor: pointer;">UP</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlShoot" style="color: #4af;">Shoot:</span>
                <button class="keyBtn" data-key="p2Shoot" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #f55; border: 1px solid #f55; border-radius: 3px; cursor: pointer;">.</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlGrab" style="color: #7ef6ff;">Ice Grab / Throw:</span>
                <button class="keyBtn" data-key="p2Grab" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #f55; border: 1px solid #f55; border-radius: 3px; cursor: pointer;">R-SHIFT</button>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px solid #1a1a2a; align-items: center;">
                <span data-i18n="ctrlSpin" style="color: #ffd24a;">Spin Attack:</span>
                <button class="keyBtn" data-key="p2Spin" style="min-width: 84px; padding: 4px 10px; font-family: var(--bbFontDisplay); font-size: calc(8px * var(--bbText, 1)); background: #0a0a20; color: #ffd24a; border: 1px solid #ffd24a; border-radius: 3px; cursor: pointer;">R-CTRL</button>
              </div>
            </div>
          </div>

          <div style="padding: 8px 12px; background: rgba(0, 255, 255, 0.05); border: 1px solid #0ff4; border-radius: 4px; margin-bottom: 10px;">
            <div style="font-family: var(--bbFontMono); font-size: calc(9px * var(--bbText, 1)); color: #7ef6ff; line-height: 1.55;">
              <div data-i18n="ctrlRebindHint">Click a key, then press the new key to bind it (ESC cancels)</div>
              <div data-i18n="ctrlNote1">In 1-player mode, use either WASD or Arrow Keys</div>
              <div data-i18n="ctrlNote2">Stomp enemies by jumping on them from above</div>
              <div data-i18n="ctrlNote3" style="color:#aef9ff;margin-top:2px;">Pick up and throw frozen ice blocks with E / F (P1) or R-SHIFT / J (P2) — or the Ice button on touch screens</div>
            </div>
          </div>

          <button id="resetControlsBtn" data-i18n="ctrlReset" style="width: 100%; padding: 9px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #f80; border: 2px solid #f80; border-radius: 4px; cursor: pointer;">RESET TO DEFAULT</button>
          </div><!-- /#ctrlPcPanel -->

          <!-- ===== PHONE / TABLET (touch) ===== -->
          <div id="ctrlTouchPanel" style="display:none;">
            <div style="margin-bottom: 20px;">
              <h3 data-i18n="ctrlTouchTitle" style="color: #0ff; font-size: calc(12px * var(--bbText, 1)); margin-bottom: 12px; text-shadow: 0 0 8px #0ff;">TOUCH CONTROLS</h3>
              <label data-i18n="touchControls" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Touch Controls:</label>
              <select id="touchControlsSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
                <option value="auto" data-i18n="touchAuto">Auto (touch devices)</option>
                <option value="on" data-i18n="touchOn">Always On</option>
                <option value="off" data-i18n="touchOff">Off</option>
              </select>
            </div>
            <div style="margin-bottom: 20px;">
              <label data-i18n="touchStyleLabel" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Movement Style:</label>
              <select id="touchStyleSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
                <option value="arrows" data-i18n="touchStyleArrows">Arrow Buttons</option>
                <option value="joystick" data-i18n="touchStyleJoystick">Joystick (full + jump)</option>
                <option value="joystickLR" data-i18n="touchStyleJoystickLR">Joystick (left/right only)</option>
              </select>
            </div>
            <div id="touchJoyModeRow" style="margin-bottom: 20px; display:none;">
              <label data-i18n="touchJoyModeLabel" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Joystick Position:</label>
              <select id="touchJoyModeSelect" style="width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
                <option value="static" data-i18n="touchJoyStatic">Static (fixed)</option>
                <option value="floating" data-i18n="touchJoyFloating">Floating (follows finger)</option>
              </select>
            </div>
            <div style="margin-bottom: 20px;">
              <label data-i18n="touchSizeLabel" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Button Size:</label>
              <input type="range" id="touchSizeSlider" min="60" max="200" step="5" value="100" style="width: 100%; cursor: pointer;">
              <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="touchSizeVal">100</span>%</div>
            </div>
            <div style="margin-bottom: 20px; display: flex; gap: 10px; flex-wrap: wrap;">
              <button id="customizeLayoutBtn" data-i18n="ctrlCustomizeLayout" style="flex: 1; min-width: 150px; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;">ARRANGE BUTTONS</button>
              <button id="resetLayoutBtn" data-i18n="ctrlResetLayout" style="flex: 1; min-width: 150px; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #f80; border: 2px solid #f80; border-radius: 4px; cursor: pointer;">RESET LAYOUT</button>
            </div>
            <div style="padding: 12px; background: rgba(0, 255, 255, 0.05); border: 1px solid #0ff4; border-radius: 4px;">
              <div style="font-family: var(--bbFontMono); font-size: calc(8px * var(--bbText, 1)); color: #0ff; line-height: 1.8;">
                <div data-i18n="touchNote1">On-screen gamepad: Left / Right move, JUMP &amp; FIRE on the right.</div>
                <div data-i18n="touchNote2">"Auto" shows it only on touch devices; the game stays hidden on desktop.</div>
                <div data-i18n="touchNote3">Joystick: drag the stick left/right to move, push up to jump.</div>
              </div>
            </div>
          </div>
          <!-- ===== GAMEPAD (Xbox / DualSense / Switch / Generic) ===== -->
          <div id="ctrlGamepadPanel" style="display:none;">
            <div class="gp-status-card">
              <div class="gp-status-row">
                <span data-i18n="gpDevicesTitle" style="color: #4af; font-size: calc(10px * var(--bbText, 1));">CONNECTED CONTROLLERS</span>
                <span id="gpStatusBadge" class="gp-badge" data-i18n="gpNotConnected">NOT CONNECTED</span>
              </div>
              <div id="gpDeviceName" style="margin-top: 6px; font-family: var(--bbFontMono); font-size: calc(9.5px * var(--bbText, 1)); color: #94a3b8; word-break: break-word;">—</div>
              <div id="gpDevicesList" class="gp-devices-list"></div>
            </div>

            <div class="gp-bind-section">
              <div class="gp-bind-head">
                <span data-i18n="gpBindingsTitle" style="color: #4af; font-size: calc(10px * var(--bbText, 1));">BUTTON MAPPING</span>
                <button type="button" id="gpResetBindingsBtn" class="gp-mini-btn" data-i18n="gpResetBindings">RESET BUTTONS</button>
              </div>
              <div id="gpBindGrid" class="gp-bind-grid"></div>
            </div>

            <div style="margin-bottom: 14px;">
              <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
                <input type="checkbox" id="gpEnabledCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
                <span data-i18n="gpEnabled">Enable Gamepad Support</span>
              </label>
            </div>

            <div style="margin-bottom: 14px;">
              <label for="gpDeadzoneSlider" data-i18n="gpDeadzone" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Stick Deadzone:</label>
              <input type="range" id="gpDeadzoneSlider" min="5" max="45" step="1" value="18" style="width: 100%; cursor: pointer;">
              <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gpDeadzoneVal">18</span>%</div>
            </div>

            <div style="margin-bottom: 12px;">
              <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
                <input type="checkbox" id="gpVibCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
                <span data-i18n="gpVibration">Controller Vibration</span>
              </label>
            </div>

            <div id="gpVibStrengthRow" style="margin-bottom: 14px;">
              <label for="gpVibStrengthSlider" data-i18n="gpVibStrength" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 6px;">Vibration Strength:</label>
              <input type="range" id="gpVibStrengthSlider" min="20" max="150" step="5" value="100" style="width: 100%; cursor: pointer;">
              <div style="text-align: center; color: #fff; font-size: calc(10px * var(--bbText, 1)); margin-top: 3px;"><span id="gpVibStrengthVal">100</span>%</div>
            </div>

            <button type="button" id="gpTestVibBtn" data-i18n="gpTestVib" style="width: 100%; padding: 9px; margin-bottom: 12px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;">TEST VIBRATION</button>

            <div style="padding: 10px 12px; background: rgba(0, 255, 255, 0.05); border: 1px solid #0ff4; border-radius: 4px;">
              <div style="font-family: var(--bbFontMono); font-size: calc(9px * var(--bbText, 1)); color: #7ef6ff; line-height: 1.6;">
                <div data-i18n="gpHint1">Works automatically with Xbox, PlayStation (DualSense / DualShock) and Switch controllers.</div>
                <div data-i18n="gpHint2">Press any button on your controller to wake it up. A second controller controls Player 2.</div>
                <div data-i18n="gpMapToolbar">Select: UI / Map</div>
                <div data-i18n="gpRightStickScroll">Right stick scrolls lists and panels.</div>
              </div>
            </div>
          </div>
        </div>

        <!-- GENERAL TAB -->
        <div class="setPanel" data-panel="general" style="display:none;">
          <div style="margin-bottom: 20px;">
            <label data-i18n="lang" style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: block; margin-bottom: 8px;">Language:</label>
            <select id="languageSelect" style="display: none; width: 100%; padding: 10px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #fff; border: 2px solid #4af; border-radius: 4px; cursor: pointer;">
              <!-- kept in sync for compatibility; visible picker below renders Twemoji Country Flags + multi-script fonts -->
            </select>
            <div id="langPicker" class="bb-lang-picker">
              <button type="button" id="langPickerBtn" class="bb-lang-btn" data-no-auto-icon="1" aria-haspopup="listbox" aria-expanded="false">
                <span class="bb-lang-btn-main">
                  <span id="langPickerFlag" class="bb-flag"></span>
                  <span id="langPickerName" class="bb-lang-btn-name">English</span>
                </span>
                <span class="bb-lang-caret" aria-hidden="true">&#9662;</span>
              </button>
              <div id="langPickerMenu" class="bb-lang-menu" role="listbox"></div>
            </div>
          </div>

          <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer; margin-bottom: 20px;">
            <input type="checkbox" id="autoSaveCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
            <span data-i18n="autoSave">Auto-Save Progress</span>
          </label>

          <!-- Уведомления. Разрешение у системы можно спросить ТОЛЬКО по
               действию игрока — само по себе оно не появится, и раньше игра
               его вообще не спрашивала. Поэтому здесь и галочка, и кнопка
               «разрешить», и честная строка состояния. -->
          <div style="margin-bottom: 20px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="notifyCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="notifyTitle">Notifications</span>
            </label>
            <div style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="notifyNote">* Friend invites and studio news. They arrive while the game is open.</div>
            <div style="margin-top: 8px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
              <button id="notifyAllowBtn" style="padding: 8px 14px; font-family: var(--bbFontDisplay); font-size: calc(9px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer;" data-i18n="notifyAllow">ALLOW</button>
              <span id="notifyState" style="color: #8cf; font-family: var(--bbFontMono); font-size: calc(10px * var(--bbText, 1));"></span>
            </div>
          </div>

          <div style="margin-bottom: 16px;">
            <label style="color: #4af; font-size: calc(11px * var(--bbText, 1)); display: flex; align-items: center; cursor: pointer;">
              <input type="checkbox" id="debugModeCheckbox" style="width: 18px; height: 18px; margin-right: 12px; cursor: pointer;">
              <span data-i18n="debugMode">Debug Mode</span>
            </label>
            <div id="debugModeNote" style="margin-top: 5px; color: #888; font-size: calc(8px * var(--bbText, 1));" data-i18n="debugModeNote">* Off by default. Developer tools activate only for verified admin, developer, or tester accounts.</div>
          </div>
        </div>

        </div><!-- /scrollable area -->

        <div style="display: flex; gap: 15px; justify-content: center; margin-top: 18px; padding-top: 14px; border-top: 1px solid #4af4;">
          <button id="saveSettingsBtn" data-i18n="save" style="padding: 12px 24px; font-family: var(--bbFontDisplay); font-size: calc(11px * var(--bbText, 1)); background: #0a0a20; color: #0ff; border: 2px solid #0ff; border-radius: 4px; cursor: pointer; transition: all 0.2s;">SAVE</button>
          <button id="cancelSettingsBtn" data-i18n="cancel" style="padding: 12px 24px; font-family: var(--bbFontDisplay); font-size: calc(11px * var(--bbText, 1)); background: #0a0a20; color: #f44; border: 2px solid #f44; border-radius: 4px; cursor: pointer; transition: all 0.2s;">CANCEL</button>
        </div>
      </div>
    `,document.body.appendChild(overlay),window.BBIcons&&typeof window.BBIcons.ensureButtonIcons=="function"&&window.BBIcons.ensureButtonIcons(overlay),overlay.querySelectorAll(".setTab").forEach(tab=>{tab.onclick=function(){const target=this.getAttribute("data-tab");overlay.querySelectorAll(".setTab").forEach(t=>{const isActive=t.getAttribute("data-tab")===target;t.classList.toggle("active",isActive),t.style.color=isActive?"#0ff":"#4af",t.style.borderColor=isActive?"#0ff":"#4af"}),overlay.querySelectorAll(".setPanel").forEach(p=>{p.style.display=p.getAttribute("data-panel")===target?"block":"none"}),window.SFX&&window.SFX.menu&&window.SFX.menu()}}),overlay.querySelectorAll(".ctrlSubTab").forEach(sub=>{sub.onclick=function(){const target=this.getAttribute("data-ctrlsub");overlay.querySelectorAll(".ctrlSubTab").forEach(t=>{const isActive=t.getAttribute("data-ctrlsub")===target;t.classList.toggle("active",isActive),t.style.color=isActive?"#0ff":"#4af",t.style.borderColor=isActive?"#0ff":"#4af"});const pc=document.getElementById("ctrlPcPanel"),gp=document.getElementById("ctrlGamepadPanel"),tc=document.getElementById("ctrlTouchPanel");pc&&(pc.style.display=target==="pc"?"block":"none"),gp&&(gp.style.display=target==="gamepad"?"block":"none"),tc&&(tc.style.display=target==="touch"?"block":"none"),target==="gamepad"&&typeof window._syncGamepadPanel=="function"&&window._syncGamepadPanel(),window.SFX&&window.SFX.menu&&window.SFX.menu()}});function _syncDisplayRows(){const isTouch=wantsTouchUI(),show=(id,on)=>{const el=document.getElementById(id);el&&(el.style.display=on?"":"none")};if(show("mobileZoomRow",isTouch),show("windowResRow",!isTouch),show("gameScaleRow",!isTouch),!isTouch)return;const sel=document.getElementById("mobileZoomSelect"),div=document.getElementById("zoomCustomDiv"),inp=document.getElementById("zoomCustomInput");if(!sel)return;const v=window.gameSettings.mobileZoom,presets=["0","1","1.25","1.5","1.75","2"],asStr=v===0||v==null?"0":String(+v);presets.indexOf(asStr)>=0?(sel.value=asStr,div&&(div.style.display="none")):(sel.value="custom",div&&(div.style.display="block"),inp&&(inp.value=asStr)),sel.onchange=()=>{div&&(div.style.display=sel.value==="custom"?"block":"none"),sel.value==="custom"&&inp&&!inp.value&&(inp.value="1.5")}}window._syncDisplayRows=_syncDisplayRows;const resSelect=document.getElementById("resolutionSelect"),scaleSelect=document.getElementById("scaleSelect"),fpsCheck=document.getElementById("fpsCheckbox"),fpsLimitSelect=document.getElementById("fpsLimitSelect"),customResDiv=document.getElementById("customResDiv"),customWidth=document.getElementById("customWidth"),customHeight=document.getElementById("customHeight");resSelect.value=window.gameSettings.resolution,scaleSelect.value=window.gameSettings.gameScale.toString();const textSizeSlider=document.getElementById("textSizeSlider"),textSizeVal=document.getElementById("textSizeVal"),textAutoCheck=document.getElementById("textAutoCheckbox"),uiSizeSlider=document.getElementById("uiSizeSlider"),uiSizeVal=document.getElementById("uiSizeVal"),uiAutoCheck=document.getElementById("uiAutoCheckbox");function paintScaleRow(slider,valEl,autoEl,value,auto){if(!slider)return;const pct=Math.round(value*100);slider.value=pct,slider.disabled=!!auto,slider.style.opacity=auto?"0.45":"1",slider.style.cursor=auto?"default":"pointer",valEl&&(valEl.textContent=pct),autoEl&&(autoEl.checked=!!auto)}function syncScaleRows(){const s=window.gameSettings;paintScaleRow(textSizeSlider,textSizeVal,textAutoCheck,effectiveTextScale(),s.textScaleAuto!==!1),paintScaleRow(uiSizeSlider,uiSizeVal,uiAutoCheck,effectiveUiScale(),s.uiScaleAuto!==!1)}window._syncScaleRows=syncScaleRows,syncScaleRows(),textSizeSlider&&(textSizeSlider.oninput=function(){textSizeVal&&(textSizeVal.textContent=this.value),applyTextScale((parseInt(this.value,10)||100)/100)}),uiSizeSlider&&(uiSizeSlider.oninput=function(){uiSizeVal&&(uiSizeVal.textContent=this.value),applyUiScale((parseInt(this.value,10)||100)/100)}),textAutoCheck&&(textAutoCheck.onchange=function(){window.gameSettings.textScaleAuto=this.checked,applyTextScale(effectiveTextScale()),syncScaleRows()}),uiAutoCheck&&(uiAutoCheck.onchange=function(){window.gameSettings.uiScaleAuto=this.checked,applyUiScale(effectiveUiScale()),syncScaleRows()}),_syncDisplayRows(),fpsCheck.checked=window.gameSettings.showFPS;const vsyncCheck=document.getElementById("vsyncCheckbox");vsyncCheck&&(vsyncCheck.checked=window.gameSettings.vsync!==!1);const fpsCustomDiv=document.getElementById("fpsCustomDiv"),fpsCustomInput=document.getElementById("fpsCustomInput"),fpsVal=window.gameSettings.fpsLimit;fpsVal==="auto"?(fpsLimitSelect.value="auto",fpsCustomDiv&&(fpsCustomDiv.style.display="none")):["0","30","60","90","120","144"].includes(String(fpsVal))?(fpsLimitSelect.value=String(fpsVal),fpsCustomDiv&&(fpsCustomDiv.style.display="none")):(fpsLimitSelect.value="custom",fpsCustomInput&&(fpsCustomInput.value=fpsVal),fpsCustomDiv&&(fpsCustomDiv.style.display="flex")),fpsLimitSelect&&(fpsLimitSelect.onchange=function(){fpsCustomDiv&&(fpsCustomDiv.style.display=this.value==="custom"?"flex":"none")});const graphicsSelect=document.getElementById("graphicsSelect"),windowModeSelect=document.getElementById("windowModeSelect"),mapEnvSelect=document.getElementById("mapEnvSelect"),GFX_ROWS=[{key:"renderScale",slider:"gfxRenderScaleSlider",val:"gfxRenderScaleVal"},{key:"glow",slider:"gfxGlowSlider",val:"gfxGlowVal"},{key:"particleMul",slider:"gfxParticleMulSlider",val:"gfxParticleMulVal"},{key:"bgDetail",slider:"gfxBgDetailSlider",val:"gfxBgDetailVal"},{key:"trails",slider:"gfxTrailsSlider",val:"gfxTrailsVal"},{key:"bossFx",slider:"gfxBossFxSlider",val:"gfxBossFxVal"},{key:"decorMul",slider:"gfxDecorMulSlider",val:"gfxDecorMulVal"}],gfxNow=Object.assign({},window.GFX_TIERS&&window.GFX_TIERS.high||{},window.gameSettings.gfx||{});function gfxFillSlidersFrom(obj){GFX_ROWS.forEach(r=>{const sl=document.getElementById(r.slider),vl=document.getElementById(r.val);if(!sl)return;const pct=Math.round((obj[r.key]!=null?obj[r.key]:1)*100);sl.value=pct,vl&&(vl.textContent=pct)})}if(gfxFillSlidersFrom(gfxNow),GFX_ROWS.forEach(r=>{const sl=document.getElementById(r.slider),vl=document.getElementById(r.val);sl&&(sl.oninput=function(){vl&&(vl.textContent=this.value),graphicsSelect&&(graphicsSelect.value="custom")})}),graphicsSelect){const gq=window.gameSettings.graphicsQuality;graphicsSelect.value=gq&&(gq==="custom"||window.GFX_TIERS&&window.GFX_TIERS[gq])?gq:"custom",graphicsSelect.onchange=function(){const tiers=window.GFX_TIERS||{};this.value!=="custom"&&tiers[this.value]&&gfxFillSlidersFrom(tiers[this.value])}}const gameModeSelect=document.getElementById("gameModeSelect");gameModeSelect&&(gameModeSelect.value=window.gameSettings.gameMode||"normal");const prismFxSelect=document.getElementById("prismFxSelect");prismFxSelect&&(prismFxSelect.value=window.gameSettings.prismFx||"auto");const notifyCheck=document.getElementById("notifyCheckbox"),notifyBtn=document.getElementById("notifyAllowBtn"),notifyState=document.getElementById("notifyState");function notifyPermission(){return window.Notify&&window.Notify.permission?window.Notify.permission():typeof Notification>"u"?"unsupported":Notification.permission}function syncNotifyRow(){if(!notifyCheck)return;const perm=notifyPermission();notifyCheck.checked=window.gameSettings.notifications!==!1,notifyState&&(notifyState.textContent=perm==="granted"?T("notifyOn"):perm==="denied"||perm==="unsupported"?T("notifyBlocked"):""),notifyBtn&&(notifyBtn.style.display=perm==="default"?"":"none")}window._syncNotifyRow=syncNotifyRow,syncNotifyRow(),notifyCheck&&(notifyCheck.onchange=function(){window.gameSettings.notifications=this.checked,this.checked&&notifyPermission()==="default"&&window.Notify?window.Notify.ask().then(syncNotifyRow):syncNotifyRow()}),notifyBtn&&(notifyBtn.onclick=function(){window.Notify&&window.Notify.ask().then(()=>{syncNotifyRow()})}),windowModeSelect&&(windowModeSelect.value=window.gameSettings.windowMode||"windowed"),mapEnvSelect&&(mapEnvSelect.value=window.gameSettings.mapEnvironment||"themed");const bossCamCheckbox=document.getElementById("bossCamCheckbox");bossCamCheckbox&&(bossCamCheckbox.checked=!!window.gameSettings.bossAutoScrollCamera);const bossTowerCheckbox=document.getElementById("bossTowerCheckbox");bossTowerCheckbox&&(bossTowerCheckbox.checked=window.gameSettings.bossTowerMode===!0);const newEnemyBossArtCheckbox=document.getElementById("newEnemyBossArtCheckbox");newEnemyBossArtCheckbox&&(newEnemyBossArtCheckbox.checked=window.gameSettings.newEnemyBossArt===!0);const enemyFxCheckbox=document.getElementById("enemyFxCheckbox");enemyFxCheckbox&&(enemyFxCheckbox.checked=window.gameSettings.enemyEffects!=="off");const masterVolumeSlider=document.getElementById("masterVolumeSlider"),masterVolumeVal=document.getElementById("masterVolumeVal"),musicVolumeSlider=document.getElementById("musicVolumeSlider"),musicVolumeVal=document.getElementById("musicVolumeVal"),sfxVolumeSlider=document.getElementById("sfxVolumeSlider"),sfxVolumeVal=document.getElementById("sfxVolumeVal");masterVolumeSlider&&(masterVolumeSlider.value=window.gameSettings.masterVolume??100,masterVolumeVal.textContent=masterVolumeSlider.value,masterVolumeSlider.oninput=function(){masterVolumeVal.textContent=this.value}),musicVolumeSlider&&(musicVolumeSlider.value=window.gameSettings.musicVolume??100,musicVolumeVal.textContent=musicVolumeSlider.value,musicVolumeSlider.oninput=function(){musicVolumeVal.textContent=this.value}),sfxVolumeSlider&&(sfxVolumeSlider.value=window.gameSettings.sfxVolume??100,sfxVolumeVal.textContent=sfxVolumeSlider.value,sfxVolumeSlider.oninput=function(){sfxVolumeVal.textContent=this.value});const musicStyleSelect=document.getElementById("musicStyleSelect");musicStyleSelect&&(musicStyleSelect.value=window.gameSettings.musicStyle==="chip"?"chip":"modern",musicStyleSelect.onchange=function(){window.gameSettings.musicStyle=this.value,window.AudioFiles&&window.AudioFiles.reloadStyle&&window.AudioFiles.reloadStyle()});const screenShakeCheck=document.getElementById("screenShakeCheckbox"),hitStopCheck=document.getElementById("hitStopCheckbox");hitStopCheck&&(hitStopCheck.checked=window.gameSettings.hitStop!==!1);const winScreenCheck=document.getElementById("winScreenCheckbox"),gameOverScreenCheck=document.getElementById("gameOverScreenCheckbox");winScreenCheck&&(winScreenCheck.checked=window.gameSettings.showWinScreen!==!1),gameOverScreenCheck&&(gameOverScreenCheck.checked=window.gameSettings.showGameOverScreen!==!1);const ghostSelect=document.getElementById("ghostSelect");ghostSelect&&(ghostSelect.value=window.gameSettings.ghost||"off");const particlesCheck=document.getElementById("particlesCheckbox"),autoSaveCheck=document.getElementById("autoSaveCheckbox"),combatTextCheck=document.getElementById("combatTextCheckbox"),showHintsCheck=document.getElementById("showHintsCheckbox"),cutscenesCheck=document.getElementById("cutscenesCheckbox"),voiceEnabledCheck=document.getElementById("voiceEnabledCheckbox"),voiceLangRow=document.getElementById("voiceLangRow"),voiceLangSel=document.getElementById("voiceLangSelect"),debugModeCheck=document.getElementById("debugModeCheckbox"),debugModeNote=document.getElementById("debugModeNote"),legacyBgCheck=document.getElementById("legacyBgCheckbox"),legacyTexturesCheck=document.getElementById("legacyTexturesCheckbox"),legacyMenuCheck=document.getElementById("legacyMenuCheckbox");screenShakeCheck&&(screenShakeCheck.checked=window.gameSettings.screenShake!==!1),particlesCheck&&(particlesCheck.checked=window.gameSettings.particles!==!1),autoSaveCheck&&(autoSaveCheck.checked=window.gameSettings.autoSave!==!1),combatTextCheck&&(combatTextCheck.checked=window.gameSettings.combatText!==!1),showHintsCheck&&(showHintsCheck.checked=window.gameSettings.showHints!==!1),cutscenesCheck&&(cutscenesCheck.checked=window.gameSettings.cutscenes!==!1);function syncVoiceRow(){const on=voiceEnabledCheck?!!voiceEnabledCheck.checked:window.gameSettings.voiceEnabled===!0;voiceLangRow&&(voiceLangRow.style.display=on?"":"none")}voiceEnabledCheck&&(voiceEnabledCheck.checked=window.gameSettings.voiceEnabled===!0,voiceEnabledCheck.onchange=function(){syncVoiceRow(),this.checked&&window.AudioFiles&&typeof window.AudioFiles.loadVoiceManifest=="function"?window.AudioFiles.loadVoiceManifest().catch(()=>{}):!this.checked&&window.AudioFiles&&typeof window.AudioFiles.stopVoice=="function"&&window.AudioFiles.stopVoice()}),voiceLangSel&&(voiceLangSel.value=window.gameSettings.voiceLang||"auto"),syncVoiceRow();function syncDebugNote(){if(!debugModeCheck||!debugModeNote)return;const isDev=!!(window.License&&typeof window.License.isDeveloper=="function"&&window.License.isDeveloper()===!0),tFn=(k,fb)=>typeof window.t=="function"&&window.t(k)!==k?window.t(k):fb;debugModeCheck.checked&&!isDev?(debugModeNote.textContent=tFn("debugModeRoleRequired","* Requires a verified admin, developer, or tester account"),debugModeNote.style.color="#f8a"):debugModeCheck.checked&&isDev?(debugModeNote.textContent=tFn("debugModeActive","* Active (press F9 or DEBUG button)"),debugModeNote.style.color="#6f9"):(debugModeNote.textContent=tFn("debugModeNote","* Off by default. Developer tools activate only for verified admin, developer, or tester accounts."),debugModeNote.style.color="#888")}debugModeCheck&&(debugModeCheck.checked=!!window.gameSettings.debugMode,debugModeCheck.onchange=function(){window.gameSettings.debugMode=this.checked,applyDebugMode(),syncDebugNote()}),syncDebugNote();function syncLegacyRows(){legacyBgCheck&&(legacyBgCheck.checked=!!window.gameSettings.legacyBg),legacyTexturesCheck&&(legacyTexturesCheck.checked=!!window.gameSettings.legacyTextures),legacyMenuCheck&&(legacyMenuCheck.checked=!!window.gameSettings.legacyMenu)}window._syncLegacyRows=syncLegacyRows;const gpEnabledCheck=document.getElementById("gpEnabledCheckbox"),gpDeadzoneSlider=document.getElementById("gpDeadzoneSlider"),gpDeadzoneVal=document.getElementById("gpDeadzoneVal"),gpVibCheck=document.getElementById("gpVibCheckbox"),gpVibStrengthRow=document.getElementById("gpVibStrengthRow"),gpVibStrengthSlider=document.getElementById("gpVibStrengthSlider"),gpVibStrengthVal=document.getElementById("gpVibStrengthVal"),gpTestVibBtn=document.getElementById("gpTestVibBtn"),gpStatusBadge=document.getElementById("gpStatusBadge"),gpDeviceName=document.getElementById("gpDeviceName"),gpDevicesList=document.getElementById("gpDevicesList"),gpBindGrid=document.getElementById("gpBindGrid"),gpResetBindingsBtn=document.getElementById("gpResetBindingsBtn"),gpPanelEl=document.getElementById("ctrlGamepadPanel");let _gpCaptureAction=null,_gpLastDevicesSig="";const GP_BIND_ACTIONS=[["jump","ctrlJump","Jump"],["shoot","ctrlShoot","Shoot"],["shootAlt","gpShootAlt","Shoot (Trigger)"],["grab","ctrlGrab","Grab / Throw"],["grabAlt","gpGrabAlt","Grab (Trigger)"],["spin","ctrlSpin","Spin Attack"],["pause","ctrlPause","Pause"],["confirm","gpConfirm","Confirm (Menu)"],["back","gpBack","Back / Cancel"],["prevTab","gpPrevTab","Prev Tab / World"],["nextTab","gpNextTab","Next Tab / World"]];function _gpLabelFor(api,type,idx){return api&&typeof api.getButtonLabel=="function"?api.getButtonLabel(type,idx):idx>=0?"B"+idx:"—"}function _renderGamepadBindings(){if(!gpBindGrid)return;const api=window.BBGamepad,info=api&&typeof api.getPrimaryInfo=="function"?api.getPrimaryInfo():{type:"generic"},binds=api&&typeof api.getBindings=="function"?api.getBindings():{...defaultSettings.gamepadBindings,...window.gameSettings.gamepadBindings||{}},tFn=(k,fb)=>typeof window.t=="function"&&window.t(k)!==k?window.t(k):fb,clean=s=>String(s||"").replace(/\s*:\s*$/,"");gpBindGrid.textContent="";for(let i=0;i<GP_BIND_ACTIONS.length;i++){const[act,i18nKey,fb]=GP_BIND_ACTIONS[i],row=document.createElement("div");row.className="gp-bind-row";const lbl=document.createElement("span");lbl.textContent=clean(tFn(i18nKey,fb));const btn=document.createElement("button");btn.type="button",btn.className="gp-bind-btn"+(_gpCaptureAction===act?" listening":""),btn.textContent=_gpCaptureAction===act?tFn("gpPressButton","PRESS BUTTON..."):_gpLabelFor(api,info.type,binds[act]),btn.onclick=function(){if(!(!api||typeof api.startCapture!="function")){if(_gpCaptureAction===act){_gpCaptureAction=null,api.cancelCapture(),_renderGamepadBindings();return}_gpCaptureAction=act,_renderGamepadBindings(),api.startCapture(function(btnIdx){(!window.gameSettings.gamepadBindings||typeof window.gameSettings.gamepadBindings!="object")&&(window.gameSettings.gamepadBindings={...defaultSettings.gamepadBindings}),window.gameSettings.gamepadBindings[act]=btnIdx,_gpCaptureAction=null,_renderGamepadBindings(),window.SFX&&window.SFX.menu&&window.SFX.menu()})}},row.appendChild(lbl),row.appendChild(btn),gpBindGrid.appendChild(row)}}function _renderConnectedControllers(forceRebuild){const api=window.BBGamepad,ctrls=api&&typeof api.getAllControllers=="function"?api.getAllControllers():[],tFn=(k,fb)=>typeof window.t=="function"&&window.t(k)!==k?window.t(k):fb;if(gpStatusBadge&&(gpStatusBadge.classList.toggle("on",ctrls.length>0),gpStatusBadge.textContent=ctrls.length>0?String(ctrls.length)+" · "+ctrls[0].labels.name:tFn("gpNotConnected","NOT CONNECTED")),gpDeviceName&&(gpDeviceName.style.display=ctrls.length>0?"none":"",ctrls.length===0&&(gpDeviceName.textContent=tFn("gpConnectHint","Press any button on a connected controller to detect it."))),gpDevicesList){const sig=ctrls.map(c=>c.index+":"+c.type+":"+c.assignment+":"+c.effectiveSlot+":"+(c.rumble?1:0)).join("|");if(forceRebuild||sig!==_gpLastDevicesSig){_gpLastDevicesSig=sig,gpDevicesList.textContent="";for(let i=0;i<ctrls.length;i++){const c=ctrls[i],card=document.createElement("div");card.className="gp-device-card",card.setAttribute("data-gp-idx",String(c.index));const head=document.createElement("div");head.className="gp-device-head";const title=document.createElement("div");title.className="gp-device-title";const port=document.createElement("span");port.className="gp-device-port",port.textContent="#"+(c.index+1);const nameSpan=document.createElement("span");nameSpan.textContent=c.labels.name+(c.effectiveSlot==="p1"?" · P1":c.effectiveSlot==="p2"?" · P2":""),title.appendChild(port),title.appendChild(nameSpan);const actions=document.createElement("div");actions.className="gp-device-actions";const sel=document.createElement("select");if(sel.className="gp-slot-sel",[["auto",tFn("gpSlotAuto","Auto")],["p1","P1"],["p2","P2"],["off",tFn("gpSlotOff","Off")]].forEach(([val,text])=>{const opt=document.createElement("option");opt.value=val,opt.textContent=text,c.assignment===val&&(opt.selected=!0),sel.appendChild(opt)}),sel.onchange=function(){(!window.gameSettings.gamepadAssignments||typeof window.gameSettings.gamepadAssignments!="object")&&(window.gameSettings.gamepadAssignments={}),this.value==="auto"?delete window.gameSettings.gamepadAssignments[String(c.index)]:window.gameSettings.gamepadAssignments[String(c.index)]=this.value,_renderConnectedControllers(!0)},actions.appendChild(sel),c.rumble){const vibBtn=document.createElement("button");vibBtn.type="button",vibBtn.className="gp-mini-btn",vibBtn.textContent=tFn("gpRumSupport","Rumble"),vibBtn.onclick=function(){api&&typeof api.testRumble=="function"&&api.testRumble(c.index)},actions.appendChild(vibBtn)}head.appendChild(title),head.appendChild(actions);const idEl=document.createElement("div");idEl.className="gp-device-id",idEl.textContent=c.id||c.labels.name;const meta=document.createElement("div");meta.className="gp-device-meta";const rumTxt=document.createElement("span");rumTxt.textContent=c.rumble?tFn("gpRumSupport","Rumble"):tFn("gpNoRum","No rumble");const live=document.createElement("span");live.className="gp-live-pill",live.setAttribute("data-gp-live",String(c.index)),live.textContent="—",meta.appendChild(rumTxt),meta.appendChild(live),card.appendChild(head),card.appendChild(idEl),card.appendChild(meta),gpDevicesList.appendChild(card)}}for(let i=0;i<ctrls.length;i++){const c=ctrls[i],liveEl=gpDevicesList.querySelector('[data-gp-live="'+c.index+'"]');if(!liveEl)continue;const parts=c.pressed.slice();(Math.abs(c.axes[0])>.15||Math.abs(c.axes[1])>.15)&&parts.push("L("+c.axes[0].toFixed(1)+","+c.axes[1].toFixed(1)+")"),(Math.abs(c.axes[2])>.15||Math.abs(c.axes[3])>.15)&&parts.push("R("+c.axes[2].toFixed(1)+","+c.axes[3].toFixed(1)+")");const active=parts.length>0;liveEl.classList.toggle("active",active),liveEl.textContent=active?parts.join(" "):"—"}}if(gpVibStrengthRow){const on=gpVibCheck?!!gpVibCheck.checked:window.gameSettings.gamepadVibration!==!1;gpVibStrengthRow.style.display=on?"":"none"}}function _syncGamepadStatus(){_renderConnectedControllers(!0),_renderGamepadBindings()}function _syncGamepadPanel(){if(gpEnabledCheck&&(gpEnabledCheck.checked=window.gameSettings.gamepadEnabled!==!1),gpDeadzoneSlider){const dz=isFinite(Number(window.gameSettings.gamepadDeadzone))?Number(window.gameSettings.gamepadDeadzone):18;gpDeadzoneSlider.value=String(dz),gpDeadzoneVal&&(gpDeadzoneVal.textContent=String(dz))}if(gpVibCheck&&(gpVibCheck.checked=window.gameSettings.gamepadVibration!==!1),gpVibStrengthSlider){const vs=isFinite(Number(window.gameSettings.gamepadVibStrength))?Number(window.gameSettings.gamepadVibStrength):100;gpVibStrengthSlider.value=String(vs),gpVibStrengthVal&&(gpVibStrengthVal.textContent=String(vs))}_gpCaptureAction=null,_syncGamepadStatus()}window._syncGamepadPanel=_syncGamepadPanel,gpEnabledCheck&&(gpEnabledCheck.onchange=function(){window.gameSettings.gamepadEnabled=this.checked}),gpDeadzoneSlider&&(gpDeadzoneSlider.oninput=function(){window.gameSettings.gamepadDeadzone=parseInt(this.value,10)||18,gpDeadzoneVal&&(gpDeadzoneVal.textContent=this.value)}),gpVibCheck&&(gpVibCheck.onchange=function(){window.gameSettings.gamepadVibration=this.checked,_renderConnectedControllers(!1)}),gpVibStrengthSlider&&(gpVibStrengthSlider.oninput=function(){window.gameSettings.gamepadVibStrength=parseInt(this.value,10)||100,gpVibStrengthVal&&(gpVibStrengthVal.textContent=this.value)}),gpTestVibBtn&&(gpTestVibBtn.onclick=function(){window.BBGamepad&&typeof window.BBGamepad.testRumble=="function"&&window.BBGamepad.testRumble(),window.SFX&&window.SFX.menu&&window.SFX.menu()}),gpResetBindingsBtn&&(gpResetBindingsBtn.onclick=function(){window.gameSettings.gamepadBindings={...defaultSettings.gamepadBindings},_gpCaptureAction=null,window.BBGamepad&&typeof window.BBGamepad.cancelCapture=="function"&&window.BBGamepad.cancelCapture(),_renderGamepadBindings(),window.SFX&&window.SFX.menu&&window.SFX.menu()}),document.addEventListener("keydown",function(e){e.key==="Escape"&&_gpCaptureAction&&(e.preventDefault(),e.stopPropagation(),_gpCaptureAction=null,window.BBGamepad&&typeof window.BBGamepad.cancelCapture=="function"&&window.BBGamepad.cancelCapture(),_renderGamepadBindings())},!0);const _gpLiveTimer=setInterval(function(){document.hidden||!overlay||overlay.style.display==="none"||!gpPanelEl||gpPanelEl.style.display==="none"||_renderConnectedControllers(!1)},180);window.addEventListener("pagehide",function(){clearInterval(_gpLiveTimer)},{once:!0}),window.addEventListener("bb-gamepad-change",_syncGamepadStatus),_syncGamepadPanel(),window._syncDebugRow=function(){debugModeCheck&&(debugModeCheck.checked=!!window.gameSettings.debugMode),voiceEnabledCheck&&(voiceEnabledCheck.checked=window.gameSettings.voiceEnabled===!0),voiceLangSel&&(voiceLangSel.value=window.gameSettings.voiceLang||"auto"),syncVoiceRow(),syncDebugNote(),_syncGamepadPanel()},syncLegacyRows(),legacyBgCheck&&(legacyBgCheck.onchange=function(){window.gameSettings.legacyBg=this.checked,applyLegacyVisuals()}),legacyTexturesCheck&&(legacyTexturesCheck.onchange=function(){window.gameSettings.legacyTextures=this.checked,applyLegacyVisuals()}),legacyMenuCheck&&(legacyMenuCheck.onchange=function(){window.gameSettings.legacyMenu=this.checked,applyLegacyVisuals()});const adaptiveCheck=document.getElementById("adaptiveQualityCheckbox");adaptiveCheck&&(adaptiveCheck.checked=adaptiveEnabled());const touchControlsSel=document.getElementById("touchControlsSelect");touchControlsSel&&(touchControlsSel.value=window.gameSettings.touchControls||"auto");const touchStyleSel=document.getElementById("touchStyleSelect");touchStyleSel&&(touchStyleSel.value=window.gameSettings.touchStyle||"arrows");const touchJoyModeSel=document.getElementById("touchJoyModeSelect"),touchJoyModeRow=document.getElementById("touchJoyModeRow");touchJoyModeSel&&(touchJoyModeSel.value=window.gameSettings.touchJoyFloat?"floating":"static");const syncJoyModeRow=()=>{const isJoy=touchStyleSel&&(touchStyleSel.value==="joystick"||touchStyleSel.value==="joystickLR");touchJoyModeRow&&(touchJoyModeRow.style.display=isJoy?"":"none")};syncJoyModeRow(),touchStyleSel&&touchStyleSel.addEventListener("change",syncJoyModeRow);const touchSizeSlider=document.getElementById("touchSizeSlider"),touchSizeVal=document.getElementById("touchSizeVal");if(touchSizeSlider){const pct=Math.round((window.gameSettings.touchScale??1)*100);touchSizeSlider.value=Math.max(60,Math.min(pct,200)),touchSizeVal&&(touchSizeVal.textContent=touchSizeSlider.value),touchSizeSlider.oninput=function(){touchSizeVal&&(touchSizeVal.textContent=this.value)}}const shakeIntensitySlider=document.getElementById("shakeIntensitySlider"),shakeIntensityVal=document.getElementById("shakeIntensityVal");if(shakeIntensitySlider){const si=typeof window.gameSettings.shakeIntensity=="number"?window.gameSettings.shakeIntensity:100;shakeIntensitySlider.value=si,shakeIntensityVal.textContent=si,shakeIntensitySlider.oninput=function(){shakeIntensityVal.textContent=this.value}}let pendingControls={...defaultSettings.controls,...window.gameSettings.controls||{}},listeningBtn=null,activeOnKey=null;const keyButtons=overlay.querySelectorAll(".keyBtn");function refreshKeyLabels(){keyButtons.forEach(btn=>{btn!==listeningBtn&&(btn.textContent=keyLabel(pendingControls[btn.getAttribute("data-key")]))})}function stopListening(){activeOnKey&&(document.removeEventListener("keydown",activeOnKey,!0),activeOnKey=null),listeningBtn&&(listeningBtn.style.boxShadow="none"),listeningBtn=null,refreshKeyLabels()}keyButtons.forEach(btn=>{btn.onclick=function(e){if(e.stopPropagation(),listeningBtn===btn){stopListening();return}stopListening(),listeningBtn=btn,btn.textContent="? ? ?",btn.style.boxShadow="0 0 12px currentColor",window.SFX&&window.SFX.menu&&window.SFX.menu();const onKey=function(ev){if(ev.preventDefault(),ev.stopImmediatePropagation(),document.removeEventListener("keydown",onKey,!0),activeOnKey=null,ev.code==="Escape"){stopListening();return}const action=btn.getAttribute("data-key");Object.keys(pendingControls).forEach(k=>{pendingControls[k]===ev.code&&(pendingControls[k]="")}),pendingControls[action]=ev.code,listeningBtn=null,btn.style.boxShadow="none",refreshKeyLabels(),window.SFX&&window.SFX.menu&&window.SFX.menu()};activeOnKey=onKey,document.addEventListener("keydown",onKey,!0)}});const resetControlsBtn=document.getElementById("resetControlsBtn");resetControlsBtn&&(resetControlsBtn.onclick=function(){stopListening(),pendingControls={...defaultSettings.controls},refreshKeyLabels(),window.SFX&&window.SFX.menu&&window.SFX.menu()});const customizeLayoutBtn=document.getElementById("customizeLayoutBtn");customizeLayoutBtn&&(customizeLayoutBtn.onclick=function(){window.SFX&&window.SFX.menu&&window.SFX.menu(),overlay.style.display="none",window.touchControls&&typeof window.touchControls.editLayout=="function"&&window.touchControls.editLayout()});const resetLayoutBtn=document.getElementById("resetLayoutBtn");resetLayoutBtn&&(resetLayoutBtn.onclick=function(){window.SFX&&window.SFX.menu&&window.SFX.menu(),window.touchControls&&typeof window.touchControls.resetLayout=="function"&&window.touchControls.resetLayout()}),window._commitControls=function(){window.gameSettings.controls={...pendingControls}},window._syncControlsForm=function(){stopListening(),pendingControls={...defaultSettings.controls,...window.gameSettings.controls||{}},refreshKeyLabels()},refreshKeyLabels();const langPicker=document.getElementById("langPicker"),langPickerBtn=document.getElementById("langPickerBtn"),langPickerMenu=document.getElementById("langPickerMenu"),langPickerFlag=document.getElementById("langPickerFlag"),langPickerName=document.getElementById("langPickerName");function closeLangPicker(){langPicker&&(langPicker.classList.remove("open"),langPickerBtn&&langPickerBtn.setAttribute("aria-expanded","false"))}function applySelectedLanguage(code){const sel=document.getElementById("languageSelect");sel&&(sel.value=code),typeof window.setLanguage=="function"&&window.setLanguage(code),typeof window.applyI18nDOM=="function"&&window.applyI18nDOM(),closeLangPicker(),populateLanguages()}function populateLanguages(){const sel=document.getElementById("languageSelect");if(!sel)return;let langs=[];typeof window.getAvailableLanguages=="function"&&(langs=window.getAvailableLanguages()),langs.length||(langs=[{code:"en",name:"English"},{code:"ru",name:"Русский"}]);const current=typeof window.i18nLang=="function"?window.i18nLang():window.gameSettings.language||"en",activeCode=langs.some(l=>l.code===current)?current:langs[0]&&langs[0].code||"en";sel.innerHTML="",langPickerMenu&&(langPickerMenu.innerHTML=""),langs.forEach(l=>{const flag=typeof window.langFlag=="function"?window.langFlag(l.code):"",opt=document.createElement("option");if(opt.value=l.code,opt.textContent=(flag?flag+"  ":"")+l.name,sel.appendChild(opt),l.code===activeCode&&(langPickerFlag&&(langPickerFlag.textContent=flag),langPickerName&&(langPickerName.textContent=l.name)),langPickerMenu){const item=document.createElement("button");item.type="button",item.className="bb-lang-opt"+(l.code===activeCode?" active":""),item.setAttribute("data-no-auto-icon","1"),item.setAttribute("role","option"),item.setAttribute("aria-selected",l.code===activeCode?"true":"false"),item.setAttribute("data-lang",l.code);const fSpan=document.createElement("span");fSpan.className="bb-flag",fSpan.textContent=flag;const nSpan=document.createElement("span");nSpan.className="bb-lang-opt-name",nSpan.textContent=l.name,item.appendChild(fSpan),item.appendChild(nSpan),item.onclick=function(e){e.stopPropagation(),applySelectedLanguage(l.code)},langPickerMenu.appendChild(item)}}),sel.value=activeCode}langPickerBtn&&langPicker&&(langPickerBtn.onclick=function(e){e.stopPropagation();const opening=!langPicker.classList.contains("open");if(langPicker.classList.toggle("open",opening),langPickerBtn.setAttribute("aria-expanded",opening?"true":"false"),opening&&langPickerMenu){const act=langPickerMenu.querySelector(".bb-lang-opt.active");act&&act.scrollIntoView&&act.scrollIntoView({block:"nearest"})}},document.addEventListener("click",function(e){langPicker.contains(e.target)||closeLangPicker()})),document.addEventListener("keydown",function(e){if(e.key!=="Escape"||overlay.style.display==="none"||getComputedStyle(overlay).display==="none")return;if(langPicker&&langPicker.classList.contains("open")){e.preventDefault(),e.stopPropagation(),closeLangPicker();return}if(typeof window._bbListeningControl=="function"&&window._bbListeningControl())return;e.preventDefault(),e.stopPropagation();const cancelBtn=document.getElementById("cancelSettingsBtn");cancelBtn&&cancelBtn.click()},!0),window.refreshLanguagePicker=populateLanguages,populateLanguages();const languageSelect=document.getElementById("languageSelect");if(languageSelect&&(languageSelect.onchange=function(){applySelectedLanguage(this.value)}),typeof window.applyI18nDOM=="function"&&window.applyI18nDOM(),resSelect.onchange=function(){if(this.value==="custom"){customResDiv.style.display="flex";const[w,h]=window.gameSettings.customResolution.split("x");customWidth.value=w,customHeight.value=h}else customResDiv.style.display="none"},resSelect.value==="custom"){customResDiv.style.display="flex";const[w,h]=window.gameSettings.customResolution.split("x");customWidth.value=w,customHeight.value=h}document.getElementById("saveSettingsBtn").onclick=function(){if(resSelect.value==="custom"){let w=parseInt(customWidth.value)||1920,h=parseInt(customHeight.value)||1080;w<800&&(w=800),w>3840&&(w=3840),h<600&&(h=600),h>2160&&(h=2160),window.gameSettings.resolution="custom",window.gameSettings.customResolution=w+"x"+h}else window.gameSettings.resolution=resSelect.value;window.gameSettings.gameScale=parseFloat(scaleSelect.value),textAutoCheck&&(window.gameSettings.textScaleAuto=textAutoCheck.checked),uiAutoCheck&&(window.gameSettings.uiScaleAuto=uiAutoCheck.checked),textSizeSlider&&!window.gameSettings.textScaleAuto&&(window.gameSettings.textScale=clampTextScale((parseInt(textSizeSlider.value,10)||100)/100)),uiSizeSlider&&!window.gameSettings.uiScaleAuto&&(window.gameSettings.uiScale=clampUiScale((parseInt(uiSizeSlider.value,10)||100)/100));const zoomSel=document.getElementById("mobileZoomSelect");if(zoomSel)if(zoomSel.value==="custom"){const zi=document.getElementById("zoomCustomInput");let cz=parseFloat(zi&&zi.value);isNaN(cz)?cz=0:cz=Math.max(1,Math.min(cz,2.5)),window.gameSettings.mobileZoom=cz}else window.gameSettings.mobileZoom=parseFloat(zoomSel.value)||0;if(window.gameSettings.showFPS=fpsCheck.checked,fpsLimitSelect.value==="custom"){let cf=parseInt(fpsCustomInput&&fpsCustomInput.value,10);isNaN(cf)||cf<=0?cf=0:cf=Math.max(10,Math.min(cf,1e3)),window.gameSettings.fpsLimit=cf}else fpsLimitSelect.value==="auto"?(window.gameSettings.fpsLimit="auto",detectRefreshRate(function(hz){window.gameSettings.fpsLimit=hz,saveSettings(window.gameSettings)})):window.gameSettings.fpsLimit=parseInt(fpsLimitSelect.value,10)||0;const gfxSel=document.getElementById("graphicsSelect");gfxSel&&(window.gameSettings.graphicsQuality=gfxSel.value);const prismSel=document.getElementById("prismFxSelect");prismSel&&(window.gameSettings.prismFx=prismSel.value);const modeSel=document.getElementById("gameModeSelect");modeSel&&(window.gameSettings.gameMode=modeSel.value==="easy"?"easy":"normal"),notifyCheck&&(window.gameSettings.notifications=notifyCheck.checked),(function(){const rows=[["renderScale","gfxRenderScaleSlider"],["glow","gfxGlowSlider"],["particleMul","gfxParticleMulSlider"],["bgDetail","gfxBgDetailSlider"],["trails","gfxTrailsSlider"],["bossFx","gfxBossFxSlider"],["decorMul","gfxDecorMulSlider"]],g=Object.assign({},window.gameSettings.gfx||{});rows.forEach(function(r){const sl=document.getElementById(r[1]);sl&&(g[r[0]]=(parseInt(sl.value,10)||0)/100)}),window.gameSettings.gfx=g})();const prevVsync=window.gameSettings.vsync!==!1;vsyncCheck&&(window.gameSettings.vsync=vsyncCheck.checked);const vsyncChanged=window.gameSettings.vsync!==!1!==prevVsync,wmSel=document.getElementById("windowModeSelect");wmSel&&(window.gameSettings.windowMode=wmSel.value);const mapEnvSel=document.getElementById("mapEnvSelect");mapEnvSel&&(window.gameSettings.mapEnvironment=mapEnvSel.value,window.WorldMap&&typeof window.WorldMap.refresh=="function"&&window.WorldMap.refresh());const bossCamSel=document.getElementById("bossCamCheckbox");bossCamSel&&(window.gameSettings.bossAutoScrollCamera=bossCamSel.checked);const bossTowerSel=document.getElementById("bossTowerCheckbox");bossTowerSel&&(window.gameSettings.bossTowerMode=!!bossTowerSel.checked);const newArtSel=document.getElementById("newEnemyBossArtCheckbox");newArtSel&&(window.gameSettings.newEnemyBossArt=!!newArtSel.checked);const enemyFxSel=document.getElementById("enemyFxCheckbox");if(enemyFxSel&&(window.gameSettings.enemyEffects=enemyFxSel.checked?"on":"off",!enemyFxSel.checked&&window.Status)){try{player&&window.Status.clear(player)}catch{}try{player2&&window.Status.clear(player2)}catch{}}const langSel=document.getElementById("languageSelect");if(langSel&&(window.gameSettings.language=langSel.value),masterVolumeSlider&&(window.gameSettings.masterVolume=parseInt(masterVolumeSlider.value)),musicVolumeSlider&&(window.gameSettings.musicVolume=parseInt(musicVolumeSlider.value)),sfxVolumeSlider&&(window.gameSettings.sfxVolume=parseInt(sfxVolumeSlider.value)),musicStyleSelect&&(window.gameSettings.musicStyle=musicStyleSelect.value),screenShakeCheck&&(window.gameSettings.screenShake=screenShakeCheck.checked),hitStopCheck&&(window.gameSettings.hitStop=hitStopCheck.checked),winScreenCheck&&(window.gameSettings.showWinScreen=winScreenCheck.checked),gameOverScreenCheck&&(window.gameSettings.showGameOverScreen=gameOverScreenCheck.checked),ghostSelect&&(window.gameSettings.ghost=ghostSelect.value),adaptiveCheck&&(window.gameSettings.adaptiveQuality=adaptiveCheck.checked?"on":"off"),particlesCheck&&(window.gameSettings.particles=particlesCheck.checked),autoSaveCheck&&(window.gameSettings.autoSave=autoSaveCheck.checked),combatTextCheck&&(window.gameSettings.combatText=combatTextCheck.checked),showHintsCheck&&(window.gameSettings.showHints=showHintsCheck.checked),cutscenesCheck&&(window.gameSettings.cutscenes=cutscenesCheck.checked),voiceEnabledCheck&&(window.gameSettings.voiceEnabled=voiceEnabledCheck.checked,!voiceEnabledCheck.checked&&window.AudioFiles&&typeof window.AudioFiles.stopVoice=="function"&&window.AudioFiles.stopVoice()),voiceLangSel&&(window.gameSettings.voiceLang=voiceLangSel.value),debugModeCheck&&(window.gameSettings.debugMode=debugModeCheck.checked),legacyBgCheck&&(window.gameSettings.legacyBg=legacyBgCheck.checked),legacyTexturesCheck&&(window.gameSettings.legacyTextures=legacyTexturesCheck.checked),legacyMenuCheck&&(window.gameSettings.legacyMenu=legacyMenuCheck.checked),shakeIntensitySlider&&(window.gameSettings.shakeIntensity=parseInt(shakeIntensitySlider.value)),touchControlsSel&&(window.gameSettings.touchControls=touchControlsSel.value),touchStyleSel&&(window.gameSettings.touchStyle=touchStyleSel.value),touchJoyModeSel&&(window.gameSettings.touchJoyFloat=touchJoyModeSel.value==="floating"),touchSizeSlider&&(window.gameSettings.touchScale=parseInt(touchSizeSlider.value,10)/100),gpEnabledCheck&&(window.gameSettings.gamepadEnabled=gpEnabledCheck.checked),gpDeadzoneSlider&&(window.gameSettings.gamepadDeadzone=parseInt(gpDeadzoneSlider.value,10)||18),gpVibCheck&&(window.gameSettings.gamepadVibration=gpVibCheck.checked),gpVibStrengthSlider&&(window.gameSettings.gamepadVibStrength=parseInt(gpVibStrengthSlider.value,10)||100),_gpCaptureAction=null,window.BBGamepad&&typeof window.BBGamepad.cancelCapture=="function"&&window.BBGamepad.cancelCapture(),typeof window._commitControls=="function"&&window._commitControls(),saveSettings(window.gameSettings),applySettings(),typeof window.applyAudioVolumes=="function"&&window.applyAudioVolumes(),typeof window.applyGameplaySettings=="function"&&window.applyGameplaySettings(),window.touchControls&&typeof window.touchControls.refresh=="function"&&window.touchControls.refresh(),overlay.style.display="none",window.SFX&&window.SFX.menu&&window.SFX.menu(),vsyncChanged&&window.electronAPI&&typeof window.electronAPI.relaunch=="function"){const msg=typeof window.t=="function"&&window.t("vsyncRestart")!=="vsyncRestart"?window.t("vsyncRestart"):"V-Sync change needs a restart. Restart now?";nonBlockingConfirm(msg,function(){window.electronAPI.relaunch()})}},document.getElementById("cancelSettingsBtn").onclick=function(){const saved=loadSettings();window.gameSettings.textScale=saved.textScale,window.gameSettings.textScaleAuto=saved.textScaleAuto,window.gameSettings.uiScale=saved.uiScale,window.gameSettings.uiScaleAuto=saved.uiScaleAuto,window.gameSettings.legacyBg=!!saved.legacyBg,window.gameSettings.legacyTextures=!!saved.legacyTextures,window.gameSettings.legacyMenu=!!saved.legacyMenu,window.gameSettings.debugMode=!!saved.debugMode,window.gameSettings.voiceEnabled=saved.voiceEnabled===!0,window.gameSettings.bossTowerMode=saved.bossTowerMode===!0,window.gameSettings.newEnemyBossArt=saved.newEnemyBossArt===!0,window.gameSettings.voiceLang=saved.voiceLang||"auto";const prevMusicStyle=window.gameSettings.musicStyle;if(window.gameSettings.musicStyle=saved.musicStyle||"modern",window.gameSettings.gamepadEnabled=saved.gamepadEnabled!==!1,window.gameSettings.gamepadDeadzone=isFinite(Number(saved.gamepadDeadzone))?Number(saved.gamepadDeadzone):18,window.gameSettings.gamepadVibration=saved.gamepadVibration!==!1,window.gameSettings.gamepadVibStrength=isFinite(Number(saved.gamepadVibStrength))?Number(saved.gamepadVibStrength):100,window.gameSettings.gamepadBindings={...defaultSettings.gamepadBindings,...saved.gamepadBindings||{}},window.gameSettings.gamepadAssignments=saved.gamepadAssignments&&typeof saved.gamepadAssignments=="object"?{...saved.gamepadAssignments}:{},window.BBGamepad&&typeof window.BBGamepad.cancelCapture=="function"&&window.BBGamepad.cancelCapture(),applyScales(),applyLegacyVisuals(),applyDebugMode(),window.gameSettings.musicStyle!==prevMusicStyle&&window.AudioFiles&&typeof window.AudioFiles.reloadStyle=="function")try{window.AudioFiles.reloadStyle()}catch{}const msSel=document.getElementById("musicStyleSelect");msSel&&(msSel.value=window.gameSettings.musicStyle),syncScaleRows(),window._syncLegacyRows&&window._syncLegacyRows(),window._syncDebugRow&&window._syncDebugRow(),overlay.style.display="none",window.SFX&&window.SFX.menu&&window.SFX.menu()}}window.showSettings=function(){const overlay=document.getElementById("settingsOv");overlay&&(typeof window._syncControlsForm=="function"&&window._syncControlsForm(),typeof window._syncGamepadPanel=="function"&&window._syncGamepadPanel(),typeof window._syncDisplayRows=="function"&&window._syncDisplayRows(),typeof window._syncScaleRows=="function"&&window._syncScaleRows(),typeof window._syncLegacyRows=="function"&&window._syncLegacyRows(),typeof window._syncNotifyRow=="function"&&window._syncNotifyRow(),typeof window._syncGamepadPanel=="function"&&window._syncGamepadPanel(),typeof window.refreshLanguagePicker=="function"&&window.refreshLanguagePicker(),overlay.style.display="flex",window.bbSyncCornerChrome&&window.bbSyncCornerChrome())};function ensureCornerStyles(){if(document.getElementById("bbSetBtnCss"))return;const css=document.createElement("style");css.id="bbSetBtnCss",css.textContent=["#bbSetBtn{position:fixed;top:16px;right:16px;z-index:55;display:none;","flex-direction:column;align-items:center;gap:7px;padding:13px 18px;","background:#0ff1;border:2px solid #0ff8;cursor:pointer;","transition:background .15s,box-shadow .15s,border-color .15s}","#bbSetBtn:hover{background:#0ff3;border-color:#0ff;box-shadow:0 0 16px #0ff8}","#bbSetBtn .sbIcon{width:calc(28px * var(--bbFix, 1));height:calc(28px * var(--bbFix, 1));display:block;color:#0ff;filter:drop-shadow(0 0 6px #0ff8)}","#bbSetBtn:hover .sbIcon{filter:drop-shadow(0 0 10px #0ff)}","#bbSetBtn .sbText{font-family:var(--bbFontDisplay);","font-size:calc(9px * var(--bbFix, 1));line-height:1.45;padding-bottom:2px;letter-spacing:1px;color:#0ff;","text-shadow:0 0 8px #0ff;max-width:118px;overflow:hidden;","text-overflow:ellipsis;white-space:nowrap}","@media (max-width:640px){","#bbSetBtn{top:10px;right:10px;padding:9px 12px;gap:5px}","#bbSetBtn .sbIcon{width:calc(21px * var(--bbFix, 1));height:calc(21px * var(--bbFix, 1))}","#bbSetBtn .sbText{font-size:calc(7px * var(--bbFix, 1));max-width:88px}}"].join(""),document.head.appendChild(css)}let cornerSetBtn=null;function coveredByScreen(){if(window.bbHasSubOverlayOpen&&window.bbHasSubOverlayOpen())return!0;const mine=parseInt(getComputedStyle(cornerSetBtn).zIndex,10)||0;for(const el of document.body.children){if(el===cornerSetBtn||el.id==="bbVeil"||el.style.display==="none")continue;const cs=getComputedStyle(el);if(cs.display==="none"||cs.visibility==="hidden"||cs.opacity==="0"||cs.pointerEvents==="none"||cs.position!=="fixed"&&cs.position!=="absolute"||(parseInt(cs.zIndex,10)||0)<=mine)continue;const r=el.getBoundingClientRect();if(r.width>=innerWidth*.8&&r.height>=innerHeight*.8)return!0}return!1}function updateCornerButton(){if(!cornerSetBtn)return;const main=document.getElementById("mainOv"),onMenu=!!main&&main.style.display!=="none"&&getComputedStyle(main).display!=="none"&&!coveredByScreen(),nextDisp=onMenu?"flex":"none";if(cornerSetBtn.style.display!==nextDisp&&(cornerSetBtn.style.display=nextDisp),!onMenu)return;const label=cornerSetBtn.querySelector(".sbText"),nextTxt=typeof window.t=="function"?window.t("settingsShort"):"SETTINGS";label&&label.textContent!==nextTxt&&(label.textContent=nextTxt),cornerSetBtn.getAttribute("aria-label")!==nextTxt&&cornerSetBtn.setAttribute("aria-label",nextTxt)}function addSettingsButton(){return document.getElementById("bbSetBtn")?!0:document.body?(ensureCornerStyles(),cornerSetBtn=document.createElement("div"),cornerSetBtn.id="bbSetBtn",cornerSetBtn.setAttribute("role","button"),cornerSetBtn.setAttribute("tabindex","0"),cornerSetBtn.setAttribute("aria-label","Settings"),cornerSetBtn.innerHTML=(window.BBIcons?window.BBIcons.svg("gear",26,{className:"sbIcon"}):'<span class="bb-ic-slot sbIcon" data-icon="gear" data-size="26"></span>')+'<span class="sbText"></span>',cornerSetBtn.onclick=function(){window.SFX&&window.SFX.menu&&window.SFX.menu(),window.showSettings()},cornerSetBtn.onkeydown=function(e){(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),cornerSetBtn.click())},document.body.appendChild(cornerSetBtn),window.bbRegisterCornerUpdater&&window.bbRegisterCornerUpdater(updateCornerButton),window.bbSyncCornerChrome?window.bbSyncCornerChrome():updateCornerButton(),!0):!1}function ensureSettingsButton(){addSettingsButton()}createSettingsOverlay(),applySettings(),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ensureSettingsButton):ensureSettingsButton(),console.log("[Settings] Settings system loaded")})();
