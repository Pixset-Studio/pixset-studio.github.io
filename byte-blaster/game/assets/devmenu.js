(function(){"use strict";const WORLD_NAMES=["0 · Cyber City","1 · Neon Jungle","2 · Lava World","3 · Ice Caves","4 · Desert Ruins","5 · Space Station","6 · Dark Forest","7 · Toxic Zone","8 · Storm Peaks","9 · Final Fortress","10 · Prism Anomaly"],DOC_GROUP_LABELS={overview:"Обзор",content:"Сюжет и достижения",systems:"Системы игры",tech:"Архитектура и сборка",history:"История и исправления"},DOC_GROUP_ORDER=["overview","content","systems","tech","history"],LEVEL_MODS=[{key:"lowGravity",label:"Низкая гравитация",icon:"cloud"},{key:"highGravity",label:"Высокая гравитация",icon:"warn"},{key:"wind",label:"Сильный ветер",icon:"wind"},{key:"slippery",label:"Скользкий пол",icon:"snowflake"},{key:"darkness",label:"Темнота",icon:"moon"}],SCREEN_BUTTONS=[{id:"main",label:"Главное меню",icon:"play"},{id:"map",label:"Карта (Обычный)",icon:"map"},{id:"mapHard",label:"Карта (Хардкор)",icon:"skull"},{id:"achievements",label:"Достижения",icon:"trophy"},{id:"settings",label:"Настройки",icon:"gear"},{id:"profile",label:"Профиль / Архив",icon:"user"},{id:"account",label:"Аккаунт",icon:"shield"},{id:"leaderboard",label:"Рекорды",icon:"crown"},{id:"whatsnew",label:"Что нового",icon:"sparkles"},{id:"slots",label:"Слоты сохранений",icon:"save"},{id:"daily",label:"Ежедневное",icon:"calendar"},{id:"resultsWin",label:"Итог: Победа",icon:"star"},{id:"resultsLose",label:"Итог: Поражение",icon:"alert"},{id:"endgame",label:"Экран после 100 ур.",icon:"blackhole"},{id:"win",label:"Секретный финал",icon:"prism"}];let _built=!1,_open=!1,_tab="player",_pollTimer=0,_toastTimer=0;const _armedResets={};let _achFilter="all",_achSearch="",_sceneFilter="all",_sceneWorld="all",_sceneSearch="",_enemySearch="",_sfxSearch="",_conMode="cmd",_conLog=[],_conHist=[],_conHistIdx=-1,_docsList=[],_docsSearch="",_docActiveName="",_docRaw="",_docRawMode=!1,_docFontPx=13,_docsLoading=!1,_docsError="";const _docCache=new Map;let _buildsData=null,_buildsLoading=!1,_buildsError="",_buildsDownloading="";function _isAuth(){return!!(window.License&&typeof window.License.isDeveloper=="function"&&window.License.isDeveloper()===!0)}function _api(){return _isAuth()&&window.BBDebugAPI&&typeof window.BBDebugAPI.isAuthorized=="function"&&window.BBDebugAPI.isAuthorized()?window.BBDebugAPI:null}function _roleLabel(){return!_isAuth()||!window.License.devRole?"DEV":String(window.License.devRole()||"developer").toUpperCase()}function _ic(name,sz){return window.BBIcons&&typeof window.BBIcons.svg=="function"?window.BBIcons.svg(name,sz||14):""}function _achIc(id,sz){return window.BBIcons&&typeof window.BBIcons.achIcon=="function"?window.BBIcons.achIcon(id,sz||22):_ic("trophy",sz||18)}function _esc(s){return String(s??"").replace(/[&<>"']/g,c=>c==="&"?"&amp;":c==="<"?"&lt;":c===">"?"&gt;":c==='"'?"&quot;":"&#39;")}function _safeHref(raw){const s=String(raw||"").trim();if(/^https?:\/\//i.test(s))return{type:"ext",val:s};const docMatch=/^(?:\.\/|docs\/)?([A-Za-z0-9._-]+\.md)(?:#.*)?$/.exec(s);return docMatch&&!docMatch[1].startsWith(".")&&!docMatch[1].includes("..")?{type:"doc",val:docMatch[1]}:null}function _renderInlineMd(escapedText){const codeTokens=[];let s=escapedText.replace(/`([^`\n]+)`/g,(_,code)=>{const idx=codeTokens.length;return codeTokens.push('<code class="bbd-ic">'+code+"</code>"),"\0CODE"+idx+"\0"});return s=s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(_,label,url)=>{const rawUrl=url.replace(/&amp;/g,"&"),safe=_safeHref(rawUrl);return safe?safe.type==="doc"?'<a href="#" class="bbd-md-doc" data-doc-link="'+_esc(safe.val)+'">'+label+"</a>":'<a href="'+_esc(safe.val)+'" target="_blank" rel="noopener noreferrer">'+label+"</a>":label}),s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),s=s.replace(/__([^_]+)__/g,"<strong>$1</strong>"),s=s.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),s=s.replace(/\u0000CODE(\d+)\u0000/g,(_,i)=>codeTokens[Number(i)]||""),s}function _renderMarkdownSafe(raw){const lines=String(raw||"").replace(/\r\n/g,`
`).split(`
`),out=[];let i=0,inList="";const closeList=()=>{inList&&(out.push("</"+inList+">"),inList="")},isTableSep=line=>/^\|?[\s:-]+\|[\s|:-]*$/.test(line.trim()),splitRow=line=>line.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map(c=>_renderInlineMd(_esc(c.trim())));for(;i<lines.length;){const line=lines[i],trim=line.trim(),fence=/^```([A-Za-z0-9_+-]*)/.exec(trim);if(fence){closeList();const lang=_esc(fence[1]||""),buf=[];for(i++;i<lines.length&&!/^```/.test(lines[i].trim());)buf.push(_esc(lines[i])),i++;i++,out.push('<pre class="bbd-md-pre"><code'+(lang?' data-lang="'+lang+'"':"")+">"+buf.join(`
`)+"</code></pre>");continue}if(!trim){closeList(),i++;continue}const h=/^(#{1,4})\s+(.+)$/.exec(line);if(h){closeList();const lvl=h[1].length;out.push("<h"+lvl+">"+_renderInlineMd(_esc(h[2].trim()))+"</h"+lvl+">"),i++;continue}if(/^([-*_]){3,}$/.test(trim)){closeList(),out.push("<hr>"),i++;continue}if(/^>\s?/.test(trim)){closeList();const q=[];for(;i<lines.length&&/^>\s?/.test(lines[i].trim());)q.push(_renderInlineMd(_esc(lines[i].trim().replace(/^>\s?/,"")))),i++;out.push("<blockquote>"+q.join("<br>")+"</blockquote>");continue}if(trim.includes("|")&&i+1<lines.length&&isTableSep(lines[i+1])){closeList();const head=splitRow(line);for(out.push('<div class="bbd-md-tw"><table><thead><tr>'+head.map(c=>"<th>"+c+"</th>").join("")+"</tr></thead><tbody>"),i+=2;i<lines.length&&lines[i].trim().includes("|")&&lines[i].trim()!=="";){const cells=splitRow(lines[i]);out.push("<tr>"+cells.map(c=>"<td>"+c+"</td>").join("")+"</tr>"),i++}out.push("</tbody></table></div>");continue}const ul=/^[-*+]\s+(.+)$/.exec(trim);if(ul){inList!=="ul"&&(closeList(),out.push("<ul>"),inList="ul"),out.push("<li>"+_renderInlineMd(_esc(ul[1]))+"</li>"),i++;continue}const ol=/^\d+\.\s+(.+)$/.exec(trim);if(ol){inList!=="ol"&&(closeList(),out.push("<ol>"),inList="ol"),out.push("<li>"+_renderInlineMd(_esc(ol[1]))+"</li>"),i++;continue}closeList();const para=[];for(;i<lines.length&&lines[i].trim()!==""&&!/^(#{1,4}\s|```|>\s?|[-*+]\s|\d+\.\s|([-*_]){3,}$)/.test(lines[i].trim())&&!(lines[i].trim().includes("|")&&i+1<lines.length&&isTableSep(lines[i+1]));)para.push(_renderInlineMd(_esc(lines[i].trim()))),i++;out.push("<p>"+para.join(" ")+"</p>")}return closeList(),out.join(`
`)}function _toast(msg,ok){const el=document.getElementById("bbDevToast");el&&(el.textContent=String(msg||""),el.style.color=ok===!1?"#ff9494":"#7ef6c9",el.style.borderColor=ok===!1?"rgba(255,95,95,0.52)":"rgba(66,245,180,0.45)",el.classList.add("show"),clearTimeout(_toastTimer),_toastTimer=setTimeout(()=>el.classList.remove("show"),2200))}function _armedConfirm(key,label,fn){const now=Date.now();if(!_armedResets[key]||now-_armedResets[key]>4500){_armedResets[key]=now,_toast("Нажмите ещё раз: "+label,!1);return}delete _armedResets[key],fn()}function _fmtBytes(n){const v=Number(n)||0;return v>=1024*1024?(v/(1024*1024)).toFixed(2)+" МБ":v>=1024?(v/1024).toFixed(1)+" КБ":v+" Б"}function _worldOptionsHtml(){return WORLD_NAMES.map((name,i)=>`<option value="${i}">${_esc(name)}</option>`).join("")}async function _copyText(text,label){try{await navigator.clipboard.writeText(String(text||"")),_toast(label||"Скопировано")}catch{_toast("Не удалось скопировать",!1)}}function _injectStyles(){if(document.getElementById("bbDevStyle"))return;const st=document.createElement("style");st.id="bbDevStyle",st.textContent=`
#bbDevBtn{position:fixed;left:14px;bottom:14px;z-index:5400;display:none;align-items:center;gap:8px;padding:8px 13px;border-radius:10px;border:1px solid rgba(56,232,255,0.55);background:linear-gradient(180deg,rgba(12,19,38,0.94),rgba(7,11,24,0.96));color:#9cf4ff;font:700 11px/1 'Tektur','Noto Sans',sans-serif;letter-spacing:1.1px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.48),inset 0 1px 0 rgba(255,255,255,0.08);transition:transform .14s,border-color .14s,background .14s;}
#bbDevBtn:hover{transform:translateY(-1px);border-color:#5ef2ff;background:linear-gradient(180deg,rgba(20,34,64,0.96),rgba(10,16,34,0.98));}
#bbDevOv{position:fixed;inset:0;z-index:6000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(2,5,14,0.78);backdrop-filter:blur(8px);box-sizing:border-box;}
#bbDevPanel{width:min(1260px,100%);height:min(90vh,820px);display:flex;flex-direction:column;border-radius:14px;border:1px solid rgba(66,220,255,0.34);background:linear-gradient(180deg,rgba(9,14,28,0.98),rgba(5,8,18,0.99));box-shadow:0 28px 80px rgba(0,0,0,0.78),inset 0 1px 0 rgba(255,255,255,0.06);color:#e4f2ff;font:500 13px/1.4 'Tektur',var(--bbFontFallback);overflow:hidden;position:relative;}
.bbd-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 16px;border-bottom:1px solid rgba(255,255,255,0.08);background:linear-gradient(90deg,rgba(0,229,255,0.11),rgba(0,0,0,0));flex-shrink:0;}
.bbd-title{display:flex;align-items:center;gap:10px;font:700 12.5px/1 'Tektur','Noto Sans',sans-serif;letter-spacing:1.3px;color:#c2f5ff;min-width:0;}
.bbd-badge{padding:4px 8px;border-radius:6px;border:1px solid rgba(72,245,180,0.45);background:rgba(18,86,68,0.38);color:#7ef6c9;font:700 10px/1 var(--bbFontMono);letter-spacing:1px;white-space:nowrap;}
.bbd-statpill{font:600 11px/1 var(--bbFontMono);color:#8cb6d8;padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.03);white-space:nowrap;}
.bbd-hd-r{display:flex;align-items:center;gap:8px;flex-shrink:0;}
.bbd-close{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.04);color:#c8dcf2;cursor:pointer;}
.bbd-close:hover{border-color:#ff7b8a;color:#fff;}
.bbd-tabs{display:flex;align-items:stretch;gap:4px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,0.07);background:rgba(0,0,0,0.28);overflow:hidden;flex-wrap:nowrap;flex-shrink:0;}
.bbd-tab{flex:1 1 auto;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 6px;border-radius:7px;border:1px solid rgba(255,255,255,0.10);background:rgba(255,255,255,0.03);color:#9bb6d2;font:600 clamp(9.5px,0.82vw,11px)/1 'Tektur',var(--bbFontFallback);letter-spacing:0;cursor:pointer;white-space:nowrap;overflow:hidden;transition:border-color .12s,color .12s,background .12s;}
.bbd-tab svg{width:12px;height:12px;flex-shrink:0;}
.bbd-tab span{min-width:0;overflow:hidden;text-overflow:ellipsis;}
.bbd-tab:hover{color:#e6f5ff;border-color:rgba(90,225,255,0.38);}
.bbd-tab.active{color:#04121f;background:linear-gradient(180deg,#5ce9ff,#20b7e6);border-color:#7bf2ff;font-weight:700;}
.bbd-body{flex:1;overflow-y:auto;padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px;min-height:0;}
.bbd-pane{display:none;flex-direction:column;gap:12px;min-height:0;}
.bbd-pane.active{display:flex;}
.bbd-pane[data-pane="docs"].active,.bbd-pane[data-pane="console"].active{flex:1;}
.bbd-sec{padding:12px 13px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.025);}
.bbd-sec h4{margin:0 0 10px;font:700 10.5px/1 'Tektur','Noto Sans',sans-serif;letter-spacing:1.1px;color:#7ed8f5;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;gap:8px;}
.bbd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:8px;}
.bbd-grid-sm{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:6px;}
.bbd-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.bbd-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 11px;border-radius:8px;border:1px solid rgba(110,190,235,0.28);background:linear-gradient(180deg,rgba(26,44,74,0.88),rgba(14,24,44,0.92));color:#e2f2ff;font:600 11.5px/1.15 'Tektur',var(--bbFontFallback);cursor:pointer;transition:border-color .12s,transform .12s,background .12s;text-align:center;}
.bbd-btn:hover{border-color:#5ee9ff;transform:translateY(-1px);}
.bbd-btn.sm{padding:6px 9px;font-size:11px;gap:5px;}
.bbd-btn.on{border-color:#4ef2b8;background:linear-gradient(180deg,rgba(22,94,76,0.92),rgba(12,56,46,0.95));color:#b0ffe2;}
.bbd-btn.warn{border-color:rgba(255,190,64,0.45);color:#ffe29a;}
.bbd-btn.danger{border-color:rgba(255,95,95,0.48);background:linear-gradient(180deg,rgba(82,24,30,0.88),rgba(52,14,18,0.94));color:#ffc0c0;}
.bbd-inp,.bbd-sel{padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(4,9,20,0.88);color:#e8f6ff;font:600 12px/1.2 'Tektur',var(--bbFontFallback);}
.bbd-sel{min-width:160px;}
.bbd-inp.grow{flex:1;min-width:160px;}
.bbd-slider{display:flex;align-items:center;gap:10px;flex:1;min-width:200px;}
.bbd-slider input{flex:1;accent-color:#3ce2ff;}
.bbd-meter{height:10px;border-radius:6px;background:rgba(255,255,255,0.08);overflow:hidden;border:1px solid rgba(255,255,255,0.08);}
.bbd-meter > div{height:100%;transition:width .18s;}
.bbd-chip{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:7px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#a9c4de;font:600 11px/1 'Tektur',var(--bbFontFallback);cursor:pointer;}
.bbd-chip.active{border-color:#5ce9ff;background:rgba(42,165,212,0.28);color:#e8faff;}
.bbd-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;}
.bbd-kvi{padding:9px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.07);background:rgba(2,6,14,0.58);}
.bbd-kvi .k{font:600 10px/1 var(--bbFontMono);letter-spacing:.6px;color:#7ca0be;text-transform:uppercase;margin-bottom:4px;}
.bbd-kvi .v{font:700 12.5px/1.25 var(--bbFontMono);color:#e6f6ff;word-break:break-word;}
.bbd-pre{margin:0;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:#040812;color:#9cdff8;font:500 11px/1.45 var(--bbFontMono);max-height:240px;overflow:auto;white-space:pre-wrap;word-break:break-word;}
.bbd-list{display:flex;flex-direction:column;gap:6px;max-height:420px;overflow-y:auto;padding-right:4px;}
.bbd-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.07);background:rgba(3,7,16,0.55);}
.bbd-item.done{border-color:rgba(78,242,184,0.34);background:rgba(16,66,54,0.22);}
.bbd-item-l{display:flex;align-items:center;gap:10px;min-width:0;flex:1;}
.bbd-item-t{font:600 12px/1.25 'Tektur',var(--bbFontFallback);color:#e8f4ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.bbd-item-s{font:500 10.5px/1.2 var(--bbFontMono);color:#7ea0be;}
.bbd-worlds{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;}
.bbd-wrow{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.07);background:rgba(3,7,16,0.52);font:600 11.5px/1.2 'Tektur',var(--bbFontFallback);}
.bbd-err{padding:7px 10px;border-radius:8px;border:1px solid rgba(255,95,95,0.3);background:rgba(66,18,24,0.28);font:500 11px/1.35 var(--bbFontMono);color:#ffb4b4;}
.bbd-stbar{display:flex;flex-direction:column;gap:5px;max-height:220px;overflow-y:auto;}
.bbd-strow{display:grid;grid-template-columns:minmax(120px,190px) 72px 1fr;gap:8px;align-items:center;padding:5px 8px;border-radius:6px;background:rgba(255,255,255,0.025);font:500 11px/1.25 var(--bbFontMono);}
.bbd-strow .k{color:#7ee6ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.bbd-strow .b{color:#9bc0df;text-align:right;}
.bbd-strow .p{color:#7f96ad;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.bbd-strow .p.red{color:#ffb86c;}
/* Docs Reader */
.bbd-docs-wrap{display:grid;grid-template-columns:270px minmax(0,1fr);gap:12px;flex:1;min-height:0;}
.bbd-docs-side{display:flex;flex-direction:column;gap:8px;min-height:0;border-right:1px solid rgba(255,255,255,0.08);padding-right:10px;}
.bbd-docs-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:4px;min-height:0;padding-right:2px;}
.bbd-doc-grp{margin:8px 0 3px;font:700 10px/1 'Tektur','Noto Sans',sans-serif;letter-spacing:1px;color:#6ec3df;text-transform:uppercase;}
.bbd-doc-btn{width:100%;text-align:left;display:flex;flex-direction:column;gap:2px;padding:7px 9px;border-radius:7px;border:1px solid transparent;background:rgba(255,255,255,0.02);color:#cfe4f7;cursor:pointer;font:600 11.5px/1.25 'Tektur',var(--bbFontFallback);}
.bbd-doc-btn:hover{border-color:rgba(92,233,255,0.32);background:rgba(32,68,108,0.28);}
.bbd-doc-btn.active{border-color:#5ce9ff;background:rgba(24,96,138,0.42);color:#ffffff;}
.bbd-doc-btn span.meta{font:500 10px/1.15 var(--bbFontMono);color:#7899b8;}
.bbd-docs-main{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0;}
.bbd-doc-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.08);}
.bbd-doc-name{font:700 12px/1 var(--bbFontMono);color:#8ef0ff;word-break:break-all;}
.bbd-doc-view{flex:1;overflow-y:auto;padding:12px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:#050a16;min-height:0;color:#dceaf7;line-height:1.6;}
.bbd-md h1{font:700 1.4em/1.25 'Tektur','Noto Sans',sans-serif;color:#8df0ff;margin:0 0 12px;padding-bottom:6px;border-bottom:1px solid rgba(92,233,255,0.25);}
.bbd-md h2{font:700 1.18em/1.3 'Tektur',var(--bbFontFallback);color:#a8e6ff;margin:18px 0 8px;}
.bbd-md h3{font:700 1.04em/1.3 'Tektur',var(--bbFontFallback);color:#7ef6c9;margin:14px 0 6px;}
.bbd-md h4{font:700 0.95em/1.3 'Tektur',var(--bbFontFallback);color:#d6ecff;margin:12px 0 5px;}
.bbd-md p{margin:0 0 10px;}
.bbd-md ul,.bbd-md ol{margin:4px 0 12px 20px;padding:0;}
.bbd-md li{margin:0 0 4px;}
.bbd-md hr{border:none;border-top:1px solid rgba(255,255,255,0.12);margin:14px 0;}
.bbd-md blockquote{margin:8px 0 12px;padding:8px 12px;border-left:3px solid #5ce9ff;background:rgba(92,233,255,0.07);border-radius:0 6px 6px 0;color:#b8d9f5;}
.bbd-md code.bbd-ic{padding:1px 5px;border-radius:4px;background:rgba(92,233,255,0.12);color:#9bf2ff;font:500 0.92em/1.3 var(--bbFontMono);}
.bbd-md-pre{margin:8px 0 12px;padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.09);background:#02050c;color:#9de2ff;font:500 0.88em/1.45 var(--bbFontMono);overflow-x:auto;white-space:pre;}
.bbd-md-tw{overflow-x:auto;margin:8px 0 12px;}
.bbd-md table{width:100%;border-collapse:collapse;font-size:0.92em;}
.bbd-md th,.bbd-md td{padding:6px 9px;border:1px solid rgba(255,255,255,0.12);text-align:left;vertical-align:top;}
.bbd-md th{background:rgba(48,110,160,0.28);color:#b8f0ff;font-weight:700;}
.bbd-md a{color:#6ce9ff;text-decoration:underline;cursor:pointer;}
/* Console */
.bbd-con-out{flex:1;min-height:220px;max-height:420px;overflow-y:auto;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.09);background:#03060f;font:500 11.5px/1.5 var(--bbFontMono);display:flex;flex-direction:column;gap:4px;}
.bbd-con-line{white-space:pre-wrap;word-break:break-word;padding:2px 6px;border-radius:4px;}
.bbd-con-line.in{color:#7ee8ff;background:rgba(40,140,185,0.12);}
.bbd-con-line.ok{color:#8ff6c8;}
.bbd-con-line.err{color:#ff9a9a;background:rgba(160,30,40,0.18);}
.bbd-con-line.sys{color:#8eb0ce;}
.bbd-con-bar{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;}
.bbd-con-inp{flex:1;min-width:0;padding:9px 11px;border-radius:8px;border:1px solid rgba(92,233,255,0.38);background:#040814;color:#ecfbff;font:600 12px/1.2 var(--bbFontMono);}
.bbd-con-inp:focus{outline:none;border-color:#7bf2ff;}
#bbDevToast{position:absolute;right:14px;bottom:14px;padding:8px 12px;border-radius:8px;border:1px solid rgba(66,245,180,0.45);background:rgba(4,10,22,0.96);color:#7ef6c9;font:600 11px/1.2 var(--bbFontMono);opacity:0;transform:translateY(6px);transition:all .16s;pointer-events:none;z-index:20;}
#bbDevToast.show{opacity:1;transform:translateY(0);}
@media (max-width:960px){
  .bbd-tabs{gap:3px;padding:7px 8px;}
  .bbd-tab{padding:7px 4px;gap:4px;font-size:10px;}
}
@media (max-width:780px){
  .bbd-docs-wrap{grid-template-columns:1fr;grid-template-rows:190px minmax(0,1fr);}
  .bbd-docs-side{border-right:none;border-bottom:1px solid rgba(255,255,255,0.08);padding-right:0;padding-bottom:8px;}
  .bbd-strow{grid-template-columns:1fr 64px;}
  .bbd-strow .p{grid-column:1 / -1;}
}
@media (max-width:740px){
  .bbd-tabs{gap:2px;padding:6px;}
  .bbd-tab{flex:1 1 0;padding:8px 2px;}
  .bbd-tab svg{width:14px;height:14px;}
  .bbd-tab span{display:none;}
}
@media (max-width:600px){
  #bbDevOv{padding:6px;}
  #bbDevPanel{height:95vh;}
  .bbd-statpill{display:none;}
  .bbd-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
  #bbDevBtn{left:10px;bottom:10px;padding:7px 10px;}
}
`,document.head.appendChild(st)}function _statusOptionsHtml(){return(window.Status&&Array.isArray(window.Status.IDS)?window.Status.IDS:["chill","burn","shock","jam","heavy"]).map(id=>`<option value="${_esc(id)}">${_esc(id.toUpperCase())}</option>`).join("")}function _worldProgHtml(){return WORLD_NAMES.map((name,i)=>`
      <div class="bbd-wrow">
        <span>${_esc(name)}</span>
        <div class="bbd-row" style="gap:4px;flex-wrap:nowrap;">
          <button type="button" class="bbd-btn sm on" data-wprog-done="${i}" title="Пройти мир">${_ic("check",12)}</button>
          <button type="button" class="bbd-btn sm danger" data-wprog-lock="${i}" title="Сбросить мир">${_ic("lock",12)}</button>
        </div>
      </div>`).join("")}function _buildDOM(){if(_built||!document.body)return;_built=!0,_injectStyles();const btn=document.createElement("button");btn.id="bbDevBtn",btn.type="button",btn.setAttribute("aria-label","Debug menu"),btn.innerHTML=`${_ic("shield",14)}<span>DEBUG</span>`,btn.addEventListener("click",()=>toggle()),document.body.appendChild(btn);const ov=document.createElement("div");ov.id="bbDevOv",ov.setAttribute("role","dialog"),ov.setAttribute("aria-modal","true"),ov.setAttribute("aria-label","Developer Debug Console"),ov.innerHTML=`
<div id="bbDevPanel">
  <div class="bbd-hd">
    <div class="bbd-title">
      ${_ic("shield",16)}
      <span>BYTE BLASTER · DEBUG</span>
      <span class="bbd-badge" id="bbDevRoleBadge">DEV</span>
    </div>
    <div class="bbd-hd-r">
      <span class="bbd-statpill" id="bbDevTopStat">—</span>
      <button type="button" class="bbd-close" id="bbDevClose" aria-label="Закрыть">${_ic("close",16)}</button>
    </div>
  </div>
  <div class="bbd-tabs" role="tablist" aria-label="Разделы отладки">
    <button type="button" class="bbd-tab active" role="tab" aria-selected="true" data-tab="player" title="Игрок" aria-label="Игрок">${_ic("bolt",12)}<span>Игрок</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="boss" title="Босс" aria-label="Босс">${_ic("skull",12)}<span>Босс</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="levels" title="Уровни" aria-label="Уровни">${_ic("map",12)}<span>Уровни</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="ach" title="Достижения" aria-label="Достижения">${_ic("trophy",12)}<span>Достижения</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="world" title="Мир" aria-label="Мир">${_ic("globe",12)}<span>Мир</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="scenes" title="Экраны" aria-label="Экраны">${_ic("eye",12)}<span>Экраны</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="audio" title="Звук / Сеть" aria-label="Звук / Сеть">${_ic("volume",12)}<span>Звук/Сеть</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="inspector" title="Инспектор" aria-label="Инспектор">${_ic("cpu",12)}<span>Инспектор</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="console" title="Консоль" aria-label="Консоль">${_ic("gear",12)}<span>Консоль</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="builds" title="Сборки" aria-label="Сборки">${_ic("box",12)}<span>Сборки</span></button>
    <button type="button" class="bbd-tab" role="tab" aria-selected="false" data-tab="docs" title="Документация" aria-label="Документация">${_ic("book",12)}<span>Документация</span></button>
  </div>
  <div class="bbd-body">
    <!-- TAB: PLAYER -->
    <div class="bbd-pane active" data-pane="player">
      <div class="bbd-sec">
        <h4>Физика и чит-режимы</h4>
        <div class="bbd-grid">
          <button type="button" class="bbd-btn" id="bbdGod">${_ic("shield",14)}<span>Бессмертие</span></button>
          <button type="button" class="bbd-btn" id="bbdInfLives">${_ic("heart",14)}<span>Беск. жизни</span></button>
          <button type="button" class="bbd-btn" id="bbdInfJump">${_ic("forward",14)}<span>Беск. прыжки</span></button>
          <button type="button" class="bbd-btn" id="bbdNoClip">${_ic("wind",14)}<span>Полёт (WASD)</span></button>
          <button type="button" class="bbd-btn" id="bbdHitboxes">${_ic("target",14)}<span>Хитбоксы</span></button>
          <button type="button" class="bbd-btn" id="bbdHoming">${_ic("compass",14)}<span>Автонаводка</span></button>
          <button type="button" class="bbd-btn" id="bbdBossDbg">${_ic("warn",14)}<span>Логи босса</span></button>
          <button type="button" class="bbd-btn" id="bbdToggle2P">${_ic("users",14)}<span>Режим 2 игрока</span></button>
          <button type="button" class="bbd-btn" id="bbdResetTimer">${_ic("timer",14)}<span>Таймер = 300с</span></button>
        </div>
        <div class="bbd-row" style="margin-top:10px;">
          <div class="bbd-slider">
            <span style="font:600 11px/1 var(--bbFontMono);color:#9bc0df;">СКОРОСТЬ ИГРЫ</span>
            <input type="range" id="bbdSpeed" min="0.25" max="3" step="0.25" value="1">
            <span id="bbdSpeedVal" style="font:700 12px/1 var(--bbFontMono);min-width:44px;text-align:right;">1.00x</span>
          </div>
          <button type="button" class="bbd-btn sm" id="bbdSpeedReset">1x</button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4><span>Снаряжение и ресурсы</span>
          <select class="bbd-sel" id="bbdPuTarget" style="min-width:110px;padding:4px 8px;font-size:11px;">
            <option value="all">Все игроки</option>
            <option value="p1">Игрок 1</option>
            <option value="p2">Игрок 2</option>
          </select>
        </h4>
        <div class="bbd-grid">
          <button type="button" class="bbd-btn" data-pu="blast">${_ic("target",14)}<span>Бластер</span></button>
          <button type="button" class="bbd-btn" data-pu="fire">${_ic("flame",14)}<span>Огонь</span></button>
          <button type="button" class="bbd-btn" data-pu="ice">${_ic("snowflake",14)}<span>Лёд</span></button>
          <button type="button" class="bbd-btn" data-pu="boots">${_ic("bolt",14)}<span>Ботинки</span></button>
          <button type="button" class="bbd-btn" data-pu="star">${_ic("star",14)}<span>Звезда</span></button>
          <button type="button" class="bbd-btn warn" data-pu="reset">${_ic("close",14)}<span>Снять бонусы</span></button>
          <button type="button" class="bbd-btn" id="bbdAddLives">${_ic("heart",14)}<span>+10 жизней</span></button>
          <button type="button" class="bbd-btn" id="bbdAddScore">${_ic("star",14)}<span>+10 000 очков</span></button>
          <button type="button" class="bbd-btn" id="bbdAddCoins">${_ic("coin",14)}<span>+50 монет</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Статус-эффекты и телепорт по координатам</h4>
        <div class="bbd-row">
          <select class="bbd-sel" id="bbdStatusSel">${_statusOptionsHtml()}</select>
          <button type="button" class="bbd-btn warn" id="bbdApplyStatus">${_ic("bolt",14)}<span>Наложить (6с)</span></button>
          <button type="button" class="bbd-btn" id="bbdClearStatus">${_ic("check",14)}<span>Снять эффект</span></button>
          <span style="width:12px;"></span>
          <input type="number" class="bbd-inp" id="bbdTpX" placeholder="X" value="120" style="width:80px;">
          <input type="number" class="bbd-inp" id="bbdTpY" placeholder="Y" value="320" style="width:80px;">
          <button type="button" class="bbd-btn" id="bbdTpXY">${_ic("compass",14)}<span>Телепорт X/Y</span></button>
        </div>
      </div>
    </div>

    <!-- TAB: BOSS -->
    <div class="bbd-pane" data-pane="boss">
      <div class="bbd-sec">
        <h4>Состояние активного босса</h4>
        <div id="bbdBossInfo" class="bbd-kv"></div>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font:600 10.5px/1 var(--bbFontMono);color:#9bc0df;">
            <span>HP БОССА</span><span id="bbdBossHpTxt">—</span>
          </div>
          <div class="bbd-meter"><div id="bbdBossHpBar" style="width:0%;background:linear-gradient(90deg,#ff4d6a,#ff944d);"></div></div>
          <div style="display:flex;justify-content:space-between;font:600 10.5px/1 var(--bbFontMono);color:#9bc0df;">
            <span>ОБМОРОЖЕНИЕ</span><span id="bbdBossFrTxt">—</span>
          </div>
          <div class="bbd-meter"><div id="bbdBossFrBar" style="width:0%;background:linear-gradient(90deg,#4cc9f0,#8bf2ff);"></div></div>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Вызов арены босса</h4>
        <div class="bbd-row">
          <select class="bbd-sel" id="bbdBossWorld">${_worldOptionsHtml()}</select>
          <label style="display:inline-flex;align-items:center;gap:6px;font:600 12px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;">
            <input type="checkbox" id="bbdBossMini"> Мини-босс
          </label>
          <button type="button" class="bbd-btn on" id="bbdSpawnBoss">${_ic("skull",14)}<span>Вызвать на арену</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Управление боем</h4>
        <div class="bbd-grid">
          <button type="button" class="bbd-btn warn" id="bbdBossHp1">${_ic("sword",14)}<span>HP босса = 1</span></button>
          <button type="button" class="bbd-btn" id="bbdBossHpFull">${_ic("heart",14)}<span>Полное HP</span></button>
          <button type="button" class="bbd-btn" data-bphase="1">${_ic("bolt",14)}<span>Фаза 1</span></button>
          <button type="button" class="bbd-btn warn" data-bphase="2">${_ic("flame",14)}<span>Фаза 2</span></button>
          <button type="button" class="bbd-btn danger" data-bphase="3">${_ic("skull",14)}<span>Фаза 3</span></button>
          <button type="button" class="bbd-btn" id="bbdBossFrost50">${_ic("snowflake",14)}<span>+50% заморозки</span></button>
          <button type="button" class="bbd-btn" id="bbdBossFrost100">${_ic("ice",14)}<span>Заморозить 100%</span></button>
          <button type="button" class="bbd-btn" id="bbdBossFrost0">${_ic("fire",14)}<span>Снять лёд</span></button>
          <button type="button" class="bbd-btn" id="bbdBossBreak">${_ic("shield",14)}<span>Сломать щит</span></button>
          <button type="button" class="bbd-btn" id="bbdExtract">${_ic("forward",14)}<span>Эвакуация кораблём</span></button>
          <button type="button" class="bbd-btn danger" id="bbdKillBoss">${_ic("skull",14)}<span>Убить босса</span></button>
        </div>
        <div class="bbd-row" style="margin-top:10px;">
          <span style="font:600 11px/1 var(--bbFontMono);color:#9bc0df;">ПУЗЫРЬ ПОМОЩИ:</span>
          <button type="button" class="bbd-btn sm" data-bubble="">Авто</button>
          <button type="button" class="bbd-btn sm" data-bubble="blast">Бластер</button>
          <button type="button" class="bbd-btn sm" data-bubble="fire">Огонь</button>
          <button type="button" class="bbd-btn sm" data-bubble="ice">Лёд</button>
        </div>
      </div>
    </div>

    <!-- TAB: LEVELS -->
    <div class="bbd-pane" data-pane="levels">
      <div class="bbd-sec">
        <h4>Запуск и переходы</h4>
        <div class="bbd-row">
          <input type="number" class="bbd-inp" id="bbdLevelInp" min="1" max="110" value="10" style="width:86px;">
          <button type="button" class="bbd-btn" id="bbdGoNorm">${_ic("play",14)}<span>Обычный</span></button>
          <button type="button" class="bbd-btn warn" id="bbdGoHard">${_ic("flame",14)}<span>Хардкор</span></button>
          <button type="button" class="bbd-btn" id="bbdGoInf">${_ic("infinity",14)}<span>Бесконечный</span></button>
          <button type="button" class="bbd-btn" id="bbdGoTut">${_ic("book",14)}<span>Обучение</span></button>
          <button type="button" class="bbd-btn" data-daily="0">${_ic("calendar",14)}<span>День 1</span></button>
          <button type="button" class="bbd-btn" data-daily="1">${_ic("calendar",14)}<span>День 2</span></button>
          <button type="button" class="bbd-btn" data-daily="2">${_ic("calendar",14)}<span>День 3</span></button>
        </div>
        <div class="bbd-grid" style="margin-top:10px;">
          <button type="button" class="bbd-btn" id="bbdTpStart">${_ic("back",14)}<span>На старт</span></button>
          <button type="button" class="bbd-btn" id="bbdTpCp">${_ic("flag",14)}<span>К чекпоинту</span></button>
          <button type="button" class="bbd-btn" id="bbdTpFlag">${_ic("forward",14)}<span>К флагу / порталу</span></button>
          <button type="button" class="bbd-btn" id="bbdBonus">${_ic("key",14)}<span>Секрет. комната</span></button>
          <button type="button" class="bbd-btn on" id="bbdWin">${_ic("trophy",14)}<span>Мгновенная победа</span></button>
          <button type="button" class="bbd-btn danger" id="bbdLose">${_ic("alert",14)}<span>Экран поражения</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4><span>Симуляция роботов (в реальной игре)</span><span id="bbdSimStat" style="font:600 10.5px/1 var(--bbFontMono);color:#7ef6c9;">Остановлена</span></h4>
        <div class="bbd-row">
          <label style="display:inline-flex;align-items:center;gap:6px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;">
            Ботов:
            <select class="bbd-sel" id="bbdSimCount" style="min-width:64px;padding:5px 8px;">
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3" selected>3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;">
            <input type="checkbox" id="bbdSimCur" checked> Текущий уровень
          </label>
          <input type="number" class="bbd-inp" id="bbdSimLv" min="1" max="110" value="1" style="width:74px;">
          <label style="display:inline-flex;align-items:center;gap:5px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;"><input type="checkbox" id="bbdSimHard"> Хардкор</label>
          <label style="display:inline-flex;align-items:center;gap:5px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;"><input type="checkbox" id="bbdSimBoss"> Только боссы</label>
          <label style="display:inline-flex;align-items:center;gap:5px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;"><input type="checkbox" id="bbdSimAuto" checked> Авто-переход</label>
          <label style="display:inline-flex;align-items:center;gap:5px;font:600 11.5px/1 'Tektur',var(--bbFontFallback);color:#b8d7f2;"><input type="checkbox" id="bbdSimGod" checked> Бессмертие</label>
        </div>
        <div class="bbd-row" style="margin-top:8px;">
          <button type="button" class="bbd-btn on" id="bbdSimStart">${_ic("play",14)}<span>Запустить симуляцию</span></button>
          <button type="button" class="bbd-btn danger" id="bbdSimStop">${_ic("pause",14)}<span>Остановить</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Прогресс кампании и коллекции</h4>
        <div class="bbd-grid">
          <button type="button" class="bbd-btn on" id="bbdUnlockN">${_ic("unlock",14)}<span>Открыть 100 (Обычн.)</span></button>
          <button type="button" class="bbd-btn warn" id="bbdLockN">${_ic("lock",14)}<span>Сброс (Обычн.)</span></button>
          <button type="button" class="bbd-btn on" id="bbdUnlockH">${_ic("unlock",14)}<span>Открыть 100 (Хардкор)</span></button>
          <button type="button" class="bbd-btn warn" id="bbdLockH">${_ic("lock",14)}<span>Сброс (Хардкор)</span></button>
          <button type="button" class="bbd-btn" id="bbdMaxStars">${_ic("star",14)}<span>3 звезды везде</span></button>
          <button type="button" class="bbd-btn" id="bbdShards">${_ic("prism",14)}<span>10 радужн. осколков</span></button>
          <button type="button" class="bbd-btn warn" id="bbdClearShards">${_ic("close",14)}<span>Убрать осколки</span></button>
          <button type="button" class="bbd-btn" id="bbdCrystals">${_ic("crystal",14)}<span>Кристаллы уровня</span></button>
          <button type="button" class="bbd-btn danger" id="bbdResetSave">${_ic("trash",14)}<span>Полный сброс сейва</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Прогресс по мирам (текущий режим)</h4>
        <div class="bbd-worlds">${_worldProgHtml()}</div>
      </div>
    </div>

    <!-- TAB: ACHIEVEMENTS -->
    <div class="bbd-pane" data-pane="ach">
      <div class="bbd-sec">
        <h4><span id="bbdAchTitle">Достижения: 0 / 100</span>
          <span class="bbd-row" style="gap:6px;">
            <button type="button" class="bbd-btn sm on" id="bbdAchAll">${_ic("crown",12)}<span>Открыть все</span></button>
            <button type="button" class="bbd-btn sm danger" id="bbdAchReset">${_ic("trash",12)}<span>Сбросить все</span></button>
          </span>
        </h4>
        <div class="bbd-row" style="margin-bottom:8px;">
          <input type="text" class="bbd-inp grow" id="bbdAchSearch" placeholder="Поиск по названию или ID...">
          <button type="button" class="bbd-chip active" data-af="all">Все</button>
          <button type="button" class="bbd-chip" data-af="open">Открытые</button>
          <button type="button" class="bbd-chip" data-af="locked">Закрытые</button>
          <button type="button" class="bbd-chip" data-af="bronze">Медь</button>
          <button type="button" class="bbd-chip" data-af="silver">Серебро</button>
          <button type="button" class="bbd-chip" data-af="gold">Золото</button>
        </div>
        <div class="bbd-list" id="bbdAchList"></div>
      </div>
    </div>

    <!-- TAB: WORLD -->
    <div class="bbd-pane" data-pane="world">
      <div class="bbd-sec">
        <h4>Спавнер врагов (все 110+ видов)</h4>
        <div class="bbd-row">
          <input type="text" class="bbd-inp" id="bbdEnemyFilter" placeholder="Фильтр врагов..." style="width:170px;">
          <select class="bbd-sel" id="bbdEnemyType" style="min-width:210px;"></select>
          <button type="button" class="bbd-btn on" id="bbdSpawnEnemy">${_ic("skull",14)}<span>Спавн</span></button>
          <button type="button" class="bbd-btn" id="bbdSpawnIce">${_ic("snowflake",14)}<span>Ледяной блок</span></button>
          <button type="button" class="bbd-btn" id="bbdSpawnCoin">${_ic("coin",14)}<span>Монета</span></button>
          <button type="button" class="bbd-btn" id="bbdSpawnShard">${_ic("crystal",14)}<span>Кристалл</span></button>
        </div>
        <div class="bbd-row" style="margin-top:8px;">
          <select class="bbd-sel" id="bbdSpawnPuType" style="min-width:150px;">
            <option value="blast">Бластер</option>
            <option value="fire">Огонь</option>
            <option value="ice">Лёд</option>
            <option value="boots">Ботинки</option>
            <option value="star">Звезда</option>
          </select>
          <button type="button" class="bbd-btn" id="bbdSpawnPu">${_ic("sparkles",14)}<span>Спавн бонуса</span></button>
          <button type="button" class="bbd-btn" id="bbdFreezeAll">${_ic("ice",14)}<span>Заморозить всех</span></button>
          <button type="button" class="bbd-btn" id="bbdUnfreezeAll">${_ic("fire",14)}<span>Разморозить</span></button>
          <button type="button" class="bbd-btn warn" id="bbdClearBullets">${_ic("target",14)}<span>Очистить пули</span></button>
          <button type="button" class="bbd-btn danger" id="bbdKillAll">${_ic("trash",14)}<span>Убить всех врагов</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Модификаторы уровня</h4>
        <div class="bbd-grid">
          ${LEVEL_MODS.map(m=>`<button type="button" class="bbd-btn" data-lmod="${m.key}">${_ic(m.icon,14)}<span>${_esc(m.label)}</span></button>`).join("")}
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Тема мира, эффекты камеры и ретро-визуал</h4>
        <div class="bbd-row">
          <select class="bbd-sel" id="bbdThemeSel">${_worldOptionsHtml()}</select>
          <button type="button" class="bbd-btn" id="bbdApplyTheme">${_ic("globe",14)}<span>Применить тему</span></button>
          <button type="button" class="bbd-btn" id="bbdShake">${_ic("bolt",14)}<span>Тряска</span></button>
          <button type="button" class="bbd-btn" id="bbdSlowmo">${_ic("timer",14)}<span>Слоу-мо</span></button>
          <button type="button" class="bbd-btn" id="bbdHitstop">${_ic("pause",14)}<span>Хитстоп</span></button>
        </div>
        <div class="bbd-row" style="margin-top:8px;">
          <button type="button" class="bbd-btn" id="bbdLegBg">Ретро-фон</button>
          <button type="button" class="bbd-btn" id="bbdLegTex">Ретро-текстуры</button>
          <button type="button" class="bbd-btn" id="bbdLegMenu">Ретро-меню</button>
        </div>
      </div>
    </div>

    <!-- TAB: SCENES -->
    <div class="bbd-pane" data-pane="scenes">
      <div class="bbd-sec">
        <h4>Экраны и окна игры</h4>
        <div class="bbd-grid">
          ${SCREEN_BUTTONS.map(s=>`<button type="button" class="bbd-btn" data-screen="${s.id}">${_ic(s.icon,14)}<span>${_esc(s.label)}</span></button>`).join("")}
        </div>
      </div>
      <div class="bbd-sec">
        <h4>Фон главного меню (демо)</h4>
        <div class="bbd-row">
          <select class="bbd-sel" id="bbdDemoWorld">${_worldOptionsHtml()}</select>
          <button type="button" class="bbd-btn" id="bbdDemoBoss">${_ic("skull",14)}<span>Арена босса</span></button>
          <button type="button" class="bbd-btn" id="bbdDemoRun">${_ic("play",14)}<span>Обычный забег</span></button>
        </div>
      </div>
      <div class="bbd-sec">
        <h4><span id="bbdSceneTitle">Все катсцены и диалоги</span></h4>
        <div class="bbd-row" style="margin-bottom:8px;">
          <input type="text" class="bbd-inp grow" id="bbdSceneSearch" placeholder="Поиск по названию, ID или миру...">
          <select class="bbd-sel" id="bbdSceneWorld" style="min-width:170px;padding:6px 8px;font-size:11.5px;">
            <option value="all">Все миры</option>
            <option value="11">Лаборатория CHEN-7</option>
            <option value="-1">Вступление</option>
            <option value="-2">Финал и чёрная дыра</option>
            ${_worldOptionsHtml()}
          </select>
          <button type="button" class="bbd-chip active" data-sf="all">Все</button>
          <button type="button" class="bbd-chip" data-sf="cin">Катсцены</button>
          <button type="button" class="bbd-chip" data-sf="log">Диалоги</button>
        </div>
        <div class="bbd-list" id="bbdSceneList" style="max-height:310px;"></div>
      </div>
    </div>

    <!-- TAB: AUDIO / NETWORK -->
    <div class="bbd-pane" data-pane="audio">
      <div class="bbd-sec">
        <h4><span>Музыка и состояние звука</span>
          <span class="bbd-row" style="gap:6px;">
            <button type="button" class="bbd-btn sm" id="bbdMute">${_ic("mute",12)}<span>Вкл / Выкл звук</span></button>
            <button type="button" class="bbd-btn sm warn" id="bbdStopMusic">${_ic("pause",12)}<span>Стоп</span></button>
            <button type="button" class="bbd-btn sm" id="bbdTestNotify">${_ic("bell",12)}<span>Тест уведомления</span></button>
          </span>
        </h4>
        <div id="bbdAudioKv" class="bbd-kv" style="margin-bottom:10px;"></div>
        <div class="bbd-grid-sm" id="bbdMusicGrid"></div>
      </div>
      <div class="bbd-sec">
        <h4><span>Звуковые эффекты (SFX)</span>
          <input type="text" class="bbd-inp" id="bbdSfxSearch" placeholder="Поиск звука..." style="width:180px;padding:4px 8px;font-size:11px;">
        </h4>
        <div class="bbd-grid-sm" id="bbdSfxGrid" style="max-height:260px;overflow-y:auto;"></div>
      </div>
    </div>

    <!-- TAB: INSPECTOR -->
    <div class="bbd-pane" data-pane="inspector">
      <div class="bbd-sec">
        <h4><span>Телеметрия</span>
          <span class="bbd-row" style="gap:6px;">
            <button type="button" class="bbd-btn sm" id="bbdInspRefresh">${_ic("refresh",12)}<span>Обновить</span></button>
            <button type="button" class="bbd-btn sm" id="bbdInspCopy">${_ic("copy",12)}<span>Копировать JSON</span></button>
          </span>
        </h4>
        <div class="bbd-kv" id="bbdKv"></div>
      </div>
      <div class="bbd-sec">
        <h4><span id="bbdErrTitle">Ошибки времени выполнения (0)</span>
          <button type="button" class="bbd-btn sm warn" id="bbdErrClear">${_ic("trash",12)}<span>Очистить</span></button>
        </h4>
        <div id="bbdErrList" style="display:flex;flex-direction:column;gap:5px;max-height:140px;overflow-y:auto;"></div>
      </div>
      <div class="bbd-sec">
        <h4><span id="bbdStorTitle">Хранилище браузера (чувствительные ключи скрыты)</span></h4>
        <div class="bbd-stbar" id="bbdStorList"></div>
      </div>
      <div class="bbd-sec">
        <h4>Снимок состояния (JSON)</h4>
        <pre class="bbd-pre" id="bbdJson">{}</pre>
      </div>
    </div>

    <!-- TAB: CONSOLE -->
    <div class="bbd-pane" data-pane="console">
      <div class="bbd-sec" style="display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;">
        <h4><span>Консоль разработчика</span>
          <span class="bbd-row" style="gap:6px;">
            <button type="button" class="bbd-chip active" id="bbdConModeCmd">Команды</button>
            <button type="button" class="bbd-chip" id="bbdConModeJs">JS</button>
            <button type="button" class="bbd-btn sm" id="bbdConCopy">${_ic("copy",12)}<span>Копировать</span></button>
            <button type="button" class="bbd-btn sm warn" id="bbdConClear">${_ic("trash",12)}<span>Очистить</span></button>
          </span>
        </h4>
        <div class="bbd-row" style="gap:6px;">
          ${["help","state","god","sim start 3","sim stop","boss 0","killall","unlock all","cs cin:blackhole","errors"].map(q=>`<button type="button" class="bbd-chip" data-con-quick="${_esc(q)}">${_esc(q)}</button>`).join("")}
        </div>
        <div class="bbd-con-out" id="bbdConOut"></div>
        <div class="bbd-con-bar">
          <span id="bbdConPrompt" style="font:700 12px/1 var(--bbFontMono);color:#5ce9ff;min-width:22px;">&gt;</span>
          <input type="text" class="bbd-con-inp" id="bbdConInp" placeholder="Введите команду (help) или переключитесь на JS..." autocomplete="off" spellcheck="false">
          <button type="button" class="bbd-btn on sm" id="bbdConRun">${_ic("play",12)}<span>Выполнить</span></button>
        </div>
      </div>
    </div>

    <!-- TAB: BUILDS -->
    <div class="bbd-pane" data-pane="builds">
      <div class="bbd-sec">
        <h4><span>Сборки и скачивание (.apk / .exe)</span>
          <button type="button" class="bbd-btn sm" id="bbdBuildsReload">${_ic("refresh",12)}<span>Проверить</span></button>
        </h4>
        <div id="bbdBuildsEnv" style="font:600 11px/1.45 var(--bbFontMono);color:#9bc0df;margin-bottom:10px;"></div>
        <div id="bbdBuildsList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;"></div>
      </div>
    </div>

    <!-- TAB: DOCS -->
    <div class="bbd-pane" data-pane="docs">
      <div class="bbd-docs-wrap">
        <div class="bbd-docs-side">
          <div class="bbd-row" style="gap:6px;flex-wrap:nowrap;">
            <input type="text" class="bbd-inp grow" id="bbdDocsSearch" placeholder="Поиск документа..." style="min-width:0;">
            <button type="button" class="bbd-btn sm" id="bbdDocsReload" title="Обновить">${_ic("refresh",12)}</button>
          </div>
          <div class="bbd-docs-list" id="bbdDocsList"></div>
        </div>
        <div class="bbd-docs-main">
          <div class="bbd-doc-bar">
            <span class="bbd-doc-name" id="bbdDocTitle">Выберите документ слева</span>
            <div class="bbd-row" style="gap:6px;">
              <button type="button" class="bbd-btn sm" id="bbdDocZoomOut">−</button>
              <button type="button" class="bbd-btn sm" id="bbdDocZoomIn">+</button>
              <button type="button" class="bbd-btn sm" id="bbdDocRaw">Исходник</button>
              <button type="button" class="bbd-btn sm" id="bbdDocCopy">${_ic("copy",12)}<span>Копировать</span></button>
            </div>
          </div>
          <div class="bbd-doc-view bbd-md" id="bbdDocView" style="font-size:13px;"></div>
        </div>
      </div>
    </div>
  </div>
  <div id="bbDevToast"></div>
</div>`,document.body.appendChild(ov),ov.addEventListener("click",e=>{e.target===ov&&close()}),ov.querySelector("#bbDevClose").addEventListener("click",close),ov.querySelectorAll(".bbd-tab").forEach(t=>{t.addEventListener("click",()=>_setTab(t.dataset.tab))});const bindToggle=(id,fnName,label)=>{ov.querySelector(id).addEventListener("click",()=>{const a=_api();if(!a)return;const v=a[fnName]();_toast(label+": "+(v?"ВКЛ":"ВЫКЛ")),_sync()})};bindToggle("#bbdGod","toggleGod","Бессмертие"),bindToggle("#bbdInfLives","toggleInfLives","Беск. жизни"),bindToggle("#bbdInfJump","toggleInfJump","Беск. прыжки"),bindToggle("#bbdNoClip","toggleNoClip","Полёт"),bindToggle("#bbdHitboxes","toggleHitboxes","Хитбоксы"),bindToggle("#bbdHoming","toggleHoming","Автонаводка"),bindToggle("#bbdBossDbg","toggleBossDebug","Логи босса"),ov.querySelector("#bbdToggle2P").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.toggleTwoPlayer();_toast("2 игрока: "+(r.twoPlayer?"ВКЛ":"ВЫКЛ")),_sync()}),ov.querySelector("#bbdResetTimer").addEventListener("click",()=>{const a=_api();a&&(a.resetTimers(),_toast("Таймер восстановлен"),_sync())});const speedInp=ov.querySelector("#bbdSpeed");speedInp.addEventListener("input",()=>{const a=_api();if(!a)return;const v=a.setSpeedMul(speedInp.value);ov.querySelector("#bbdSpeedVal").textContent=Number(v).toFixed(2)+"x"}),ov.querySelector("#bbdSpeedReset").addEventListener("click",()=>{const a=_api();a&&(a.setSpeedMul(1),speedInp.value="1",ov.querySelector("#bbdSpeedVal").textContent="1.00x")}),ov.querySelectorAll("[data-pu]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const tgt=ov.querySelector("#bbdPuTarget").value;a.grantPowerup(b.dataset.pu,tgt),_toast("Бонус: "+b.dataset.pu+" ("+tgt+")"),_sync()})}),ov.querySelector("#bbdAddLives").addEventListener("click",()=>{const a=_api();a&&(_toast("Жизни: "+a.addLives(10)),_sync())}),ov.querySelector("#bbdAddScore").addEventListener("click",()=>{const a=_api();a&&(_toast("Счёт: "+a.addScore(1e4)),_sync())}),ov.querySelector("#bbdAddCoins").addEventListener("click",()=>{const a=_api();a&&(_toast("Монеты: "+a.addCoins(50)),_sync())}),ov.querySelector("#bbdApplyStatus").addEventListener("click",()=>{const a=_api();if(!a)return;const id=ov.querySelector("#bbdStatusSel").value,r=a.applyStatus(id,360);_toast(r&&r.ok?"Статус: "+id:"Нет активного игрока",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdClearStatus").addEventListener("click",()=>{const a=_api();a&&(a.clearStatus(),_toast("Статусы сняты"),_sync())}),ov.querySelector("#bbdTpXY").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.teleportXY(ov.querySelector("#bbdTpX").value,ov.querySelector("#bbdTpY").value);_toast(r&&r.ok?`ТП: ${r.x}, ${r.y}`:"Нет активного игрока",!!(r&&r.ok))}),ov.querySelector("#bbdSpawnBoss").addEventListener("click",()=>{const a=_api();if(!a)return;const wi=parseInt(ov.querySelector("#bbdBossWorld").value,10)||0,isMini=ov.querySelector("#bbdBossMini").checked;a.spawnBossNow(wi,isMini),close()}),ov.querySelector("#bbdBossHp1").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setBossHp(1);_toast(r&&r.ok?"HP босса = 1":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdBossHpFull").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setBossFullHp();_toast(r&&r.ok?"HP восстановлено":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelectorAll("[data-bphase]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setBossPhase(b.dataset.bphase);_toast(r&&r.ok?"Фаза "+r.phase:"Босс не активен",!!(r&&r.ok)),_sync()})}),ov.querySelector("#bbdBossFrost50").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.frostBoss(50,!1);_toast(r&&r.ok?"Обморожение: "+r.frost+"%":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdBossFrost100").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.frostBoss(100,!0);_toast(r&&r.ok?"Обморожение: 100%":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdBossFrost0").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.frostBoss(0,!0);_toast(r&&r.ok?"Лёд снят":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdBossBreak").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.breakBossShield();_toast(r&&r.ok?"Щит сломан":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelectorAll("[data-bubble]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.triggerRescueBubble(b.dataset.bubble||void 0);_toast(r&&r.ok?"Пузырь: "+r.type:"Нет игрока",!!(r&&r.ok))})}),ov.querySelector("#bbdExtract").addEventListener("click",()=>{const a=_api();a&&(a.triggerExtraction(),close())}),ov.querySelector("#bbdKillBoss").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.killBossNow();_toast(r&&r.ok?"Босс побеждён":"Босс не активен",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdGoNorm").addEventListener("click",()=>{const a=_api();a&&a.startLevel(ov.querySelector("#bbdLevelInp").value,{hard:!1,fresh:!0})}),ov.querySelector("#bbdGoHard").addEventListener("click",()=>{const a=_api();a&&a.startLevel(ov.querySelector("#bbdLevelInp").value,{hard:!0,fresh:!0})}),ov.querySelector("#bbdGoInf").addEventListener("click",()=>{const a=_api();a&&a.startEndless()}),ov.querySelector("#bbdGoTut").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.startTutorial();(!r||!r.ok)&&_toast("Обучение недоступно",!1)}),ov.querySelectorAll("[data-daily]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.startDaily(b.dataset.daily);(!r||!r.ok)&&_toast("Ежедневный режим недоступен",!1)})}),ov.querySelector("#bbdTpStart").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.teleportStart();_toast(r&&r.ok?"На старте":"Нет игрока",!!(r&&r.ok))}),ov.querySelector("#bbdTpCp").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.teleportCheckpoint();_toast(r&&r.ok?"У чекпоинта":"На уровне нет чекпоинта",!!(r&&r.ok))}),ov.querySelector("#bbdTpFlag").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.teleportFlag();_toast(r&&r.ok?"У флага/портала":"Нет игрока",!!(r&&r.ok))}),ov.querySelector("#bbdBonus").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.enterBonusRoom();_toast(r&&r.ok?"Вход в комнату":"На уровне нет двери",!!(r&&r.ok))}),ov.querySelector("#bbdWin").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.instantWin();(!r||!r.ok)&&_toast("Сначала запустите уровень",!1)}),ov.querySelector("#bbdLose").addEventListener("click",()=>{const a=_api();a&&a.forceGameOver()}),ov.querySelector("#bbdSimStart").addEventListener("click",()=>{const a=_api();if(!a||!a.startSim)return;const useCur=ov.querySelector("#bbdSimCur").checked,opts={count:parseInt(ov.querySelector("#bbdSimCount").value,10)||3,level:useCur?"current":parseInt(ov.querySelector("#bbdSimLv").value,10)||1,hard:ov.querySelector("#bbdSimHard").checked,bossOnly:ov.querySelector("#bbdSimBoss").checked,autoAdvance:ov.querySelector("#bbdSimAuto").checked,godMode:ov.querySelector("#bbdSimGod").checked},r=a.startSim(opts);_toast(r&&r.ok?"Симуляция запущена":"Ошибка запуска",!!(r&&r.ok)),_sync()}),ov.querySelector("#bbdSimStop").addEventListener("click",()=>{const a=_api();!a||!a.stopSim||(a.stopSim(),_toast("Симуляция остановлена"),_sync())}),ov.querySelector("#bbdUnlockN").addEventListener("click",()=>{const a=_api();a&&(a.unlockAllNormal(),_toast("Открыто 100 обычных"),_sync())}),ov.querySelector("#bbdLockN").addEventListener("click",()=>{const a=_api();a&&_armedConfirm("lockN","сбросить обычный режим",()=>{a.lockNormal(),_toast("Обычный сброшен"),_sync()})}),ov.querySelector("#bbdUnlockH").addEventListener("click",()=>{const a=_api();a&&(a.unlockAllHard(),_toast("Открыто 100 хардкорных"),_sync())}),ov.querySelector("#bbdLockH").addEventListener("click",()=>{const a=_api();a&&_armedConfirm("lockH","сбросить хардкор",()=>{a.lockHard(),_toast("Хардкор сброшен"),_sync()})}),ov.querySelector("#bbdMaxStars").addEventListener("click",()=>{const a=_api();a&&(a.maxLevelStars(),_toast("3 звезды на всех уровнях"),_sync())}),ov.querySelector("#bbdShards").addEventListener("click",()=>{const a=_api();a&&(a.collectAllShards(),_toast("10 радужных осколков"),_sync())}),ov.querySelector("#bbdClearShards").addEventListener("click",()=>{const a=_api();a&&(a.clearAllShards(),_toast("Осколки очищены"),_sync())}),ov.querySelector("#bbdCrystals").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.collectAllCrystals();_toast(`Кристаллы: ${r.got}/${r.total}`),_sync()}),ov.querySelector("#bbdResetSave").addEventListener("click",()=>{const a=_api();a&&_armedConfirm("resetSave","полный сброс сохранения",()=>{a.resetSave(),_toast("Сохранение сброшено"),_sync()})}),ov.querySelectorAll("[data-wprog-done]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setWorldProgress(b.dataset.wprogDone,!0);_toast(`Мир ${r.worldId} пройден (${r.total})`),_sync()})}),ov.querySelectorAll("[data-wprog-lock]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setWorldProgress(b.dataset.wprogLock,!1);_toast(`Мир ${r.worldId} сброшен (${r.total})`),_sync()})}),ov.querySelector("#bbdAchAll").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.unlockAllAchievements();_toast("Открыто достижений: "+r.count),_renderAchList(),_sync()}),ov.querySelector("#bbdAchReset").addEventListener("click",()=>{const a=_api();a&&_armedConfirm("achReset","сбросить все достижения",()=>{a.resetAchievements(),_toast("Достижения сброшены"),_renderAchList(),_sync()})}),ov.querySelector("#bbdAchSearch").addEventListener("input",e=>{_achSearch=e.target.value.trim().toLowerCase(),_renderAchList()}),ov.querySelectorAll("[data-af]").forEach(b=>{b.addEventListener("click",()=>{_achFilter=b.dataset.af,ov.querySelectorAll("[data-af]").forEach(x=>x.classList.toggle("active",x===b)),_renderAchList()})}),ov.querySelector("#bbdEnemyFilter").addEventListener("input",e=>{_enemySearch=e.target.value.trim().toLowerCase(),_populateEnemies()}),ov.querySelector("#bbdSpawnEnemy").addEventListener("click",()=>{const a=_api();if(!a)return;const type=ov.querySelector("#bbdEnemyType").value,r=a.spawnEnemy(type);_toast(r&&r.ok?"Спавн: "+type:"Нужен активный уровень",!!(r&&r.ok))}),ov.querySelector("#bbdSpawnIce").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.spawnIceBlock();_toast(r&&r.ok?"Ледяной блок создан":"Нужен активный уровень",!!(r&&r.ok))}),ov.querySelector("#bbdSpawnCoin").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.spawnCoin();_toast(r&&r.ok?"Монета создана":"Нужен активный уровень",!!(r&&r.ok))}),ov.querySelector("#bbdSpawnShard").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.spawnShard();_toast(r&&r.ok?"Кристалл создан":"Нужен активный уровень",!!(r&&r.ok))}),ov.querySelector("#bbdSpawnPu").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.spawnPowerup(ov.querySelector("#bbdSpawnPuType").value);_toast(r&&r.ok?"Бонус: "+r.type:"Нужен активный уровень",!!(r&&r.ok))}),ov.querySelector("#bbdFreezeAll").addEventListener("click",()=>{const a=_api();a&&(_toast("Заморожено: "+a.freezeAllEnemies(600).count),_sync())}),ov.querySelector("#bbdUnfreezeAll").addEventListener("click",()=>{const a=_api();a&&(_toast("Разморожено: "+a.unfreezeAllEnemies().count),_sync())}),ov.querySelector("#bbdClearBullets").addEventListener("click",()=>{const a=_api();a&&(_toast("Удалено пуль: "+a.clearBullets().cleared),_sync())}),ov.querySelector("#bbdKillAll").addEventListener("click",()=>{const a=_api();a&&(_toast("Убито: "+a.killAllEnemies().count),_sync())}),ov.querySelectorAll("[data-lmod]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();if(!a)return;const st=a.getState()||{},key=b.dataset.lmod,next=!(st.levelMods&&st.levelMods[key]);a.setLevelMod(key,next),_toast(key+": "+(next?"ВКЛ":"ВЫКЛ")),_sync()})}),ov.querySelector("#bbdApplyTheme").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.setWorldTheme(ov.querySelector("#bbdThemeSel").value);_toast("Тема: "+(r.name||r.worldId)),_sync()}),ov.querySelector("#bbdShake").addEventListener("click",()=>{const a=_api();a&&a.triggerShake(18)}),ov.querySelector("#bbdSlowmo").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.triggerSlowmo(1400,.32);_toast(r&&r.ok?"Слоу-мо 1.4с":"Недоступно",!!(r&&r.ok))}),ov.querySelector("#bbdHitstop").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.triggerHitstop(150);_toast(r&&r.ok?"Хитстоп 150мс":"Недоступно",!!(r&&r.ok))});const toggleLegacy=prop=>{const a=_api();if(!a)return;const st=a.getState()||{},cur=!!(st.legacy&&st.legacy[prop]),opts={};opts[prop]=!cur,a.setLegacyVisuals(opts),_toast("Legacy "+prop+": "+(cur?"ВЫКЛ":"ВКЛ")),_sync()};ov.querySelector("#bbdLegBg").addEventListener("click",()=>toggleLegacy("bg")),ov.querySelector("#bbdLegTex").addEventListener("click",()=>toggleLegacy("textures")),ov.querySelector("#bbdLegMenu").addEventListener("click",()=>toggleLegacy("menu")),ov.querySelectorAll("[data-screen]").forEach(b=>{b.addEventListener("click",()=>{const a=_api();a&&a.openScreen(b.dataset.screen)})}),ov.querySelector("#bbdDemoBoss").addEventListener("click",()=>{const a=_api();a&&a.previewMenuDemo(!0,parseInt(ov.querySelector("#bbdDemoWorld").value,10)||0)}),ov.querySelector("#bbdDemoRun").addEventListener("click",()=>{const a=_api();a&&a.previewMenuDemo(!1,parseInt(ov.querySelector("#bbdDemoWorld").value,10)||0)}),ov.querySelector("#bbdSceneSearch").addEventListener("input",e=>{_sceneSearch=e.target.value.trim().toLowerCase(),_renderSceneList()}),ov.querySelector("#bbdSceneWorld").addEventListener("change",e=>{_sceneWorld=e.target.value,_renderSceneList()}),ov.querySelectorAll("[data-sf]").forEach(b=>{b.addEventListener("click",()=>{_sceneFilter=b.dataset.sf,ov.querySelectorAll("[data-sf]").forEach(x=>x.classList.toggle("active",x===b)),_renderSceneList()})}),ov.querySelector("#bbdMute").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.toggleMute();_toast("Звук: "+(r.audioOn?"ВКЛ":"ВЫКЛ")),_sync()}),ov.querySelector("#bbdStopMusic").addEventListener("click",()=>{const a=_api();a&&(a.stopMusicNow(),_toast("Музыка остановлена"),_sync())}),ov.querySelector("#bbdTestNotify").addEventListener("click",()=>{const a=_api();if(!a)return;const r=a.sendTestNotify();_toast(r&&r.ok?"Уведомление отправлено":"Недоступно",!!(r&&r.ok))}),ov.querySelector("#bbdSfxSearch").addEventListener("input",e=>{_sfxSearch=e.target.value.trim().toLowerCase(),_renderSfxGrid()}),ov.querySelector("#bbdInspRefresh").addEventListener("click",()=>{_sync(),_renderInspectorExtras(),_toast("Обновлено")}),ov.querySelector("#bbdInspCopy").addEventListener("click",()=>{const a=_api();a&&_copyText(JSON.stringify(a.getState(),null,2),"JSON скопирован")}),ov.querySelector("#bbdErrClear").addEventListener("click",()=>{const a=_api();a&&(a.clearErrorLog(),_renderInspectorExtras(),_toast("Лог ошибок очищен"))});const setConMode=mode=>{_conMode=mode==="js"?"js":"cmd",ov.querySelector("#bbdConModeCmd").classList.toggle("active",_conMode==="cmd"),ov.querySelector("#bbdConModeJs").classList.toggle("active",_conMode==="js"),ov.querySelector("#bbdConPrompt").textContent=_conMode==="js"?"JS>":">",ov.querySelector("#bbdConInp").placeholder=_conMode==="js"?"Любой JS код (доступны api, state, sim, print, window)...":"Введите команду (help) или переключитесь на JS..."};ov.querySelector("#bbdConModeCmd").addEventListener("click",()=>setConMode("cmd")),ov.querySelector("#bbdConModeJs").addEventListener("click",()=>setConMode("js")),ov.querySelector("#bbdConClear").addEventListener("click",()=>{_conLog=[],_renderConLog()}),ov.querySelector("#bbdConCopy").addEventListener("click",()=>{_copyText(_conLog.map(x=>x.txt).join(`
`),"Лог консоли скопирован")});const runConInp=()=>{const inp=ov.querySelector("#bbdConInp"),raw=String(inp.value||"").trim();raw&&(inp.value="",_execConsole(raw))};ov.querySelector("#bbdConRun").addEventListener("click",runConInp),ov.querySelector("#bbdConInp").addEventListener("keydown",e=>{e.key==="Enter"?(e.preventDefault(),runConInp()):e.key==="ArrowUp"?(e.preventDefault(),_conHist.length&&(_conHistIdx=Math.min(_conHist.length-1,_conHistIdx+1),e.currentTarget.value=_conHist[_conHistIdx])):e.key==="ArrowDown"&&(e.preventDefault(),_conHistIdx>0?(_conHistIdx--,e.currentTarget.value=_conHist[_conHistIdx]):(_conHistIdx=-1,e.currentTarget.value=""))}),ov.querySelectorAll("[data-con-quick]").forEach(b=>{b.addEventListener("click",()=>{setConMode("cmd"),_execConsole(b.dataset.conQuick)})}),_conLog.length||_pushCon("sys","Консоль разработчика готова. Введите help для списка команд или переключитесь на режим JS.");const buildsReload=ov.querySelector("#bbdBuildsReload");buildsReload&&buildsReload.addEventListener("click",()=>_loadBuilds(!0)),ov.querySelector("#bbdDocsSearch").addEventListener("input",e=>{_docsSearch=e.target.value.trim().toLowerCase(),_renderDocsList()}),ov.querySelector("#bbdDocsReload").addEventListener("click",()=>{_docCache.clear(),_loadDocsList(!0)}),ov.querySelector("#bbdDocZoomOut").addEventListener("click",()=>{_docFontPx=Math.max(10,_docFontPx-1),ov.querySelector("#bbdDocView").style.fontSize=_docFontPx+"px"}),ov.querySelector("#bbdDocZoomIn").addEventListener("click",()=>{_docFontPx=Math.min(20,_docFontPx+1),ov.querySelector("#bbdDocView").style.fontSize=_docFontPx+"px"}),ov.querySelector("#bbdDocRaw").addEventListener("click",e=>{_docRawMode=!_docRawMode,e.currentTarget.classList.toggle("on",_docRawMode),_renderDocContent()}),ov.querySelector("#bbdDocCopy").addEventListener("click",()=>{_docRaw&&_copyText(_docRaw,"Markdown скопирован")}),ov.querySelector("#bbdDocView").addEventListener("click",e=>{const a=e.target.closest("[data-doc-link]");a&&(e.preventDefault(),_openDoc(a.dataset.docLink))})}function _setTab(name){_tab=name;const ov=document.getElementById("bbDevOv");if(ov){if(ov.querySelectorAll(".bbd-tab").forEach(t=>{const on=t.dataset.tab===name;t.classList.toggle("active",on),t.setAttribute("aria-selected",on?"true":"false")}),ov.querySelectorAll(".bbd-pane").forEach(p=>p.classList.toggle("active",p.dataset.pane===name)),name==="ach")_renderAchList();else if(name==="world")_populateEnemies();else if(name==="scenes")_renderSceneList();else if(name==="audio")_renderMusicGrid(),_renderSfxGrid();else if(name==="inspector")_renderInspectorExtras();else if(name==="console"){_renderConLog();const ci=ov.querySelector("#bbdConInp");ci&&setTimeout(()=>ci.focus(),20)}else name==="builds"?!_buildsData&&!_buildsLoading?_loadBuilds(!1):_renderBuilds():name==="docs"&&!_docsList.length&&!_docsLoading&&_loadDocsList(!1);_sync()}}function _populateEnemies(){const a=_api(),sel=document.getElementById("bbdEnemyType");if(!a||!sel)return;const prev=sel.value,list=(a.getEnemyTypes?a.getEnemyTypes():[]).filter(k=>!_enemySearch||k.toLowerCase().includes(_enemySearch));sel.innerHTML=list.length?list.map(k=>`<option value="${_esc(k)}">${_esc(k)}</option>`).join(""):'<option value="">Не найдено</option>',prev&&list.includes(prev)&&(sel.value=prev)}function _renderAchList(){const a=_api(),listEl=document.getElementById("bbdAchList"),titleEl=document.getElementById("bbdAchTitle");if(!a||!listEl||!titleEl)return;const all=a.getAchievements?a.getAchievements():[],unlockedCount=all.filter(x=>x.unlocked).length;titleEl.textContent=`Достижения: ${unlockedCount} / ${all.length}`;const filtered=all.filter(item=>!(_achFilter==="open"&&!item.unlocked||_achFilter==="locked"&&item.unlocked||_achFilter==="bronze"&&!(item.rarity==="common"||item.rarity==="bronze")||_achFilter==="silver"&&!(item.rarity==="rare"||item.rarity==="silver")||_achFilter==="gold"&&!(item.rarity==="epic"||item.rarity==="legendary"||item.rarity==="gold")||_achSearch&&!(String(item.title).toLowerCase().includes(_achSearch)||String(item.id).toLowerCase().includes(_achSearch))));if(!filtered.length){listEl.innerHTML='<div class="bbd-item-s" style="padding:12px;">Ничего не найдено</div>';return}listEl.innerHTML=filtered.map(item=>`
      <div class="bbd-item ${item.unlocked?"done":""}">
        <div class="bbd-item-l">
          <div style="flex-shrink:0;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">${_achIc(item.id,22)}</div>
          <div style="min-width:0;">
            <div class="bbd-item-t">${_esc(item.title)}</div>
            <div class="bbd-item-s">${_esc(item.id)} · ${_esc(item.rarity)}</div>
          </div>
        </div>
        <button type="button" class="bbd-btn sm ${item.unlocked?"warn":"on"}" data-ach-id="${_esc(item.id)}" data-ach-open="${item.unlocked?"1":"0"}">
          ${_ic(item.unlocked?"lock":"unlock",12)}<span>${item.unlocked?"Снять":"Открыть"}</span>
        </button>
      </div>`).join(""),listEl.querySelectorAll("[data-ach-id]").forEach(btn=>{btn.addEventListener("click",()=>{const api=_api();if(!api)return;const id=btn.dataset.achId;btn.dataset.achOpen==="1"?api.lockAchievement(id):api.unlockAchievement(id),_renderAchList(),_sync()})})}function _renderSceneList(){const a=_api(),listEl=document.getElementById("bbdSceneList"),titleEl=document.getElementById("bbdSceneTitle");if(!a||!listEl)return;const all=a.getCutsceneList?a.getCutsceneList():[],cinCount=all.filter(c=>c.group==="cin").length,logCount=all.filter(c=>c.group==="log").length;titleEl&&(titleEl.textContent=`Все катсцены и диалоги (${all.length} · катсцен: ${cinCount}, диалогов: ${logCount})`);const filtered=all.filter(c=>{if(_sceneFilter!=="all"&&c.group!==_sceneFilter||_sceneWorld!=="all"&&String(c.world)!==String(_sceneWorld))return!1;const hay=(c.id+" "+(c.title||"")+" "+c.kind+" w"+c.world).toLowerCase();return!(_sceneSearch&&!hay.includes(_sceneSearch))});if(!filtered.length){listEl.innerHTML='<div class="bbd-item-s" style="padding:12px;">Сцены не найдены</div>';return}listEl.innerHTML=filtered.map(c=>`
      <div class="bbd-item ${c.unlocked?"done":""}">
        <div class="bbd-item-l">
          ${_ic(c.group==="cin"?"play":"book",14)}
          <div style="min-width:0;">
            <div class="bbd-item-t">${_esc(c.title||c.id)}</div>
            <div class="bbd-item-s">${c.group==="cin"?"КАТСЦЕНА":"ДИАЛОГ"} · ${_esc(c.id)} · мир ${_esc(c.world)}</div>
          </div>
        </div>
        <button type="button" class="bbd-btn sm" data-replay-id="${_esc(c.id)}" data-replay-w="${_esc(c.world)}">${_ic("play",12)}<span>Смотреть</span></button>
      </div>`).join(""),listEl.querySelectorAll("[data-replay-id]").forEach(btn=>{btn.addEventListener("click",()=>{const api=_api();if(!api)return;const w=parseInt(btn.dataset.replayW,10),r=api.replayCinematic(btn.dataset.replayId,isNaN(w)?0:w);(!r||!r.ok)&&_toast("Не удалось запустить сцену",!1)})})}function _pushCon(cls,txt){_conLog.push({cls:cls||"sys",txt:String(txt??"")}),_conLog.length>220&&_conLog.splice(0,_conLog.length-220),_renderConLog()}function _renderConLog(){const out=document.getElementById("bbdConOut");out&&(out.innerHTML=_conLog.map(x=>`<div class="bbd-con-line ${_esc(x.cls)}">${_esc(x.txt)}</div>`).join(""),out.scrollTop=out.scrollHeight)}function _fmtVal(v){if(v===void 0)return"undefined";if(typeof v=="string")return v;try{return JSON.stringify(v,null,2)}catch{return String(v)}}function _runJs(code){if(window.BB_BUILD_DEV!==!0){console.warn("[devmenu] eval disabled in release"),_pushCon("err","JS eval отключён в релизной сборке");return}if(!_isAuth())return _pushCon("err","Доступ запрещён: требуется роль разработчика");const api=_api(),state=api?api.getState():null,sim=window.BBSim||null,print=(...args)=>_pushCon("ok",args.map(_fmtVal).join(" "));try{const fn=new Function("api","state","sim","print","window",`"use strict"; return (async () => {
`+code+`
})();`);Promise.resolve(fn(api,state,sim,print,window)).then(res=>{res!==void 0?_pushCon("ok",_fmtVal(res)):_pushCon("sys","OK"),_sync()}).catch(err=>_pushCon("err","JS Error: "+(err&&err.message?err.message:String(err))))}catch{try{const res2=new Function("api","state","sim","print","window",'"use strict"; return ('+code+");")(api,state,sim,print,window);_pushCon("ok",_fmtVal(res2)),_sync()}catch(err2){_pushCon("err","JS Error: "+(err2&&err2.message?err2.message:String(err2)))}}}function _execConsole(raw){if(!_isAuth()){_pushCon("err","Доступ запрещён");return}if(_conHist.unshift(raw),_conHist.length>50&&_conHist.pop(),_conHistIdx=-1,_pushCon("in",(_conMode==="js"?"JS> ":"> ")+raw),_conMode==="js"){_runJs(raw);return}if(raw.toLowerCase().startsWith("js ")){_runJs(raw.slice(3));return}const a=_api();if(!a){_pushCon("err","API недоступен");return}const parts=raw.split(/\s+/),cmd=(parts[0]||"").toLowerCase(),arg1=parts[1],arg2=parts[2],rest=parts.slice(1).join(" ");try{switch(cmd){case"help":_pushCon("sys",["Команды: help, clear, state, god, inflives, infjump, fly, hitbox, homing, bosslog, 2p, speed <x>","Уровни: lv <1-110> [hard], endless, tut, daily <1-3>, win, lose, tp <start|cp|flag|x y>, bonus","Босс: boss <0-10> [mini], bosshp <n|full>, bossphase <1-3>, frost <0-100>, killboss, extract, bubble [type]","Игрок/Мир: give <blast|fire|ice|boots|star|lives|score|coins|reset> [n], status <id|clear>","Враги/Сцена: spawn <enemy|ice|coin|shard|pu> [arg], freeze, unfreeze, killall, clearbullets, mod <name>, theme <0-10>, shake [p], slowmo, hitstop","Прогресс: unlock <normal|hard|all>, stars, ach <all|reset|unlock id|lock id>","Экраны/Звук: screen <id>, cs <id> [world], music <track|stop>, sfx <name>, mute","Симуляция: sim start [1-5] [lv] [adventure|infinite|boss|tower|portal|convoy|purge|coins|autoscroll|objectives] [hard] [noauto] [nogod] | sim stop | sim status","Система: errors [clear], storage, js <код>"].join(`
`));break;case"clear":_conLog=[],_renderConLog();break;case"state":_pushCon("ok",_fmtVal(a.getState()));break;case"god":_pushCon("ok","godMode: "+a.toggleGod());break;case"inflives":_pushCon("ok","infiniteLives: "+a.toggleInfLives());break;case"infjump":_pushCon("ok","infiniteJump: "+a.toggleInfJump());break;case"fly":case"noclip":_pushCon("ok","noClip: "+a.toggleNoClip());break;case"hitbox":_pushCon("ok","hitboxes: "+a.toggleHitboxes());break;case"homing":_pushCon("ok","homing: "+a.toggleHoming());break;case"bosslog":_pushCon("ok","bossDebug: "+a.toggleBossDebug());break;case"2p":_pushCon("ok",_fmtVal(a.toggleTwoPlayer()));break;case"speed":_pushCon("ok","speedMul: "+a.setSpeedMul(Number(arg1)||1));break;case"lv":_pushCon("ok",_fmtVal(a.startLevel(arg1||1,{hard:arg2==="hard",fresh:!0})));break;case"endless":_pushCon("ok",_fmtVal(a.startEndless()));break;case"tut":_pushCon("ok",_fmtVal(a.startTutorial()));break;case"daily":_pushCon("ok",_fmtVal(a.startDaily((Number(arg1)||1)-1)));break;case"boss":_pushCon("ok",_fmtVal(a.spawnBossNow(Number(arg1)||0,arg2==="mini")));break;case"bosshp":_pushCon("ok",_fmtVal(arg1==="full"?a.setBossFullHp():a.setBossHp(Number(arg1)||1)));break;case"bossphase":_pushCon("ok",_fmtVal(a.setBossPhase(Number(arg1)||2)));break;case"frost":_pushCon("ok",_fmtVal(a.frostBoss(Number(arg1)||100,!0)));break;case"killboss":_pushCon("ok",_fmtVal(a.killBossNow()));break;case"extract":_pushCon("ok",_fmtVal(a.triggerExtraction()));break;case"bubble":_pushCon("ok",_fmtVal(a.triggerRescueBubble(arg1==="auto"?void 0:arg1)));break;case"give":arg1==="lives"?_pushCon("ok","lives: "+a.addLives(Number(arg2)||10)):arg1==="score"?_pushCon("ok","score: "+a.addScore(Number(arg2)||1e4)):arg1==="coins"?_pushCon("ok","coins: "+a.addCoins(Number(arg2)||50)):_pushCon("ok",_fmtVal(a.grantPowerup(arg1||"blast","all")));break;case"status":_pushCon("ok",_fmtVal(arg1==="clear"?a.clearStatus():a.applyStatus(arg1||"chill",360)));break;case"tp":arg1==="start"?_pushCon("ok",_fmtVal(a.teleportStart())):arg1==="cp"?_pushCon("ok",_fmtVal(a.teleportCheckpoint())):arg1==="flag"?_pushCon("ok",_fmtVal(a.teleportFlag())):_pushCon("ok",_fmtVal(a.teleportXY(Number(arg1)||120,Number(arg2)||320)));break;case"bonus":_pushCon("ok",_fmtVal(a.enterBonusRoom()));break;case"spawn":arg1==="ice"?_pushCon("ok",_fmtVal(a.spawnIceBlock())):arg1==="coin"?_pushCon("ok",_fmtVal(a.spawnCoin())):arg1==="shard"?_pushCon("ok",_fmtVal(a.spawnShard())):arg1==="pu"?_pushCon("ok",_fmtVal(a.spawnPowerup(arg2||"blast"))):_pushCon("ok",_fmtVal(a.spawnEnemy(arg1||"walker")));break;case"freeze":_pushCon("ok",_fmtVal(a.freezeAllEnemies(600)));break;case"unfreeze":_pushCon("ok",_fmtVal(a.unfreezeAllEnemies()));break;case"killall":_pushCon("ok",_fmtVal(a.killAllEnemies()));break;case"clearbullets":_pushCon("ok",_fmtVal(a.clearBullets()));break;case"mod":{const st=a.getState()||{},next=!(st.levelMods&&st.levelMods[arg1]);_pushCon("ok",_fmtVal(a.setLevelMod(arg1,next)));break}case"theme":_pushCon("ok",_fmtVal(a.setWorldTheme(Number(arg1)||0)));break;case"shake":_pushCon("ok",_fmtVal(a.triggerShake(Number(arg1)||18)));break;case"slowmo":_pushCon("ok",_fmtVal(a.triggerSlowmo(1400,.32)));break;case"hitstop":_pushCon("ok",_fmtVal(a.triggerHitstop(150)));break;case"win":_pushCon("ok",_fmtVal(a.instantWin()));break;case"lose":_pushCon("ok",_fmtVal(a.forceGameOver()));break;case"unlock":arg1==="hard"?_pushCon("ok",_fmtVal(a.unlockAllHard())):arg1==="all"?(a.unlockAllNormal(),a.unlockAllHard(),_pushCon("ok","Открыты 100 обычных и 100 хардкорных")):_pushCon("ok",_fmtVal(a.unlockAllNormal()));break;case"stars":_pushCon("ok",_fmtVal(a.maxLevelStars()));break;case"ach":arg1==="all"?_pushCon("ok",_fmtVal(a.unlockAllAchievements())):arg1==="reset"?_pushCon("ok",_fmtVal(a.resetAchievements())):arg1==="unlock"?_pushCon("ok",_fmtVal(a.unlockAchievement(arg2))):arg1==="lock"?_pushCon("ok",_fmtVal(a.lockAchievement(arg2))):_pushCon("sys","ach <all|reset|unlock id|lock id>");break;case"screen":_pushCon("ok",_fmtVal(a.openScreen(arg1||"main")));break;case"cs":_pushCon("ok",_fmtVal(a.replayCinematic(arg1||"cin:prologue",arg2!=null?Number(arg2):0)));break;case"music":_pushCon("ok",_fmtVal(arg1==="stop"?a.stopMusicNow():a.playMusicTrack(arg1||"menu")));break;case"sfx":_pushCon("ok",_fmtVal(a.playSfx(arg1||"coin")));break;case"mute":_pushCon("ok",_fmtVal(a.toggleMute()));break;case"sim":if(arg1==="stop")_pushCon("ok",_fmtVal(a.stopSim()));else if(arg1==="status")_pushCon("ok",_fmtVal(a.getSimState()));else{const flags=parts.slice(2).map(x=>String(x).toLowerCase()),numArgs=flags.filter(x=>/^\d+$/.test(x)).map(Number),_modes=["infinite","endless","portal","convoy","purge","coins","autoscroll","objectives","boss","tower","adventure"],modeFlag=flags.find(x=>_modes.includes(x))||"adventure",opts={count:numArgs[0]||3,level:numArgs[1]||"current",mode:modeFlag==="endless"?"infinite":modeFlag,hard:flags.includes("hard"),bossOnly:modeFlag==="boss"||modeFlag==="tower",autoAdvance:!flags.includes("noauto"),godMode:!flags.includes("nogod")};_pushCon("ok",_fmtVal(a.startSim(opts)))}break;case"errors":arg1==="clear"?(a.clearErrorLog(),_pushCon("ok","Лог ошибок очищен")):_pushCon("ok",_fmtVal(a.getErrorLog()));break;case"storage":_pushCon("ok",_fmtVal(a.getStorageSummary()));break;default:_pushCon("err","Неизвестная команда: "+cmd+(rest?" "+rest:"")+". Введите help или переключитесь на JS.")}_sync()}catch(err){_pushCon("err","Ошибка: "+(err&&err.message?err.message:String(err)))}}function _renderMusicGrid(){const a=_api(),el=document.getElementById("bbdMusicGrid");if(!a||!el||el.dataset.filled==="1")return;const tracks=a.getMusicTracks?a.getMusicTracks():[];el.innerHTML=tracks.map(t=>`<button type="button" class="bbd-btn sm" data-track="${_esc(t)}">${_ic("volume",12)}<span>${_esc(t)}</span></button>`).join(""),el.dataset.filled="1",el.querySelectorAll("[data-track]").forEach(btn=>{btn.addEventListener("click",()=>{const api=_api();api&&(api.playMusicTrack(btn.dataset.track),_toast("Трек: "+btn.dataset.track),_sync())})})}function _renderSfxGrid(){const a=_api(),el=document.getElementById("bbdSfxGrid");if(!a||!el)return;const names=(a.getSfxNames?a.getSfxNames():[]).filter(n=>!_sfxSearch||n.toLowerCase().includes(_sfxSearch));el.innerHTML=names.map(n=>`<button type="button" class="bbd-btn sm" data-sfx="${_esc(n)}">${_ic("sparkles",11)}<span>${_esc(n)}</span></button>`).join(""),el.querySelectorAll("[data-sfx]").forEach(btn=>{btn.addEventListener("click",()=>{const api=_api();api&&api.playSfx(btn.dataset.sfx)})})}function _renderInspectorExtras(){const a=_api();if(!a)return;const errList=document.getElementById("bbdErrList"),errTitle=document.getElementById("bbdErrTitle");if(errList&&errTitle&&a.getErrorLog){const errs=a.getErrorLog();errTitle.textContent=`Ошибки времени выполнения (${errs.length})`,errList.innerHTML=errs.length?errs.map(e=>`<div class="bbd-err">[${_esc(e.t)}] ${_esc(e.kind)}: ${_esc(e.msg)}${e.src?" ("+_esc(e.src)+")":""}</div>`).join(""):'<div class="bbd-item-s" style="padding:4px;">Ошибок не зафиксировано</div>'}const storList=document.getElementById("bbdStorList"),storTitle=document.getElementById("bbdStorTitle");if(storList&&storTitle&&a.getStorageSummary){const st=a.getStorageSummary();storTitle.textContent=`Хранилище браузера: ${st.count} ключей · ${_fmtBytes(st.totalBytes)}`,storList.innerHTML=st.items.map(it=>`
        <div class="bbd-strow">
          <span class="k" title="${_esc(it.key)}">${_esc(it.key)}</span>
          <span class="b">${_fmtBytes(it.bytes)}</span>
          <span class="p ${it.redacted?"red":""}">${_esc(it.preview)}</span>
        </div>`).join("")}}async function _authHeader(){if(!window.License||typeof window.License.accessToken!="function")return"";try{const t=await window.License.accessToken();return t?"Bearer "+t:""}catch{return""}}async function _loadBuilds(forceToast){if(!_buildsLoading){_buildsLoading=!0,_buildsError="",_renderBuilds();try{const auth=await _authHeader();if(!auth)throw new Error("Требуется активная сессия разработчика Supabase");const res=await fetch("/api/dev/builds",{headers:{Authorization:auth},cache:"no-store"});if(res.status===401)throw new Error("Сессия истекла — выполните вход заново");if(res.status===403)throw new Error("Сервер отклонил доступ: нет роли разработчика");if(res.status===404)throw new Error("Сервер не поддерживает /api/dev/builds (локальный оффлайн-клиент)");if(!res.ok)throw new Error("Ошибка сервера: HTTP "+res.status);_buildsData=await res.json(),forceToast&&_toast("Статус сборок обновлён")}catch(e){_buildsError=e&&e.message?e.message:"Не удалось проверить сборки",forceToast&&_toast(_buildsError)}finally{_buildsLoading=!1,_renderBuilds()}}}async function _downloadBuild(target,fallbackName){if(!(_buildsDownloading||!target||!new Set(["apk","exe-setup","exe-run"]).has(target))){_buildsDownloading=target,_renderBuilds();try{const auth=await _authHeader();if(!auth)throw new Error("Требуется активная сессия разработчика");const res=await fetch("/api/dev/builds/download?target="+encodeURIComponent(target),{headers:{Authorization:auth},cache:"no-store"});if(!res.ok)throw res.status===404?new Error("Файл сборки не найден на сервере"):res.status===401||res.status===403?new Error("Нет доступа разработчика"):new Error("Ошибка загрузки: HTTP "+res.status);const blob=await res.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url,a.download=String(fallbackName||target+".bin").replace(/[^A-Za-z0-9._\-() ]+/g,"_"),document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(url),4e3),_toast("Загрузка начата: "+a.download)}catch(e){_toast(e&&e.message?e.message:"Не удалось скачать сборку")}finally{_buildsDownloading="",_renderBuilds()}}}function _renderBuilds(){const ov=document.getElementById("bbDevOv");if(!ov)return;const envEl=ov.querySelector("#bbdBuildsEnv"),listEl=ov.querySelector("#bbdBuildsList");if(!envEl||!listEl)return;if(_buildsLoading){envEl.textContent="Проверка готовых файлов в dist/ и android/...",listEl.innerHTML="";return}if(_buildsError){envEl.innerHTML='<span style="color:#ff8a9c;">'+_esc(_buildsError)+"</span>",listEl.innerHTML="";return}const data=_buildsData||{env:null,builds:[]},env=data.env||{},flag=(ok,lbl)=>`<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px;color:${ok?"#55f2b3":"#9aa9c2"};">${_ic(ok?"check":"warn",11)}<span>${_esc(lbl)}</span></span>`;envEl.innerHTML=`<div style="margin-bottom:6px;">Платформа сервера: <b>${_esc(env.platform||"unknown")}</b> · ${flag(env.canBuildApk,"Сборка APK")}${flag(env.canBuildExe,"Сборка EXE")}${flag(env.hasDistDir,"Папка dist/")}</div>`+(!env.canBuildApk||!env.canBuildExe?'<div style="color:#c9d6ea;font-weight:500;">В текущем облачном веб-контейнере не установлены Android SDK/JDK и Wine/NSIS, а папка с готовыми файлами отсутствует. После сборки на вашем ПК файлы в dist/ или android/app/build/outputs/apk/ автоматически станут доступны здесь для скачивания.</div>':"");const items=Array.isArray(data.builds)?data.builds:[],notes={apk:"Установочный пакет Android (Capacitor).","exe-setup":"Полный мастер установки Windows (NSIS).","exe-run":"Портативный запускаемый .exe (требует соседнюю папку с ресурсами)."};listEl.innerHTML=items.map(it=>{const busy=_buildsDownloading===it.target,statusTxt=it.available?`Готово · ${_esc(_fmtBytes(it.size||0))}`:"Не собрано на сервере",statusCol=it.available?"#55f2b3":"#ffd24a",fileLine=it.available?`<div style="font:600 11px/1.3 var(--bbFontMono);color:#d6e9ff;word-break:break-all;margin:4px 0;">${_esc(it.fileName||"")}</div>`:`<div style="font:600 10px/1.35 var(--bbFontMono);color:#9bc0df;background:rgba(8,14,26,0.7);border:1px solid rgba(110,160,210,0.22);border-radius:6px;padding:6px 8px;margin:6px 0;word-break:break-all;">${_esc(it.command||"")}</div>`;return`<div style="border:1px solid ${it.available?"rgba(85,242,179,0.4)":"rgba(130,170,210,0.24)"};border-radius:10px;padding:12px;background:rgba(8,16,30,0.75);display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font:700 13px/1.2 'Tektur',var(--bbFontFallback);color:#eef6ff;display:inline-flex;align-items:center;gap:6px;">${_ic("box",14)}<span>${_esc(it.label||it.target)}</span></b>
        </div>
        <div style="font:600 11px/1.3 var(--bbFontMono);color:${statusCol};">${statusTxt}</div>
        <div style="font:500 11px/1.35 'Tektur',var(--bbFontFallback);color:#9ab0c8;">${_esc(notes[it.target]||"")}</div>
        ${fileLine}
        <div style="display:flex;gap:6px;margin-top:auto;padding-top:4px;">
          <button type="button" class="bbd-btn sm ${it.available?"on":""}" data-dl-target="${_esc(it.target)}" data-dl-name="${_esc(it.fileName||"")}" ${it.available&&!busy?"":'disabled style="opacity:0.45;cursor:not-allowed;"'}>${_ic("save",12)}<span>${busy?"Загрузка...":"Скачать"}</span></button>
          <button type="button" class="bbd-btn sm" data-copy-cmd="${_esc(it.command||"")}">${_ic("copy",12)}<span>Команда</span></button>
        </div>
      </div>`}).join(""),listEl.querySelectorAll("[data-dl-target]").forEach(btn=>{btn.addEventListener("click",()=>{btn.disabled||_downloadBuild(btn.dataset.dlTarget,btn.dataset.dlName)})}),listEl.querySelectorAll("[data-copy-cmd]").forEach(btn=>{btn.addEventListener("click",()=>{const cmd=btn.dataset.copyCmd||"";cmd&&(navigator.clipboard&&typeof navigator.clipboard.writeText=="function"?navigator.clipboard.writeText(cmd).then(()=>_toast("Команда скопирована")).catch(()=>_toast(cmd)):_toast(cmd))})})}let _bundleDocsMap=null;async function _loadDocsFromBundle(){const res=await fetch("assets/dev-docs.json",{cache:"no-store"});if(!res.ok)throw new Error("HTTP "+res.status);const data=await res.json(),arr=Array.isArray(data&&data.docs)?data.docs:[];_bundleDocsMap=new Map;for(const d of arr)d&&d.name&&typeof d.content=="string"&&_bundleDocsMap.set(d.name,d.content);return arr.map(d=>({name:d.name,title:d.title||d.name,size:d.size||(d.content?d.content.length:0),group:d.group||"systems"}))}async function _loadDocsList(forceToast){if(!_docsLoading){_docsLoading=!0,_docsError="",_renderDocsList();try{const isLocalClient=/^file:$|^capacitor:$|^ionic:$|^app:$/i.test(location.protocol||"");let list=null;if(!isLocalClient){const auth=await _authHeader();if(auth){let res=null;try{res=await fetch("/api/dev/docs",{headers:{Authorization:auth},cache:"no-store"})}catch{res=null}if(res){if(res.status===401)throw new Error("Сессия истекла — выполните вход заново");if(res.status===403)throw new Error("Сервер отклонил доступ: нет роли разработчика");if(res.ok){const data=await res.json();_bundleDocsMap=null,list=Array.isArray(data.docs)?data.docs:[]}else if(res.status!==404&&res.status!==405&&res.status!==501)throw new Error("Ошибка сервера: HTTP "+res.status)}}else{let probe404=!1;try{const p=await fetch("/api/dev/docs",{cache:"no-store"});if(probe404=p.status===404||p.status===405||p.status===501,!probe404)throw new Error("Требуется активная сессия разработчика Supabase")}catch(pe){if(pe&&/Supabase/.test(pe.message))throw pe;probe404=!0}if(!probe404)throw new Error("Требуется активная сессия разработчика Supabase")}}if(list===null&&(list=await _loadDocsFromBundle()),_docsList=list,forceToast&&_toast("Список обновлён ("+_docsList.length+")"),!_docActiveName&&_docsList.length){const preferred=_docsList.find(d=>d.name==="README.md")||_docsList.find(d=>d.name==="PROJECT_STATUS.md")||_docsList[0];_openDoc(preferred.name)}}catch(e){_docsError=e&&e.message?e.message:"Не удалось загрузить документацию"}finally{_docsLoading=!1,_renderDocsList()}}}function _renderDocsList(){const listEl=document.getElementById("bbdDocsList");if(!listEl)return;if(_docsLoading){listEl.innerHTML='<div class="bbd-item-s" style="padding:10px;">Загрузка списка...</div>';return}if(_docsError){listEl.innerHTML=`<div class="bbd-err">${_esc(_docsError)}</div>`;return}const filtered=_docsList.filter(d=>_docsSearch?(d.name+" "+(d.title||"")).toLowerCase().includes(_docsSearch):!0);if(!filtered.length){listEl.innerHTML='<div class="bbd-item-s" style="padding:10px;">Документы не найдены</div>';return}const groups={};for(const d of filtered){const g=d.group||"systems";groups[g]||(groups[g]=[]),groups[g].push(d)}const html=[];for(const g of DOC_GROUP_ORDER)if(!(!groups[g]||!groups[g].length)){html.push(`<div class="bbd-doc-grp">${_esc(DOC_GROUP_LABELS[g]||g)} (${groups[g].length})</div>`);for(const d of groups[g])html.push(`
          <button type="button" class="bbd-doc-btn ${d.name===_docActiveName?"active":""}" data-doc-name="${_esc(d.name)}">
            <span>${_esc(d.name)}</span>
            <span class="meta">${_esc(d.title||"")} · ${_fmtBytes(d.size)}</span>
          </button>`)}listEl.innerHTML=html.join(""),listEl.querySelectorAll("[data-doc-name]").forEach(btn=>{btn.addEventListener("click",()=>_openDoc(btn.dataset.docName))})}async function _openDoc(name){const viewEl=document.getElementById("bbdDocView"),titleEl=document.getElementById("bbdDocTitle");if(!(!viewEl||!titleEl||!name)){if(_docActiveName=name,titleEl.textContent=name,_renderDocsList(),_docCache.has(name)){_docRaw=_docCache.get(name),_renderDocContent();return}if(_bundleDocsMap&&_bundleDocsMap.has(name)){_docRaw=_bundleDocsMap.get(name),_docCache.set(name,_docRaw),_renderDocContent();return}viewEl.innerHTML='<div class="bbd-item-s">Загрузка документа...</div>';try{const auth=await _authHeader();if(!auth)throw new Error("Требуется вход разработчика");const res=await fetch("/api/dev/docs?name="+encodeURIComponent(name),{headers:{Authorization:auth},cache:"no-store"});if(!res.ok)throw new Error("HTTP "+res.status);const data=await res.json();_docRaw=String(data.content||""),_docCache.set(name,_docRaw),_renderDocContent()}catch(e){viewEl.innerHTML=`<div class="bbd-err">Не удалось открыть ${_esc(name)}: ${_esc(e&&e.message)}</div>`}}}function _renderDocContent(){const viewEl=document.getElementById("bbdDocView");if(viewEl){if(!_docRaw){viewEl.innerHTML='<div class="bbd-item-s">Выберите документ слева</div>';return}_docRawMode?viewEl.innerHTML='<pre class="bbd-md-pre" style="margin:0;white-space:pre-wrap;">'+_esc(_docRaw)+"</pre>":viewEl.innerHTML=_renderMarkdownSafe(_docRaw),viewEl.scrollTop=0}}function _sync(){if(!_open)return;const a=_api(),ov=document.getElementById("bbDevOv");if(!a||!ov){close();return}const s=a.getState()||{};ov.querySelector("#bbDevRoleBadge").textContent=_roleLabel();const topStat=ov.querySelector("#bbDevTopStat");topStat&&(topStat.textContent=`FPS ${s.fps!=null?s.fps:"—"} · LV ${s.level||0} · W${s.worldId||0}${s.errorCount?" · ERR "+s.errorCount:""}`);const setOn=(sel,val)=>{const el=ov.querySelector(sel);el&&el.classList.toggle("on",!!val)};setOn("#bbdGod",s.godMode),setOn("#bbdInfLives",s.infiniteLives),setOn("#bbdInfJump",s.infiniteJump),setOn("#bbdNoClip",s.noClip),setOn("#bbdHitboxes",s.hitboxes),setOn("#bbdHoming",s.homing),setOn("#bbdBossDbg",s.bossDebug),setOn("#bbdToggle2P",s.twoPlayer),s.legacy&&(setOn("#bbdLegBg",s.legacy.bg),setOn("#bbdLegTex",s.legacy.textures),setOn("#bbdLegMenu",s.legacy.menu)),ov.querySelectorAll("[data-lmod]").forEach(b=>{b.classList.toggle("on",!!(s.levelMods&&s.levelMods[b.dataset.lmod]))});const sp=Number(s.speedMul)||1,spInp=ov.querySelector("#bbdSpeed");spInp&&document.activeElement!==spInp&&(spInp.value=String(sp)),ov.querySelector("#bbdSpeedVal").textContent=sp.toFixed(2)+"x";const simStat=ov.querySelector("#bbdSimStat");if(simStat&&a.getSimState){const ss=a.getSimState();ss&&ss.running?(simStat.textContent=`АКТИВНА · LV ${ss.level||0} · Ботов: ${ss.count} · Пройдено: ${ss.cleared}`,simStat.style.color="#7ef6c9"):(simStat.textContent="Остановлена",simStat.style.color="#8cb6d8")}const bInfo=ov.querySelector("#bbdBossInfo");if(bInfo){const b=s.boss,bCards=b?[["Босс",b.name||"—"],["Тип",b.isMini?"Мини-босс":"Главный"],["Мир",b.worldId],["Фаза",b.phase],["Щит",b.shield?"АКТИВЕН":"нет"],["Уязвимость",b.weakness||"—"],["Позиция",`${b.x}, ${b.y}`],["Арена",s.bossArena?`${s.bossArena.x}..${s.bossArena.x+s.bossArena.len}`:"—"]]:[["Статус","Нет активного босса"],["Арена",s.bossArena&&s.bossArena.triggered?"Активна":"Нет"]];bInfo.innerHTML=bCards.map(([k,v])=>`<div class="bbd-kvi"><div class="k">${_esc(k)}</div><div class="v">${_esc(v)}</div></div>`).join("");const hpPct=b&&b.mhp?Math.max(0,Math.min(100,b.hp/b.mhp*100)):0;ov.querySelector("#bbdBossHpBar").style.width=hpPct+"%",ov.querySelector("#bbdBossHpTxt").textContent=b?`${b.hp} / ${b.mhp}`:"—";const frPct=b?Math.max(0,Math.min(100,b.frost||0)):0;ov.querySelector("#bbdBossFrBar").style.width=frPct+"%",ov.querySelector("#bbdBossFrTxt").textContent=b?`${frPct}%`:"—"}const auKv=ov.querySelector("#bbdAudioKv");auKv&&s.audio&&s.network&&(auKv.innerHTML=[["Звук",s.audio.audioOn?"ВКЛ":"ВЫКЛ"],["Музыка",s.audio.musicPlaying?"ИГРАЕТ":"пауза"],["MP3 Музыка",s.audio.musicReady?"готова":"процед."],["MP3 SFX",s.audio.sfxReady?"готовы":"процед."],["Сеть",s.network.active?s.network.role:"офлайн"],["Интернет",s.network.online?"онлайн":"нет"]].map(([k,v])=>`<div class="bbd-kvi"><div class="k">${_esc(k)}</div><div class="v">${_esc(v)}</div></div>`).join(""));const kv=ov.querySelector("#bbdKv");if(kv){const c=s.counts||{},items=[["FPS",s.fps!=null?s.fps:"—"],["Режим",`${s.gState||"-"} / ${s.navScr||"-"}`],["Уровень",`${s.level||0}${s.hardMode?" (HC)":""}${s.dailyMode?" (День)":""}`],["Мир",`${s.worldId||0} · ${s.worldName||""}`],["Счёт / Монеты",`${s.score||0} / ${s.coinsTotal||0}`],["Жизни / Таймер",`${s.lives||0} / ${s.timeLeft||0}с`],["Камера",`${s.camX||0} / ${s.worldW||0}`],["Прогресс Обычн.",`${s.normalDone||0}/100 (${s.normalStars||0} зв.)`],["Прогресс Хардкор",`${s.hardDone||0}/100 (${s.hardStars||0} зв.)`],["Осколки / Достиж.",`${s.rainbowCount||0}/10 · ${s.achCount||0}/${s.achTotal||100}`],["Объекты",`Враги:${c.enemies||0} (лёд:${c.enemiesFrozen||0}) Б:${c.blocks||0} П:${c.platforms||0}`],["Снаряды / Лут",`P:${c.pBullets||0} E:${c.eBullets||0} М:${c.coins||0} Б:${c.powerups||0}`],["Игрок 1",s.player?`${s.player.x},${s.player.y} (${s.player.vx},${s.player.vy})`:"—"],["Игрок 2",s.player2?`${s.player2.x},${s.player2.y}`:"выкл"],["Демо меню",s.menuDemo?s.menuDemo.isBoss?`Босс W${s.menuDemo.worldId}`:`Забег W${s.menuDemo.worldId}`:"нет"],["Ошибки",s.errorCount||0]];kv.innerHTML=items.map(([k,v])=>`<div class="bbd-kvi"><div class="k">${_esc(k)}</div><div class="v">${_esc(v)}</div></div>`).join("")}const jsonEl=ov.querySelector("#bbdJson");jsonEl&&_tab==="inspector"&&(jsonEl.textContent=JSON.stringify(s,null,2))}function _isDebugOn(){return!!(window.gameSettings&&window.gameSettings.debugMode===!0)}function _isVisibleAuth(){return _isAuth()&&_isDebugOn()}function _refreshAuthUi(){_built||_buildDOM();const btn=document.getElementById("bbDevBtn"),auth=_isAuth(),show=auth&&_isDebugOn();if(btn&&(btn.style.display=show?"inline-flex":"none"),auth||(_docsList=[],_docRaw="",_docActiveName="",_docCache.clear()),!show&&(_open&&close(),window.BBSim&&typeof window.BBSim.isRunning=="function"&&window.BBSim.isRunning()))try{window.BBSim.stop()}catch{}}function open(){if(!_isVisibleAuth())return!1;_built||_buildDOM();const ov=document.getElementById("bbDevOv");return ov?(_open=!0,ov.style.display="flex",_setTab(_tab),clearInterval(_pollTimer),_pollTimer=setInterval(_sync,450),!0):!1}function close(){_open=!1,clearInterval(_pollTimer),_pollTimer=0;const ov=document.getElementById("bbDevOv");ov&&(ov.style.display="none")}function toggle(){return _isVisibleAuth()?_open?(close(),!1):open():!1}window.addEventListener("bb-dev-role",_refreshAuthUi),window.addEventListener("bb-debug-mode",_refreshAuthUi),window.addEventListener("keydown",e=>{if(!_isVisibleAuth())return;const tag=e.target&&e.target.tagName?e.target.tagName.toUpperCase():"",typing=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT";e.key==="F9"||!typing&&(e.code==="Backquote"||e.key==="`")?(e.preventDefault(),e.stopPropagation(),toggle()):e.key==="Escape"&&_open&&(e.preventDefault(),e.stopPropagation(),close())},!0),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{_buildDOM(),_refreshAuthUi()},{once:!0}):(_buildDOM(),_refreshAuthUi()),window.DevMenu={open,close,toggle,isOpen:()=>_open,isAuthorized:_isAuth,isEnabled:_isVisibleAuth,refresh:_refreshAuthUi}})();
