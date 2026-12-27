(function(){"use strict";const T=(k,...a)=>typeof window.t=="function"?window.t(k,...a):k,isRu=()=>String(window.currentLang||document.documentElement.lang||"ru").toLowerCase().startsWith("ru"),TR=(key,ru,en)=>{if(typeof window.t=="function"){const v=window.t(key);if(v&&v!==key)return v}return isRu()?ru:en},ic=(name,size,col)=>window.BBIcons&&window.BBIcons.svg?window.BBIcons.svg(name,size||14,col?{color:col}:void 0):"",ab=(name,txt,sz)=>window.BBIcons&&window.BBIcons.btnHtml?window.BBIcons.btnHtml(name,txt,sz||13):esc(txt);let ov=null,stylesDone=!1,activeTab="profile";const achFilter={status:"all",rank:"all",category:"all"};let cloudMetaState=null,confirmCloudLoad=!1,_ovFailedSrc=null;function ensureStyles(){if(stylesDone)return;stylesDone=!0;const css=document.createElement("style");css.id="bbAccStyles",css.textContent=`
      @keyframes bbAccFadeIn{
        from{opacity:0}
        to{opacity:1}
      }
      @keyframes bbAccPanelIn{
        from{opacity:0;transform:translateY(14px) scale(.97)}
        to{opacity:1;transform:translateY(0) scale(1)}
      }
      @keyframes bbAccTabIn{
        from{opacity:0;transform:translateY(6px)}
        to{opacity:1;transform:translateY(0)}
      }
      @keyframes bbAccSlideInLeft{
        from{opacity:0;transform:translateX(-14px)}
        to{opacity:1;transform:translateX(0)}
      }

      /* ── Полноэкранный фон и карточка окна аккаунта ── */
      #bbAcc{
        position:fixed;inset:0;z-index:70;display:none;flex-direction:column;
        align-items:center;justify-content:safe center;padding:16px;box-sizing:border-box;
        background:radial-gradient(ellipse at 50% 40%,rgba(0,26,42,.92) 0%,rgba(4,4,15,.96) 75%);
        font-family:var(--bbFontMono);overflow-y:auto;
        animation:bbAccFadeIn .2s ease;
      }
      #bbAcc .ac-dialog{
        position:relative;display:flex;flex-direction:column;
        width:min(920px,95vw);max-height:min(90vh,800px);
        padding:26px 32px 24px;box-sizing:border-box;text-align:left;
        color:#e8f5ff;
        background:transparent !important;
        border:2px solid transparent;
        border-image-source:url('assets/ui-panel-frame.webp?v=1.0.4');
        border-image-slice:62 fill;
        border-image-width:22px;
        border-image-repeat:stretch;
        border-radius:0 !important;
        box-shadow:none !important;
        filter:drop-shadow(0 22px 48px rgba(0,0,0,.86));
        animation:bbAccPanelIn .26s cubic-bezier(.16,1,.3,1);
        overflow:hidden;
      }
      #bbAcc .ac-body{
        flex:1 1 auto;min-height:0;overflow-y:auto;padding-right:4px;
        animation:bbAccTabIn .18s ease;
      }
      #bbAcc .ac-body::-webkit-scrollbar{width:7px}
      #bbAcc .ac-body::-webkit-scrollbar-track{background:rgba(4,10,22,.6);border-radius:4px}
      #bbAcc .ac-body::-webkit-scrollbar-thumb{background:rgba(0,220,255,.35);border-radius:4px}
      #bbAcc .ac-body::-webkit-scrollbar-thumb:hover{background:rgba(0,229,255,.6)}

      /* ── Заголовок ── */
      #bbAcc .ac-head{
        display:flex;align-items:center;gap:14px;margin-bottom:14px;flex-shrink:0;
      }
      #bbAcc .ac-head-badge{
        position:relative;flex-shrink:0;width:52px;height:52px;
        display:inline-flex;align-items:center;justify-content:center;overflow:hidden;
        background:linear-gradient(180deg,rgba(10,19,38,.95),rgba(5,10,22,.98));
        border:1px solid rgba(0,229,255,.45);border-radius:10px;
        box-shadow:0 0 18px rgba(0,220,255,.18),inset 0 1px 0 rgba(255,255,255,.08);
        color:#0ff;
      }
      #bbAcc .ac-dialog.owned .ac-head-badge{
        border-color:rgba(0,255,136,.58);color:#0f8;
        box-shadow:0 0 18px rgba(0,255,136,.20);
      }
      #bbAcc .ac-head-badge .ac-head-avatar,
      #bbAcc .ac-head-badge .ac-head-cv{
        width:100%;height:100%;object-fit:cover;display:none;
      }
      #bbAcc .ac-head-badge .ac-head-ic{
        display:inline-flex;align-items:center;justify-content:center;
      }
      #bbAcc .ac-head-badge .ac-head-ic .bb-ic,
      #bbAcc .ac-head-badge .ac-head-ic svg{width:28px;height:28px}
      #bbAcc .ac-head-text{flex:1;min-width:0}
      #bbAcc .ac-head-title-row{
        display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:4px;
      }
      #bbAcc .ac-head-text h2{
        margin:0;font-family:var(--bbFontDisplay);
        font-size:calc(16px * var(--bbFix, 1));letter-spacing:2.5px;
        color:#0ff;text-shadow:0 0 14px rgba(0,229,255,.55);
      }
      #bbAcc .ac-mode-label{
        display:inline-flex;align-items:center;gap:5px;
        padding:3px 9px;border-radius:6px;
        font-family:var(--bbFontMono);font-size:calc(10px * var(--bbFix, 1));
        font-weight:700;letter-spacing:.08em;text-transform:uppercase;
        border:1px solid rgba(0,229,255,.32);background:rgba(0,229,255,.08);color:#9fe8ff;
      }
      #bbAcc .ac-mode-label.signed{
        color:#0f8;border-color:rgba(0,255,136,.42);background:rgba(0,255,136,.10);
      }
      #bbAcc .ac-mode-label.guest{
        color:#ffd479;border-color:rgba(255,212,121,.36);background:rgba(255,180,50,.08);
      }
      #bbAcc .ac-sub{
        margin:0;font-family:var(--bbFontMono);font-size:calc(12px * var(--bbFix, 1));
        color:#9cc8e8;line-height:1.5;
      }
      #bbAcc .ac-head-close{
        flex-shrink:0;width:36px;height:36px;padding:0;
        display:inline-flex;align-items:center;justify-content:center;
        cursor:pointer;color:#b4d8f2;
        background:rgba(10,19,38,.85);border:1px solid rgba(0,229,255,.32);border-radius:8px;
        transition:background .16s,border-color .16s,color .16s,transform .16s;
      }
      #bbAcc .ac-head-close:hover{
        color:#fff;border-color:#0ff;background:rgba(0,229,255,.16);transform:scale(1.06);
      }

      /* ── Вкладки: Профиль / Достижения ── */
      #bbAcc .ac-tabs{
        display:flex;gap:8px;flex-shrink:0;margin-bottom:14px;padding-bottom:12px;
        border-bottom:1px solid rgba(0,229,255,.22);
      }
      #bbAcc .ac-tab-btn{
        flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;
        padding:10px 14px;cursor:pointer;border-radius:8px;
        font-family:var(--bbFontDisplay);font-size:calc(10px * var(--bbFix, 1));
        letter-spacing:.08em;text-transform:uppercase;color:#9cc0dc;
        background:rgba(10,19,38,.82);
        border:1px solid rgba(0,229,255,.26);
        transition:background .16s,border-color .16s,color .16s,box-shadow .16s,transform .14s;
      }
      #bbAcc .ac-tab-btn:hover{
        color:#fff;border-color:rgba(0,229,255,.68);background:rgba(16,32,58,.92);transform:translateY(-1px);
      }
      #bbAcc .ac-tab-btn.active{
        color:#eaffff;font-weight:800;border:1px solid #0ff;
        background:linear-gradient(180deg,rgba(0,224,255,0.28),rgba(0,118,176,0.24));
        box-shadow:0 0 18px rgba(0,224,255,.32),inset 0 1px 0 rgba(255,255,255,.22);
        text-shadow:0 0 10px rgba(0,229,255,.55);
      }
      #bbAcc .ac-tab-btn.active .bb-ic,
      #bbAcc .ac-tab-btn.active svg{filter:drop-shadow(0 0 4px rgba(0,229,255,.55))}
      #bbAcc .ac-ach-inline-count{
        display:inline-flex;align-items:center;gap:4px;margin-left:2px;
        font-family:var(--bbFontMono);font-size:calc(10px * var(--bbFix, 1));
        color:#ffd700;font-variant-numeric:tabular-nums;
      }
      #bbAcc .ac-tab-btn.active .ac-ach-inline-count{color:#ffe46b}
      #bbAcc .ac-tab-btn.active .ac-ach-inline-count .bb-ic{filter:drop-shadow(0 0 4px rgba(255,215,0,.45))}

      /* ── Карточки и строки ── */
      #bbAcc .ac-cards{
        display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start;
      }
      #bbAcc .ac-card{
        display:flex;flex-direction:column;gap:9px;padding:15px 18px;min-width:0;box-sizing:border-box;
        background:linear-gradient(180deg,rgba(10,19,38,.92),rgba(5,10,22,.96));
        border:2px solid transparent;
        border-image-source:url('assets/ui-card-frame.webp?v=1.0.4');
        border-image-slice:48;
        border-image-width:12px;
        border-image-repeat:stretch;
        border-radius:0;
        box-shadow:none;
        clip-path:polygon(5px 0,calc(100% - 5px) 0,100% 5px,100% calc(100% - 5px),calc(100% - 5px) 100%,5px 100%,0 calc(100% - 5px),0 5px);
        color:#b8d6ee;font-family:var(--bbFontMono);font-size:calc(12px * var(--bbFix, 1));
        line-height:1.5;
      }
      #bbAcc .ac-cloud-title{
        display:inline-flex;align-items:center;gap:7px;margin-bottom:2px;
        font-family:var(--bbFontDisplay);font-size:calc(9.5px * var(--bbFix, 1));
        letter-spacing:.12em;color:#0ff;text-shadow:0 0 10px rgba(0,229,255,.4);
      }
      #bbAcc .ac-line{
        display:flex;justify-content:space-between;align-items:center;gap:12px;
        font-size:calc(12px * var(--bbFix, 1));color:#98bad6;
      }
      #bbAcc .ac-line-label{
        display:inline-flex;align-items:center;gap:7px;min-width:0;
      }
      #bbAcc .ac-line-label .bb-ic,#bbAcc .ac-line-label svg{flex-shrink:0}
      #bbAcc .ac-line strong,#bbAcc .ac-line b{
        color:#e8f5ff;text-align:right;word-break:break-word;font-weight:600;
      }
      #bbAcc .ac-val-with-icon{
        display:inline-flex;align-items:center;justify-content:flex-end;gap:5px;
      }
      #bbAcc .ac-line.good strong,#bbAcc .ac-line.good b{color:#0f8}
      #bbAcc .ac-line.warn strong,#bbAcc .ac-line.warn b{color:#ffd479}
      #bbAcc .ac-dim{color:#7da0bd;font-size:calc(11px * var(--bbFix, 1))}
      #bbAcc .ac-who-val{display:inline-flex;align-items:center;justify-content:flex-end;gap:7px}
      #bbAcc .ac-edit-btn{
        display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;
        cursor:pointer;color:#0ff;border-radius:6px;
        background:rgba(0,229,255,.08);border:1px solid rgba(0,229,255,.42);
        transition:background .16s,border-color .16s,transform .14s;
      }
      #bbAcc .ac-edit-btn:hover{background:rgba(0,229,255,.22);border-color:#0ff;transform:scale(1.06)}

      #bbAcc .ac-field input,#bbAcc .ac-nick input{
        width:100%;box-sizing:border-box;padding:10px 12px;
        background:#030a16;border:1px solid rgba(0,229,255,.38);border-radius:7px;
        color:#e8f5ff;font-family:var(--bbFontMono);font-size:calc(13px * var(--bbFix, 1));
        transition:border-color .16s,box-shadow .16s;
      }
      #bbAcc .ac-field input:focus,#bbAcc .ac-nick input:focus{
        outline:none;border-color:#0ff;box-shadow:0 0 14px rgba(0,229,255,.28);
      }
      #bbAcc .ac-nick{
        display:none;flex-wrap:wrap;align-items:center;gap:7px;margin-top:4px;padding-top:10px;
        border-top:1px solid rgba(0,229,255,.2);
      }
      #bbAcc .ac-nick input{flex:1 1 150px;min-width:120px;padding:7px 10px;font-size:calc(12px * var(--bbFix, 1))}
      #bbAcc .ac-part{
        display:flex;flex-direction:column;gap:7px;margin-top:8px;padding-top:12px;
        border-top:1px solid rgba(0,229,255,.2);
      }

      /* ── Сообщения, тогглы, подтверждение ── */
      #bbAcc .ac-msg{
        padding:8px 12px;border-radius:7px;margin-bottom:10px;
        font-family:var(--bbFontMono);font-size:calc(11.5px * var(--bbFix, 1));line-height:1.45;
        color:#e8f5ff;background:rgba(10,19,38,.88);border:1px solid rgba(0,229,255,.28);
      }
      #bbAcc .ac-msg:empty{display:none}
      #bbAcc .ac-msg.err{color:#ffb4c4;background:rgba(68,14,26,.78);border-color:rgba(255,85,112,.55)}
      #bbAcc .ac-msg.ok{color:#8fffc4;background:rgba(8,42,28,.82);border-color:rgba(0,255,136,.52)}
      #bbAcc .ac-msg.warn{color:#ffe094;background:rgba(58,40,8,.78);border-color:rgba(255,204,80,.48)}

      #bbAcc .ac-toggle{
        display:inline-flex;align-items:center;gap:8px;margin-top:4px;
        font-size:calc(11.5px * var(--bbFix, 1));color:#b8d6ee;cursor:pointer;user-select:none;
      }
      #bbAcc .ac-toggle input{width:16px;height:16px;accent-color:#0ff;cursor:pointer}
      #bbAcc .ac-hint{
        flex-basis:100%;font-size:calc(11px * var(--bbFix, 1));color:#82a6c4;line-height:1.45;
      }
      #bbAcc .ac-hint:empty{display:none}
      #bbAcc .ac-hint.err{color:#ff8ea2}
      #bbAcc .ac-hint.ok{color:#0f8}
      #bbAcc .ac-portal-link{
        display:inline-flex;align-items:center;gap:6px;padding:0;border:none;background:transparent;
        color:#7be8ff;font-family:var(--bbFontMono);font-size:calc(11.5px * var(--bbFix, 1));
        text-decoration:underline;cursor:pointer;text-align:left;
      }
      #bbAcc .ac-portal-link:hover{color:#fff}

      #bbAcc .ac-confirm-box{
        margin-top:6px;padding:10px 12px;border-radius:8px;
        background:rgba(58,38,8,.72);border:1px solid rgba(255,196,64,.55);
      }
      #bbAcc .ac-confirm-box p{
        margin:0 0 8px;color:#ffe094;font-size:calc(11.5px * var(--bbFix, 1));line-height:1.45;
      }

      /* ── Кнопки и футер ── */
      #bbAcc .ac-row{
        display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:6px;
      }
      #bbAcc .ac-row.compact{margin-top:6px}
      #bbAcc .ac-row.footer{
        flex-shrink:0;justify-content:flex-end;margin-top:14px;padding-top:12px;
        border-top:1px solid rgba(0,229,255,.2);
      }
      #bbAcc .ac-btn{
        display:inline-flex;align-items:center;justify-content:center;gap:7px;
        min-height:36px;padding:9px 16px;border-radius:6px;cursor:pointer;box-sizing:border-box;
        font-family:var(--bbFontDisplay);font-size:calc(9px * var(--bbFix, 1));
        letter-spacing:.08em;text-transform:uppercase;color:#e4f4ff;text-decoration:none;
        background:url('assets/ui-btn-secondary.webp?v=1.0.4') center / 100% 100% no-repeat transparent;
        border:none;filter:drop-shadow(0 4px 10px rgba(0,0,0,.45));
        transition:filter .15s,transform .15s,color .15s;
      }
      #bbAcc .ac-btn:hover:not(:disabled){
        color:#fff;filter:brightness(1.22) drop-shadow(0 6px 14px rgba(0,220,255,.28));transform:translateY(-1px);
      }
      #bbAcc .ac-btn:active:not(:disabled){transform:translateY(0) scale(.97)}
      #bbAcc .ac-btn:disabled{opacity:.48;cursor:wait}
      #bbAcc .ac-btn.ac-mini{min-height:32px;padding:7px 12px;font-size:calc(8.5px * var(--bbFix, 1))}
      #bbAcc .ac-btn.primary{
        background:linear-gradient(180deg,rgba(0,224,255,.32),rgba(0,118,176,.26));
        border:1px solid #0ff;color:#eaffff;font-weight:800;
        text-shadow:0 0 10px rgba(0,229,255,.55);
        box-shadow:0 0 14px rgba(0,224,255,.24),inset 0 1px 0 rgba(255,255,255,.22);
      }
      #bbAcc .ac-btn.primary .bb-ic,#bbAcc .ac-btn.primary svg{
        filter:drop-shadow(0 0 4px rgba(0,229,255,.55));
      }
      #bbAcc .ac-btn.primary:hover:not(:disabled){
        color:#ffffff;filter:brightness(1.18);
        box-shadow:0 0 20px rgba(0,229,255,.42),inset 0 1px 0 rgba(255,255,255,.28);
      }
      #bbAcc .ac-btn.ac-buy{
        background:linear-gradient(180deg,rgba(12,56,40,.94),rgba(6,30,24,.96));
        border:1px solid rgba(0,255,136,.58);color:#0f8;
      }
      #bbAcc .ac-btn.ac-buy:hover:not(:disabled){
        color:#b8ffdb;filter:brightness(1.16) drop-shadow(0 0 14px rgba(0,255,136,.32));
      }
      #bbAcc .ac-btn.danger{
        color:#ffb4c4;filter:drop-shadow(0 4px 10px rgba(255,60,90,.28));
      }
      #bbAcc .ac-btn.danger:hover:not(:disabled){
        color:#fff;filter:brightness(1.2) drop-shadow(0 6px 16px rgba(255,68,108,.45));
      }

      /* ── Вкладка Достижения (переиспользует стили achievements.js) ── */
      #bbAcc .ac-ach-panel{display:flex;flex-direction:column;gap:8px;min-height:0}
      #bbAcc .bb-ach-grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
      #bbAcc .bb-ach-empty{
        padding:24px;text-align:center;color:#7da0bd;
        border:1px dashed rgba(0,229,255,.25);border-radius:8px;
      }

      /* ── Адаптивность диалога ── */
      @media (max-width:760px){
        #bbAcc{padding:10px}
        #bbAcc .ac-dialog{width:96vw;max-height:94vh;padding:18px 20px;border-image-width:14px}
        #bbAcc .ac-cards{grid-template-columns:1fr}
        #bbAcc .ac-head-badge{width:42px;height:42px}
        #bbAcc .ac-head-text h2{font-size:calc(13px * var(--bbFix, 1));letter-spacing:1.5px}
        #bbAcc .ac-sub{font-size:calc(11px * var(--bbFix, 1))}
        #bbAcc .ac-tabs{gap:6px;margin-bottom:10px;padding-bottom:8px}
        #bbAcc .ac-tab-btn{padding:8px 8px;font-size:calc(8.5px * var(--bbFix, 1));gap:5px}
        #bbAcc .ac-row.footer{justify-content:center;margin-top:10px;padding-top:8px}
        #bbAcc .bb-ach-grid{grid-template-columns:1fr}
      }
      @media (max-height:500px) and (orientation:landscape){
        #bbAcc{padding:8px}
        #bbAcc .ac-dialog{max-height:95vh;padding:16px 20px;border-image-width:12px}
        #bbAcc .ac-head{margin-bottom:8px;gap:10px}
        #bbAcc .ac-head-badge{width:36px;height:36px}
        #bbAcc .ac-sub{font-size:calc(10.5px * var(--bbFix, 1));line-height:1.3}
        #bbAcc .ac-tabs{margin-bottom:8px;padding-bottom:6px}
        #bbAcc .ac-tab-btn{padding:6px 10px;font-size:calc(8.5px * var(--bbFix, 1))}
        #bbAcc .ac-row.footer{margin-top:8px;padding-top:6px}
      }

      /* ── Кнопка аккаунта в углу меню: вертикальная раскладка Hearthhold +
            оригинальная рамка ui-card-frame.webp и цвета Byte Blaster ── */
      #bbAccBtn.menu-acc-btn{
        position:fixed;
        top:calc(18px + env(safe-area-inset-top, 0px));
        left:calc(20px + env(safe-area-inset-left, 0px));
        z-index:55;display:none;
        flex-direction:column;justify-content:center;align-items:center;gap:5px;
        min-width:96px;max-width:152px;padding:11px 16px;
        border:2px solid transparent;
        border-image-source:url('assets/ui-card-frame.webp?v=1.0.4');
        border-image-slice:48;
        border-image-width:14px;
        border-image-repeat:stretch;
        border-radius:0;
        background:linear-gradient(180deg,rgba(10,19,38,0.92),rgba(5,10,22,0.96));
        clip-path:polygon(6px 0,calc(100% - 6px) 0,100% 6px,100% calc(100% - 6px),calc(100% - 6px) 100%,6px 100%,0 calc(100% - 6px),0 6px);
        color:#e8f5ff;font:inherit;cursor:pointer;
        box-shadow:none;
        transition:filter .16s cubic-bezier(.16,1,.3,1),transform .16s cubic-bezier(.16,1,.3,1),opacity .3s;
        animation:.34s cubic-bezier(.22,1,.36,1) bbAccSlideInLeft;box-sizing:border-box;
      }
      #bbAccBtn.menu-acc-btn:hover{
        color:#fff;filter:brightness(1.22);transform:translateY(-2px);
      }
      #bbAccBtn.menu-acc-btn:active{transform:translateY(0) scale(.97)}
      #bbAccBtn .abIcon{
        justify-content:center;align-items:center;width:30px;height:30px;
        display:inline-flex;color:#0ff;flex-shrink:0;
      }
      #bbAccBtn .abIcon .bb-ic,#bbAccBtn .abIcon svg{width:28px;height:28px;display:block}
      #bbAccBtn .abAva,#bbAccBtn .abAvaCv{
        display:none;width:32px;height:32px;flex-shrink:0;object-fit:cover;
        background:#0a1326;border:1px solid rgba(0,229,255,0.62);border-radius:7px;image-rendering:auto;
      }
      #bbAccBtn .abText{
        font-family:var(--bbFontDisplay);font-size:10px;font-weight:700;line-height:1.25;
        letter-spacing:.08em;text-transform:uppercase;color:inherit;max-width:116px;
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:none;
      }
      #bbAccBtn .abAchCount{
        font-family:var(--bbFontDisplay);font-size:9px;font-weight:700;line-height:1.1;
        letter-spacing:.04em;color:#ffd700;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;
        font-variant-numeric:tabular-nums;
      }
      #bbAccBtn .abAchCount .bb-ic,#bbAccBtn .abAchCount svg{width:11px;height:11px;flex-shrink:0;display:block}
      #bbAccBtn.menu-acc-btn.owned{
        color:#0f8;
        background:linear-gradient(180deg,rgba(8,36,28,0.92),rgba(4,18,16,0.95));
        box-shadow:inset 0 0 18px rgba(0,255,136,0.12);
      }
      #bbAccBtn.menu-acc-btn.owned .abIcon{color:#0f8}
      #bbAccBtn.menu-acc-btn.owned .abAva,#bbAccBtn.menu-acc-btn.owned .abAvaCv{border-color:rgba(0,255,136,0.72)}
      #bbAccBtn.menu-acc-btn.owned:hover{
        color:#8fffc4;filter:brightness(1.18);
      }
      @media (prefers-reduced-motion: reduce){
        #bbAcc,#bbAcc .ac-dialog,#bbAcc .ac-body,#bbAccBtn.menu-acc-btn{
          animation:none !important;transition:none !important;
        }
      }
      @media (max-width:640px){
        #bbAccBtn.menu-acc-btn{
          top:calc(10px + env(safe-area-inset-top, 0px));
          left:calc(10px + env(safe-area-inset-left, 0px));
          border-radius:0;border-image-width:8px;
          clip-path:polygon(3.5px 0,calc(100% - 3.5px) 0,100% 3.5px,100% calc(100% - 3.5px),calc(100% - 3.5px) 100%,3.5px 100%,0 calc(100% - 3.5px),0 3.5px);
          gap:3px;min-width:72px;max-width:112px;padding:8px 11px;
        }
        #bbAccBtn .abIcon,#bbAccBtn .abAva,#bbAccBtn .abAvaCv{width:22px;height:22px}
        #bbAccBtn .abIcon .bb-ic,#bbAccBtn .abIcon svg{width:22px;height:22px}
        #bbAccBtn .abText{max-width:88px;font-size:8.5px}
        #bbAccBtn .abAchCount{font-size:8px}
      }
      @media (max-height:540px) and (orientation:landscape){
        #bbAccBtn.menu-acc-btn{
          top:max(8px,env(safe-area-inset-top, 0px));
          left:max(10px,env(safe-area-inset-left, 0px));
          border-radius:0;border-image-width:8px;
          clip-path:polygon(3.5px 0,calc(100% - 3.5px) 0,100% 3.5px,100% calc(100% - 3.5px),calc(100% - 3.5px) 100%,3.5px 100%,0 calc(100% - 3.5px),0 3.5px);
          gap:2px;min-width:68px;max-width:108px;padding:6px 10px;
        }
        #bbAccBtn .abIcon,#bbAccBtn .abAva,#bbAccBtn .abAvaCv{width:20px;height:20px}
        #bbAccBtn .abIcon .bb-ic,#bbAccBtn .abIcon svg{width:20px;height:20px}
        #bbAccBtn .abText{max-width:84px;font-size:8px}
        #bbAccBtn .abAchCount{font-size:7.5px}
      }
    `,document.head.appendChild(css)}function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}function build(){ensureStyles(),ov=document.createElement("div"),ov.id="bbAcc",ov.setAttribute("role","dialog"),ov.setAttribute("aria-modal","true"),ov.setAttribute("data-testid","account-dialog"),ov.innerHTML='<div class="ac-dialog" id="acDialog"><div class="ac-head"><div class="ac-head-badge" aria-hidden="true"><img class="ac-head-avatar" id="acHeadAva" alt="" referrerpolicy="no-referrer"><canvas class="ac-head-cv" id="acHeadCv" width="64" height="64"></canvas><span class="ac-head-ic" id="acHeadIc">'+ic("user",28)+'</span></div><div class="ac-head-text"><div class="ac-head-title-row"><h2 id="acTitle"></h2><span class="ac-mode-label" id="acModeBadge"></span></div><p class="ac-sub" id="acSub"></p></div><button type="button" class="ac-head-close" id="acHeadClose" aria-label="Close">'+ic("close",16)+'</button></div><div class="ac-tabs" role="tablist"><button type="button" role="tab" id="acTabProfile" data-testid="account-tab-profile" class="ac-tab-btn">'+ic("user",16)+'<span id="acTabProfileTxt"></span></button><button type="button" role="tab" id="acTabAch" data-testid="account-tab-achievements" class="ac-tab-btn">'+ic("star",16)+'<span id="acTabAchTxt"></span><span class="ac-ach-inline-count" id="acTabAchCount">'+ic("trophy",13,"#ffd700")+'<span id="acTabAchVal">0/100</span></span></button></div><div class="ac-body" id="acBody"><div class="ac-msg warn" id="acStaleBanner" role="status" style="display:none"></div><div id="acProfilePane"><div class="ac-msg" id="acMsg" role="status"></div><div class="ac-cards" id="acCards"><div class="ac-card" id="acCard"><div id="acFields"></div><div class="ac-nick" id="acNickEdit"><input type="text" id="acNickInput" maxlength="20" autocomplete="off"><button type="button" class="ac-btn ac-mini primary" id="acNickSave"></button><button type="button" class="ac-btn ac-mini" id="acNickCancel"></button><div class="ac-hint" id="acNickHint"></div></div></div><div class="ac-card ac-cloud" id="acProgress"><div id="acCloud"><div class="ac-cloud-title" id="acCloudTitle"></div><div class="ac-line ac-dim" id="acCloudWhen"></div><div class="ac-row compact"><button type="button" class="ac-btn ac-mini primary" id="acCloudSave"></button><button type="button" class="ac-btn ac-mini" id="acCloudLoad"></button></div><div class="ac-confirm-box" id="acCloudConfirm" role="region" aria-live="polite" style="display:none"><p id="acCloudConfirmTxt"></p><div class="ac-row compact"><button type="button" class="ac-btn ac-mini primary" id="acCloudConfirmYes"></button><button type="button" class="ac-btn ac-mini" id="acCloudConfirmNo"></button></div></div><label class="ac-toggle"><input type="checkbox" id="acCloudAuto"><span id="acCloudAutoText"></span></label><div class="ac-hint" id="acCloudMsg"></div></div><div id="acStats" class="ac-part"><div class="ac-cloud-title" id="acStatsTitle"></div><div class="ac-line ac-dim" id="acStatsWhat"></div><div class="ac-row compact"><button type="button" class="ac-btn ac-mini" id="acStatsPublish"></button></div><label class="ac-toggle"><input type="checkbox" id="acStatsAuto"><span id="acStatsAutoText"></span></label><div class="ac-hint" id="acStatsMsg"></div></div></div></div></div><div id="acGuestPane" style="display:none"><div class="ac-cards guest-cards"><div class="ac-card" id="acGuestStats" data-testid="guest-profile-stats"></div><div class="ac-card ac-guest-form" id="acLoginBox"><div class="ac-cloud-title" id="acSignInTitle"></div><div class="ac-field"><input type="text" id="acEmail" autocomplete="username" placeholder="email"></div><div class="ac-field"><input type="password" id="acPass" autocomplete="current-password" placeholder="password"></div><div class="ac-msg" id="acGuestMsg" role="status"></div><div class="ac-row"><button type="button" class="ac-btn primary" id="acLoginBtn"></button><button type="button" class="ac-btn ac-buy" id="acGuestBuyBtn"></button></div><div class="ac-hint"><button type="button" class="ac-portal-link" id="acPortalRegLink"></button></div></div></div></div><div class="ac-ach-panel" id="acAchPane" data-testid="achievements-panel" style="display:none"><div id="acAchFilters"></div><div id="acAchList"></div></div></div><div class="ac-row footer" id="acFooter"><button type="button" class="ac-btn ac-buy" id="acBuyBtn" style="display:none"></button><button type="button" class="ac-btn" id="acStatsBtn" style="display:none"></button><button type="button" class="ac-btn" id="acSiteBtn" style="display:none"></button><button type="button" class="ac-btn" id="acRefreshBtn" style="display:none"></button><button type="button" class="ac-btn danger" id="acLogoutBtn" style="display:none"></button><button type="button" class="ac-btn primary" id="acCloseBtn"></button></div></div>',document.body.appendChild(ov),ov.querySelector("#acTabProfile").onclick=()=>switchTab("profile"),ov.querySelector("#acTabAch").onclick=()=>switchTab("achievements"),ov.querySelector("#acHeadClose").onclick=close,ov.querySelector("#acCloseBtn").onclick=close,ov.addEventListener("click",e=>{e.target===ov&&close()}),ov.querySelector("#acLoginBtn").onclick=doLogin,ov.querySelector("#acBuyBtn").onclick=openStore,ov.querySelector("#acGuestBuyBtn").onclick=openStore,ov.querySelector("#acLogoutBtn").onclick=doLogout,ov.querySelector("#acPortalRegLink").onclick=()=>{openUrl("https://pixset-studio.github.io/account/")},ov.querySelector("#acSiteBtn").onclick=()=>{openUrl("https://pixset-studio.github.io/byte-blaster/account/")},ov.querySelector("#acStatsBtn").onclick=()=>{close(),window.Profile&&typeof window.Profile.show=="function"&&window.Profile.show()},ov.querySelector("#acNickSave").onclick=saveNick,ov.querySelector("#acNickCancel").onclick=()=>{ov.querySelector("#acNickEdit").style.display="none",nickHint("")},ov.querySelector("#acNickInput").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),saveNick()),e.key==="Escape"&&(e.stopPropagation(),ov.querySelector("#acNickEdit").style.display="none")}),ov.querySelector("#acCloudSave").onclick=cloudSave,ov.querySelector("#acCloudLoad").onclick=()=>{confirmCloudLoad=!confirmCloudLoad,ov.querySelector("#acCloudConfirm").style.display=confirmCloudLoad?"block":"none"},ov.querySelector("#acCloudConfirmYes").onclick=cloudLoadConfirmed,ov.querySelector("#acCloudConfirmNo").onclick=()=>{confirmCloudLoad=!1,ov.querySelector("#acCloudConfirm").style.display="none"},ov.querySelector("#acCloudAuto").onchange=e=>{window.CloudSave&&window.CloudSave.setAuto(e.target.checked),cloudMsg(e.target.checked?T("cloudAutoOn"):T("cloudAutoOff"),"ok")},ov.querySelector("#acStatsPublish").onclick=publishStats,ov.querySelector("#acStatsAuto").onchange=e=>{try{localStorage.setItem(STATS_AUTO_KEY,e.target.checked?"1":"0")}catch{}statsMsg(e.target.checked?T("statsAutoOn"):T("statsAutoOff"),"ok")},ov.querySelector("#acRefreshBtn").onclick=async()=>{const btn=ov.querySelector("#acRefreshBtn");btn.disabled=!0,msg(T("accChecking"));try{await window.License.refresh(),window.License.hasGame("byte-blaster")?(msg(T("accFullUnlocked"),"ok"),setTimeout(()=>location.reload(),1200)):(msg(T("accNoLicense"),"err"),render())}catch{msg(T("accOffline"),"err")}finally{btn.disabled=!1}},ov.querySelector("#acEmail").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),doLogin())}),ov.querySelector("#acPass").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),doLogin())});const headAva=ov.querySelector("#acHeadAva");headAva&&headAva.addEventListener("error",()=>{_ovFailedSrc=headAva.getAttribute("src")||null,renderHeaderAvatar(isLoggedInState())}),["keydown","keyup","keypress"].forEach(type=>{ov.addEventListener(type,e=>{if(type==="keydown"&&e.key==="Escape"){e.preventDefault(),e.stopPropagation(),close();return}e.stopPropagation()},!0)})}function isLoggedInState(){return!!(window.License&&window.License.loggedIn&&window.License.loggedIn())}function msg(text,kind){if(!ov)return;[ov.querySelector("#acMsg"),ov.querySelector("#acGuestMsg")].forEach(el=>{el&&(el.textContent=text||"",el.className="ac-msg"+(kind?" "+kind:""))})}function openUrl(url){if(!(!url||!/^https?:\/\//i.test(String(url)))){if(window.BBBrowser){window.BBBrowser.open(url);return}window.SFX&&window.SFX.menu&&window.SFX.menu();try{if(window.electronAPI&&typeof window.electronAPI.openExternal=="function"){window.electronAPI.openExternal(url);return}}catch{}try{window.open(url,"_blank","noopener,noreferrer")}catch{}}}function openStore(){openUrl(window.License&&window.License.storeUrl||window.BB_STORE_URL||"https://pixset-studio.github.io/store/")}function switchTab(tab){const next=tab==="achievements"?"achievements":"profile";if(activeTab===next&&ov&&ov.style.display==="flex")return;activeTab=next,confirmCloudLoad=!1,window.SFX&&window.SFX.menu&&window.SFX.menu(),render();const body=ov&&ov.querySelector("#acBody");body&&(body.scrollTop=0)}async function doLogin(){const email=ov.querySelector("#acEmail").value.trim(),pass=ov.querySelector("#acPass").value;if(!email||!pass){msg(T("accNeedFields"),"err");return}const btn=ov.querySelector("#acLoginBtn");btn.disabled=!0,msg(T("accChecking"));try{await window.License.login(email,pass),ov.querySelector("#acPass").value="",window.License.hasGame("byte-blaster")?(msg(T("accFullUnlocked"),"ok"),setTimeout(()=>location.reload(),1400)):(msg(T("accNoLicense"),"err"),render())}catch(err){const m=String(err&&err.message||"").toLowerCase();m.indexOf("invalid")!==-1||m.indexOf("credentials")!==-1?msg(T("accBadLogin"),"err"):m.indexOf("email not confirmed")!==-1?msg(T("accNotConfirmed"),"err"):m.indexOf("failed to fetch")!==-1?msg(T("accOffline"),"err"):m.indexOf("server_unavailable")!==-1||m.indexOf("entitlements_")!==-1?msg(T("accRightsFailed"),"err"):msg(T("accError"),"err"),render()}finally{btn.disabled=!1}}function doLogout(){window.License&&window.License.logout(),msg(T("accLoggedOut"),"ok"),setTimeout(()=>location.reload(),1200)}function renderHeaderAvatar(inAcc){if(!ov)return;const L=window.License,P=window.Profile,avaImg=ov.querySelector("#acHeadAva"),avaCv=ov.querySelector("#acHeadCv"),headIc=ov.querySelector("#acHeadIc"),accUrl=inAcc&&L&&typeof L.accountAvatar=="function"?L.accountAvatar():null;let mode="icon";if(avaImg&&inAcc&&accUrl&&accUrl!==_ovFailedSrc)avaImg.getAttribute("src")!==accUrl&&(avaImg.src=accUrl),mode="img";else if(avaCv&&inAcc&&P&&typeof P.paintAvatar=="function"&&typeof P.avatar=="function"){const id=P.avatar();if(id)if(avaCv.dataset.drawn!==id)try{P.paintAvatar(avaCv,id),avaCv.dataset.drawn=id,mode="canvas"}catch{mode="icon"}else mode="canvas"}avaImg&&(avaImg.style.display=mode==="img"?"block":"none"),avaCv&&(avaCv.style.display=mode==="canvas"?"block":"none"),headIc&&(headIc.style.display=mode==="icon"?"inline-flex":"none")}function render(){if(!ov)return;const L=window.License,owns=!!(L&&L.hasGame&&L.hasGame("byte-blaster")),inAcc=isLoggedInState(),nick=inAcc&&L.nickname?L.nickname():"",mail=inAcc&&L.email?L.email():"",tempLic=owns&&licenceEndsAt(),cnt=achCounts(),achPct=cnt.total>0?Math.min(100,Math.round(cnt.unlocked/cnt.total*100)):0,dialog=ov.querySelector("#acDialog");dialog.classList.toggle("signed-in",inAcc),dialog.classList.toggle("guest",!inAcc),dialog.classList.toggle("owned",owns),dialog.dataset.tab=activeTab,renderHeaderAvatar(inAcc),ov.querySelector("#acTitle").textContent=inAcc?TR("accPlayerTitle","ПРОФИЛЬ ИГРОКА","PLAYER PROFILE"):TR("accGuestTitle","ПРОФИЛЬ ГОСТЯ","GUEST PROFILE");const badge=ov.querySelector("#acModeBadge");badge.className="ac-mode-label "+(inAcc?"signed":"guest"),badge.innerHTML=ic(inAcc?"check":"user",12,inAcc?"#0f8":"#ffd479")+"<span>"+esc(inAcc?nick||mail||"Pixset Studio":TR("accGuestBadge","Гость","Guest"))+"</span>",ov.querySelector("#acSub").textContent=tempLic?T("accSubTemp"):owns?T("accSubOwned"):inAcc?T("accSubNoLicense"):TR("accSubGuestProfile","Достижения и статистика сохраняются на этом устройстве даже без входа. Войдите в Pixset Studio для облачной синхронизации.","Achievements and stats are saved on this device even without signing in. Sign in to Pixset Studio for cloud sync."),ov.querySelector("#acHeadClose").setAttribute("aria-label",T("accClose"));const tabProf=ov.querySelector("#acTabProfile"),tabAch=ov.querySelector("#acTabAch");ov.querySelector("#acTabProfileTxt").textContent=TR("accTabProfile","Профиль","Profile"),ov.querySelector("#acTabAchTxt").textContent=TR("accTabAchievements","Достижения","Achievements"),ov.querySelector("#acTabAchVal").textContent=cnt.unlocked+"/"+cnt.total,tabProf.classList.toggle("active",activeTab==="profile"),tabProf.setAttribute("aria-selected",activeTab==="profile"?"true":"false"),tabAch.classList.toggle("active",activeTab==="achievements"),tabAch.setAttribute("aria-selected",activeTab==="achievements"?"true":"false");const staleEl=ov.querySelector("#acStaleBanner");inAcc&&L.stale&&L.stale()?(staleEl.style.display="block",staleEl.textContent=T("accStale")):staleEl.style.display="none";const profPane=ov.querySelector("#acProfilePane"),guestPane=ov.querySelector("#acGuestPane"),achPane=ov.querySelector("#acAchPane");profPane.style.display=activeTab==="profile"&&inAcc?"block":"none",guestPane.style.display=activeTab==="profile"&&!inAcc?"block":"none",achPane.style.display=activeTab==="achievements"?"flex":"none",ov.querySelector("#acBuyBtn").innerHTML=ab("star",T("accBuy"),13),ov.querySelector("#acStatsBtn").innerHTML=ab("user",T("profileBtn"),13),ov.querySelector("#acSiteBtn").innerHTML=ab("globe",T("accManage"),13),ov.querySelector("#acRefreshBtn").innerHTML=ab("refresh",T("accRecheck"),13),ov.querySelector("#acLogoutBtn").innerHTML=ab("exit",T("accLogout"),13),ov.querySelector("#acCloseBtn").innerHTML=ab("back",T("accClose"),13);const showProfFooter=activeTab==="profile"&&inAcc;if(ov.querySelector("#acBuyBtn").style.display=showProfFooter&&!owns?"":"none",ov.querySelector("#acLogoutBtn").style.display=showProfFooter?"":"none",ov.querySelector("#acSiteBtn").style.display=showProfFooter?"":"none",ov.querySelector("#acStatsBtn").style.display=showProfFooter&&window.Profile&&typeof window.Profile.show=="function"?"":"none",ov.querySelector("#acRefreshBtn").style.display=showProfFooter&&!owns?"":"none",activeTab==="achievements")renderAchievementsTab(inAcc,cnt,achPct);else if(inAcc){renderCard(inAcc,owns,cnt,achPct),renderCloud(inAcc),renderStats(inAcc);const cloudOn=ov.querySelector("#acCloud").style.display!=="none",statsOn=ov.querySelector("#acStats").style.display!=="none";ov.querySelector("#acProgress").style.display=cloudOn||statsOn?"flex":"none"}else renderGuestPane(cnt,achPct);updateCornerButton()}function renderGuestPane(cnt,achPct){const L=window.License,snap=safeSnapshot(),platform=L&&L.platformLabel?L.platformLabel():"Web",guestRows=[{icon:"user",label:TR("accGuestModeLabel","Режим профиля","Profile mode"),value:TR("accGuestBadge","Гость","Guest")},{icon:"trophy",label:TR("accTabAchievements","Достижения","Achievements"),value:cnt.unlocked+" / "+cnt.total+" ("+achPct+"%)",kind:"good",valIcon:"star"}];snap&&(guestRows.push({icon:"map",label:T("profileLevels"),value:snap.done+" / "+snap.total}),typeof snap.percent=="number"&&guestRows.push({icon:"target",label:T("profileCompletion"),value:snap.percent+"%"})),guestRows.push({icon:"gear",label:T("accDevice"),value:platform});const statsCard=ov.querySelector("#acGuestStats");statsCard.innerHTML='<div class="ac-cloud-title">'+ic("trophy",14,"#ffd700")+"<span>"+esc(TR("accGuestStatsTitle","ЛОКАЛЬНЫЙ ПРОГРЕСС ГОСТЯ","LOCAL GUEST PROGRESS"))+"</span></div>"+guestRows.map(r=>'<div class="ac-line'+(r.kind?" "+r.kind:"")+'"><span class="ac-line-label">'+ic(r.icon,14,"#58c4ff")+"<span>"+esc(r.label)+'</span></span><strong class="ac-val-with-icon">'+(r.valIcon?ic(r.valIcon,13,"#ffd700"):"")+"<span>"+esc(r.value)+"</span></strong></div>").join("")+'<div class="ac-row compact"><button type="button" class="ac-btn ac-mini" id="acGuestOpenAch" data-testid="guest-open-achievements-btn">'+ic("star",13,"#ffd700")+"<span>"+esc(TR("accTabAchievements","Достижения","Achievements"))+'</span><span style="color:#ffd700;font-family:var(--bbFontMono)">'+cnt.unlocked+"/"+cnt.total+"</span></button></div>";const openAchBtn=statsCard.querySelector("#acGuestOpenAch");openAchBtn&&(openAchBtn.onclick=()=>switchTab("achievements")),ov.querySelector("#acSignInTitle").innerHTML=ic("user",14,"#0ff")+"<span>"+esc(TR("accSignInCardTitle","ВХОД В PIXSET STUDIO","SIGN IN TO PIXSET STUDIO"))+"</span>",ov.querySelector("#acEmail").placeholder=T("accLoginPh"),ov.querySelector("#acPass").placeholder=TR("accPassPh","пароль","password"),ov.querySelector("#acLoginBtn").innerHTML=ab("play",T("accLogin"),13),ov.querySelector("#acGuestBuyBtn").innerHTML=ab("star",T("accBuy"),13),ov.querySelector("#acPortalRegLink").innerHTML=ic("link",13,"#7be8ff")+"<span>"+esc(TR("accPortalHint","Регистрация или сброс пароля в кабинете студии","Register or reset password in studio portal"))+"</span>"}function renderAchievementsTab(inAcc,cnt,achPct){const filterHost=ov.querySelector("#acAchFilters"),listHost=ov.querySelector("#acAchList"),A=window.Achievements;if(!A||typeof A.getAll!="function"){filterHost.innerHTML="",listHost.innerHTML='<div class="bb-ach-empty">'+esc(TR("achUnavailable","Список достижений недоступен.","Achievements list is unavailable."))+"</div>";return}const all=A.getAll(),unlArr=typeof A.getUnlocked=="function"?A.getUnlocked():[],set=new Set(Array.isArray(unlArr)?unlArr:[]),note=inAcc?TR("achSyncedNote","Синхронизируется с локальными сохранениями и облаком Pixset Studio.","Synced with your local saves and Pixset Studio cloud."):TR("achGuestNote","Прогресс достижений засчитывается и в профиле гостя.","Achievement progress is tracked in guest mode as well.");if(typeof A.buildFilterBarHtml=="function"&&(filterHost.innerHTML=A.buildFilterBarHtml(achFilter,set,{note,remoteData:!1}),typeof A.bindFilterBar=="function"&&A.bindFilterBar(filterHost,achFilter,()=>{window.SFX&&window.SFX.menu&&window.SFX.menu(),renderAchievementsTab(inAcc,achCounts(),achPct)})),typeof A.buildCardsHtml=="function"){const items=typeof A.filterList=="function"?A.filterList(all,achFilter,set):all;listHost.innerHTML=A.buildCardsHtml(items,set)}}function licenceEndsAt(){const L=window.License,lic=L&&L.licence?L.licence("byte-blaster"):null;return lic&&lic.valid_until||null}function fmtDate(value){if(!value)return"";const d=new Date(typeof value=="number"?value*1e3:value);if(isNaN(d.getTime()))return"";try{return d.toLocaleDateString(window.currentLang||void 0,{year:"numeric",month:"long",day:"numeric"})}catch{return d.toISOString().slice(0,10)}}function renderCard(inAcc,owns,cnt,achPct){const card=ov.querySelector("#acCard");if(card.style.display=inAcc?"flex":"none",!inAcc)return;const L=window.License,nick=L.nickname(),mail=L.email(),problem=L.problem&&L.problem(),lic=L.licence?L.licence("byte-blaster"):null,devices=L.deviceCount?L.deviceCount():null,rows=[],add=(icon,label,value,kind,isWho)=>{value==null||value===""||rows.push({icon,label,value,kind,isWho})};if(add("user",T("accWho"),nick||mail||"—","",!0),nick&&mail&&add("link",T("accMail"),mail),add("crown",T("accLicences"),T(owns?"accOwnedYes":problem?"accRightsUnknown":"accOwnedNo"),owns?"good":problem?"warn":""),add("trophy",TR("accTabAchievements","Достижения","Achievements"),cnt.unlocked+" / "+cnt.total+" ("+achPct+"%)","good"),lic){const when=fmtDate(lic.granted_at);if(when){const how=lic.source==="manual"?T("accGrantedManual"):lic.source==="promo"?T("accGrantedPromo"):T("accGrantedBuy");add("sparkles",how,when)}const till=fmtDate(lic.valid_until);if(till){const leftDays=Math.ceil((Date.parse(lic.valid_until)-Date.now())/864e5);add("timer",T("accAccessUntil"),till,leftDays<=3?"warn":"")}}add("gear",T("accDevice"),L.platformLabel?L.platformLabel():""),devices&&add("server",T("accDevices"),String(devices)),add("calendar",T("accSince"),fmtDate(L.memberSince?L.memberSince():null));const snap=safeSnapshot();snap&&(add("map",T("profileLevels"),snap.done+"/"+snap.total),typeof snap.percent=="number"&&add("target",T("profileCompletion"),snap.percent+"%")),ov.querySelector("#acFields").innerHTML=rows.map(r=>'<div class="ac-line'+(r.kind?" "+r.kind:"")+'"><span class="ac-line-label">'+ic(r.icon,14,"#58c4ff")+"<span>"+esc(r.label)+'</span></span><strong class="'+(r.isWho?"ac-who-val":"")+'"><span>'+esc(r.value)+"</span>"+(r.isWho&&nick!==null?'<button type="button" class="ac-edit-btn" id="acNickBtn" title="'+esc(T("accNickChange"))+'" aria-label="'+esc(T("accNickChange"))+'">'+ic("gear",12)+"</button>":"")+"</strong></div>").join("")+(problem?'<div class="ac-line ac-dim">'+esc(T(owns?"accOffline":"accRightsFailed"))+"</div>":"");const editBtn=ov.querySelector("#acNickBtn");editBtn&&(editBtn.onclick=openNickEditor),ov.querySelector("#acNickSave").innerHTML=ab("check",T("save"),12),ov.querySelector("#acNickCancel").innerHTML=ab("close",T("cancel"),12)}function safeSnapshot(){try{if(!window.Profile||typeof window.Profile.snapshot!="function")return null;const s=window.Profile.snapshot();if(!s)return null;const percent=typeof window.Profile.completion=="function"?Math.round(window.Profile.completion(s)*100):null;return{done:s.done,total:s.total,percent}}catch{return null}}function cloudMsg(text,kind){const el=ov&&ov.querySelector("#acCloudMsg");el&&(el.textContent=text||"",el.className="ac-hint"+(kind?" "+kind:""))}const STATS_AUTO_KEY="bbStatsAuto";function statsAutoOn(){try{return localStorage.getItem(STATS_AUTO_KEY)!=="0"}catch{return!0}}window.bbStatsAutoOn=statsAutoOn;function statsMsg(text,kind){const el=ov&&ov.querySelector("#acStatsMsg");el&&(el.textContent=text||"",el.className="ac-hint"+(kind?" "+kind:""))}async function publishStats(){const btn=ov.querySelector("#acStatsPublish");btn.disabled=!0,statsMsg(T("statsPublishing"));try{const ok=await window.Friends.publish();statsMsg(T(ok?"statsPublished":"statsFailed"),ok?"ok":"err")}catch{statsMsg(T("statsFailed"),"err")}finally{btn.disabled=!1}}function renderStats(inAcc){const box=ov.querySelector("#acStats"),has=inAcc&&!!window.Friends;box.style.display=has?"flex":"none",has&&(ov.querySelector("#acStatsTitle").innerHTML=ic("trophy",14,"#ffd700")+"<span>"+esc(T("statsTitle"))+"</span>",ov.querySelector("#acStatsWhat").innerHTML='<span class="ac-line-label">'+ic("star",13,"#58c4ff")+"<span>"+esc(T("statsWhat"))+"</span></span>",ov.querySelector("#acStatsPublish").innerHTML=ab("globe",T("statsPublish"),13),ov.querySelector("#acStatsAutoText").textContent=T("statsAuto"),ov.querySelector("#acStatsAuto").checked=statsAutoOn(),statsMsg(""))}function renderCloud(inAcc){const box=ov.querySelector("#acCloud"),has=inAcc&&!!window.CloudSave;if(box.style.display=has?"block":"none",!has)return;ov.querySelector("#acCloudTitle").innerHTML=ic("cloud",14,"#0ff")+"<span>"+esc(T("cloudTitle"))+"</span>",ov.querySelector("#acCloudSave").innerHTML=ab("save",T("save"),13),ov.querySelector("#acCloudLoad").innerHTML=ab("refresh",T("cloudLoad"),13),ov.querySelector("#acCloudAutoText").textContent=T("cloudAuto"),ov.querySelector("#acCloudAuto").checked=window.CloudSave.autoEnabled(),ov.querySelector("#acCloudConfirmTxt").textContent=T("cloudLoadConfirm"),ov.querySelector("#acCloudConfirmYes").innerHTML=ab("check",TR("accCloudConfirmYes","ДА, ЗАГРУЗИТЬ","YES, LOAD"),12),ov.querySelector("#acCloudConfirmNo").innerHTML=ab("close",T("cancel"),12),ov.querySelector("#acCloudConfirm").style.display=confirmCloudLoad?"block":"none",cloudMsg("");const when=ov.querySelector("#acCloudWhen"),loadBtn=ov.querySelector("#acCloudLoad");when.innerHTML='<span class="ac-line-label">'+ic("save",13,"#58c4ff")+"<span>"+esc(T("accChecking"))+"</span></span>",cloudMetaState=null,window.CloudSave.peek().then(row=>{if(!row){cloudMetaState={loaded:!0,exists:!1},when.innerHTML='<span class="ac-line-label">'+ic("save",13,"#58c4ff")+"<span>"+esc(T("cloudEmpty"))+"</span></span>",loadBtn&&(loadBtn.disabled=!0);return}cloudMetaState={loaded:!0,exists:!0,updated_at:row.updated_at,device:row.device};const date=new Date(row.updated_at),stamp=isNaN(date.getTime())?"":date.toLocaleString(window.currentLang||void 0);when.innerHTML='<span class="ac-line-label">'+ic("save",13,"#0f8")+"<span>"+esc(T("cloudLast",stamp)+(row.device?" · "+row.device:""))+"</span></span>",loadBtn&&(loadBtn.disabled=!1)}).catch(()=>{cloudMetaState={loaded:!0,offline:!0,exists:!1},when.innerHTML='<span class="ac-line-label">'+ic("warn",13,"#ffd479")+"<span>"+esc(T("cloudOffline"))+"</span></span>",loadBtn&&(loadBtn.disabled=!1)})}function cloudError(e){const status=e&&e.status;return status===413||/too_big/.test(String(e&&e.detail))?T("cloudTooBig"):T(status===401||status===403?"accRightsFailed":status?"accError":"cloudOffline")}async function cloudSave(){const btn=ov.querySelector("#acCloudSave");btn.disabled=!0,cloudMsg(T("cloudSaving"));try{await window.CloudSave.save(),cloudMsg(T("cloudSavedOk"),"ok"),renderCloud(!0)}catch(e){cloudMsg(cloudError(e),"err")}finally{btn.disabled=!1}}async function cloudLoadConfirmed(){const yesBtn=ov.querySelector("#acCloudConfirmYes"),loadBtn=ov.querySelector("#acCloudLoad");confirmCloudLoad=!1,ov.querySelector("#acCloudConfirm").style.display="none",yesBtn&&(yesBtn.disabled=!0),loadBtn&&(loadBtn.disabled=!0),cloudMsg(T("cloudLoading"));try{if(!await window.CloudSave.load()){cloudMsg(T("cloudEmpty"),"err");return}cloudMsg(T("cloudLoadedOk"),"ok"),setTimeout(()=>location.reload(),1200)}catch(e){cloudMsg(cloudError(e),"err")}finally{yesBtn&&(yesBtn.disabled=!1),loadBtn&&(loadBtn.disabled=!!(cloudMetaState&&cloudMetaState.loaded&&!cloudMetaState.offline&&!cloudMetaState.exists))}}function openNickEditor(){const box=ov.querySelector("#acNickEdit"),input=ov.querySelector("#acNickInput"),isOpenNow=box.style.display==="flex";if(box.style.display=isOpenNow?"none":"flex",isOpenNow){nickHint("");return}input.value=window.License.nickname()||"",nickHint(T("accNickRules")),input.focus(),input.select()}function nickHint(text,kind){const el=ov&&ov.querySelector("#acNickHint");el&&(el.textContent=text||"",el.className="ac-hint"+(kind?" "+kind:""))}async function saveNick(){const value=ov.querySelector("#acNickInput").value.trim(),btn=ov.querySelector("#acNickSave");if(!value){nickHint(T("accNickRules"),"err");return}btn.disabled=!0,nickHint(T("accChecking"));try{await window.License.setNickname(value),nickHint(T("accNickOk"),"ok"),setTimeout(()=>{ov.querySelector("#acNickEdit").style.display="none",render(),updateCornerButton()},900)}catch(err){const m=String(err&&err.message||"").toLowerCase();m.indexOf("bad_nickname")!==-1?nickHint(T("accNickRules"),"err"):m.indexOf("nickname_taken")!==-1?nickHint(T("accNickTaken"),"err"):m.indexOf("nickname_too_soon")!==-1?nickHint(T("accNickSoon"),"err"):m.indexOf("failed to fetch")!==-1?nickHint(T("accOffline"),"err"):nickHint(T("accError"),"err")}finally{btn.disabled=!1}}function open(initialTab){ov||build(),activeTab=initialTab==="achievements"?"achievements":"profile",confirmCloudLoad=!1,msg(""),render(),ov.style.display="flex",window.bbSyncCornerChrome&&window.bbSyncCornerChrome(),window.SFX&&window.SFX.menu&&window.SFX.menu(),window.License&&window.License.loggedIn&&window.License.loggedIn()&&window.License.refreshQuietly().then(p=>{p&&isOpen()&&render()}).catch(()=>{})}function close(){confirmCloudLoad=!1,ov&&(ov.style.display="none"),window.bbSyncCornerChrome&&window.bbSyncCornerChrome(),window.SFX&&window.SFX.back&&window.SFX.back()}function isOpen(){return!!ov&&ov.style.display==="flex"}window.AccountUI={open,close,isOpen,switchTab};let cornerBtn=null;function achCounts(){try{const A=window.Achievements;if(A&&typeof A.getAll=="function"&&typeof A.getUnlocked=="function"){const all=A.getAll(),unl=A.getUnlocked();return{unlocked:Array.isArray(unl)?unl.length:0,total:Array.isArray(all)?all.length:100}}const raw=localStorage.getItem("bbAchievements"),arr=raw?JSON.parse(raw):null;return{unlocked:Array.isArray(arr)?arr.length:0,total:100}}catch{return{unlocked:0,total:100}}}function buildCornerButton(){ensureStyles(),cornerBtn=document.createElement("button"),cornerBtn.type="button",cornerBtn.id="bbAccBtn",cornerBtn.className="menu-acc-btn",cornerBtn.setAttribute("data-testid","menu-account-btn");const lbl=T("accTitle","Account");cornerBtn.title=lbl,cornerBtn.setAttribute("aria-label",lbl);const userSvg=window.BBIcons&&window.BBIcons.svg?window.BBIcons.svg("user",26):'<span class="bb-ic-slot" data-icon="user" data-size="26"></span>',trophySvg=window.BBIcons&&window.BBIcons.svg?window.BBIcons.svg("trophy",11,{color:"#ffd700"}):'<span class="bb-ic-slot" data-icon="trophy" data-size="11"></span>';cornerBtn.innerHTML='<img class="abAva" alt="" referrerpolicy="no-referrer"><canvas class="abAvaCv" width="64" height="64"></canvas><span class="abIcon">'+userSvg+'</span><span class="abText"></span><span class="abAchCount" data-testid="menu-ach-count">'+trophySvg+'<span class="abAchVal">0/100</span></span>';const imgEl=cornerBtn.querySelector(".abAva");imgEl&&imgEl.addEventListener("error",()=>{_accFailedSrc=imgEl.getAttribute("src")||null,updateCornerButton()}),cornerBtn.onclick=function(e){e&&typeof e.stopPropagation=="function"&&e.stopPropagation(),open("profile")},document.body.appendChild(cornerBtn),window.addEventListener("storage",e=>{(!e||!e.key||e.key==="bbAchievements"||e.key==="bbAch")&&(updateCornerButton(),isOpen()&&activeTab==="achievements"&&render())}),window.bbRegisterCornerUpdater&&window.bbRegisterCornerUpdater(updateCornerButton),window.bbSyncCornerChrome?window.bbSyncCornerChrome():updateCornerButton()}function coveredByScreen(){if(window.bbHasSubOverlayOpen&&window.bbHasSubOverlayOpen())return!0;const mine=parseInt(getComputedStyle(cornerBtn).zIndex,10)||0;for(const el of document.body.children){if(el===cornerBtn||el.id==="bbVeil"||el.style&&el.style.display==="none")continue;const cs=getComputedStyle(el);if(cs.display==="none"||cs.visibility==="hidden"||cs.opacity==="0"||cs.pointerEvents==="none"||cs.position!=="fixed"&&cs.position!=="absolute"||(parseInt(cs.zIndex,10)||0)<=mine)continue;const r=el.getBoundingClientRect();if(r.width>=innerWidth*.8&&r.height>=innerHeight*.8)return!0}return!1}let _accFailedSrc=null,_accFetched=!1,_lastNick=null;function updateCornerButton(){if(!cornerBtn)return;const main=document.getElementById("mainOv"),onMenu=!!main&&main.style.display!=="none"&&getComputedStyle(main).display!=="none"&&!coveredByScreen(),nextDisp=onMenu?"inline-flex":"none";if(cornerBtn.style.display!==nextDisp&&(cornerBtn.style.display=nextDisp),!onMenu)return;const L=window.License,isLoggedIn=!!(L&&(typeof L.loggedIn=="function"?L.loggedIn():L.nickname())),nick=isLoggedIn&&L.nickname?L.nickname():null,owns=!!(L&&typeof L.hasGame=="function"&&L.hasGame("byte-blaster"));cornerBtn.classList.contains("owned")!==owns&&cornerBtn.classList.toggle("owned",owns);const lbl=T("accTitle","Account");cornerBtn.title!==lbl&&(cornerBtn.title=lbl),cornerBtn.getAttribute("aria-label")!==lbl&&cornerBtn.setAttribute("aria-label",lbl);const txtEl=cornerBtn.querySelector(".abText"),nextTxt=isLoggedIn&&nick?nick:T("accMenuBtnShort");txtEl&&txtEl.textContent!==nextTxt&&(txtEl.textContent=nextTxt);const achValEl=cornerBtn.querySelector(".abAchVal");if(achValEl){const cnt=achCounts(),nextAch=cnt.unlocked+"/"+cnt.total;achValEl.textContent!==nextAch&&(achValEl.textContent=nextAch)}const avaImg=cornerBtn.querySelector(".abAva"),avaCv=cornerBtn.querySelector(".abAvaCv"),emo=cornerBtn.querySelector(".abIcon"),P=window.Profile;nick!==_lastNick&&(_lastNick=nick,_accFetched=!1,_accFailedSrc=null,_ovFailedSrc=null),isLoggedIn&&!_accFetched&&L&&typeof L.fetchAccountAvatar=="function"&&(_accFetched=!0,L.fetchAccountAvatar().then(()=>{updateCornerButton(),isOpen()&&renderHeaderAvatar(!0)}).catch(()=>{}));const accUrl=isLoggedIn&&L&&typeof L.accountAvatar=="function"?L.accountAvatar():null;let mode="icon";if(avaImg&&isLoggedIn&&accUrl&&accUrl!==_accFailedSrc)avaImg.getAttribute("src")!==accUrl&&(avaImg.src=accUrl),mode="img";else if(avaCv&&isLoggedIn&&P&&typeof P.paintAvatar=="function"&&typeof P.avatar=="function"){const id=P.avatar();if(id)if(avaCv.dataset.drawn!==id)try{P.paintAvatar(avaCv,id),avaCv.dataset.drawn=id,mode="canvas"}catch{mode="icon"}else mode="canvas"}if(avaImg){const d=mode==="img"?"block":"none";avaImg.style.display!==d&&(avaImg.style.display=d)}if(avaCv){const d=mode==="canvas"?"block":"none";avaCv.style.display!==d&&(avaCv.style.display=d)}if(emo){const d=mode==="icon"?"inline-flex":"none";emo.style.display!==d&&(emo.style.display=d)}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",buildCornerButton,{once:!0}):buildCornerButton()})();
