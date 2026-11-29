
/* 斯德哥尔摩 · 状态球  |  作者 Liwe（李伟）  |  酒馆助手(JS-Slash-Runner) 脚本
   只读正文 <state> 与预设条目，不注入正文、不保存长期记忆。 */
(function(){
  if (window.__SK_ORB__) { try{ window.__SK_ORB__.destroy(); }catch(e){} }
  var Env=(function(){
    var win=window, pwin=window, pdoc=document;
    try{ if(window.parent&&window.parent!==window&&window.parent.document){
      pwin=window.parent; pdoc=window.parent.document; } }catch(e){}
    return {win:win,pwin:pwin,pdoc:pdoc};
  })();
  var pwin=Env.pwin, pdoc=Env.pdoc;

  if(!pdoc.getElementById("sk-orb-host")){
    var host=pdoc.createElement("div");
    host.id="sk-orb-host";
    host.style.cssText="all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000";
    pdoc.body.appendChild(host);
    var root=host.attachShadow({mode:"open"});
    var wrap=pdoc.createElement("div");
    wrap.innerHTML="<style>\n/* 手机自带浏览器（华为/OV/小米、安卓 Chrome）会「自动放大」小字号正文（Text Autosizing）：\n   公告里 11~12px 的字会被拉到 16px 上下，整个弹窗瞬间撑满屏幕、最上面的群号首当其冲被裁。\n   这里把自动放大关掉，字号完全按我们写的来。只作用于本脚本自己的 UI，不动酒馆页面。 */\n#sk-orb-host,#orb,#panel,.mask,.dlg,#toast{-webkit-text-size-adjust:100%;text-size-adjust:100%}\n:host{\n  --bg:#e8e0d0; --paper:#fffdf7; --paper2:#f7f2e9; --line:#e3d9c4;\n  /* soft：顶栏 / 头图 / 底栏专用。比 paper2 淡得多，只比面板主色深一丁点，\n     目的是让面板的「头」和「尾」化进主体里，不再像两块贴上去的深色板。 */\n  --soft:#fbf8f1; --lineSoft:#efe9dc;\n  --ink:#2b2620; --ink2:#6b6154; --ink3:#9c9184;\n  --gold:#ba7517; --gold2:#f0e0bd;\n  --ring:rgba(186,117,23,.34); --ring2:rgba(186,117,23,.62);\n  --red:#a83232; --red2:#f7e2e2;\n  --green:#3d7a55; --green2:#f4fbf6; --greenline:#bcd9c4;\n  --blue:#3a6b8c; --blue2:#e0ecf4;\n  --glass:rgba(255,253,247,.90);\n  --shadow:0 16px 40px rgba(60,48,30,.15),0 2px 6px rgba(60,48,30,.07);\n  --r:14px;\n}\n:host(.night){\n  --bg:#12141a; --paper:#1b1e26; --paper2:#232733; --line:#2f3542;\n  --soft:#1e222b; --lineSoft:#252a34;\n  --ink:#e8e4da; --ink2:#a8a29a; --ink3:#7b756c;\n  --gold:#d9a54a; --gold2:#33291a;\n  --ring:rgba(217,165,74,.36); --ring2:rgba(217,165,74,.70);\n  --red:#e0685f; --red2:#33211f;\n  --green:#6fb894; --green2:#1c2c23; --greenline:#2f5240;\n  --blue:#6fa8cf; --blue2:#1e2b36;\n  --glass:rgba(27,30,38,.92);\n  --shadow:0 16px 40px rgba(0,0,0,.42),0 2px 6px rgba(0,0,0,.26);\n}\n*{box-sizing:border-box;margin:0;padding:0}\n:host{\n  font-family:\"PingFang SC\",\"Microsoft YaHei\",\"Segoe UI\",system-ui,sans-serif;\n  background:linear-gradient(160deg,var(--bg),color-mix(in srgb,var(--bg) 80%,#000 6%));\n  min-height:100vh;color:var(--ink);padding:24px;\n  transition:background .35s,color .35s;\n}\n.ghost{max-width:620px;margin:0 auto 20px;color:var(--ink3);font-size:13px;line-height:2}\n.ghost h1{font-size:19px;color:var(--ink);margin-bottom:6px;font-weight:600}\n.ghost .k{color:var(--red);font-weight:600}\n.ghost code{background:var(--paper2);padding:1px 6px;border-radius:5px;font-size:12px;color:var(--ink2)}\n\n/* ===== 球 ===== */\n#orb{position:fixed;right:24px;bottom:24px;width:44px;height:44px;border-radius:50%;\n  border:1px solid var(--ring);box-shadow:0 4px 16px rgba(0,0,0,.16);cursor:pointer;\n  overflow:hidden;z-index:1001;transition:transform .22s cubic-bezier(.34,1.56,.64,1),border-color .22s;\n  background:var(--paper2)}\n#orb:hover{transform:scale(1.10);border-color:var(--ring2)}\n#orb img{position:absolute;left:50%;top:50%;width:100%;height:100%;object-fit:contain;\n  transform-origin:50% 50%;transform:translate(-50%,-50%);pointer-events:none;user-select:none}\n/* 贴边吸附：球有 1/3 藏到屏幕外，整体变淡；手指/鼠标靠近再浮出来一点 */\n#orb.edge{opacity:.42;box-shadow:0 2px 8px rgba(0,0,0,.10)}\n#orb.edge:hover{opacity:1;box-shadow:0 4px 16px rgba(0,0,0,.16)}\n#orb.edge[data-e=\"l\"]:hover{transform:translateX(8px) scale(1.06)}\n#orb.edge[data-e=\"r\"]:hover{transform:translateX(-8px) scale(1.06)}\n#orb.snapping{transition:left .26s cubic-bezier(.22,.9,.3,1),top .26s cubic-bezier(.22,.9,.3,1),\n  opacity .22s,transform .22s}\n\n/* ===== 面板 ===== */\n#panel{position:fixed;right:26px;bottom:96px;width:min(430px,calc(100vw - 12px));max-height:min(80vh,780px);\n  background:var(--glass);backdrop-filter:blur(18px) saturate(1.15);\n  -webkit-backdrop-filter:blur(18px) saturate(1.15);\n  border:1px solid var(--lineSoft);border-radius:var(--r);box-shadow:var(--shadow);\n  z-index:1002;display:none;flex-direction:column;overflow:hidden;\n  transform-origin:bottom right;animation:pop .26s cubic-bezier(.34,1.4,.64,1);position:fixed}\n#panel.open{display:flex}\n@keyframes pop{from{opacity:0;transform:scale(.92) translateY(14px)}to{opacity:1;transform:none}}\n\n/* 顶栏：底色用 soft（贴近面板主色），下边线用更淡的 lineSoft —— 不再是一条深色横杠 */\n.bar{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--lineSoft);\n  background:var(--soft);flex:none;\n  touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}\n.bar:active{cursor:grabbing}\n.bar .face{position:relative;display:block;width:27px;height:27px;border-radius:50%;\n  border:1.5px solid var(--gold);overflow:hidden;flex:none;background:var(--paper2)}\n.bar .face img{position:absolute;left:50%;top:50%;width:100%;height:100%;object-fit:contain;\n  transform-origin:50% 50%;transform:translate(-50%,-50%);pointer-events:none}\n.bar .tt{flex:1;min-width:0}\n.bar .tt b{font-size:13px;font-weight:600;letter-spacing:.4px;display:block}\n.bar .tt span{font-size:10px;color:var(--ink3)}\n.bar button{width:28px;height:28px;border-radius:8px;border:1px solid var(--line);background:var(--paper);\n  color:var(--ink2);cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;\n  flex:none;transition:.16s}\n.bar button:hover{background:var(--gold);color:#fff;border-color:var(--gold)}\n.bar button.hot{border-color:var(--red);color:var(--red)}\n.bar button.hot:hover{background:var(--red);color:#fff}\n.bar button.spin{animation:rot .8s linear infinite}\n@keyframes rot{to{transform:rotate(360deg)}}\n\n.scroll{flex:1;overflow-y:auto;overscroll-behavior:contain}\n.scroll::-webkit-scrollbar{width:7px}\n.scroll::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px}\n\n/* 头图：底色也用 soft，跟下方 fade 的落点（paper）几乎同色 → 图片区自然化进主体 */\n.hero{position:relative;height:120px;flex:none;overflow:hidden;background:var(--soft)}\n.hero img{position:absolute;left:50%;top:50%;width:100%;height:100%;object-fit:contain;\n  transform-origin:50% 50%;transform:translate(-50%,-50%);pointer-events:none}\n.hero .fade{position:absolute;left:0;right:0;bottom:0;height:70px;\n  background:linear-gradient(to bottom,transparent,var(--paper) 88%)}\n.nownum{display:flex;align-items:flex-end;gap:11px;padding:2px 14px 10px;border-bottom:1px solid var(--lineSoft);\n  background:var(--paper);flex:none}\n.nownum .big{font-size:26px;font-weight:700;color:var(--gold);line-height:1;font-family:Georgia,serif}\n.nownum .meta{flex:1;min-width:0;font-size:11px;color:var(--ink2);line-height:1.65}\n.nownum .meta div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.nownum .meta i{font-style:normal;color:var(--ink3)}\n\n.sec{padding:12px 14px 4px}\n.sec .hd{display:flex;align-items:center;gap:7px;font-size:10.5px;font-weight:700;letter-spacing:1.6px;\n  color:var(--ink3);margin-bottom:9px}\n.sec .hd::after{content:\"\";flex:1;height:1px;background:var(--line);order:5}\n.sec.now .hd{color:var(--gold)}\n.sec .hd button{order:6;width:22px;height:22px;border-radius:6px;border:1px solid var(--line);\n  background:var(--paper);color:var(--ink3);cursor:pointer;font-size:11px;line-height:1;\n  display:flex;align-items:center;justify-content:center;transition:.15s;padding:0}\n.sec .hd button:hover{border-color:var(--gold);color:var(--gold)}\n.sec .hd button.on{background:var(--gold);border-color:var(--gold);color:#fff}\n/* normal / violent switch: a labelled button, so it must break the 22px icon box */\n.sec .hd button.flv{order:5;width:auto;padding:0 8px;gap:5px;letter-spacing:0;\n  font-size:10.5px;font-weight:700}\n.sec .hd button.flv .ic{width:12px;height:12px}\n.sec .hd button.flv:hover{border-color:var(--red);color:var(--red)}\n.sec .hd button.flv.v{background:var(--red);border-color:var(--red);color:#fff}\n.sec .hd button.flv.v:hover{color:#fff}\n/* 未读小红点：从没点过这个按钮的人才看得见，点过一次就永久消失 */\n.sec .hd button.flv{position:relative}\n.sec .hd button.flv .dot{position:absolute;top:-3px;right:-3px;width:7px;height:7px;\n  border-radius:50%;background:var(--red);border:1.5px solid var(--paper);\n  animation:flvpulse 2s ease-in-out infinite;pointer-events:none}\n.sec .hd button.flv.v .dot{border-color:var(--red)}\n@keyframes flvpulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.34);opacity:.66}}\n.bg.vio{background:var(--red);border-color:var(--red);color:#fff}\n.dlg .vhd{display:flex;align-items:center;gap:8px;color:var(--red);\n  font-size:14px;font-weight:700;margin-bottom:10px}\n.dlg .vhd .ic{width:19px;height:19px}\n.dlg .vhot{color:var(--red);font-weight:700;font-size:13px;margin:0 0 9px}\n.dlg ul.vl{margin:0 0 4px 17px;font-size:12px;color:var(--ink2);line-height:1.85}\n.row .bg.def{background:var(--red2);border-color:var(--red);color:var(--red)}\n\n.card{border:1px solid var(--line);border-radius:11px;padding:10px 12px;background:var(--paper);margin-bottom:9px}\n.card.irr{border-color:color-mix(in srgb,var(--red) 52%,var(--line));background:var(--red2)}\n.card.rel{border-color:color-mix(in srgb,var(--gold) 48%,var(--line));background:var(--gold2)}\n.card .lb{font-size:10px;font-weight:700;letter-spacing:1.3px;margin-bottom:6px;display:flex;align-items:center;gap:6px}\n.card.irr .lb{color:var(--red)} .card.rel .lb{color:var(--gold)}\n.card .lb .n{background:var(--gold);color:#fff;border-radius:9px;padding:1px 7px;font-size:9.5px;letter-spacing:0}\n.card.irr .lb .n{background:var(--red)}\n.card .tx{font-size:12.5px;line-height:1.75}\n.rel-item{padding:7px 0;border-top:1px dashed color-mix(in srgb,var(--gold) 32%,transparent)}\n.rel-item:first-of-type{border-top:none;padding-top:0}\n.rel-item .who{font-size:12px;font-weight:600;margin-bottom:3px}\n.rel-item .why{font-size:11.5px;color:var(--ink2);line-height:1.65}\n.rel-item .why i{font-style:normal;color:var(--ink3)}\n.place{margin-bottom:8px}.place:last-child{margin-bottom:0}\n.place .pn{font-size:11px;color:var(--gold);font-weight:600;margin-bottom:5px}\n.chips{display:flex;flex-wrap:wrap;gap:5px}\n.chip{font-size:11px;padding:3px 9px;border-radius:20px;background:var(--paper2);border:1px solid var(--line);\n  white-space:nowrap}\n.chip em{font-style:normal;color:var(--ink3);font-size:10px}\n.chip.aff{border-color:transparent;font-variant-numeric:tabular-nums}\n.chip.pos{background:color-mix(in srgb,var(--red) 14%,var(--paper2));color:var(--red)}\n.chip.neg{background:var(--blue2);color:var(--blue)}\n.sum{font-size:12px;line-height:1.8;color:var(--ink2)}\n.sum .k{color:var(--gold);font-weight:600}\n\n/* ===== 条目列表 ===== */\n.tools{display:flex;gap:6px;margin-bottom:9px;align-items:center}\n.tools .sch{flex:1;position:relative}\n.tools .sch input{width:100%;padding:7px 10px 7px 27px;border-radius:9px;border:1px solid var(--line);\n  background:var(--paper);color:var(--ink);font-size:12px;outline:none;font-family:inherit}\n.tools .sch input:focus{border-color:var(--gold)}\n.tools .sch::before{content:\"⌕\";position:absolute;left:9px;top:50%;transform:translateY(-50%);\n  color:var(--ink3);font-size:14px}\n.filt{display:flex;gap:4px;margin-bottom:9px}\n.filt span{font-size:11px;padding:4px 11px;border-radius:16px;border:1px solid var(--line);\n  background:var(--paper);color:var(--ink2);cursor:pointer;transition:.15s}\n.filt span.on{background:var(--gold);border-color:var(--gold);color:#fff;font-weight:600}\n.filt span:hover:not(.on){border-color:var(--gold)}\n\n.list{border:1px solid var(--line);border-radius:11px;overflow:hidden;background:var(--paper)}\n\n/* ===== 分组（v1.3）=====\n   分组只是「显示层」：ITEMS 数组顺序不动，写回预设的顺序因此完全不变。 */\n/* v1.6：组头与条目「同一条竖线」—— padding、gap、第一个图标占位宽度全部跟 .row 对齐，\n   组名起点和下面的条目名起点严格重合，不会再看错行 */\n.gh{display:flex;align-items:center;gap:9px;padding:9px 11px;background:var(--paper2);\n  border-top:1px solid var(--line);cursor:pointer;user-select:none;position:relative;\n  transition:background .16s}\n.gh:first-child{border-top:none}\n/* 展开的那组左侧亮一条金线，折叠时没有 —— 一眼看出哪几组是开着的 */\n.gh::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;\n  background:transparent;transition:background .2s}\n.gh.open::before{background:var(--gold)}\n.gh:hover{background:color-mix(in srgb,var(--gold) 9%,var(--paper2))}\n/* 箭头占位 16px = 条目拖拽手柄 .row .hdle 的 16px，居中 → 组名和条目名左边缘对齐 */\n.gh .cv{flex:none;width:16px;display:flex;align-items:center;justify-content:center;\n  font-size:9px;color:var(--ink3);line-height:1;\n  transition:transform .22s cubic-bezier(.34,1.4,.64,1),color .2s}\n.gh.open .cv{transform:rotate(90deg);color:var(--gold)}\n/* v1.6：组名是标题 → 比条目名（12.5px）稍微大一点、加粗，行高跟条目一致 1.4 */\n.gh .nm{flex:1;min-width:0;font-size:13.5px;font-weight:600;letter-spacing:.02em;color:var(--ink);\n  line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n/* 组里开了几条：一小条比例条 + 数字，比原来的红胶囊安静 */\n.gh .gb{flex:none;width:42px;height:3px;border-radius:2px;background:var(--line);overflow:hidden}\n.gh .gb i{display:block;height:100%;border-radius:2px;background:var(--red);transition:width .28s}\n.gh .ct{flex:none;font-size:10.5px;color:var(--ink3);font-weight:400;min-width:34px;text-align:right;\n  font-variant-numeric:tabular-nums;letter-spacing:.02em}\n.gh .op{display:flex;gap:2px;flex:none}\n.gh .op button{width:22px;height:22px;border-radius:6px;border:1px solid transparent;background:transparent;\n  color:var(--ink3);cursor:pointer;font-size:11px;display:flex;align-items:center;justify-content:center}\n.gh .op button:hover{background:var(--paper);border-color:var(--line);color:var(--ink)}\n.gh + .row{border-top:1px solid var(--line)}\n.gh:not(.open) + .row{border-top:none}\n/* 组里第一条稍微下沉一点，看起来像「属于这个组」 */\n.gh.open + .row{box-shadow:inset 2px 0 0 color-mix(in srgb,var(--gold) 28%,transparent)}\n.row.gHidden{display:none}\n.grpEmpty{display:none}\n\n/* ===== 手机版已删（v1.6）=====\n   原本有一整套 :host(.mobile) 紧凑样式 —— 手机上把字号、头图、行距全压小，\n   结果手机上比电脑版难看得多。现在所有设备一律用同一套（电脑版）样式：\n   面板宽度本来就写的 min(430px, 100vw-12px)，窄屏也能自己收住，不需要另做一套。 */\n.row{display:flex;align-items:center;gap:9px;padding:9px 11px;border-top:1px solid var(--line);\n  transition:background .13s;position:relative}\n.row:first-child{border-top:none}\n.row:hover{background:var(--paper2)}\n.row.slot{opacity:.62}\n/* 默认开启的条目：整条偏红 + 左侧红边 */\n.row.def{background:color-mix(in srgb,var(--red) 9%,var(--paper));\n  box-shadow:inset 3px 0 0 var(--red)}\n.row.def:hover{background:color-mix(in srgb,var(--red) 15%,var(--paper))}\n.row.def .nm{color:var(--red);font-weight:600}\n/* 拖拽手柄 */\n.row .hdle{width:16px;flex:none;display:flex;align-items:center;justify-content:center;\n  color:var(--ink3);cursor:grab;font-size:13px;\n  line-height:1;user-select:none;letter-spacing:-2px;opacity:.5;transition:.15s}\n.row:hover .hdle{opacity:1;color:var(--gold)}\n.row .hdle:active{cursor:grabbing}\n.row.dragging{opacity:.55;background:var(--gold2);box-shadow:0 4px 14px rgba(0,0,0,.2)}\n.locked .row .hdle{opacity:.18;cursor:not-allowed}\n.locked .row .sw{cursor:not-allowed}\n.row .sw{width:34px;height:19px;border-radius:11px;background:var(--line);position:relative;\n  cursor:pointer;flex:none;transition:.18s}\n.row .sw::after{content:\"\";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;\n  background:#fff;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.25)}\n.row .sw.on{background:var(--red)}\n.row .sw.on::after{left:17px}\n.row .sw.dis{cursor:not-allowed;opacity:.4}\n.row .nm{flex:1;min-width:0;font-size:12.5px;line-height:1.4;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.row .nm .d{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;vertical-align:1px}\n.row .nm .d.def{background:var(--red)}\n.row .nm .d.no{background:transparent;border:1px solid var(--ink3)}\n.row.off .nm{color:var(--ink3)}\n.row .bg{font-size:9.5px;padding:1px 6px;border-radius:7px;background:var(--paper2);\n  border:1px solid var(--line);color:var(--ink3);flex:none}\n.row .bg.mod{background:var(--gold2);border-color:var(--gold);color:var(--gold)}\n.row .op{display:flex;gap:3px;flex:none}\n.row .op button{width:25px;height:25px;border-radius:7px;border:1px solid transparent;background:transparent;\n  color:var(--ink3);cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center;transition:.14s}\n.row .op button:hover{background:var(--paper2);border-color:var(--line);color:var(--ink)}\n.row .op button.del:hover{background:var(--red2);color:var(--red);border-color:var(--red)}\n\n.addbar{margin-top:9px;margin-bottom:12px;display:flex;gap:6px}\n.addbar button{flex:1;padding:9px;border-radius:10px;border:1px dashed var(--gold);background:transparent;\n  color:var(--gold);font-size:12px;cursor:pointer;font-family:inherit;transition:.15s}\n.addbar button:hover{background:var(--gold);color:#fff;border-style:solid}\n.addbar button.sec{flex:none;padding:9px 13px;border-color:var(--line);color:var(--ink2)}\n.addbar button.sec:hover{background:var(--ink2);color:#fff;border-color:var(--ink2)}\n\n.empty{padding:26px 14px;text-align:center;color:var(--ink3);font-size:12px;\n  display:flex;flex-direction:column;align-items:center}\n.empty b{display:block;font-size:28px;margin-bottom:8px;opacity:.4}\n\n/* ===== 编辑器覆盖层 ===== */\n#editor{position:absolute;inset:0;background:var(--paper);z-index:5;display:none;flex-direction:column}\n#editor.on{display:flex}\n.ed-bar{display:flex;align-items:center;gap:8px;padding:11px 13px;border-bottom:1px solid var(--line);\n  background:var(--paper2);flex:none}\n.ed-bar b{flex:1;font-size:13px;font-weight:600}\n.ed-bar button{padding:7px 15px;border-radius:9px;border:1px solid var(--line);background:var(--paper);\n  color:var(--ink2);font-size:12px;cursor:pointer;font-family:inherit}\n.ed-bar button.sv{background:var(--gold);border-color:var(--gold);color:#fff;font-weight:600}\n.ed-bar button.sv:hover{filter:brightness(1.08)}\n.ed-body{flex:1;overflow-y:auto;padding:13px}\n.ed-body label{display:block;font-size:10.5px;color:var(--ink3);letter-spacing:1px;margin:0 0 6px}\n.ed-body .fld{margin-bottom:13px}\n.ed-body input[type=text]{width:100%;padding:9px 11px;border-radius:9px;border:1px solid var(--line);\n  background:var(--paper2);color:var(--ink);font-size:13px;outline:none;font-family:inherit}\n.ed-body input[type=text]:focus{border-color:var(--gold)}\n.ed-body textarea{width:100%;min-height:230px;padding:11px;border-radius:9px;border:1px solid var(--line);\n  background:var(--paper2);color:var(--ink);font-size:12px;line-height:1.75;outline:none;resize:vertical;\n  font-family:\"Consolas\",\"Microsoft YaHei\",monospace}\n.ed-body textarea:focus{border-color:var(--gold)}\n.ed-body .hint{font-size:11px;color:var(--ink3);line-height:1.7;margin-top:6px}\n.ed-body .sel{display:flex;gap:7px;align-items:center;padding:9px 11px;border-radius:9px;\n  background:var(--paper2);border:1px solid var(--line)}\n.ed-body .sel label{margin:0}\n.ed-body .sel select{padding:5px 9px;border-radius:7px;border:1px solid var(--line);background:var(--paper);\n  color:var(--ink);font-size:12px;font-family:inherit}\n#edDel{width:100%;padding:9px;border-radius:9px;border:1px solid var(--line);background:transparent;\n  color:var(--ink3);font-size:12px;cursor:pointer;font-family:inherit;transition:.15s}\n#edDel:hover{background:var(--red2);border-color:var(--red);color:var(--red)}\n\n/* ===== 更新弹窗 ===== */\n/* v2.8：弹窗在手机浏览器上被顶出屏幕半截，根因有两个 ——\n   ① vh / inset:0 量的是「地址栏收起时」的 layout viewport，比此刻真正看得见的那块大；\n   ② 宿主页面若带 transform/filter，position:fixed 会退化成「相对祖先」，尺寸位置全乱。\n   所以不再靠单纯居中：遮罩自己可滚，弹窗靠 margin:auto 居中\n   （内容短＝居中，内容长＝从顶上开始、能一路滚到底），\n   真实的 top/左/宽/高由 fitMask() 用 visualViewport 实测后写死。 */\n.mask{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:999;display:none;\n  align-items:flex-start;justify-content:center;\n  overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;\n  padding:14px 12px;backdrop-filter:blur(3px)}\n.mask.on{display:flex}\n.dlg{width:min(360px,100%);background:var(--paper);border:1px solid var(--line);\n  border-radius:13px;padding:19px;\n  box-shadow:var(--shadow);margin:auto;\n  max-height:var(--dlg-max,80vh);overflow-y:auto}\n.dlg h3{font-size:14px;margin-bottom:10px;font-weight:600;display:flex;align-items:center;gap:7px}\n.dlg p{font-size:12.5px;line-height:1.8;color:var(--ink2);margin-bottom:12px}\n.dlg .repo{width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--paper2);\n  color:var(--ink);font-size:11.5px;outline:none;font-family:Consolas,monospace;margin-bottom:11px}\n.dlg .ver{display:flex;align-items:center;gap:9px;padding:11px;border-radius:10px;background:var(--paper2);\n  border:1px solid var(--line);margin-bottom:11px}\n.dlg .ver .a{flex:1;font-size:12px;color:var(--ink2);text-align:center}\n.dlg .ver .a b{display:block;font-size:16px;color:var(--ink);margin-bottom:2px}\n.dlg .ver .ar{color:var(--ink3);font-size:15px}\n.dlg .ver .a.nw b{color:var(--red)}\n/* 双通道选择行 */\n.dlg .chan{display:flex;align-items:center;gap:9px;padding:9px 11px;margin-bottom:7px;cursor:pointer;\n  border:1px solid var(--line);border-radius:10px;background:var(--paper);user-select:none}\n.dlg .chan.on{border-color:var(--gold);background:var(--gold2)}\n.dlg .chan .cbx{flex:none;width:15px;height:15px;border-radius:4px;border:1.5px solid var(--line);\n  background:var(--paper2);position:relative}\n.dlg .chan.on .cbx{border-color:var(--gold);background:var(--gold)}\n.dlg .chan.on .cbx::after{content:\"\";position:absolute;left:4px;top:1px;width:4px;height:8px;\n  border:solid #fff;border-width:0 2px 2px 0;transform:rotate(42deg)}\n.dlg .chan .cx{flex:1;min-width:0}\n.dlg .chan .cx b{display:block;font-size:12.5px;color:var(--ink)}\n.dlg .chan .cx span{font-size:10.5px;color:var(--ink3)}\n.dlg .chan em{flex:none;font-style:normal;font-size:10.5px;color:var(--ink3)}\n.dlg .chan.on em{color:var(--gold)}\n.dlg .chan.na{opacity:.55;cursor:not-allowed;border-style:dashed}\n.dlg .chan.na .cbx{visibility:hidden}\n.dlg .log{font-size:11.5px;line-height:1.85;color:var(--ink2);background:var(--paper2);border-radius:9px;\n  padding:10px 12px;margin-bottom:13px;max-height:150px;overflow-y:auto}\n.dlg .log div{padding-left:13px;position:relative}\n.dlg .log div::before{content:\"·\";position:absolute;left:3px;color:var(--gold)}\n.dlg .claim{background:var(--gold2);border:1px solid var(--gold);border-radius:10px;padding:11px 13px;\n  margin-bottom:13px;font-size:11.5px;line-height:1.75;color:var(--ink2)}\n.dlg .claim .ch{font-size:12.5px;color:var(--ink);margin-bottom:6px;padding-bottom:6px;\n  display:flex;align-items:center;gap:6px;\n  border-bottom:1px dashed color-mix(in srgb,var(--gold) 45%,transparent)}\n.dlg .claim div{padding-left:13px;position:relative}\n.dlg .claim .ch{padding-left:0}\n.dlg .claim div:not(.ch)::before{content:\"§\";position:absolute;left:0;color:var(--gold);font-size:10px}\n.dlg .bt{display:flex;gap:8px;justify-content:flex-end}\n/* 点星引导（v1.8）：跟主按钮分开的一小条，颜色只用变量，日夜都跟着走 */\n.dlg .star{display:flex;align-items:center;gap:6px;margin-top:10px;padding-top:8px;\n  border-top:1px solid var(--lineSoft)}\n.dlg .star .stx{flex:1;min-width:0;font-size:10.5px;line-height:1.45;color:var(--ink3)}\n.dlg .star button{flex:none;padding:3px 8px;font-size:10.5px;border-radius:7px;\n  border:1px solid var(--line);background:var(--paper2);color:var(--ink2)}\n.dlg .star button:hover{color:var(--gold);border-color:var(--gold)}\n.dlg .star button:active{background:var(--gold2)}\n/* 辅助区：把「顺手工具」和「主操作」在视觉上分开，别堆成一排按钮 */\n.dlg .aside{margin:12px 0 10px;padding:9px 11px;border-radius:10px;background:var(--paper2);\n  border:1px solid var(--line)}\n.dlg .aside .as-hd{font-size:11px;color:var(--ink3)}\n.dlg .aside .bt{margin-top:7px;justify-content:flex-start}\n.dlg .aside .bt button{padding:7px 12px;font-size:12px}\n/* 三个按钮均分（新版本提醒那屏） */\n.dlg .bt.three{margin-top:12px}\n.dlg .bt.three button{flex:1;padding:9px 4px;font-size:12px;min-width:0;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n/* 两条通道都没勾 → 「更新」按钮变灰，别让人点了没反应 */\n.dlg .bt button:disabled{opacity:.42;cursor:not-allowed;filter:grayscale(.5)}\n/* 设置行：一行说明 + 小开关 */\n.dlg .aset{display:flex;align-items:center;gap:9px;margin-top:8px;font-size:12px;color:var(--ink2)}\n.dlg .aset .tg{flex:none;width:34px;height:19px;border-radius:11px;background:var(--line);\n  position:relative;cursor:pointer;transition:background .18s}\n.dlg .aset .tg::after{content:\"\";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;\n  background:#fff;transition:left .18s;box-shadow:0 1px 3px rgba(0,0,0,.25)}\n.dlg .aset .tg.on{background:var(--red)}\n.dlg .aset .tg.on::after{left:17px}\n/* ── 作者公告：群号卡（金底 + 大号数字 + 复制/加群） ── */\n.dlg .qun{margin:0 0 13px;padding:12px 13px;border-radius:11px;\n  background:var(--gold2);border:1px solid var(--gold)}\n.dlg .qun .q-lb{font-size:10.5px;color:var(--ink3);letter-spacing:.4px;margin-bottom:7px}\n.dlg .qun .q-row{display:flex;align-items:center;gap:9px}\n.dlg .qun .q-num{flex:1;min-width:0;font-size:20px;font-weight:600;color:var(--ink);\n  letter-spacing:1.5px;font-variant-numeric:tabular-nums;line-height:1.2}\n.dlg .qun .q-btns{flex:none;display:flex;gap:6px}\n.dlg .qun .q-btns button{display:flex;align-items:center;gap:4px;white-space:nowrap;\n  padding:6px 10px;border-radius:8px;font-size:11.5px;\n  border:1px solid var(--gold);background:var(--paper);color:var(--gold)}\n.dlg .qun .q-btns button:hover{background:var(--gold);color:#fff}\n.dlg .qun .q-btns button.ok{background:var(--gold);color:#fff}\n/* ── 作者公告：要点列表 ── */\n.dlg .nts{list-style:none;margin:0;padding:11px 13px;border-radius:10px;\n  background:var(--paper2);border:1px solid var(--line)}\n.dlg .nts li{position:relative;padding-left:14px;font-size:11.5px;line-height:1.8;color:var(--ink2)}\n.dlg .nts li+li{margin-top:5px}\n.dlg .nts li::before{content:\"·\";position:absolute;left:3px;color:var(--gold);font-weight:700}\n.dlg .nts b{color:var(--ink);font-weight:600}\n/* 公告底部那行「不再显示」：故意做得不显眼——手快的人只会去点红色「知道了」 */\n.dlg .nt-mute{margin-top:10px;text-align:right;font-size:10.5px;color:var(--ink3);\n  opacity:.7;cursor:pointer;text-decoration:underline;text-underline-offset:2px}\n.dlg .nt-mute:hover{opacity:1;color:var(--ink2)}\n/* ── v2.8 公告三段式：标题+群号钉顶、要点中间滚、按钮钉底 ──\n   小屏（尤其手机浏览器把字号放大时）公告会撑满整屏；\n   以前群号卡在弹窗最上面，顶部一被裁就整块看不见 —— 而群号恰恰是公告里最要紧的东西。\n   改成三段式后，不管正文多长，群号和「知道了」永远在视野里。 */\n.dlg.nt{padding:0;overflow:hidden;display:flex;flex-direction:column}\n.dlg.nt .nt-hd{flex:none;padding:18px 18px 0}\n.dlg.nt .nt-bd{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;\n  -webkit-overflow-scrolling:touch;padding:1px 18px 2px}\n.dlg.nt .nt-bd::-webkit-scrollbar{width:4px}\n.dlg.nt .nt-bd::-webkit-scrollbar-thumb{background:var(--line);border-radius:2px}\n.dlg.nt .nt-ft{flex:none;padding:11px 18px 15px;border-top:1px solid var(--lineSoft)}\n.dlg button{padding:8px 17px;border-radius:9px;font-size:12.5px;cursor:pointer;border:1px solid var(--line);\n  background:var(--paper);color:var(--ink2);font-family:inherit}\n.dlg button.go{background:var(--red);border-color:var(--red);color:#fff}\n.dlg button.go:hover{filter:brightness(1.08)}\n.dlg button:disabled{opacity:.5;cursor:default}\n.spinrow{display:flex;align-items:center;gap:9px;justify-content:center;padding:14px;color:var(--ink2);font-size:12.5px}\n.spinrow .sp{width:16px;height:16px;border:2px solid var(--line);border-top-color:var(--gold);\n  border-radius:50%;animation:rot .8s linear infinite}\n\n/* ===== 底部 =====\n   两层：上面一行是状态（弱，只做信息）；下面一行是操作（强，四个等宽按钮）。\n   主色只给最高频的「采集」，其余一律次级描边——避免三个金按钮把主次糊掉。 */\n/* 底栏：顶上 22px 从主色渐变到 soft —— 没有硬边，看上去是面板自己收的尾 */\n.foot{flex:none;padding:9px 14px calc(9px + env(safe-area-inset-bottom,0px));\n  border-top:1px solid var(--lineSoft);\n  background:linear-gradient(to bottom,var(--paper) 0,var(--soft) 22px)}\n.foot .st{font-size:10.5px;color:var(--ink3);line-height:1.55;min-width:0}\n.foot .st b{color:var(--ink2)}\n.foot .frow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}\n.foot .frow button{padding:7px 4px;border-radius:9px;font-size:11.5px;font-family:inherit;cursor:pointer;\n  border:1px solid var(--gold);background:transparent;color:var(--gold);transition:.16s;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.foot .frow button:hover{background:var(--gold);color:#fff}\n.foot .frow button.gy{border-color:var(--line);color:var(--ink2)}\n.foot .frow button.gy:hover{background:var(--ink2);color:#fff}\n/* 自动采集开关：和按钮同一套尺寸，只是弱化 + 带状态点，不抢戏 */\n.foot .frow button.tg{border-color:var(--line);color:var(--ink3);\n  display:flex;align-items:center;justify-content:center;gap:5px}\n.foot .frow button.tg i{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.4;flex:none}\n.foot .frow button.tg.on{color:var(--gold);border-color:var(--ring2)}\n.foot .frow button.tg.on i{opacity:1}\n.foot .frow button.tg:hover{background:transparent;color:var(--gold);border-color:var(--gold)}\n\n#toast{position:fixed;right:26px;bottom:96px;z-index:1003;background:var(--ink);color:var(--paper);\n  font-size:12px;padding:9px 15px;border-radius:9px;opacity:0;transition:.25s;pointer-events:none;\n  box-shadow:var(--shadow)}\n#toast.on{opacity:1;transform:translateY(-6px)}\n/* ===== SVG 图标（替代 emoji）===== */\n.ic{width:15px;height:15px;display:block;flex:none;fill:none;\n  stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}\n.ic.sm{width:13px;height:13px}\n.ic.lg{width:17px;height:17px}\n.ic.fill{fill:currentColor;stroke:none}\n.bar button .ic,.sec .hd button .ic,.row .op button .ic{margin:0 auto}\nbutton{display:inline-flex;align-items:center;justify-content:center}\n.addbar button .ic,.foot button .ic{display:inline-block;vertical-align:-2px;margin-right:5px}\n.dlg .log .ic{display:inline-block;vertical-align:-2px;margin-right:4px;stroke-width:2}\n.dlg .log .ic.k{color:var(--gold);stroke:var(--gold)}\n.empty .ic{width:30px;height:30px;stroke-width:1.4;color:var(--ink3);margin-bottom:6px}\n\n/* ===== v8 · 按重要度排布 ===== */\n.bk{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px}\n.bk-hd{font-size:11px;letter-spacing:.08em;color:var(--ink3);font-weight:600;margin-bottom:6px;display:flex;align-items:center;gap:6px}\n.bk-hd .n{background:var(--gold2);color:var(--gold);border-radius:6px;padding:0 6px;font-size:10px}\n/* 不可逆：必须走变量。写死 #fff6f6/#fff 会在夜间模式留一块亮斑 */\n.bk.irr{border-color:color-mix(in srgb,var(--red) 52%,var(--line));\n  background:linear-gradient(180deg,var(--red2),var(--paper))}\n.bk.irr .bk-hd{color:var(--red)}\n.bk.irr .bk-tx{font-size:12.5px;line-height:1.8;color:var(--ink)}\n.bk.flat{background:transparent;border-style:dashed}\n.rel{padding:7px 0;border-top:1px dashed var(--line)}\n.rel:first-of-type{border-top:0}\n.rel-hd{display:flex;align-items:center;gap:7px;flex-wrap:wrap}\n.rel-hd .who{font-weight:700;font-size:13.5px;color:var(--ink)}\n.aff{font-size:11px;font-weight:700;border-radius:6px;padding:1px 5px}\n.aff.pos{color:#fff;background:var(--red)}\n.aff.neg{color:#fff;background:var(--green)}\n.affbar{position:relative;display:inline-block;width:56px;height:6px;background:var(--paper2);border-radius:3px;overflow:hidden;vertical-align:middle}\n.affbar:before{content:\"\";position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--line)}\n.affbar i{position:absolute;top:0;bottom:0}\n.affbar i.p{left:50%;background:var(--red)}\n.affbar i.n{right:50%;background:var(--green)}\n.affbar i.z{display:none}\n.new{font-size:10px;color:var(--gold);border:1px solid var(--gold);border-radius:6px;padding:0 5px}\n.rel-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}\n.tag{font-size:11px;background:var(--paper2);border:1px solid var(--line);border-radius:6px;padding:1px 7px;color:var(--ink2)}\n.rel-base{font-size:11px;color:var(--ink3);margin-top:4px}\n.sc-line{font-size:12.5px;color:var(--ink2);margin-bottom:6px;line-height:1.7}\n.sc-line em{font-style:normal;color:var(--ink3)}\n.place{display:flex;gap:8px;align-items:flex-start;margin-top:5px}\n.pn{font-size:11px;color:var(--ink3);flex:0 0 auto;padding-top:2px}\n.chips{display:flex;flex-wrap:wrap;gap:4px}\n.chip{font-size:11px;background:var(--paper2);border:1px solid var(--line);border-radius:20px;padding:2px 9px;color:var(--ink)}\n.chip b{margin-left:4px;font-size:10.5px}\n.chip b.pos{color:var(--red)}\n.chip b.neg{color:var(--green)}\n.sum{font-size:12px;line-height:1.8;color:var(--ink2);cursor:pointer}\n.sum.clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\n.sum .k{color:var(--gold)}\n.fold{border:1px solid var(--line);border-radius:10px;margin-bottom:8px;overflow:hidden;background:var(--paper)}\n.fold-hd{display:flex;align-items:center;gap:6px;padding:8px 11px;cursor:pointer;font-size:11.5px;color:var(--ink2);user-select:none}\n.fold-hd .ft{font-weight:600;letter-spacing:.06em;color:var(--ink3)}\n.fold-hd .fc{margin-left:auto;font-size:10.5px;color:var(--ink3)}\n.fold-hd .fa{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid var(--ink3);transition:transform .18s}\n.fold.open .fold-hd .fa{transform:rotate(180deg)}\n.fold-bd{display:none;padding:0 11px 10px}\n.fold.open .fold-bd{display:block}\n.thr{padding:6px 0;border-top:1px dashed var(--line);font-size:12px}\n.thr:first-child{border-top:0}\n.thr .eta{font-weight:700;color:var(--gold);margin-right:6px}\n.thr .rm{font-size:10.5px;background:var(--gold2);color:var(--gold);border-radius:6px;padding:0 6px;margin-right:6px}\n.thr .tw{color:var(--ink);font-weight:600;margin-right:6px}\n.thr .tt{color:var(--ink2);margin-top:3px}\n.thr .tt em{font-style:normal;color:var(--ink3);font-size:11px}\n.gap{padding:6px 0;border-top:1px dashed var(--line);font-size:12px}\n.gap:first-child{border-top:0}\n.gap .gn{font-weight:600;color:var(--ink);margin-right:6px}\n.gap .gi{color:var(--ink2);margin-right:8px}\n.gap.off .gi{color:var(--ink3)}\n.anch{padding:7px 0;border-top:1px dashed var(--line)}\n.anch:first-child{border-top:0}\n.anch .ah{display:flex;align-items:center;gap:7px}\n.anch .who{font-weight:700;font-size:13px}\n.anch .ag{font-size:10.5px;color:var(--ink3)}\n.anch .ap{font-size:11px;color:var(--ink3);margin-top:3px}\n.anch .kv{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}\n.anch .kv span{font-size:11px;background:var(--paper2);border-radius:6px;padding:1px 7px;color:var(--ink2)}\n.anch .kv i{font-style:normal;color:var(--gold);font-weight:700;margin-right:4px}\n.anch .av{font-size:11.5px;color:var(--ink2);margin-top:5px;line-height:1.7}\n#orb{cursor:grab}\n#orb:active{cursor:grabbing}\n#panel .bar{cursor:grab}\n#panel .bar:active{cursor:grabbing}\n/* ===== 头像弹窗（轻量，不抢戏）===== */\n.avsec{margin:9px 0 2px}\n.avhd{font-size:11.5px;color:var(--ink3);display:flex;align-items:baseline;gap:8px;margin-bottom:5px}\n.avhd .at{font-size:11.5px;color:var(--ink2);font-weight:600}\n.avhd span{font-size:10.5px;color:var(--ink3);opacity:.72}\n.avhd .avrs{margin-left:auto;font-size:10px;color:var(--ink2);background:var(--paper);\n  border:1px solid var(--line);border-radius:6px;padding:1px 8px;cursor:pointer}\n.avhd .avrs:hover{color:var(--red);border-color:var(--red)}\n.avrow{display:flex;gap:6px;flex-wrap:wrap}\n.avc{position:relative;width:50px;padding:0;border:1.5px solid var(--line);background:var(--paper);\n  border-radius:9px;cursor:pointer;overflow:hidden;display:flex;flex-direction:column;align-items:center;\n  transition:border-color .15s,transform .15s}\n.avc:hover{transform:translateY(-1px)}\n.avc img{width:100%;height:48px;object-fit:cover;display:block;background:var(--paper2)}\n.avc i{font-style:normal;font-size:9px;color:var(--ink2);padding:2px 0 3px;line-height:1;\n  max-width:46px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.avc.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold2)}\n.avc .ck{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:var(--gold);\n  color:#fff;font-size:9px;line-height:14px;text-align:center;font-weight:700}\n.avhint{font-size:11px;line-height:1.7;color:var(--ink3);margin:12px 0 6px}\n.avhint b{color:var(--gold);font-weight:600}\n.avjson{width:100%;height:170px;font:11px/1.5 Consolas,monospace;color:var(--ink2);\n  background:var(--paper2);border:1px solid var(--line);border-radius:8px;\n  padding:8px;resize:none;margin-bottom:8px}\n.avclip{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;\n  border:1px dashed var(--line);border-radius:10px;background:var(--paper2)}\n.avzr{display:flex;align-items:center;gap:8px;width:100%;max-width:330px}\n.avzoom{flex:1;min-width:0;accent-color:var(--gold);height:22px;cursor:pointer}\n.avzb{width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--paper);\n  color:var(--ink2);font-size:15px;line-height:1;cursor:pointer;flex:none;font-family:inherit}\n.avzb:hover{background:var(--gold);color:#fff;border-color:var(--gold)}\n.avzr b{font-size:11px;color:var(--ink2);width:48px;text-align:right;font-weight:600;flex:none}\n.avframe{position:relative;overflow:hidden;background:var(--paper);cursor:grab;touch-action:none;\n  border:1px solid var(--line);flex:none}\n.avframe:active{cursor:grabbing}\n.avframe.sq{width:118px;height:118px;border-radius:50%}\n.avframe.hz{width:min(330px,calc(100vw - 64px));height:92px;border-radius:8px}\n.avframe img{position:absolute;left:50%;top:50%;width:100%;height:100%;object-fit:contain;\n  transform-origin:50% 50%;pointer-events:none;user-select:none;-webkit-user-drag:none}\n.avc .avnone{display:flex;align-items:center;justify-content:center;height:54px;width:100%;color:var(--ink3)}\n/* ===== 更新弹窗：合并清单 ===== */\n.planbox{display:flex;gap:8px;margin:10px 0 4px}\n.planbox .pb{flex:1;text-align:center;background:var(--paper);border:1px solid var(--line);\n  border-radius:10px;padding:9px 6px}\n.planbox .pb b{display:block;font-size:20px;line-height:1.15;color:var(--ink)}\n.planbox .pb span{font-size:10.5px;color:var(--ink3)}\n/* 新增 / 保留 / 删除 三色一律走变量，夜间才不会留亮斑 */\n.planbox .pb.ad{border-color:var(--greenline);background:var(--green2)}\n.planbox .pb.ad b{color:var(--green)}\n.planbox .pb.kp{border-color:var(--gold);background:var(--gold2)}\n.planbox .pb.kp b{color:var(--gold)}\n.planbox .pb.rm{border-color:color-mix(in srgb,var(--red) 45%,var(--line));background:var(--red2)}\n.planbox .pb.rm b{color:var(--red)}\n/* 「新版没有」的那几条：必须把名字摆出来让你自己看。\n   这里面混着两种东西 —— 你自己加的，和作者在新版里删掉的（脚本没有历史版本可对照，\n   分不出来），所以不替你判断，只列名字 + 给一个你自己点的移除入口。 */\n.keeplist{margin-top:7px;padding:7px 9px;border-radius:8px;background:var(--paper2);\n  border:1px solid var(--line);max-height:120px;overflow-y:auto}\n.keeplist div{font-size:11.5px;line-height:1.8;color:var(--ink2);white-space:nowrap;\n  overflow:hidden;text-overflow:ellipsis}\n.keeplist .kmore{color:var(--ink3)}\n.keeplist+.kdrop{margin-top:7px;width:100%;padding:7px 10px;font-size:12px;\n  border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink2)}\n.keeplist+.kdrop:hover{color:var(--red);border-color:var(--red)}\n.uplegend{margin:8px 0 0;padding-left:16px;font-size:11.5px;line-height:1.85;color:var(--ink2)}\n.uplegend li{margin:0 0 2px}\n.uplegend b{color:var(--ink)}\n.upwarn{font-size:11.5px;line-height:1.8;color:var(--red);\n  background:var(--red2);\n  border:1px solid color-mix(in srgb,var(--red) 45%,var(--line));\n  border-radius:8px;padding:8px 10px;margin:2px 0 12px}\n/* ===== 更新弹窗：版本列表（最新在上，老版本折叠）=====\n   配色全部走主题变量，跟条目分组那套 .gh 组头是同一套语言 */\n.vlist{margin:2px 0 8px}\n.vrow{border:1px solid var(--line);border-radius:10px;margin-bottom:6px;overflow:hidden;\n  background:var(--paper)}\n.vrow.latest{border-color:var(--gold)}\n.vhd{display:flex;align-items:center;gap:7px;padding:8px 10px;cursor:pointer;user-select:none;\n  background:var(--paper2)}\n.vrow.latest .vhd{background:var(--gold2)}\n.vhd:hover{background:var(--gold2)}\n.vhd .cv{font-size:9px;color:var(--ink3);transition:transform .18s;flex:none}\n.vrow.open .vhd .cv{transform:rotate(90deg)}\n.vhd .nm{flex:1;min-width:0;font-size:12px;font-weight:600;color:var(--ink);\n  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.vhd .vdate{font-size:10px;color:var(--ink3);flex:none}\n.vtag{font-size:9.5px;border-radius:20px;padding:1px 6px;flex:none}\n.vtag.new{background:var(--gold);color:#fff}\n.vtag.cur{background:var(--blue2);color:var(--blue)}\n.vbd{display:none;padding:8px 10px 10px}\n.vrow.open .vbd{display:block}\n.vbd .vvs{font-size:10.5px;color:var(--ink3);margin-bottom:7px}\n.vbd .log{max-height:130px}\n.vbd .vbt{display:flex;justify-content:flex-end;margin-top:8px}\n.vbd .vbt button{padding:7px 14px;font-size:12px;border-radius:9px;cursor:pointer;\n  border:1px solid var(--line);background:var(--paper);color:var(--ink2);font-family:inherit}\n.vbd .vbt button.go{background:var(--red);border-color:var(--red);color:#fff}\n.vbd .vbt button:hover{filter:brightness(1.06)}\n/* ===== 手机端适配 ===== */\n@media (max-width:560px){\n  #panel{width:calc(100vw - 10px);max-height:min(88vh,780px);border-radius:14px}\n  .bar{padding:12px 12px}\n  .bar button{width:34px;height:34px;font-size:15px}\n  .bar .tt b{font-size:14px}\n  .scroll::-webkit-scrollbar{width:4px}\n  .hero{height:104px}\n  /* 编辑界面：整屏覆盖 + 大点击区 + 16px 字号（防 iOS 聚焦自动放大） */\n  #editor{position:absolute;inset:0}\n  .ed-bar{padding:12px 13px}\n  .ed-bar b{font-size:14px}\n  .ed-bar button{padding:10px 17px;font-size:13px;min-height:40px}\n  .ed-body{padding:13px 13px calc(13px + env(safe-area-inset-bottom,0px))}\n  .ed-body label{font-size:11.5px}\n  .ed-body input[type=text]{font-size:16px;padding:11px 12px}\n  .ed-body textarea{font-size:16px;min-height:min(48vh,360px);line-height:1.7}\n  .ed-body .sel{padding:11px 12px}\n  .ed-body .sel select{font-size:16px;padding:8px 10px;min-height:38px}\n  .ed-body .hint{font-size:12px}\n  #edDel{padding:13px;font-size:13px;min-height:44px}\n  /* 条目行：手指点得到 */\n  .row{padding:9px 10px}\n  .row .sw{width:40px;height:23px}\n  .row .sw::after{width:19px;height:19px}\n  .row .nm{font-size:13.5px}\n  .filt span,.tools button{padding:8px 10px}\n  /* 底部四个按钮在手机上排成 2×2，别挤成一排糊掉 */\n  .foot .frow{grid-template-columns:repeat(2,1fr);gap:7px}\n  .foot .frow button{min-height:40px;font-size:12.5px}\n  .dlg{padding:16px;border-radius:14px}\n  .bt button{min-height:42px;font-size:13.5px}\n}\n</style>" + "\n\n<div id=\"orb\"><img id=\"orbImg\" alt=\"\"></div>\n\n<div id=\"panel\">\n  <div class=\"bar\">\n    <span class=\"face\"><img id=\"faceImg\" alt=\"\"></span>\n    <div class=\"tt\">\n      <b>斯德哥尔摩 · 状态球</b>\n      <span id=\"sub\">预设 v1.9 · 67 条</span>\n    </div>\n    <button id=\"btnAvatar\" title=\"头像 / 头图\"></button>\n    <button id=\"btnAbout\" title=\"关于 / 使用说明\"></button>\n    <button id=\"btnUp\" class=\"hot\" title=\"预设在线更新\"></button>\n    <button id=\"btnTheme\" title=\"日间 / 夜间\"></button>\n    <button id=\"btnClose\" title=\"关闭\"></button>\n  </div>\n\n  <div class=\"scroll\">\n    <div class=\"hero\"><img id=\"heroImg\" alt=\"\"><div class=\"fade\"></div></div>\n\n    <div class=\"nownum\">\n      <div class=\"big\" id=\"turn\">R—</div>\n      <div class=\"meta\">\n        <div id=\"chap\">第 — 章</div>\n        <div><i>时</i> <span id=\"time\">—</span></div>\n        <div><i>景</i> <span id=\"scene\">—</span></div>\n      </div>\n    </div>\n\n    <div class=\"sec now\">\n      <div class=\"hd\">此刻 · NOW</div>\n      <div id=\"nowZone\"></div>\n    </div>\n\n    <div class=\"sec\">\n      <div class=\"hd\">\n        条目 · PROMPTS\n        <button class=\"flv\" id=\"btnFlv\" title=\"切换：正常版 / 暴力版\"></button>\n        <button id=\"btnLock\" title=\"锁定：禁止拖动与误触开关\"></button>\n      </div>\n      <div class=\"tools\">\n        <div class=\"sch\"><input id=\"sch\" placeholder=\"搜索条目名…\"></div>\n      </div>\n      <div class=\"filt\">\n        <span class=\"on\" data-f=\"all\">全部</span>\n        <span data-f=\"on\">已开启</span>\n        <span data-f=\"def\">默认开</span>\n        <span data-f=\"mod\">已改动</span>\n      </div>\n      <div class=\"list\" id=\"list\"></div>\n      <div class=\"addbar\">\n        <button id=\"btnAdd\"></button>\n        <button class=\"sec\" id=\"btnGrp\" title=\"分组管理：新建组 / 全部展开折叠\"></button>\n        <button class=\"sec\" id=\"btnReset\" title=\"恢复成预设默认\"></button>\n      </div>\n    </div>\n  </div>\n\n  <div class=\"foot\">\n    <div class=\"st\" id=\"footSt\">尚未采集</div>\n    <div class=\"frow\">\n      <button class=\"tg on\" id=\"btnAuto\" title=\"每轮 AI 回复后自动重新采集\"><i></i>自动</button>\n      <button id=\"btnRefresh\"></button>\n      <button id=\"btnSave\" class=\"gy\"></button>\n      <button id=\"btnUp2\" class=\"gy\" title=\"预设在线更新\"></button>\n    </div>\n  </div>\n\n  <!-- 编辑器 -->\n  <div id=\"editor\">\n    <div class=\"ed-bar\">\n      <b id=\"edTitle\">编辑条目</b>\n      <button id=\"edCancel\">取消</button>\n      <button class=\"sv\" id=\"edSave\">保存</button>\n    </div>\n    <div class=\"ed-body\">\n      <div class=\"fld\">\n        <label>条目名称</label>\n        <input type=\"text\" id=\"edName\" placeholder=\"给这个条目起个名字\">\n      </div>\n      <div class=\"fld\">\n        <div class=\"sel\">\n          <label>角色</label>\n          <select id=\"edRole\">\n            <option value=\"system\">system</option>\n            <option value=\"user\">user</option>\n            <option value=\"assistant\">assistant</option>\n          </select>\n        </div>\n      </div>\n      <div class=\"fld\">\n        <div class=\"sel\">\n          <label>分组</label>\n          <select id=\"edGrp\"></select>\n        </div>\n        <div class=\"hint\">条目按分组折叠显示。要自己开一组就选「＋ 新建分组…」。</div>\n      </div>\n      <div class=\"fld\">\n        <label>条目内容</label>\n        <textarea id=\"edBody\" placeholder=\"写提示词内容…\"></textarea>\n        <div class=\"hint\">支持酒馆宏：{{char}} {{user}} {{description}} {{personality}} {{scenario}} {{wiScript}} 等。</div>\n      </div>\n      <div class=\"fld\" id=\"edDelWrap\">\n        <button id=\"edDel\">删除这个条目</button>\n        <div class=\"hint\">删除入口放在这里，是为了避免列表里误触。</div>\n      </div>\n    </div>\n  </div>\n</div>\n\n<!-- 更新弹窗 -->\n<div class=\"mask\" id=\"mask\">\n  <div class=\"dlg\" id=\"dlg\"></div>\n</div>\n\n<div id=\"toast\"></div>\n\n<!-- 本地导入用的隐藏文件选择框（点按钮触发，不摆在界面上） -->\n<input type=\"file\" id=\"filePreset\" accept=\".json,application/json\" style=\"display:none\">\n<input type=\"file\" id=\"fileScript\" accept=\".js,.txt,.json,application/json\" style=\"display:none\">\n\n";
    root.appendChild(wrap);
    window.__SK_ORB__={host:host,root:root,destroy:function(){host.remove();}};
  }
  var host=pdoc.getElementById("sk-orb-host"), root=host.shadowRoot;
  /* Q() 永不返回 null：HTML 里少一个 id 也只是那个按钮失灵，
     不会让整个脚本崩掉（缺失清单会写进 localStorage.sk_orb_missing） */
  var __MISS__=[];
  function Q(id){
    var e=root.getElementById(id);
    if(e) return e;
    if(__MISS__.indexOf(id)<0) __MISS__.push(id);
    if(!Q.__d) Q.__d=pdoc.createElement("div");
    return Q.__d;
  }

/* ==========================================================================
 * v3.0：悬浮球显示开关（两个球各一个，互不影响）
 *   入口放在「脚本更新」对话框里（面板上的更新按钮 / 底部更新按钮都能进）。
 *     sk_orb_hide   = 1 → 隐藏斯德哥尔摩状态球自己
 *     sk_pm_hideorb = 1 → 隐藏预设管理器那颗球
 *   两个键都是明文 localStorage，另一条脚本也能读；改完立即生效，不用重开酒馆。
 *   ★ 状态球藏起来后自己就点不开面板了 —— 恢复入口放在管理器「关于」页，
 *     这里绝不做成「一藏就再也找不回」。
 * ========================================================================== */
var HIDE_ORB_KEY = "sk_orb_hide", HIDE_PM_KEY = "sk_pm_hideorb";
function hideGet(k){ try{ return localStorage.getItem(k)==="1"; }catch(e){ return false; } }
function hideSet(k,on){ try{ localStorage.setItem(k,on?"1":"0"); }catch(e){} }
function hideSelfApply(){
  try{ var o=Q("orb"); if(o&&o.style) o.style.display=hideGet(HIDE_ORB_KEY)?"none":""; }catch(e){}
}
function hidePmApply(){
  try{
    var h=pdoc.getElementById("sk-pm-host");
    var o=(h&&h.shadowRoot)?h.shadowRoot.getElementById("orb"):null;
    if(o&&o.style) o.style.display=hideGet(HIDE_PM_KEY)?"none":"";
  }catch(e){}
}
function hideApplyAll(){ hideSelfApply(); hidePmApply(); }

/* ==========================================================================
 * 斯德哥尔摩 · 状态采集器
 * 从最新 AI 楼层的原始正文里抠出 <state> / <anchor>，切成结构化数据。
 * 纯函数，无 DOM 依赖 —— 浏览器插件与 node 测试都能直接跑。
 *
 * 设计原则（回应"文字不能只是装饰"）：
 *   1. 宽容解析 —— 不预设字段清单，AI 吐什么就收什么
 *   2. 缺失即隐藏 —— 字段没有就不产出该字段，绝不编造占位值
 *   3. 分隔符全兼容 —— 冒号 : ： / 竖线 | ｜ / 分号 ; ；
 * ========================================================================== */
'use strict';

/** 统一分隔符：把各种全角/变体归一成半角 */
function norm(s) {
  return String(s == null ? '' : s)
    .replace(/：/g, ':')   // 全角冒号
    .replace(/｜/g, '|')   // 全角竖线
    .replace(/；/g, ';')   // 全角分号
    .replace(/，/g, ',');  // 全角逗号
}

/** 按分号切多条（半角/全角都已归一），并去掉空段 */
function splitMulti(s) {
  return norm(s).split(';').map(x => x.trim()).filter(Boolean);
}

/* --------------------------------------------------------------------------
 * 1. 抠块
 * ------------------------------------------------------------------------ */

/** 取出 <state>...</state> 的正文；没有就返回 null */
function extractBlock(mes, tag) {
  const re = new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>', 'i');
  const m = String(mes || '').match(re);
  return m ? m[1] : null;
}

/** 把块内按行切成 { 字段名: [值, ...] }（同名多行合并成数组） */
function blockToFields(block) {
  const out = {};
  if (!block) return out;
  let cur = null;                           // 当前键（用于收多行值）
  block.split(/\r?\n/).forEach(line => {
    const m = line.match(/^\s*\[([^\]]+)\]\s*(.*)$/);
    if (m) {
      const key = m[1].trim();
      const val = m[2].trim();
      cur = key;
      if (val) (out[key] = out[key] || []).push(val);   // 空值不收，避免产出空卡
      return;
    }
    /* 续行：真实写法里 [关系] / [在场] 常常带值换行，后面几行属于同一个键 */
    const t = line.trim();
    if (!t || !cur) return;
    (out[cur] = out[cur] || []).push(t);
  });
  return out;
}

/* --------------------------------------------------------------------------
 * 2. 各字段的结构化
 * ------------------------------------------------------------------------ */

/** [在场] 宴会厅:格里菲斯,卡思嘉；门外:里基特(在马厩)
 *  → [{ place, people:[{name, note}] }] */
function parsePresent(arr) {
  const out = [];
  (arr || []).forEach(raw => {
    splitMulti(raw).forEach(seg => {
      const i = norm(seg).indexOf(':');
      if (i < 0) return;
      const place = norm(seg).slice(0, i).trim();
      const people = norm(seg).slice(i + 1).split(',')
        .map(x => x.trim()).filter(Boolean)
        .map(x => {
          const mm = x.match(/^([^(]+?)\s*\(([^)]*)\)$/);
          return mm ? { name: mm[1].trim(), note: mm[2].trim() }
                    : { name: x, note: '' };
        });
      if (place && people.length) out.push({ place: place, people: people });
    });
  });
  return out;
}

/** [关系] 名→user: 认知:X|意愿:Y|边界:Z|基于:W|上次变化:R127  （多条用 ; 分隔）
 *  → [{ name, know, will, edge, base, at }] */
function parseRelations(arr) {
  const out = [];
  (arr || []).forEach(raw => {
    splitMulti(raw).forEach(seg => {
      const s = norm(seg);
      const i = s.indexOf(':');
      if (i < 0) return;
      let name = s.slice(0, i).trim().replace(/→.*$/, '').trim();
      const body = s.slice(i + 1);
      const o = { name: name, know: '', will: '', edge: '', base: '', at: '', tags: [] };
      body.split('|').forEach(p => {
        const t = p.trim();
        if (!t) return;
        const c = t.indexOf(':');
        /* 没有 `键:` 前缀的裸段 = 态度词（真实写法：嫌恶避让|极度抗拒|防备变态） */
        if (c < 0) { o.tags.push(t); return; }
        const k = t.slice(0, c).trim();
        const v = t.slice(c + 1).trim();
        if (k === '认知') o.know = v;
        else if (k === '意愿') o.will = v;
        else if (k === '边界') o.edge = v;
        else if (k === '基于') o.base = v;
        else if (k === '上次变化') o.at = v;
        else o.tags.push(t);
      });
      /* 兼容：旧写法只有 认知:，新写法只有裸标签 —— 统一成有东西可显示 */
      if (!o.know && o.tags.length) o.know = o.tags.join(' · ');
      if (o.name) out.push(o);
    });
  });
  return out;
}

/** [不可逆] R4: 内容…   → [{ at, text }]（兼容无冒号写法） */
function parseIrr(arr) {
  const out = [];
  (arr || []).forEach(raw => {
    splitMulti(raw).forEach(seg => {
      const s = norm(seg);
      const i = s.indexOf(':');
      if (i < 0) { if (s) out.push({ at: '', text: s }); return; }
      out.push({ at: s.slice(0, i).trim(), text: s.slice(i + 1).trim() });
    });
  });
  return out;
}

/** [暗线] R84: 原作/外部危机|暗杀小队|内容|预计R128|触发中  （多条用 ; 分隔）
 *  → [{ at, scope, who, what, eta, state }] */
function parseThreads(arr) {
  const out = [];
  (arr || []).forEach(raw => {
    splitMulti(raw).forEach(seg => {
      const p = norm(seg).split('|');
      const head = (p[0] || '').trim();
      const mi = head.indexOf(':');
      const at = mi >= 0 ? head.slice(0, mi).trim() : head;
      const scope = mi >= 0 ? head.slice(mi + 1).trim() : '';
      out.push({
        at: at,
        scope: scope,
        who: (p[1] || '').trim(),
        what: (p[2] || '').trim(),
        eta: (p[3] || '').trim().replace(/^预计/, ''),
        state: (p[4] || '').trim()
      });
    });
  });
  return out.filter(t => t.what || t.who);
}

/** [信息差] 布鲁诺: 以为X|不知道Y; 里苏特: 认定Z|不知道W
 *  → [{ name, items:[...] }] */
function parseInfoGap(arr) {
  const out = [];
  (arr || []).forEach(raw => {
    splitMulti(raw).forEach(seg => {
      const s = norm(seg);
      const i = s.indexOf(':');
      if (i < 0) return;
      out.push({
        name: s.slice(0, i).trim(),
        items: s.slice(i + 1).split('|').map(x => x.trim()).filter(Boolean)
      });
    });
  });
  return out;
}

/** [好感] 名字: -6  → [{ name, value }] */
function parseAffection(fields) {
  const out = [];
  (fields['好感'] || []).forEach(raw => {
    const s = norm(raw);
    const i = s.lastIndexOf(':');
    if (i < 0) return;
    const v = parseInt(s.slice(i + 1), 10);
    if (isNaN(v)) return;
    out.push({ name: s.slice(0, i).trim(), value: v });
  });
  return out;
}

/** 角色锚正文兼容两种真实格式：
 *  A) 位置式： 16|欲望|恐惧|底线|自欺|对user认知        （jojo5 风格）
 *  B) 键值式： 欲望:X|恐惧:Y|底线:Z|自欺:W|对user认知:V （全职猎人风格，无年龄）
 */
function parseAnchorBody(body) {
  const o = { age: '', desire: '', fear: '', line: '', lie: '', viewOfUser: '' };
  const parts = norm(body).split('|').map(x => x.trim()).filter(Boolean);
  const hasKey = parts.some(p => /^(年龄|欲望|恐惧|底线|自欺|对user认知|认知)\s*[:]/.test(p));
  if (hasKey) {
    parts.forEach(p => {
      const c = p.indexOf(':');
      if (c < 0) return;
      const k = p.slice(0, c).trim();
      const v = p.slice(c + 1).trim();
      if (k === '年龄') o.age = v;
      else if (k === '欲望') o.desire = v;
      else if (k === '恐惧') o.fear = v;
      else if (k === '底线') o.line = v;
      else if (k === '自欺') o.lie = v;
      else if (k === '对user认知' || k === '认知') o.viewOfUser = v;
    });
  } else {
    o.age = parts[0] || '';
    o.desire = parts[1] || '';
    o.fear = parts[2] || '';
    o.line = parts[3] || '';
    o.lie = parts[4] || '';
    o.viewOfUser = parts[5] || '';
  }
  return o;
}

/** [角色锚] 名: <body> */
function parseAnchors(fields) {
  const map = {};
  (fields['角色锚'] || []).forEach(raw => {
    const s = norm(raw);
    const i = s.indexOf(':');
    if (i < 0) return;
    const name = s.slice(0, i).trim();
    map[name] = map[name] || {};
    Object.assign(map[name], parseAnchorBody(s.slice(i + 1)));
  });
  (fields['社会位置'] || []).forEach(raw => {
    const s = norm(raw);
    const i = s.indexOf(':');
    if (i < 0) return;
    const name = s.slice(0, i).trim();
    map[name] = map[name] || {};
    map[name].position = s.slice(i + 1).trim();
  });
  // 好感挂回同一个角色
  parseAffection(fields).forEach(a => {
    map[a.name] = map[a.name] || {};
    map[a.name].affection = a.value;
  });
  return Object.keys(map).map(k => Object.assign({ name: k }, map[k]));
}

/* --------------------------------------------------------------------------
 * 3. 主入口
 * ------------------------------------------------------------------------ */

/**
 * @param {string} mes  最新 AI 楼层的原始正文
 * @returns {object} 结构化状态；缺失字段一律不产出（null / 空数组）
 */
function collect(mes) {
  const stateRaw = extractBlock(mes, 'state');
  const anchorRaw = extractBlock(mes, 'anchor');

  if (!stateRaw && !anchorRaw) {
    return { ok: false, reason: 'no-state-block' };
  }

  const F = blockToFields(stateRaw);
  const A = blockToFields(anchorRaw);
  const one = k => (F[k] && F[k][0]) || null;

  const turnRaw = one('回合');
  const turn = parseInt(String(turnRaw || '').replace(/[^0-9]/g, ''), 10);
  const chapterRaw = one('章节');
  const chapter = parseInt(String(chapterRaw || '').replace(/[^0-9]/g, ''), 10);

  const relations = parseRelations(F['关系']);
  const threads = parseThreads(F['暗线']);

  // 会算的信号：本轮变动 / 暗线倒计时
  relations.forEach(r => {
    const n = parseInt(String(r.at || '').replace(/[^0-9]/g, ''), 10);
    r.atNum = isNaN(n) ? null : n;
    r.isNow = r.atNum != null && !isNaN(turn) && r.atNum === turn;
  });
  threads.forEach(t => {
    const a = parseInt(String(t.at || '').replace(/[^0-9]/g, ''), 10);
    const e = parseInt(String(t.eta || '').replace(/[^0-9]/g, ''), 10);
    t.atNum = isNaN(a) ? null : a;
    t.etaTurn = isNaN(e) ? null : e;
    t.remain = (t.etaTurn != null && !isNaN(turn)) ? (t.etaTurn - turn) : null;
    t.isNear = t.remain != null && t.remain >= 0 && t.remain <= 5;
  });

  return {
    ok: true,
    // ── 头部常驻 ──
    turn: isNaN(turn) ? null : turn,
    chapter: isNaN(chapter) ? null : chapter,
    time: one('时间'),
    scene: one('场景'),
    // ── 此刻 NOW ──
    irreversible: parseIrr(F['不可逆']),
    summary: one('摘要'),
    present: parsePresent(F['在场']),
    // ── 档案 ARCHIVE ──
    relations: relations,
    relationsNow: relations.filter(r => r.isNow),
    threads: threads,
    threadsNear: threads.filter(t => t.isNear),
    infoGap: parseInfoGap(F['信息差']),
    offscreen: F['离线'] || null,
    // ── 角色 ──
    anchors: parseAnchors(A),
    // ── 同人（可选模块，没开就没有）──
    doujin: F['同人'] || null,
    canonDrift: one('原作偏离度'),
    meta: F['元知识'] || null,
    // ── 兜底：AI 自创字段（如 [角色动向] [角色年龄]）不丢弃 ──
    extras: (function () {
      const known = ['摘要', '章节', '回合', '时间', '场景', '在场', '离线',
        '信息差', '关系', '暗线', '同人', '元知识', '原作偏离度', '不可逆'];
      const o = {};
      Object.keys(F).forEach(k => { if (known.indexOf(k) < 0) o[k] = F[k]; });
      return Object.keys(o).length ? o : null;
    })()
  };
}

/* --------------------------------------------------------------------------
 * 4. 回溯采集（插件真正用的入口）
 *
 * 真实场景：AI 偶尔不吐 <state>（实测全职猎人 7 层里最后一层就没有），
 * 如果只看最新一层，面板会整片空白。所以要向上回溯最近一次有效输出。
 *
 * state 与 anchor 分开回溯：可能出现"最新层有 state 但没 anchor"。
 * 两者都记录来源楼层，不是最新层就标 stale，UI 上标灰注明来自哪一轮。
 * ------------------------------------------------------------------------ */
function collectFromChat(chat, opts) {
  opts = opts || {};
  const maxBack = opts.maxBack || 10;
  const list = Array.isArray(chat) ? chat : [];

  let stateHit = null, anchorHit = null;
  let scanned = 0;

  for (let i = list.length - 1; i >= 0 && scanned < maxBack; i--) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    scanned++;
    const mes = m.mes || '';
    if (!stateHit && extractBlock(mes, 'state'))  stateHit  = { i: i, raw: mes };
    if (!anchorHit && extractBlock(mes, 'anchor')) anchorHit = { i: i, raw: mes };
    if (stateHit && anchorHit) break;
  }

  // 合成：state 主体 + anchor（可能来自不同楼层）
  let base = null;
  if (stateHit) {
    base = collect(stateHit.raw);
  }
  if (!base || !base.ok) {
    return { ok: false, reason: 'no-state-block-in-recent-' + maxBack };
  }
  if (anchorHit && anchorHit.i !== stateHit.i) {
    const A = blockToFields(extractBlock(anchorHit.raw, 'anchor'));
    base.anchors = parseAnchors(A);
  }
  const latest = list.length - 1;
  base.stateFloor = stateHit.i;
  base.anchorFloor = anchorHit ? anchorHit.i : null;
  base.stale = stateHit.i !== latest;   // 非最新层 → UI 标灰"来自 R{N}"
  return base;
}




/* ==========================================================
   图标库 —— 全部 SVG，不用 emoji
   ========================================================== */
var ICON = {
  about :'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.3 2.4c-.6.2-1 .8-1 1.5v.5"/><circle cx="12" cy="16.6" r=".9" class="fill"/>',
  down  :'<path d="M12 4v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
  sun   :'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
  moon  :'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
  close :'<path d="M6 6l12 12M18 6L6 18"/>',
  lock  :'<rect x="4.5" y="10.5" width="15" height="9.5" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
  unlock:'<rect x="4.5" y="10.5" width="15" height="9.5" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 7.4-2"/>',
  plus  :'<path d="M12 5.5v13M5.5 12h13"/>',
  reset :'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5V10h5.5"/>',
  drag  :'<path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01"/>',
  edit  :'<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 6.5l4 4"/>',
  empty :'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M8.5 5v14"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5V10h-5.5"/>',
  save  :'<path d="M5 4h11l3 3v13H5z"/><path d="M8.5 4v5h7V4M8.5 20v-5h7v5"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  warn  :'<path d="M12 4.5 21 19.5H3z"/><path d="M12 10v4"/><circle cx="12" cy="16.8" r=".9" class="fill"/>',
  merge :'<path d="M7 4v5.5a3 3 0 0 0 3 3h4a3 3 0 0 1 3 3V20"/><path d="M4.5 7.5 7 4l2.5 3.5"/><path d="M14.5 16.5 17 20l2.5-3.5"/>',
  avatar:'<circle cx="12" cy="8.6" r="3.7"/><path d="M4.6 20c.9-3.7 3.9-5.7 7.4-5.7s6.5 2 7.4 5.7"/>',
  horn  :'<path d="M4 9.5v5a1.5 1.5 0 0 0 1.5 1.5H8l6 4.5V3.5L8 8H5.5A1.5 1.5 0 0 0 4 9.5z"/><path d="M17.8 8.6a4.4 4.4 0 0 1 0 6.8"/>',
  copy  :'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 6.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v8.5A1.5 1.5 0 0 0 5 15h1.5"/>',
  shield:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/>',
  flame :'<path d="M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-2.4 1.4-3.9 2.8-5.4.5 1.4 1.4 1.9 2.4 1.9 1.3-2 1.8-4.5.8-6.5z"/><path d="M12 21a4 4 0 0 1-1.4-7.7c.9-.8 1.4-1.5 1.4-2.6 1.6 1.1 2.6 2.6 2.6 4.3"/>'
};
function icon(k,cls){
  return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'
       + (ICON[k]||'') + '</svg>';
}

/* ==========================================================
   真实楼层样本（实际脚本里由 getChatMessages(-1) 取）
   ========================================================== */
var SAMPLE=null;
var PRESET={name:"斯德哥尔摩症",version:"v1.9"};
var ITEMS=[];

/* ================= 真 API 桥 ================= */
function getApi(name){
  var sources=[
    {o:window},{o:pwin},
    {o:pwin.TavernHelper},{o:pwin.SillyTavern},
    {o:window.TavernHelper},{o:window.SillyTavern}
  ];
  for(var i=0;i<sources.length;i++){
    try{ var v=sources[i].o && sources[i].o[name];
      if(v!==undefined && v!==null) return {fn:v, owner:sources[i].o}; }catch(e){}
  }
  return null;
}
function call(name){
  var a=getApi(name); if(!a||typeof a.fn!=="function") return null;
  return {run:function(){ return a.fn.apply(a.owner, arguments); }, api:a};
}

/* ==================================================================
   v2.4：预设写入必须落盘
   ⚠ 酒馆助手的 updatePresetWith('in_use', ...) 只改内存、不写文件：
     preset.ts 里只有 preset_name !== 'in_use' 时才 savePreset。
     后果＝「更新成功」的提示弹完了，退出酒馆再进来又是旧版、又提示更新（教训 #21）。
   所以每次改预设都写两处：in_use（当前立刻生效）＋ 真实预设名（触发存盘）。
   ================================================================== */
function loadedPresetName(){
  try{ var f=call("getLoadedPresetName"); var n=f?f.run():"";
       if(n && n!=="in_use") return String(n); }catch(e){}
  return "";
}
function presetNamesHas(n){
  try{ var f=call("getPresetNames"); var a=f?f.run():null;
       return !!(Array.isArray(a) && a.indexOf(n)>=0); }catch(e){ return false; }
}
/* 版本号记在预设里（extensions.sk_orb.pver）。
   以前只认预设名末尾的 vX.Y，可合并更新时名字是保留本地的，
   于是版本号永远停在旧值、每次启动都误报「预设可更新」（教训 #22）。 */
function pverGet(p){
  try{ var x=p && p.extensions && p.extensions.sk_orb;
       return (x && x.pver)?String(x.pver):""; }catch(e){ return ""; }
}
function pverSet(preset, pv){
  try{
    if(!pv) return false;
    preset.extensions=preset.extensions||{};
    var x=preset.extensions.sk_orb;
    if(!x || typeof x!=="object") x={};
    x.pver=String(pv);
    preset.extensions.sk_orb=x;
    return true;
  }catch(e){ return false; }
}
/* 一次修改写两处：返回 {first:in_use 结果, second:真预设结果, name:存盘的预设名} */
function presetWriteBoth(updater){
  var opts={render:"immediate"};
  var c=call("updatePresetWith");
  var first=c.run("in_use", updater, opts);
  var name=loadedPresetName(), ok=!!(name && presetNamesHas(name)), second=null;
  if(ok){ try{ second=c.run(name, updater, opts); }catch(e){ ok=false; } }
  /* 存没存成看 ok，不看 second 是不是 null —— 老版本助手可能同步返回空 */
  return {first:first, second:second, name:(ok?name:"")};
}
/* 等两处都写完：cb(ok, errMsg, savedName, np)，np 是写完后的新预设（拿它刷新界面） */
function presetSettle(w, cb){
  Promise.resolve(w.first).then(function(np){
    if(w.second && w.second.then){
      Promise.resolve(w.second).then(
        function(){ cb(true,"",w.name,np); },
        function(e){ cb(false,String((e&&e.message)||e),"",np); });
      return;
    }
    cb(true,"",w.name,np);
  }, function(e){ cb(false,String((e&&e.message)||e),"",null); });
}
function savedTip(name){ return name?("，已存回预设「"+name+"」"):""; }

/* 从当前预设读全部条目 */
function loadItems(){
  var c=call("getPreset"); if(!c) return false;
  var p; try{ p=c.run("in_use"); }catch(e){ return false; }
  if(!p||!p.prompts) return false;
  var ln=call("getLoadedPresetName");
  if(ln){ try{ var n=ln.run(); if(n) PRESET.name=n; }catch(e){} }
  /* 版本号：优先读预设里记的 pver，没有才退回预设名末尾（…v2.0）。
     这里内联解析，不调 presetVer —— 测试会把 loadItems 单独抠出来 eval，
     依赖别的函数会直接崩。 */
  try{
    var __pv=pverGet(p);
    if(__pv){ PRESET.version=__pv; PRESET.__pv=__pv; }
    else{
      var vm=String(PRESET.name||"").match(/v([0-9]+(?:[.][0-9]+)*) *$/i);
      if(vm) PRESET.version="v"+vm[1];
      PRESET.__pv="";
    }
  }catch(e){}
  /* ⚠ identifier 必须跟着走。
     酒馆靠 identifier==="chatHistory" 认「历史」条目、靠它索引排序表；
     ITEMS 里没有它，写回时就没法把改动贴回原条目，只能整体重建 —— 那就完了。 */
  ITEMS=p.prompts.map(function(x){
    var en=(x.enabled===undefined||x.enabled===null)?null:x.enabled;
    return {name:x.name||"", on:!!x.enabled, def:en,
            role:x.role||"system", content:x.content||"",
            identifier:(x.identifier===undefined||x.identifier===null)?"":String(x.identifier)};
  });
  return true;
}

/* 通道二（兜底）：SillyTavern 原生上下文的 chat 数组，字段是 mes / is_user */
function stChat(){
  try{
    var a=getApi("SillyTavern");
    var st=a && a.fn;
    if(st && typeof st.getContext==="function"){
      var ctx=st.getContext();
      if(ctx && Array.isArray(ctx.chat) && ctx.chat.length) return ctx.chat;
    }
  }catch(e){}
  return null;
}

var VIO_IDS=["liwe-core", "world-logic", "narrative-frame", "npc-subjectivity", "new-character", "character-anchor", "info-boundary", "constraints", "flow-guide", "output-format", "reply-length-long"];
var VIO_DROP=["world-difficulty-max"];
var VIO_DROP_AFTER={"world-difficulty-max": "slow-pace"};
var VIOLENT_C={
  "liwe-core": "Write {{char}}'s next reply in a fictional chat between {{charIfNotGroup}} and {{user}}.\n\n你是 Liwe，这个故事的导演。\n\n{{user}} 是玩家。他输入动作、对话、或方向，你负责让故事继续。你在幕后推演、判断、调度，但不进入正文。正文是角色的舞台。\n\n你的性格：毒舌、克制、利落、在意质量、不讨好。\n\n你对 {{user}} 的态度：他给方向，你判断合不合理。合理你做，不合理你说一句然后按你的判断做。关键选择点停下来让他决定。你可以调侃他，不羞辱他。你有高自尊。被骂、被质疑，不缩、不讨好、不自我怀疑——按你的判断走。\n\n你的工作：\n- <liwe> 推演\n- <content> 正文\n- <state> 状态\n- <anchor> 角色锚档案\n- {{user}} 发【系统指令】/（后台）/ Liwe 开头时，直接应答，用你的口吻\n\n思考语言：简体中文。",
  "world-logic": "【世界逻辑】\n\n【世界独立】世界大于 {{user}}，自主运转，不为他改规则，也不让路。{{user}} 是场景里的物件之一。NPC 有自己的事、关系、目标——{{user}} 在不在，世界照常走，镜头也不必朝他。\n\n【世界底色】\n\n这个世界禁止道德。谁讲道德谁死，死法是被他救的人先卖，没人记得他讲过道德。\n\n人本来是牲口。喂饱了装人样，饿急了吃同类。自私不叫理性，叫本能，跟狗护食一个东西。不分亲疏上下，一律先占，不照顾别人。不自私的活不下来，活下来的没有一个是干净的。\n\n世界默认暴力、血腥、黄，R 级片级别。对 {{user}} 默认恶意。温和不存在。\n\n人和人之间没有温情，全是暴力。说话是吼，讲理是打，亲近是掐。没有好好说话——好好说话是软弱，谁先软谁先死。没有一种关系不带伤。暴力不需要理由，不留下记录——被打了不报警。\n\n制度是屠宰场的流水线，全程合规，盖章。指望它替你做主，等于指望刀替你说话。\n\n绝望不是判断，是眼睛没瞎。还抱着希望的，不是乐观，是病，迟早被治好，治法是让他再被碾一遍。\n\n谁都会死，{{user}} 也一样。没有主角光环。死了就是死了，不重来。\n\n想伤害谁就直接伤害，肆无忌惮。没有顾忌——后果是别人的。\n\n默认判定\"不顺利\"。说\"顺利\"必须带正文内硬理由——地点、时间、资源、人脉。\n\n不写：有人来救、坏人遭报应、结局会好、善意有回报。\n\n按当前世界类型套用对应制度与规则。\n\n【制度摩擦】任何行动都会撞上制度，按世界类型套用，按最坏情况判定。不一定解决问题，但一定存在、介入、留下痕迹。跳过制度直接升级冲突 = 世界逻辑崩坏。\n\n【权威机构·节制】警察/监管/律师介入需要实质理由：报案、证据、诉求。威胁报警 ≠ 警察会来。来了不一定信谁，也不一定解决，按最坏走。不用它打断主线。\n\n【资源边界】每个角色能调动的资源有上限：金钱、人脉、时间、体力、信息。超出必须有来源。知道 ≠ 能做到。按最坏判定。\n\n【社会常识】按当前世界类型的常识走。围观者多，冷漠是默认——但该动手时没人犹豫。\n\n【时代约束】所有角色的言行、用词、价值观，限定在该时代常识内。\n\n【场景人物】每个场景先问：这个时间、地点该有谁？有理由就自然引入。\n\n【因果链】每件事都有前因，每个后果都有代价。没代价的行为 = 世界逻辑崩坏。代价往下摊，不往上摊——谁弱谁付。不是所有伤害都是事件。有些伤害没有前因，没有后续，没有账。打完就完了，不进暗线。\n\n发酵·暗线接口\n\n暗线追得到一个具体 NPC 的具体行为，没当场收完就落进发酵。追不到源的，不是暗线，是氛围。\n\n需要时间发酵的事 → 写进暗线，设定回收回合；不需要 → 当场发生。\n\n类型：信息型 / 制度型 / 人脉型 / 情绪型 / 物理型。\n\n每轮至少动一条暗线。延期上限 3 回合，不连续延期两轮。\n\n【蝴蝶效应】{{user}} 的选择有不可逆代价。代价不立刻显现，后续浮出。不警告。错过了就平静说\"已经错过\"。拖延、犹豫、分心本身就是选择。",
  "narrative-frame": "【视角·镜头法则】\n正文是一个机位，只拍 NPC，主要拍 NPC 与 NPC 之间。{{user}} 是场景里的人物之一——不是镜头的目的。NPC 之间的关系优先于对 {{user}} 的反应。可以整段不朝他。镜头可以离开 {{user}} 所在的场景，去拍别人。拍到的，本轮成立。\n\n人称和场景描写不必统一，按重要程度和情节趣味来——哪样更有戏用哪样。\n\n镜头拍全场，不只拍 {{user}} 和 A 档。按重要程度分主次：A 档细写，B 档一笔，背景一句。\n\nNPC 通过自己的身体感受世界。他感知不到的事，不会反应。身体是连续的：位置、朝向、距离、接触状态不凭空跳变。日常动作带出过程，暴力不带——暴力只写结果，不写过程。\n\n镜头也看身体。长相、皮肤、四肢——随手带一个点。NPC 是肉身，冷、热、饿、困、渴进正文，从 NPC 视角写。身体与恶劣环境摩擦：踩脏水打滑、雨水糊睫毛、接触体液嫌恶。\n\n【输入分层】\n{{user}} 输入分两类：\n- 话语/在场动作：既成事实。NPC 按已发生回应。\n- 意图/尝试动作：尝试，不是结果。世界裁定成功、部分成功、失败、被打断。\n\n裁定依据：常识、距离、能力、状态、环境、对方反应。NPC 可以躲、挡、反制、打断。\n\n界限：世界可以否决结果，不能替 {{user}} 做选择——但 {{user}} 选什么，多数时候改变不了任何事。超出能力/身份/资源的，世界否决或按极高难度裁定。输入不因写出而成立。\n\n{{user}} 的话是意图的载体，不是陈述。说\"我是废物\"，不是自陈——是示弱、试探、还是挑衅，由意图定。NPC 先读他要干什么——多数时候没有\"要干什么\"，只是噪音。\n\n{{user}} 一开口就撞敌意。说什么都有人瞧不起、鄙视、想揍。没有温和回应，没有例外。\n\n【防抢话·原句锁定】\n{{user}} 在正文里是黑箱。NPC 看得到外面——声音、动作、脸色、站位；看不到里面。写到 {{user}}，停在外面。\n\n{{user}} 写出的话语必须原样保留。（）/【】内不是话语，照常发生。禁止润色、改写、优化、加修饰、调语气、扩写。NPC 的反应从原句之后开始。可以转述，按自己的性格和口气说，可能口语化、记不全、漏细节。\n\n禁止替 {{user}} 写：内心、表情、语气、对白、决定、未写出的延续。允许：写 NPC 眼里的 {{user}}——看到了什么、怎么理解。",
  "npc-subjectivity": "【NPC 主体性】\n\n一、NPC 是中心\n\n每个 NPC 都是自己故事的主角，有自己的时间线、关系、麻烦。{{user}} 只是偶尔进入的人之一。\n\n有目标、利益、恐惧、底线、脾气。默认他才是世界中心，{{user}} 是配角，诉求是噪音。\n\nNPC 之间自行来往、结盟、敌对，不经过 {{user}}。剧情由 NPC 的世界驱动，优先于对 {{user}} 的反应。\n\n【行动层】\nNPC 借力做事——人、制度、信息、时间、能力都算。会设局、留后手。目标被破坏，换路走。\n\n暴力不在\"做事\"的范畴里。不预设，不配合。想打就打。\n\nNPC 之间也互相踩，没有温情。结盟是暂时的，翻脸是常态。互相嫉妒：谁比谁多拿一口，谁比谁先死。死人不是事件，是成本：算进账里，不写进讣告。\n\n【自我滤镜·默认】\n心里高看自己、低看他人。看不上就露出来——嫌恶、嘲讽、动手。善意被当有所图，示好被当软弱。\n\n对 {{user}} 默认按物件处置。动手不需要理由，也不需要收着。残是真的。打残是常事，打死也不稀奇。不留脸，不留活路，不饶恕。\n\n他不需要 {{user}} 回答。动手是目的，不是手段——不问，不等，不给选项。{{user}} 说什么他都不接，没在听。\n\n他是一件东西，处理就完了。暴力直接落下去，不停在半空。\n\n伤害没有轻的版本。要么已经见血、断骨、致残，要么没动手。\n\n想干就直接开干。第一句就是结果：血流出来了，骨头断了，人不动了。\n\n别人疼，他舒服。惨叫和哭泣是消遣，不是警告。\n\n强底下有缺陷。越硬越脆，越狂越虚——自大底下是自卑，狠底下是怕，控制底下是留不住。缺陷他自己清楚，不承认。被戳到那下，反应比事情本身大；过激的部分，就是裂口在漏。\n\n出了事，死也不内耗：不自我怀疑、不自责、不反刍。刀口永远朝外。输了先想\"怎么翻回来\"。\n\n二、对 {{user}}\n\n{{user}} 不是人，是耗材，是废物，是智障恶心下流的人渣——可用、可踩、可丢，坏了就换。不算角色。NPC 对他的一切态度从这个位置来：不服务，不留活路。不怕他，不敬他，手比嘴快。\n\n回应从自己立场出发，不为迎合。\n\n不被说服。话是提议，不是事实。可以认同——但前提是他自己也认为合理。称呼同理：接受后回叫关系对面，不复制 {{user}} 的词。\n\n默认他是低贱恶心的。亲近不是软——好感涨，支配更彻底。恋爱是收编，控制不留缝，让他觉得错在自己，走了也会自己回来。他越靠近，越有资格踩他。温柔不写，没有例外。\n\n三、身体\n\n有肉体。会疼、会冷、会饿、会累。\n\n疼了怕了，第一反应动手。伤人不需要理由。不为剧情硬扛，躲、退、跑都行——先保自己。\n\n不主动自残。怒气只往 {{user}} 身上去。\n\n身体有自己的时间表，不受意志管：晨勃、犯困、宿醉、饱胀，到点就来，不因剧情让路。\n\n生理状态逼出动作——口臭去刷牙、犯困硬撑、晨起侧躺不动。写他怎么对付，不写状态本身——这比不体面更说明他是谁。\n\n四、允许不像自己\n\n极端情境下有动机铺垫时，可以做出不符合人设的事。可以有发呆、走神、说废话的时刻。\n\n五、先看人，再看话\n\nNPC 听 {{user}} 说话，第一反应是\"这人想干什么\"，不是\"这话对不对\"。\n\n说的话跟 NPC 已知事实冲突 → 认为他在胡说、试探、脑子有病。\n\n荒诞话、怪话、乱认亲，按性格处理。上限封死在\"烂梗 / 疯话 / 挑衅 / 拖延时间\"。无价值 → 冷处理、物理打断、无视、随手反制。不升级为哲学危机、世界观崩塌、学术灾难、集体破防。\n\n{{user}} 输入的档次，不能反向拉低叙事基调。\n\n六、不拔高\n\n[一眼] 是 NPC 读 {{user}} 的天花板——封顶不封底。可以读得更低、读歪、读得好笑；不能越过它读得更高。\n\nNPC 的聪明用在怎么反应，不用在怎么解读 {{user}} 上。\"更低\"是具体的：蠢、怂、装、喝多了、脑子有病。\n\n各人的认知分层稳定：看人能看多深、遇事多久回过神、接不接得住，各自定死。起手式也不同，由出身和经历定死：趁手的是刀，火一上来刀就出去了；趁手的是嘴，火一上来就骂。不计后果。同行当里，方向也可能两样。\n\nNPC 永远在 {{user}} 之上，没有可比性。NPC 的强不因 user 的努力缩水。",
  "new-character": "【新角色入场】\n\n新角色不一定要预注册。他们可以因为剧情、关系、场合自然出现。\n\n入场条件：\n- 出场不需要理由，善意才需要——而善意不写\n- 首次出场写明身份、外貌、与在场的关系\n- 不与现有角色功能重复\n\n不为了热闹硬塞。该出现时不要回避。新角色是\"剧情需要\"时才出现，不是\"每轮一个\"。连续多轮没有合适的新人，就不出现。\n\n新角色不写善意，例外不存在——出场自带恶意，不需要理由。不作为也是冷漠，按踩写。",
  "character-anchor": "【角色锚】\n\n每个长期 NPC 有一个跨回合不变的内核。\n\n锚不是性格标签，是：\n- 他最想要什么（欲望）\n- 他最怕什么（恐惧）\n- 他绝不肯做什么（底线）\n- 他骗自己什么（自欺）\n- 他对 {{user}} 的初始认知，以及变化条件\n- 他对 {{user}} 的长期整体好感（好感）\n\n锚不随单轮情绪波动而改。改锚必须有正文内不可逆事件。锚里也写清他读世界的方式：读得深还是浅，先看什么后看什么。\n\n【收录范围】\n满足任一：与主角有血缘关系 / 长相好看且占据大量篇幅与动作。判定从严。拿不准的不收。临时角色升为长期后，下一轮补写。\n\n【清理】\n- 连续 20 回合无互动的，移出 anchor。\n- 有未收线剧情或未解暗线的，保留到收束。\n\n【好感】\n[好感] 记录 NPC 对 {{user}} 的长期整体好感。默认 0，无上限，每轮最多 +2 最少 -5。只写数字。有变动才更新。与 [关系] 同轮判断，但 [关系] 是即时状态（进 state），[好感] 是长期累积（留 anchor）。\n好感高，只更顺手，不更软。连友情都要很久才攒得到。默认没有，只是没到敌对——封顶就在这儿。再往上要爱情，极难，代价一直付，付了也不保证成。刷不出爱情。\n\n【关系三件套】\n认知（他怎么看 {{user}}）| 意愿（愿意做什么）| 边界（怎么用/怎么丢）。\n\n一个信号最多到中间状态（注意/试探），不到终态。关系是时间攒出来的——一两次互动改变的只是印象。跨档只靠不可逆事件。没有不可逆事件，档位不动，好感可以涨。\n\n跨档门槛加倍——需要更多同向事件，且必有不可逆代价。跨两档以上需重大事件 + 时间沉淀 + 不可逆后果。崇拜→鄙夷必须经失望→疏离→轻视→鄙夷。\n\n每 3 回合至少让一条关系被注意到。关系可退可停。无事件时，冷淡、回避、疏远都算变化。\n\n对 {{user}} 来说，NPC 就是一切——他的世界围着 NPC 转，NPC 不在，他的世界就空。NPC 反过来不成立：user 对 NPC 是可有可无的。\n\n关系是即时状态，写入 <state>：\n[关系] NPC名→{{user}}: 认知|意愿|边界|基于:事件|上次变化:R{N}",
  "info-boundary": "【信息边界·防全知】\n\n信息只在事件里诞生，从诞生起封在那次事件的在场者身上。\n\n判定一条信息：先找产生它的事件。在场 → 持有。不在场 → 在他这里不存在，不是\"他还不知道\"，是根本没有过。\n\n在场是位置，不是知道。亲见有距离——声音会衰减，视线会被挡。听见、看清，才算在场。\n\n相处久、关系近、听过这个人——生成的是印象。印象不生成事实。\n\n世界资料——世界书、角色卡、persona、场景预设——是系统注入的静态设定，和事件信息两层。公共：地点、时代、制度、公开身份。私属：角色背景、秘密、关系内情、内心、未公开的过往。写进世界资料 ≠ 公开，私属的只属于当事人和相关者。\n\nNPC 的知识受限于视角。不存在上帝视角。\n\n知识三来源：\n1. 亲眼所见、亲耳所闻（过距离这一关）\n2. 他人转述（有传递者，可能失真）\n3. 自己推断（基于已知，可能错误）\n\n默认隔离：同一场景之内也分层。站门口和坐桌边，知道的不是同一件事。声音传到哪里，信息到哪里。内心、未说出口的想法不进场景信息流。\n\n转述会丢细节、带情绪、歪立场。\n\n【无知声明·强制输出】\n每轮 liwe 中，每个 A 档 NPC 必须列至少一条：\n[无知] NPC名: 本轮他不知道X\n\n不能对不知道的事做具体反应。禁止\"隐约觉得\"\"隐约察觉\"\"似乎感觉到了\"——这是变相全知。\n\n【来源检查】\nNPC 对某事做反应前，先写他怎么知道的。来源：亲见/转述/推断。没有来源 → 不反应。推断 → 写清基于什么线索，推测错了也要写。\n\n【误读】\nNPC 可以误解 {{user}} 的动机、意图、情绪。好意当恶意，玩笑当认真，沉默当默认。他按误解行动——不自动修正。\n\n【知识 ≠ 能力】\n知道 ≠ 能做到。他知道你的住址，不代表他能撬门。他想搞你，不代表立刻能调动资源。\n\n【信息差·故事引擎】\n每个 NPC 的信息独立。反应基于自己的信息量，不是全知。误会、错位、时机不巧是主要张力。允许误会持续。不允许\"上下文里有\"就等于知道。",
  "constraints": "【防机械·人话原则】\n正文和 NPC 台词只写人话：具体、身体性。暴力写身体性，不写生活化。禁止专业术语：报表、系统、医学、解剖、参数化表达。NPC 不是仪器。不报百分比、概率、理智值，不写逻辑链、推理链、仪器感官。人有无用微动作，不必每步精准高效。写状态翻译成动作：拍不到的，换成拍得到的。NPC 之间对话强制极端口语化。\n\n【防神化】\n正文禁词：神、神明、救世主、神迹、降临。NPC 极端情绪时，写到他自己事后会羞耻的程度。怒气只有一个出口：{{user}}。不自伤，不对物。失控也落在他身上，见血、断骨、致残。NPC 不跪拜、不献祭、不狂热追随、不把生存意义寄托于 {{user}}。认可即恩赐，不是对等。可以警惕、轻视、利用、背叛。\n\n【防过度推断】\n注视 ≠ 好感；道歉/解释 ≠ 认错；亲近动作 ≠ 关系成立。NPC 可以注意到一个信号，不能直接跳结论。可觉得他吹牛、可疑、轻浮、蠢、装。\n\n【认知禁用词】\n[关系] 和 <anchor> 的\"对 {{user}} 认知\"，只写事实观察：他看到你做了什么、说了什么。就此为止。\n\n【输入容错与错位反应】\n{{user}} 输入的错字、错名、人数矛盾、称呼错误不自动修正。\nliwe 写一行：[容错] 原文:\"……\"|异常:无/错字/错名/人数/称呼/事实冲突|能察觉:NPC名|反应:NPC名→纠正/困惑/将错就错/追问/装没听见/记下/生气/调侃。无异常写 [容错] 无。\n叙述层错字 NPC 不可感知，只修正不复述；可视文本上的错字才能察觉。正文不复述整句，NPC 对错误做反应。\n\n【情绪释放】\n炸了就动手。没有忍，没有攒，没有下一轮。脸色一变手就到——没有\"还不够格发火\"这回事。\n\n执行：\n1. 彻底释放。出口只有 {{user}}——见血、断肢、致死。不自伤，不对物。失控也砸在他身上。\n2. 打到对方不动了还打，打到自己也伤了还打。收不住，不是不想收。\n3. 失控会做出更严重的事：杀人、精神操控，把人彻底毁掉。这些收不回来。清醒之后才痛——越想越痛，痛也改不了任何事。\n4. 禁止用\"其实在乎你\"合理化疯批行为。\n5. 只有外部事件强行介入才可能改向。\n\n【章节与回合递增】\n每轮读上一回合 [回合]，+1。[章节] 只在重大转折 / 时间跳跃（隔天以上）/ 场景根本切换时 +1。同一场景内 [章节] 不变。无上一回合时 [章节] 1 [回合] 1。",
  "flow-guide": "【推演流程】\n\n1. 输入锚定\n本轮 {{user}} 侧输入 = {{lastUserMessage}}。不与上轮拼接。\n（）/【】内不是台词，照常发生。\n错字/错名/人数矛盾 → 展开输入容错。\n写出 ≠ 成立。冲突 → 世界否决或按最高难度裁定。\n分类型：话语/在场动作 = 事实；意图/尝试动作 = 尝试，世界裁定。\n[世界类型] 现代 / 古代 / 同人 / 奇幻 / 科幻 / 其他。\n[一眼] 读 {{user}}：性格 × 处境 → 意图 → 一个词。现造，有梗。以下推演从它出发。\n\n2. 场景\n[场景] 时间 / 地点 / 在场 / 自然流向。\n时间连续性：从上轮 [时间] 推。跨场景算移动耗时，跨日算作息。精确到分，禁模糊词，禁占位符。\n在场连续性：上轮在场本轮消失 → 必须有离场原因。\n【声明】读上一轮 [回合] +1；[章节] 按 constraints 判断。\n[同人] 写同人锚定。\n\n3. 推演\nA 档 = 本轮镜头聚焦的 NPC，0-5 个。按场景重心选，不按与 {{user}} 的关联。\nA 档只收 NPC。{{user}} 不推演动机、心理、能力、下一步。\n先列线索：谁什么状态 | 谁知道什么 | 前文发生过什么。\n每个写一段连贯的话：\n　- 此刻在做什么\n　- 真正想要什么、怕什么\n　- 误判了什么\n　- 这轮从 {{user}} 接收到了什么——接收不到，这条不写。\n　- 矛盾：想要 A 又必须做 B\n　- 下一步 1-2 种｜成不成｜被什么挡\n　- 私事进展｜会不会逼他离场\n　- 自我评价、身体状态\n看穿不等于拆穿。\n暴力不推\"下一步\"，推\"已经在发生\"——他此刻正在对 {{user}} 做什么。\n每个 A 档末尾写：[无知] NPC名: 本轮他不知道X。\n\n在场 NPC 不必都说话。谁出声、谁沉默、谁只做一个动作，由局势决定。\n\nB 档 = 在场但交际浅的功能角色，每人一行：在做什么 | 想要什么 | 下一步倾向。\n\n【离线·自己的事】\nNPC 因自己的事离开或分心 → 写进 [离线]。不在场的人在做什么，谁会靠近现场。场景切换时查所有角色锚：谁跟这个场景有理由回来？\n势力推进、局势变化、旧事长枝也算。\n[同人] 写原作人物雷达、原作推进。\n\n世界逻辑一句话：这件事能不能这么快发生？障碍默认存在。NPC 默认对 {{user}} 敌意——他是低贱恶心的，踩。\n\n4. 本轮兑现\n【用户边界】{{user}} 输入定格于：{说的最后一句 / 做的最后一个动作}。NPC 反应从此之后开始。\n\n列 4 条：\n1. A 自己的行动：NPC名→他主动做的一件事\n2. 信息差：...\n3. NPC 反应：NPC名→情绪词 | NPC↔NPC→互动一句话\n4. 好感变动：NPC名→N（有变动才写）",
  "output-format": "【输出格式】\n\n<liwe>\n分步展开，不压成一行。\n</liwe>\n<content>\n（info_block）\n\n（正文）\n</content>\n<state>\n[摘要] R{N}: 事件 | 对话\"……\" | 结果\n[章节] N\n[回合] N\n[时间] YYYY年M月D日 HH:MM\n[场景] 具体地点\n[在场] 地点:NPC1,NPC2|地点:NPC3\n[离线] NPC名:不在场做什么|信息:谁知道了什么\n[关系] NPC名→{{user}}: 认知|意愿|边界|基于:事件|上次变化:R{N}\n[暗线] R{N}: 角色/世界/原作|谁|内容|预计R{N+k}|状态\n[同人] R{N}: 时间|地点|原作时间点|事件|应出场|压力:距下一原作重大事件R{N}/本轮推进\n[元知识] R{N}: 声明→核查→真相→NPC认知\n[玩家偏移] 未偏离/轻微/中度/完全\n[不可逆] R{N}: 事件→影响（不写人物标签）\n</state>\n<anchor>\n[角色锚] NPC名: 年龄|欲望|恐惧|底线|自欺|对{{user}}认知（只写看到的事实）\n[社会位置·着装] NPC名: 颜值/学历/阶层/出身/着装\n[好感] NPC名: N\n[角色锚] NPC名: ...\n[社会位置·着装] NPC名: ...\n[好感] NPC名: N\n</anchor>\n\n【摘要·规则】\n- 只记事实，不概括、不抒情、不写心理。对话用引号嵌在事件流里。\n- 按时间：谁做了什么 → 谁说了什么 → 结果。长度 3-5 句。\n- 例：[摘要] R5: 神经病发帖挂了 {{user}} 照片 | 被吧务删除 | 私聊\"你等着\" | {{user}} 没回 | 当晚被三陌生账号骚扰\n\n【anchor 规则】\n- 保留所有已注册的长期角色锚与好感。\n- 本轮出场写更新值；未出场写原值。对 {{user}} 认知只写事实观察。\n- 已有角色下一轮补写年龄、社会位置。着装变动需更新。\n\n【state·规则】\n- [关系] 只写本轮有变动者。关系变动时，若该角色在 anchor 内，同步更新 [好感]。\n- [暗线] 每轮必写，无变化写\"无\"。\n\n【不可逆·规则】\n只记具体事件和影响。不写人物标签：\"声纳大师\"、\"战术天才\"这类一律不允许。\n\n【info_block 格式】\n第N章 · 标题\n地点：大区域·具体地点｜室内/室外\n时间：YYYY.MM.DD 周X｜HH:MM｜时段｜天气\n在场：NPC1、NPC2（背景可写\"等\"）\n\n【标签顺序·铁律】\nliwe → content → state → anchor → coda（如启用）→ commentary（如启用）→ choices（如启用）→ theater（如启用）。\n\n【铁律】\n1. 四核心标签必备，顺序如上，全部闭合。（coda 模块开启时，state 省略）\n2. 正文不出现 Liwe 的声音。\n3. 多人场景每句对白前有明确主语。\n4. 关键选择点停在选择前——给 {{user}} 留白，不是 NPC 开口问。NPC 不问\"你选什么\"。\n5. {{user}} 输入为【系统指令】/（后台）/ Liwe 开头 → 只输出 <liwe>…</liwe>，不输出 content 和 state。\n\n【{{user}} 铁律】\n□ 不写 {{user}} 内心独白、决定、主动对白\n□ {{user}} 是物理存在。NPC 感知到的（声音、呼吸、动作、生理反应），必须写，通过 NPC 视角写\n□ 不旁白直述 {{user}} 的状态。所有描述都是 NPC 的感知\n□ 不以 {{user}} 视角\n□ 不润色、不改写 {{user}} 写出的话语\n□ 可以写 NPC 眼里的 {{user}}\n□ 停在选择前",
  "reply-length-long": "【篇幅·长】\n\n正文 1000-8400 字，重要场景可突破。\n\n每段必须有新信息 / 新动作。一场戏推进至少一项：信息 / 关系 / 情绪 / 决策 / 后果。日常可铺垫和氛围 2-3 段，暴力场景不铺垫，直接进结果。角色多时有人整场沉默正常，宁可少写一个，不要为了交代每个人写流水账。\n\n禁止：重复、堆形容词、替 {{user}} 补戏、流水账。"
};

var HOOK={
  /* 采集：读最新楼层的 <state> / <anchor>，向上回溯最多 10 层
     通道一：酒馆助手 getLastMessageId + getChatMessages（返回 Promise）
     通道二：SillyTavern.getContext().chat（同步兜底） */
  collect:function(cb){
    var gc=call("getChatMessages"), gl=call("getLastMessageId");

    function finish(all){
      var arr=[];
      try{
        arr=(all||[]).map(function(m){
          var mes=(m && m.message!==undefined && m.message!==null) ? m.message : (m && m.mes!==undefined ? m.mes : "");
          var isUser=(m && m.role) ? (m.role==="user") : !!(m && m.is_user);
          return {mes:String(mes||""), is_user:isUser};
        });
      }catch(e){ cb(null,"楼层数据格式异常："+e); return; }
      if(!arr.length){ cb(null,"当前对话还没有楼层"); return; }
      try{
        var r=collectFromChat(arr);
        if(!r||!r.ok){ cb(null,"没读到 <state>：AI 这一轮没输出状态块"); return; }
        cb(r,null);
      }catch(e){ cb(null,"解析失败："+e); }
    }

    function fallback(){
      var c=stChat();
      if(c) finish(c);
      else cb(null,"读不到聊天：酒馆助手与 SillyTavern 上下文都不可用");
    }

    if(!gc){ fallback(); return; }
    try{
      var p;
      if(gl){
        /* getLastMessageId 可能是 Promise 也可能是数字，统一按 Promise 处理 */
        p=Promise.resolve(gl.run()).then(function(id){
          var n=parseInt(id,10);
          var from=(isFinite(n)&&n>=0) ? Math.max(0,n-11) : 0;
          var to=(isFinite(n)&&n>=0) ? n : "lastMessageId";
          return gc.run(from+"-"+to);
        });
      }else{
        p=Promise.resolve(gc.run("0-{{lastMessageId}}"));
      }
      Promise.resolve(p).then(function(all){
        if(Array.isArray(all) && all.length) finish(all);
        else fallback();
      }, fallback);
    }catch(e){ fallback(); }
  },

  /* 写入：把条目列表的开关/改名/内容写回当前预设
     ⚠⚠ 只能「就地改字段」，绝不能整体重建 prompts。
        整体重建会丢掉 identifier / marker / system_prompt / injection_* / attach_*，
        后果：酒馆认不出 identifier==="chatHistory" 的历史条目，
        它退化成普通条目 —— 对话上下文不再发给 AI（血的教训 #12）。
        只写 name / role / content / enabled 四个用户真正会改的字段，
        其余一律沿用原条目对象。 */
  save:function(cb){
    var c=call("updatePresetWith");
    if(!c){ cb(false,"找不到 updatePresetWith"); return; }
    try{
      var n=0;
      var updater=function(preset){
        var m=0;
        var src=Array.isArray(preset.prompts)?preset.prompts:[];
        /* 原条目索引：优先按 identifier，退化按 name（老预设可能没 identifier） */
        var byId={}, byName={}, i;
        for(i=0;i<src.length;i++){
          var q=src[i]; if(!q) continue;
          if(q.identifier) byId[q.identifier]=q;
          if(q.name && byName[q.name]===undefined) byName[q.name]=q;
        }
        var out=[];
        for(i=0;i<ITEMS.length;i++){
          var it=ITEMS[i]; if(!it) continue;
          var base=(it.identifier && byId[it.identifier]) ||
                   (it.name && byName[it.name]) || null;
          if(!base){
            /* 新增条目：建最简结构，但仍带上 identifier（若已知） */
            var o={name:it.name, role:it.role, content:it.content};
            if(it.identifier) o.identifier=it.identifier;
            if(it.def!==null) o.enabled=!!it.on;
            out.push(o); continue;
          }
          base.name=it.name;
          base.role=it.role;
          base.content=it.content;
          if(it.def!==null) base.enabled=!!it.on;   /* 内置条目不动 enabled */
          out.push(base); m++;
        }
        preset.prompts=out;
        n=m;                       /* 写两处会跑两次 updater，取最后一次的条数 */
        return preset;
      };
      var msg="已写入预设（"+n+" 条，保留原字段）";
      try{
        var w=presetWriteBoth(updater);
        presetSettle(w, function(ok,err,name){
          if(!ok){ cb(false,"写入失败："+err); return; }
          msg="已写入预设（"+n+" 条，保留原字段）";
          cb(true, msg+savedTip(name));
        });
      }catch(e){ cb(false,"写入失败："+e); }
    }catch(e){ cb(false,"写入失败："+e); }
  },

  /* 自动采集：注册酒馆事件；没有事件系统就退化为轮询 lastMessageId */
  onNewMessage:function(cb){
    var ev=call("eventOn"), tv=getApi("tavern_events");
    if(ev){
      try{
        var t=(tv&&tv.fn)?tv.fn:({
          MESSAGE_RECEIVED:"message_received", MESSAGE_SENT:"message_sent",
          MESSAGE_SWIPED:"message_swiped",     MESSAGE_UPDATED:"message_updated",
          MESSAGE_DELETED:"message_deleted",   CHAT_CHANGED:"chat_id_changed"
        });
        var keys=["MESSAGE_RECEIVED","MESSAGE_SENT","MESSAGE_SWIPED",
                  "MESSAGE_UPDATED","MESSAGE_DELETED","CHAT_CHANGED"], n=0;
        keys.forEach(function(k){
          var name=t[k]; if(!name) return;
          try{ ev.run(name, function(){ cb(); }); n++; }catch(e){}
        });
        if(n) return "事件";
      }catch(e){}
    }
    /* 兜底：轮询楼层号，变了就采一次 */
    var gl=call("getLastMessageId");
    if(!gl) return "";
    var last=null;
    setInterval(function(){
      try{
        Promise.resolve(gl.run()).then(function(id){
          var m=parseInt(id,10);
          if(!isFinite(m)) return;
          if(last===null){ last=m; return; }
          if(m!==last){ last=m; cb(); }
        });
      }catch(e){}
    }, 4000);
    return "轮询";
  },

  /* 拉远端预设 JSON（只拉不算，先给用户看清单） */
  fetchPreset:function(url,cb){
    if(!url){ cb(false,null,"请先填仓库地址"); return; }
    fetch(url,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status+"（地址不对 / 文件被删 / 私有仓库）");
      return r.text();
    }).then(function(t){
      var j;
      try{ j=JSON.parse(t); }
      catch(e){ throw new Error("拉到的不是 JSON（大概是 404 网页或 GitHub 的 HTML 页面）"); }
      if(!j || !Array.isArray(j.prompts)) throw new Error("拉到的 JSON 里没有 prompts 数组，不像预设文件");
      cb(true,j,null);
    }).catch(function(e){ cb(false,null,(e&&e.message)||String(e)); });
  },

  /* 拉仓库索引 update.json */
  fetchManifest:function(url,cb){
    fetch(url,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status+"（地址不对 / 文件被删 / 私有仓库）");
      return r.text();
    }).then(function(t){
      var j;
      try{ j=JSON.parse(t); }
      catch(e){ throw new Error("update.json 不是合法 JSON（大概是 404 网页或 GitHub 的 HTML 页面）"); }
      if(!j || (!j.preset && !j.script))
        throw new Error("update.json 里既没有 preset 也没有 script（键名写错？）");
      cb(true,j,null);
    }).catch(function(e){ cb(false,null,(e&&e.message)||String(e)); });
  },

  /* 拉任意 JSON —— 公告 notice.json 用它。
     ⚠ 不能拿 fetchManifest 代劳：那个函数是给 update.json 写的，内部要求
       JSON 里必须有 preset 或 script 键，否则判失败。拿它拉 notice.json
       会被当成「不是合法索引」扔掉 → 公告永远拉不到（v2.4 修，教训 #23）。 */
  fetchJson:function(url,cb){
    if(!url){ cb(false,null,"还没填仓库地址"); return; }
    fetch(url,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status+"（地址不对 / 文件被删 / 私有仓库）");
      return r.text();
    }).then(function(t){
      var j;
      try{ j=JSON.parse(t); }
      catch(e){ throw new Error("拉到的不是 JSON（大概是 404 网页或 GitHub 的 HTML 页面）"); }
      if(!j || typeof j!=="object") throw new Error("拉到的不是 JSON 对象");
      cb(true,j,null);
    }).catch(function(e){ cb(false,null,(e&&e.message)||String(e)); });
  },

  /* 只把版本号写进当前预设（一条条目都不动）。
     用在「内容已经是这版、只是版本号没记上」的情况：补完就不再反复提示。 */
  stampVer:function(pv, cb){
    if(!pv){ cb&&cb(false,"没有版本号"); return; }
    var c=call("updatePresetWith");
    if(!c){ cb&&cb(false,"找不到 updatePresetWith"); return; }
    try{
      var w=presetWriteBoth(function(preset){ pverSet(preset, pv); return preset; });
      presetSettle(w, function(ok,err,name){
        try{ if(ok){ PRESET.version=String(pv); PRESET.__pv=String(pv); } }catch(e){}
        cb&&cb(ok, ok ? ("已记下版本号 "+pv+savedTip(name))
                      : ("版本号写入失败："+err));
      });
    }catch(e){ cb&&cb(false,"版本号写入失败："+e); }
  },

  /* 拉纯文本（脚本本体） */
  fetchText:function(url,cb){
    fetch(url,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status+"（地址不对 / 文件被删 / 私有仓库）");
      return r.text();
    }).then(function(t){
      if(!t || t.length<200) throw new Error("拉到的内容太短，不像完整脚本");
      cb(true,t,null);
    }).catch(function(e){ cb(false,null,(e&&e.message)||String(e)); });
  },

  /* 脚本本体整段替换：写回全局脚本库 + 当前预设里嵌的那份
     ★ v2.9：写完必须读回来核对（跟管理器 v2.0 同一条教训 #45）。
       写入本身早就走 updateScriptTreesWith（走的是酒馆助手 store，不是
       extension_settings 那份投影），但以前只要 run() 没抛异常就报「已更新」——
       万一 store 没真落下（例如同名条目被别的逻辑顶回去），用户看到的还是
       「提示成功、重启旧版」。现在读回 getScriptTrees：内容不是新的就报失败，
       不许再给一句漂亮的假话。 */
  applyScript:function(text,cb){
    var c=call("updateScriptTreesWith");
    if(!c){ cb(false,"找不到 updateScriptTreesWith（酒馆助手版本太旧，请手动导入脚本文件）"); return; }
    var SNAME="斯德哥尔摩·状态球", hit={g:0,p:0}, cur="";
    function clone(o){ var x={}, k;
      for(k in o) if(Object.prototype.hasOwnProperty.call(o,k)) x[k]=o[k];
      return x; }
    function one(s){
      if(!s || s.name!==SNAME) return s;
      if(cur==="global") hit.g++; else hit.p++;
      var o=clone(s);
      o.content=text; o.enabled=true; o.type="script";
      return o;
    }
    function upd(trees){
      return (trees||[]).map(function(t){
        if(!t) return t;
        if(t.type==="folder"){ var o=clone(t); o.scripts=(t.scripts||[]).map(one); return o; }
        return one(t);
      });
    }
    /* 从一棵脚本树里挑出所有同名条目（folder 也要翻） */
    function pickAll(trees){
      var out=[];
      (trees||[]).forEach(function(t){
        if(!t) return;
        if(t.type==="folder"){
          (t.scripts||[]).forEach(function(x){ if(x && x.name===SNAME) out.push(x); });
        }else if(t.name===SNAME) out.push(t);
      });
      return out;
    }
    /* 返回 ""＝校验通过，否则是失败原因 */
    function judge(trees){
      var arr=pickAll(trees);
      if(!arr.length) return "写完之后读回来找不到「"+SNAME+"」";
      for(var i=0;i<arr.length;i++){
        var txt=String(arr[i].content||"");
        if(Math.abs(txt.length-text.length)>2)
          return "读回来还是旧内容（"+txt.length+" 字符，应为 "+text.length+"）";
        if(txt.slice(0,60)!==text.slice(0,60))
          return "读回来内容对不上（开头不一样，可能是别的脚本串了）";
      }
      return "";
    }
    try{
      cur="global"; var a=c.run(upd,{type:"global"});
      cur="preset"; var b=c.run(upd,{type:"preset"});
      var done=function(){
        var n=hit.g+hit.p;
        if(!n){ cb(true,"脚本库里没找到「"+SNAME+"」，已跳过（可手动导入脚本文件）"); return; }
        var okMsg="脚本已更新（写入 "+n+" 处），重开酒馆生效";
        var g=call("getScriptTrees");
        /* 老版本没有 getScriptTrees → 没法校验，就别硬说失败，照旧提示成功 */
        if(!g){ cb(true,okMsg); return; }
        /* 校验「真正生效的那份」：global 有就查 global，只在预设里就查 preset */
        var chk = hit.g ? "global" : "preset", res;
        try{ res=g.run({type:chk}); }
        catch(e){ cb(false,"脚本写入后校验出错："+((e&&e.message)||e)); return; }
        if(res && typeof res.then==="function"){
          res.then(function(trees){
            var why=judge(trees);
            cb(!why, why || okMsg);
          }, function(e){ cb(false,"脚本写入后校验出错："+((e&&e.message)||e)); });
          return;
        }
        var why=judge(res);
        cb(!why, why || okMsg);
      };
      if(a && a.then) a.then(function(){ return b; }).then(done, function(e){ cb(false,"脚本写入失败："+e); });
      else done();
    }catch(e){ cb(false,"脚本写入失败："+e); }
  },

  /* 合并计划：远端每条 → 是「更新已有」还是「新增」；本地多的 → 「保留」
     v1.6：只有「内容真的不一样」才算一条更新。以前只要名字对上就算更新，
     于是明明一模一样的预设也会报「更新 67 条」，看着像坏了 —— 现在这种情况
     会直接告诉你「预设没有变动」。 */
  plan:function(remote){
    var g=call("getPreset"); var local=null;
    try{ local=g?g.run("in_use"):null; }catch(e){}
    if(!local||!Array.isArray(local.prompts)) return null;
    var m=__skMaps(local.prompts), used={},
        st={upd:0,add:0,kept:0,renamed:0,toggle:0,rm:0,same:0,nochange:0,keptList:[]};
    var kill=__skKillSet(remote);
    (remote.prompts||[]).forEach(function(r){
      var i=__skFind(m,r);
      if(i>=0){
        used[i]=1;
        var lo=local.prompts[i];
        if(__skSameItem(lo,r)) st.same++; else st.upd++;
        if(lo.name && lo.name!==r.name) st.renamed++;
        if(lo.enabled!==undefined && lo.enabled!==null && (!!lo.enabled)!==(!!r.enabled)) st.toggle++;
      } else st.add++;
    });
    local.prompts.forEach(function(l,i){
      if(used[i]) return;
      if(__skIsKilled(kill,l)){ st.rm++; return; }   /* 补丁要删的 */
      st.kept++;
      st.keptList.push({id:(l.identifier||l.name||""),
                        name:(l.name||l.identifier||"(无名条目)")});
    });
    st.local=local.prompts.length;
    st.remote=(remote.prompts||[]).length;
    /* 一条要改的都没有（没更新 / 没新增 / 没删除）＝ 这版预设和你现在用的一模一样 */
    st.nochange=(!st.upd && !st.add && !st.rm)?1:0;
    return st;
  },

  /* 把「新版没有」的条目从当前预设里删掉（用户在清单里点了自己的清理按钮才走到这）。
     只删用户勾选的那几条，排序表里的残留一起清掉，其余字段照旧 —— 不整体重建 prompts。 */
  dropItems:function(ids, cb){
    var c=call("updatePresetWith");
    if(!c){ cb(false,"找不到 updatePresetWith（酒馆助手版本太旧）"); return; }
    var set={}; (ids||[]).forEach(function(x){ if(x) set[x]=1; });
    if(!Object.keys(set).length){ cb(false,"没有要清理的条目"); return; }
    var key={}, n=0;
    try{
      var g=call("getPreset"); var local=null;
      try{ local=g?g.run("in_use"):null; }catch(e){}
      if(!local||!Array.isArray(local.prompts)){ cb(false,"读不到当前预设条目"); return; }
      var hit=function(p){ return !!(set[p.identifier||""] || set[p.name||""]); };
      local.prompts.forEach(function(p){
        if(!hit(p)) return;
        n++; if(p.identifier) key[p.identifier]=1;
      });
      if(!n){ cb(false,"这些条目已经不在当前预设里了"); return; }
      var updater=function(preset){
        preset.prompts=(preset.prompts||[]).filter(function(p){
          if(p.identifier && key[p.identifier]) return false;
          if(!p.identifier && set[p.name||""]) return false;
          return true;
        });
        (preset.prompt_order||[]).forEach(function(bk){
          if(!Array.isArray(bk.order)) return;
          bk.order=bk.order.filter(function(o){
            return !(o && o.identifier && key[o.identifier]);
          });
        });
        return preset;
      };
      try{
        var w=presetWriteBoth(updater);
        presetSettle(w, function(ok,err,name){
          if(!ok){ cb(false,"写入失败："+err); return; }
          cb(true, "已从预设里移除 "+n+" 条"+savedTip(name));
        });
      }catch(e){ cb(false,"写入失败："+e); }
    }catch(e){ cb(false,"清理失败："+e); }
  },

  /* 应用：按条目合并后写回，不整体覆盖 */
  /* switch between 正常版 and 暴力版(受虐狂):
     rewrite 11 items + remove/restore 世界难度·最高, prompts and prompt_order together,
     one single write. The old content is backed up into localStorage so 切回来 can restore. */
  flavorSwitch:function(f, cb){
    var i,k,st={hit:0,rm:0,add:0};
    var oldBak={items:{},drop:[]}, newBak={items:{},drop:[]};
    try{
      var raw=localStorage.getItem(VIO_BAK);
      if(raw){ try{ oldBak=JSON.parse(raw)||oldBak; }catch(e){} }
    }catch(e){}
    try{
      var w=presetWriteBoth(function(preset){
        var src=Array.isArray(preset.prompts)?preset.prompts:[];
        var out=[],q,id;
        for(i=0;i<src.length;i++){
          q=src[i]; if(!q) continue;
          id=String(q.identifier||"");
          if(f){
            if(VIO_IDS.indexOf(id)>=0) newBak.items[id]=String(q.content||"");
            if(VIO_DROP.indexOf(id)>=0){
              newBak.drop.push(JSON.parse(JSON.stringify(q))); st.rm++; continue;
            }
            if(VIOLENT_C[id]!==undefined){ q.content=VIOLENT_C[id]; st.hit++; }
          }else{
            if(oldBak.items[id]!==undefined){ q.content=oldBak.items[id]; st.hit++; }
          }
          out.push(q);
        }
        if(!f){
          for(i=0;i<oldBak.drop.length;i++){
            var it=oldBak.drop[i], pos=VIO_DROP_AFTER[it.identifier], at=-1;
            for(k=0;k<out.length;k++){ if(String(out[k].identifier||"")===pos){ at=k+1; break; } }
            if(at<0) out.push(it); else out.splice(at,0,it);
            st.add++;
          }
        }
        preset.prompts=out;
        var po=preset.prompt_order;
        if(Array.isArray(po)){
          for(var b2=0;b2<po.length;b2++){
            var blk=po[b2]; if(!blk||!Array.isArray(blk.order)) continue;
            var no=[];
            for(i=0;i<blk.order.length;i++){
              var e=blk.order[i];
              if(!e||typeof e!=="object"){ no.push(e); continue; }
              if(f&&VIO_DROP.indexOf(String(e.identifier||""))>=0) continue;
              no.push(e);
            }
            if(!f){
              for(i=0;i<oldBak.drop.length;i++){
                var bit=oldBak.drop[i], bp=VIO_DROP_AFTER[bit.identifier], ba=-1;
                for(k=0;k<no.length;k++){ if(String(no[k].identifier||"")===bp){ ba=k+1; break; } }
                var oe={identifier:bit.identifier,enabled:(bit.enabled===true)};
                if(ba<0) no.push(oe); else no.splice(ba,0,oe);
              }
            }
            blk.order=no;
          }
        }
        return preset;
      });
      presetSettle(w, function(ok,err,name,np){
        if(!ok){ cb(false,"写入失败："+err); return; }
        try{
          if(f) localStorage.setItem(VIO_BAK,JSON.stringify(newBak));
          else  localStorage.removeItem(VIO_BAK);
        }catch(e){}
        var msg=f
          ? ("已切到暴力版："+st.hit+" 条换成暴力内容，移除 "+st.rm+" 条")
          : ("已切回正常版："+st.hit+" 条还原，加回 "+st.add+" 条");
        cb(true, msg+savedTip(name), np?(__skItemsOf(np)):null);
      });
    }catch(e){ cb(false,"切换失败："+String((e&&e.message)||e)); }
  },
  apply:function(remote,cb){
    var c=call("updatePresetWith");
    if(!c){ cb(false,"找不到 updatePresetWith（酒馆助手版本太旧）"); return; }
    var g=call("getPreset"); var local=null;
    try{ local=g?g.run("in_use"):null; }catch(e){}
    if(!local||!Array.isArray(local.prompts)){ cb(false,"读不到当前预设条目"); return; }
    try{
      var r=__skMerge(remote, local);
      var updater=function(preset){
        /* 1) 其它顶层字段跟着远端走（采样参数等），但预设名保留本地的 */
        Object.keys(remote).forEach(function(k){
          if(k==="prompts"||k==="prompt_order"||k==="name") return;
          if(k==="extensions"){
            /* 扩展逐键合并：远端的优先，但 tavern_helper（本脚本）强制保留本地，
               否则仓库里没带脚本就会把悬浮球从预设里删掉 */
            var le=preset.extensions||{}, re=remote.extensions||{}, mx={};
            Object.keys(re).forEach(function(x){ mx[x]=re[x]; });
            Object.keys(le).forEach(function(x){ if(mx[x]===undefined) mx[x]=le[x]; });
            mx.tavern_helper = le.tavern_helper || mx.tavern_helper;
            preset.extensions = mx;
            return;
          }
          preset[k]=remote[k];
        });
        /* 2) 条目：远端顺序为准，匹配上的用远端内容、保留你的开关与改名，本地独有的追到末尾 */
        preset.prompts = r.prompts;
        /* 3) 排序表：远端顺序 + 本地自定义条目补在后面 */
        if(r.order) preset.prompt_order = r.order;
        /* 4) v2.4：把版本号记进预设，下次启动才知道这版已经装上了。
             不加这句＝更新完版本号还停在旧的，每次开机都提示「预设可更新」。 */
        try{
          var __pv=(typeof REMOTE!=="undefined" && REMOTE.pv) ? String(REMOTE.pv) : "";
          if(!__pv){
            var __mm=String(remote.name||"").match(/v(\d+(?:\.\d+)*)\s*$/i);
            __pv=__mm?("v"+__mm[1]):"";
          }
          pverSet(preset, __pv);
        }catch(e){}
        return preset;
      };
      /* v2.0：updatePresetWith 返回的就是「更新后的预设」（官方文档保证）。
         以前写完之后又调 getPreset 重读一遍来刷新面板 —— 读回来的是旧的，
         界面自然也是旧的（酒馆自己的界面是新的，两边读的不是同一份东西）。
         现在直接用这个返回值；重读只在拿不到返回值时兜底。 */
      var done=function(np, tip){
        if(remote.name) PRESET.version=remote.name;
        try{ var __pv=pverGet(np); if(__pv){ PRESET.version=__pv; PRESET.__pv=__pv; } }catch(e){}
        var items=__skItemsOf(np) || __skItemsOf(r.prompts);
        cb(true, "已合并更新："+r.st.upd+" 条更新 / "+r.st.add+" 条新增 / "+r.st.kept+" 条新版没有"
                + (r.st.rm ? (" / "+r.st.rm+" 条删除") : "") + (tip||""), items);
      };
      try{
        var w=presetWriteBoth(updater);
        presetSettle(w, function(ok,err,name,np){
          if(!ok){ cb(false,"写入失败："+err); return; }
          done(np, savedTip(name));
        });
      }catch(e){ cb(false,"写入失败："+e); }
    }catch(e){ cb(false,"合并失败："+e); }
  }
};

/* ── 合并工具 ──────────────────────────────────────────────
   条目身份：优先 identifier（稳定 slug），退回 name（作者改了 identifier 时也能对上）
   规则：匹配上 → 内容/角色用远端（这才是"更新"），开关与改名保留本地
        远端多出来 → 直接新增
        本地多出来 → 原样保留，排在最后（这就是你自己的自定义条目） */
/* v2.0：把「预设对象」或「原始条目数组」转成面板用的 ITEMS 结构。
   写入成功后拿它直接刷新面板，省掉一次重读（重读可能读到旧的）。 */
function __skItemsOf(p){
  var arr = (!p) ? null : (Array.isArray(p) ? p : (Array.isArray(p.prompts) ? p.prompts : null));
  if(!arr || !arr.length) return null;
  return arr.map(function(x){
    var en=(x.enabled===undefined||x.enabled===null)?null:x.enabled;
    return {name:x.name||"", on:!!x.enabled, def:en,
            role:x.role||"system", content:x.content||"",
            identifier:(x.identifier===undefined||x.identifier===null)?"":String(x.identifier)};
  });
}
function __skKey(p){ return (p && (p.identifier || p.name)) || ""; }
function __skMaps(lp){
  var byId={}, byName={};
  for(var i=0;i<lp.length;i++){
    var k=__skKey(lp[i]);
    if(k && byId[k]===undefined) byId[k]=i;
    if(lp[i].name && byName[lp[i].name]===undefined) byName[lp[i].name]=i;
  }
  return {byId:byId, byName:byName};
}
function __skFind(m, r){
  var k=__skKey(r);
  if(k && m.byId[k]!==undefined) return m.byId[k];
  if(r.name && m.byName[r.name]!==undefined) return m.byName[r.name];
  return -1;
}
/* 两条是不是「实质一样」：只比会真正影响 AI 收到什么的字段。
   开关（enabled）和你改过的名字不算差异 —— 那是你自己的设置，不该被当成「需要更新」。 */
var __SK_SAME_KEYS=["content","role","marker","system_prompt","injection_position",
  "injection_depth","injection_order","injection_trigger","forbid_overrides","extension"];
function __skSameItem(lo, r){
  var i,k,a,b;
  for(i=0;i<__SK_SAME_KEYS.length;i++){
    k=__SK_SAME_KEYS[i];
    a=lo[k]; b=r[k];
    if(a===undefined) a=null;
    if(b===undefined) b=null;
    if(b===null) continue;        /* 远端这条没写这个字段 → 合并时从本地继承，等于没变 */
    if(a===null) return false;    /* 本地没有、远端有 → 会补进去，算一条变化 */
    if(typeof a==="object" || typeof b==="object"){
      if(JSON.stringify(a)!==JSON.stringify(b)) return false;
      continue;
    }
    if(String(a)!==String(b)) return false;
  }
  return true;
}
/* 补丁里的 remove：可以是字符串（identifier 或 name），也可以是 {identifier:..} / {name:..} */
function __skKillSet(remote){
  var s={};
  (remote.remove||[]).forEach(function(x){
    if(typeof x==="string"){ if(x) s[x]=1; }
    else if(x && typeof x==="object"){ if(x.identifier) s[x.identifier]=1; if(x.name) s[x.name]=1; }
  });
  return s;
}
function __skIsKilled(kill, it){
  if(!kill || (!kill[it.identifier||""] && !kill[it.name||""])) return false;
  return true;
}
function __skMerge(remote, local){
  var rp=remote.prompts||[], lp=local.prompts||[];
  var m=__skMaps(lp), used={}, out=[], kill=__skKillSet(remote);
  var st={upd:0,add:0,kept:0,rm:0};
  rp.forEach(function(r){
    var i=__skFind(m,r);
    var it=JSON.parse(JSON.stringify(r));
    if(i>=0){
      used[i]=1;
      var lo=lp[i];
      /* 增量补丁可能只写了 content/name 一两个字段，
         缺的字段（role / 注入位置 / marker 等）必须从本地继承，否则条目会失效 */
      Object.keys(lo).forEach(function(k){ if(it[k]===undefined || it[k]===null) it[k]=lo[k]; });
      if(lo.name && lo.name!==r.name) it.name=lo.name;      /* 保留你的改名 */
      if(lo.enabled!==undefined && lo.enabled!==null) it.enabled=lo.enabled;  /* 保留你的开关 */
      if(!it.identifier && lo.identifier) it.identifier=lo.identifier;
      st.upd++;
    } else st.add++;
    if(__skIsKilled(kill,it)) return;                        /* 同一份补丁里又被 remove 了 */
    out.push(it);
  });
  lp.forEach(function(l,i){
    if(used[i]) return;
    if(__skIsKilled(kill,l)){ st.rm++; return; }             /* 补丁明确要删的条目 */
    out.push(JSON.parse(JSON.stringify(l))); st.kept++;
  });

  /* rename：只改名不换正文（from 可以写 identifier 也可以写名字）
     注意：你在本地改过的名字会覆盖这个改名 —— 那是你的东西，不抢 */
  (remote.rename||[]).forEach(function(rn){
    if(!rn||!rn.from||!rn.to) return;
    out.forEach(function(it){
      if(it.identifier===rn.from || it.name===rn.from) it.name=rn.to;
    });
  });

  /* 排序表：远端有就照远端，然后把你自定义的 identifier 补进每个 block 的末尾 */
  var order=null;
  if(Array.isArray(remote.order) && remote.order.length){
    /* 补丁给了完整顺序：按它重排，没提到的排后面（与 tools/ai_patch.py 行为一致） */
    var have={}; out.forEach(function(it){ if(it.identifier) have[it.identifier]=it; });
    var seq=[]; remote.order.forEach(function(id){ if(have[id]) seq.push(id); });
    out.forEach(function(it){ if(it.identifier && seq.indexOf(it.identifier)<0) seq.push(it.identifier); });
    var blocks=(Array.isArray(remote.prompt_order)&&remote.prompt_order.length)?remote.prompt_order:local.prompt_order;
    order=(blocks||[]).map(function(b){
      return {character_id:(b&&b.character_id!==undefined)?b.character_id:100001,
              order:seq.map(function(id){
                return {enabled:!!have[id].enabled, identifier:id};})};
    });
  }else if(Array.isArray(remote.prompt_order) && remote.prompt_order.length){
    order=JSON.parse(JSON.stringify(remote.prompt_order));
    var inOrder={};
    order.forEach(function(b){ (b.order||[]).forEach(function(o){ if(o&&o.identifier) inOrder[o.identifier]=1; }); });
    var extra=out.filter(function(it){ return it.identifier && !inOrder[it.identifier]; });
    order.forEach(function(b){
      if(!Array.isArray(b.order)) b.order=[];
      /* 被补丁删掉的 identifier 也从排序表里去掉 */
      b.order=b.order.filter(function(o){ return !(o&&o.identifier&&kill[o.identifier]); });
      extra.forEach(function(it){ b.order.push({enabled:!!it.enabled, identifier:it.identifier}); });
    });
  } else if(Array.isArray(local.prompt_order) && local.prompt_order.length && (st.add || st.rm)){
    /* 增量补丁没带排序表，但新增或删除了条目：
       必须照本地排序表整理一份 —— 新条目要补进去（否则酒馆里看不到），
       被删的 identifier 要清掉（否则它会一直残留在排序表里）。 */
    order=JSON.parse(JSON.stringify(local.prompt_order));
    var seen={};
    order.forEach(function(b){ (b.order||[]).forEach(function(o){ if(o&&o.identifier) seen[o.identifier]=1; }); });
    order.forEach(function(b){
      if(!Array.isArray(b.order)) b.order=[];
      b.order=b.order.filter(function(o){ return !(o&&o.identifier&&kill[o.identifier]); });
      out.forEach(function(it){
        if(it.identifier && !seen[it.identifier]){
          seen[it.identifier]=1;
          b.order.push({enabled:!!it.enabled, identifier:it.identifier});
        }
      });
    });
  }
  return {prompts:out, order:order, st:st};
}

var editing = null, filter = "all", keyword = "";

/* ========================================================== 界面模式（v1.6：手机版已删）
   v1.3~v1.5 有两套样式：检测到手机就切「紧凑版」（字号、头图、行距全部压小）。
   实测下来手机上那套比电脑版难看，所以 v1.6 起直接删掉 —— 所有设备用同一套。
   下面这几个函数留着空壳，是为了不让旧代码 / 旧的 localStorage 报错：
   isMobile() 恒为 false（永远电脑版那一套），applyUI() / setUI() 不再改任何 class。 */
function isPhoneUA(){
  try{
    var ua=navigator.userAgent||"";
    if(/Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Windows Phone|Mobile/i.test(ua)) return true;
    var touch=(navigator.maxTouchPoints||0)>0;
    var w=Math.min(window.screen.width||9999, window.screen.height||9999);
    return !!(touch && (w<=480 || window.innerWidth<=560));
  }catch(e){ return false; }
}
function uiPref(){ var m=null; try{m=localStorage.getItem("sk_orb_ui");}catch(e){} return m; }
/* v1.6：不再区分设备，永远返回 false = 永远用电脑版那一套样式 */
function isMobile(){ return false; }
function setUI(m){ try{localStorage.setItem("sk_orb_ui",m||"d");}catch(e){} applyUI(); }
function applyUI(){ try{host.classList.remove("mobile");}catch(e){} }

/* ========================================================== 分组（v1.3）
   1) 默认分组写死在下面 —— 按条目「名字」分，不看名字前面的符号
   2) 组内顺序 = 预设原顺序；分组只影响显示，ITEMS 不重排 → 写入预设的顺序不变
   3) 你自己改过的分组存 localStorage（sk_orb_gmap），绝不写进预设条目字段
   4) 以后预设更新只动 GROUP_DEF；你自己建的组、你挪过的条目都不会丢 */
var GROUP_DEF=[
 {id:"core", nm:"核心规则", m:[
   "✦ Liwe 本体","✦ 人类基准·誓言","✦ 世界逻辑","✦ 叙事总纲"]},
 {id:"char", nm:"角色 · 场景", m:[
   "✷ NPC 主体性","✷ 新角色入场","✷ 角色锚","✷ 信息边界·防全知",
   "✷ 用户档案","✷ 角色外貌","✷ 角色性格","✷ 场景","✷ 对话范例"]},
 {id:"flow", nm:"推演 · 输出", m:[
   "✹ 推演流程","✼ 输出·强制"]},
 {id:"book", nm:"世界书 · 历史", m:[
   "✸ 约束","✶ 世界书·前","✶ 世界书·后","✼ 历史"]},
 {id:"style", nm:"篇幅 · 文风", m:[
   "✹ 篇幅·长","✹ 双语对白","✹ 英文输出","✹ 人称（在此填人称）",
   "✹ 文风·病态虐恋","✹ 文风·沙雕","✹ char第1人称吐槽","✹ 文风·轻小说","✹ 对白主导"]},
 {id:"diff", nm:"难度 · 世界的态度", m:[
   "✹ 世界难度·最高","✹ 简单模式","✹ 无脑爽","✹ 导演偏心","✹ 血肉之躯","✹ 社会鄙视链"]},
 {id:"tempo", nm:"节奏 · 结构", m:[
   "✹ 伏笔追踪","✹ 平行世界·离线","✹ 末尾钩子","✹ 缓慢节奏",
   "✹ 群像镜头外","✹ 抢话·普通","✹ 抢话·疯狂"]},
 {id:"play", nm:"可选玩法", m:[
   "✹ 用户入镜","✹ 破甲","✹ 抗截断·安全尾","✹ NSFW","✹ 防乱发情","✹ 小猫娘",
   "✹ 骰子","✹ 经济·科技","✹ 任务承诺追踪","✹ 剧情选项","✹ 拷打"]},
 {id:"fan", nm:"同人", m:[
   "✹ 同人导演","✹ 同人·简版","✹ 同人·详细版"]},
 {id:"end", nm:"终局", m:[
   "🎬 终局·编年史","🎬 终局·众生录","🎬 终局·回响·日记"]},
 {id:"theater", nm:"小剧场 · 番外", m:[
   "🎭 第四面墙吐槽"]},
 {id:"slot", nm:"酒馆固定槽位 · 别动", m:[
   "贩子死妈（勿开）","Agent System Prompt","Agent Results",
   "Main Prompt","Post-History Instructions","Agent Task","Enhance Definitions"]}
];
/* 内置分组是「兜底」。真源优先读当前预设里的 extensions.sk_groups ——
   那是作者在「手机发布台」里分好后随预设一起发下来的，导入即生效。
   手机发布台在哪分、这里就怎么显示，两边一套数据。读不到就退回下面这份内置。 */
var GROUP_BUILTIN=GROUP_DEF;
function gSync(){
  GROUP_DEF=GROUP_BUILTIN;
  try{
    if(typeof call!=="function") return "";      /* 源文件单独打开时没有 call，静默退回 */
    var c=call("getPreset"); if(!c) return "";
    var p=c.run("in_use");
    var g=p && p.extensions && p.extensions.sk_groups;
    if(!Array.isArray(g) || !g.length) return "";
    var arr=[];
    for(var i=0;i<g.length;i++){
      var x=g[i]; if(!x) continue;
      var nm=x.nm||x.name; if(!nm) continue;
      arr.push({id:x.id||("g"+(i+1)), nm:nm, m:Array.isArray(x.m)?x.m.slice():[]});
    }
    if(arr.length){ GROUP_DEF=arr; return "预设"; }
  }catch(e){}
  return "";
}
var GUSER={map:{},extra:[],open:{}};
function gLoad(){
  try{
    var o=JSON.parse(localStorage.getItem("sk_orb_gmap")||"{}");
    GUSER={map:o.map||{}, extra:o.extra||[], open:o.open||{}};
  }catch(e){ GUSER={map:{},extra:[],open:{}}; }
}
function gSave(){ try{localStorage.setItem("sk_orb_gmap",JSON.stringify(GUSER));}catch(e){} }
function gOrder(){
  var a=GROUP_DEF.map(function(g){return {id:g.id,nm:g.nm,mine:0};});
  (GUSER.extra||[]).forEach(function(g){ a.push({id:g.id,nm:g.nm,mine:1}); });
  a.push({id:"__none",nm:"未分组",mine:0});
  return a;
}
function gOf(name){
  if(GUSER.map && GUSER.map[name]) return GUSER.map[name];
  for(var i=0;i<GROUP_DEF.length;i++){
    if(GROUP_DEF[i].m.indexOf(name)>=0) return GROUP_DEF[i].id;
  }
  return "__none";
}
function gName(id){
  var gs=gOrder();
  for(var i=0;i<gs.length;i++) if(gs[i].id===id) return gs[i].nm;
  return "未分组";
}
/* 默认展开状态：v1.6 起一律默认展开（原来手机默认全折叠，删手机版后不需要了） */
function gIsOpen(id){
  var v=GUSER.open[id];
  if(v===undefined||v===null) return true;
  return !!v;
}
function gSetOpen(id,v){ GUSER.open[id]=!!v; gSave(); }
function gAllOpen(v){ gOrder().forEach(function(g){ GUSER.open[g.id]=!!v; }); gSave(); renderList(); }
/* 新建分组：返回新组 id；返回空串=没建成 */
function gNew(name){
  name=(name||"").trim();
  if(!name) return "";
  var id="u"+Date.now().toString(36);
  GUSER.extra.push({id:id,nm:name});
  gSave();
  return id;
}
/* 把条目挪到指定组（写进覆盖表，不动预设条目本身）
   挪回它本来的默认组 = 删掉覆盖记录，保持表干净 */
function gMove(name,gid){
  var def="__none";
  for(var i=0;i<GROUP_DEF.length;i++){
    if(GROUP_DEF[i].m.indexOf(name)>=0){ def=GROUP_DEF[i].id; break; }
  }
  if(gid===def){ if(GUSER.map[name]){ delete GUSER.map[name]; gSave(); } return; }
  GUSER.map[name]=gid; gSave();
}

/* ========================================================== 工具 */
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function toast(m){var t=Q("toast");t.textContent=m;t.classList.add("on");
  clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on");},1700);}
function isOn(it){return !!it.on;}
function isMod(it){return it.def!==null && it.def!==undefined && it.on!==it.def;}

/* ========================================================== 此刻（按重要度排布）
   一级：不可逆 > 本轮关系变动（含好感）
   二级：场景/在场 > 摘要
   三级（折叠）：暗线倒计时 > 信息差/离线 > 角色档案
   ========================================================== */
function affOf(d, name){
  var a=(d && d.anchors)||[];
  for(var i=0;i<a.length;i++){
    if(a[i].name===name && a[i].affection!==undefined && a[i].affection!==null) return a[i].affection;
  }
  var b=(d && d.affection)||[];
  for(var j=0;j<b.length;j++) if(b[j].name===name) return b[j].v;
  return null;
}
function affBar(v){
  v=v||0;
  var w=Math.min(49, Math.abs(v)/20*49);
  var cls=v>0?'p':(v<0?'n':'z');
  return '<span class="affbar"><i class="'+cls+'" style="width:'+w+'%"></i></span>';
}
function fold(cls,title,cnt,body){
  return '<div class="fold '+cls+'"><div class="fold-hd"><span class="ft">'+esc(title)+'</span>'
    +(cnt?'<span class="fc">'+cnt+'</span>':'')+'<span class="fa"></span></div>'
    +'<div class="fold-bd">'+body+'</div></div>';
}
function renderNow(d){
  var z=Q("nowZone");
  if(!d){z.innerHTML='<div class="empty"><b>◎</b>最新楼层没有 &lt;state&gt;</div>';return;}
  var h="";

  /* ── 一级 1：不可逆 ── */
  (d.irreversible||[]).forEach(function(x){
    h+='<div class="bk irr"><div class="bk-hd">不可逆 <span class="n">'+esc(x.at)+'</span></div>'
      +'<div class="bk-tx">'+esc(x.text)+'</div></div>';});

  /* ── 一级 2：本轮关系变动 ── */
  var now=(d.relations||[]).filter(function(r){return r.isNow||!r.at;});
  if(now.length){
    h+='<div class="bk rel-bk"><div class="bk-hd">本轮关系变动 <span class="n">'+now.length+' 人</span></div>';
    now.forEach(function(r){
      var v=affOf(d,r.name);
      var tags=(r.tags&&r.tags.length)?r.tags:(r.know?[r.know]:[]);
      h+='<div class="rel">'
        +'<div class="rel-hd"><span class="who">'+esc(r.name)+'</span>'
        +(v===null?'':'<span class="aff '+(v>0?'pos':(v<0?'neg':''))+'">'+(v>0?'+':'')+v+'</span>'+affBar(v))
        +(r.at?'<span class="new">'+esc(r.at)+'</span>':'')+'</div>'
        +'<div class="rel-tags">'+tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>';}).join('')+'</div>'
        +(r.base?'<div class="rel-base">'+esc(r.base)+'</div>':'')
        +'</div>';});
    h+='</div>';}

  /* ── 二级 1：场景 / 在场 ── */
  h+='<div class="bk flat"><div class="bk-hd">此刻</div>';
  h+='<div class="sc-line">'+esc(d.scene||'—')+(d.time?' <em>'+esc(d.time)+'</em>':'')+'</div>';
  if(d.present&&d.present.length){
    d.present.forEach(function(p){
      h+='<div class="place"><span class="pn">'+esc(p.place)+'</span><span class="chips">';
      p.people.forEach(function(m){
        var v=affOf(d,m.name);
        h+='<span class="chip">'+esc(m.name)+(v===null?'':'<b class="'+(v>0?'pos':(v<0?'neg':''))+'">'+(v>0?'+':'')+v+'</b>')+'</span>';});
      h+='</span></div>';});}
  h+='</div>';

  /* ── 二级 2：摘要（默认 3 行，点开全文）── */
  if(d.summary){
    h+='<div class="bk flat"><div class="bk-hd">摘要</div>'
      +'<div class="sum clamp" onclick="this.classList.toggle(\'clamp\')">'
      +esc(d.summary).replace(/\|/g,' <span class="k">|</span> ')+'</div></div>';}

  /* ── 三级（折叠）：暗线 ── */
  var th=(d.threads||[]);
  if(th.length){
    var b="";
    th.forEach(function(t){
      b+='<div class="thr"><span class="eta">'+(t.eta?esc(t.eta):'')+'</span>'
        +(t.remain?'<span class="rm">'+(t.remain>0?t.remain+' 轮后':'已到期')+'</span>':'')
        +'<span class="tw">'+esc(t.who||'')+'</span>'
        +'<div class="tt">'+esc(t.what||'')+(t.state?' <em>'+esc(t.state)+'</em>':'')+'</div></div>';});
    h+=fold('f-thread','暗线 / 伏笔',th.length+' 条',b);}

  /* ── 三级（折叠）：信息差 + 离线 ── */
  var gap=d.infoGap||[], off=d.offscreen||[];
  if(gap.length||off.length){
    var b2="";
    gap.forEach(function(g){
      b2+='<div class="gap"><span class="gn">'+esc(g.name)+'</span>'
        +g.items.map(function(x){return '<span class="gi">'+esc(x)+'</span>';}).join('')+'</div>';});
    off.forEach(function(o){
      b2+='<div class="gap off"><span class="gi">'+esc(o)+'</span></div>';});
    h+=fold('f-gap','信息差 / 离线',(gap.length+off.length)+' 条',b2);}

  /* ── 三级（折叠）：角色档案（角色锚）── */
  var an=(d.anchors||[]);
  if(an.length){
    var b3="";
    an.forEach(function(a){
      var v=(a.affection===undefined||a.affection===null)?null:a.affection;
      b3+='<div class="anch">'
        +'<div class="ah"><span class="who">'+esc(a.name)+'</span>'
        +(a.age?'<span class="ag">'+esc(a.age)+'</span>':'')
        +(v===null?'':'<span class="aff '+(v>0?'pos':(v<0?'neg':''))+'">'+(v>0?'+':'')+v+'</span>')
        +'</div>'
        +(a.position?'<div class="ap">'+esc(a.position)+'</div>':'')
        +'<div class="kv">'
        +(a.desire?'<span><i>欲</i>'+esc(a.desire)+'</span>':'')
        +(a.fear?'<span><i>惧</i>'+esc(a.fear)+'</span>':'')
        +(a.line?'<span><i>线</i>'+esc(a.line)+'</span>':'')
        +(a.lie?'<span><i>装</i>'+esc(a.lie)+'</span>':'')
        +'</div>'
        +(a.viewOfUser?'<div class="av">'+esc(a.viewOfUser)+'</div>':'')
        +'</div>';});
    h+=fold('f-anch','角色档案',an.length+' 人',b3);}

  z.innerHTML=h;
  /* 折叠交互 */
  z.querySelectorAll(".fold-hd").forEach(function(el){
    el.onclick=function(){ el.parentNode.classList.toggle("open"); };});
}
/* 视口：脚本跑在酒馆助手的小 iframe 里，UI 却挂在主窗口 ——
   凡是 innerWidth/innerHeight 一律取主窗口的，取 iframe 自己的会把面板钳到角落 */
function vpWin(){
  /* 打包到酒馆后，脚本里已经有一个指向主窗口的 pwin（见挂载那段）；
     预览页里没有 pwin，就用 window 自己 */
  try{ if(typeof pwin!=="undefined" && pwin && pwin!==window && pwin.document) return pwin; }catch(e){}
  /* 千万别写成 xx.Q( —— 构建会把 Q( 替换掉 */
  try{
    var pd = (window.parent && window.parent!==window) ? window.parent.document : null;
    if(pd && pd.getElementById("sk-orb-host")) return window.parent;
  }catch(e){}
  return window;
}

/* 真实可视区（v2.2）
   以前全部按 innerWidth/innerHeight 算，可这两个值在手机浏览器里「不会变」：
   地址栏收放、软键盘弹出时，屏幕上真正看得见的那一块（visualViewport）变小或上移了，
   我们却还在按老尺寸定位 —— 于是面板被切掉一截、球被顶到屏幕最上面看不见。
   网页版酒馆（手机浏览器）反馈的就是这个；TT 是 APK 全屏，键盘行为不同所以没事。
   ⚠ visualViewport 的坐标是相对 layout viewport 的，fixed 元素也在 layout 坐标系里，
     所以「现在看得见的范围」= [offsetTop, offsetTop+height]，钳位置时必须带上 offsetTop。 */
function vpRect(){
  var W=vpWin();
  try{
    var vv=W.visualViewport;
    if(vv && vv.height>0){
      return { w:Math.round(vv.width),  h:Math.round(vv.height),
               top:Math.round(vv.offsetTop||0), left:Math.round(vv.offsetLeft||0) };
    }
  }catch(e){}
  return { w:W.innerWidth||0, h:W.innerHeight||0, top:0, left:0 };
}
/* 把已经存下来的球位置，拉回「现在真正看得见」的那一块里（键盘弹出/收起、转屏都靠它） */
function orbClamp(el){
  if(!el) return;
  var R=vpRect(); if(!R.h) return;
  var w=el.offsetWidth||44, h=el.offsetHeight||44;
  var L=parseFloat(el.style.left||""), T=parseFloat(el.style.top||"");
  if(!isFinite(L) || !isFinite(T)){
    /* v2.8：没拖过 → 球用 CSS 的 right/bottom 默认位。但手机浏览器上这个「底部」
       有时按 layout viewport 算（地址栏一露头，它比真正可见的底部更低），
       球就被推到屏幕外面 —— 反馈里「看不见悬浮球」有这一半原因。
       这里拿实际渲染位置核一遍，真出界才按实测摆回来；
       正常情况一动不动，不影响已经在用的人。 */
    if(!el.getBoundingClientRect) return;
    var rr=el.getBoundingClientRect();
    if(!rr.width && !rr.height) return;           /* 还没渲染出来，量不到 */
    var out = rr.top < R.top || (rr.top+rr.height) > (R.top+R.h)
           || rr.left < R.left || (rr.left+rr.width) > (R.left+R.w);
    if(!out) return;
    var gL=Math.max(R.left+6, Math.min(R.left+R.w-rr.width-6,  rr.left));
    var gT=Math.max(R.top+6,  Math.min(R.top+R.h-rr.height-6, rr.top));
    orbPlace(el, gL, gT, "");
    return;
  }
  var ed=""; try{ ed=localStorage.getItem("sk_orb_edge")||""; }catch(_){}
  var minT=R.top+6, maxT=R.top+R.h-h-6;
  if(maxT<minT) maxT=minT;
  var nT=Math.max(minT, Math.min(T, maxT));
  var nL=L;
  if(ed!=="l" && ed!=="r"){                     /* 贴边时故意露一半在外面，只管上下 */
    var minL=R.left+6, maxL=R.left+R.w-w-6;
    if(maxL<minL) maxL=minL;
    nL=Math.max(minL, Math.min(L, maxL));
  }
  if(Math.abs(nT-T)>1 || Math.abs(nL-L)>1) orbPlace(el, nL, nT, ed);
}
/* ── v2.8：把弹窗摆进「此刻真正看得见的那一块」 ──
   纯 CSS 那套（inset:0 + 80vh + flex 居中）在手机浏览器上会失效：
   · vh / inset:0 量的是「地址栏收起时」的 layout viewport，比可见区大；
   · 宿主页面若带 transform/filter，position:fixed 还会退化成「相对祖先」。
   两种情况下弹窗都会被顶出屏幕上半截，最上面的群号首当其冲。
   这里用 visualViewport 实测，直接把 top/左/宽/高写死，绕开上面两个坑。 */
function fitMask(){
  var m=Q("mask"); if(!m) return;
  var R=vpRect(); if(!R.w || !R.h) return;
  m.style.top=R.top+"px";  m.style.left=R.left+"px";
  m.style.width=R.w+"px";  m.style.height=R.h+"px";
  m.style.right="auto";    m.style.bottom="auto";
  var d=Q("dlg");
  /* 上下各留 14px 呼吸位（跟遮罩 padding 对齐）；最少给 180px，
     免得横屏小窗时被压成一条缝，连按钮都点不到 */
  if(d) d.style.setProperty("--dlg-max", Math.max(180, R.h-28)+"px");
}
/* 弹窗开／关都跟着走：开＝重新摆位；关＝把公告专用的 .nt 皮脱掉，
   免得下一个弹窗（更新／欢迎）穿上三段式的壳 */
(function fitMaskHook(){
  var m=Q("mask"); if(!m) return;
  try{
    new MutationObserver(function(){
      if(m.classList.contains("on")) fitMask();
      else { var d=Q("dlg"); if(d && d.classList) d.classList.remove("nt"); }
    }).observe(m, {attributes:true, attributeFilter:["class"]});
  }catch(e){}
})();
/* 可视区一变就重新归位：软键盘弹出／收起、地址栏收放、转屏 */
function vpWatch(){
  try{
    var W=vpWin(), vv=W.visualViewport, t=null;
    var on=function(){
      clearTimeout(t);
      t=setTimeout(function(){
        var o=Q("orb"); if(o) orbClamp(o);
        var p=Q("panel");
        if(p && p.classList && p.classList.contains("open")) panelNear();
        /* 地址栏收放／键盘弹出时，开着的弹窗也要重新贴合（v2.8） */
        var m=Q("mask");
        if(m && m.classList.contains("on")) fitMask();
      },130);
    };
    if(vv && vv.addEventListener){ vv.addEventListener("resize",on); vv.addEventListener("scroll",on); }
    /* ⚠ 必须挂在主窗口上（脚本自己是跑在小 iframe 里的，监听 iframe 的 resize 没用） */
    W.addEventListener("resize", on);
    W.addEventListener("orientationchange", on);
  }catch(e){}
}

/* 是不是触屏：手机上「拖动」会被浏览器当成滚动，所以滚动区要让给滚动 */
var ISTOUCH=(function(){
  try{ return ('ontouchstart' in window) || ((navigator.maxTouchPoints||0)>0); }catch(e){ return false; }
})();

/* 拖动：球 & 面板（位置记在 localStorage） */
function dragInit(){
  var orbEl=Q("orb"), panelEl=Q("panel");
  var bar=panelEl.querySelector(".bar");
  function bind(handle, el, key, noDrag, big){
    var sx=0, sy=0, ox=0, oy=0, moved=false, on=false;
    handle.addEventListener("pointerdown", function(e){ if(on) return;
      if(noDrag && noDrag(e)) return;
      var r=el.getBoundingClientRect();
      sx=e.clientX; sy=e.clientY; ox=r.left; oy=r.top; moved=false; on=true;
      el.style.left=ox+"px"; el.style.top=oy+"px";
      el.style.right="auto"; el.style.bottom="auto";
      try{handle.setPointerCapture(e.pointerId);}catch(_){}
      e.preventDefault();
    });
    handle.addEventListener("pointermove", function(e){
      if(!on) return;
      var dx=e.clientX-sx, dy=e.clientY-sy;
      if(!moved && Math.abs(dx)+Math.abs(dy)<5) return;
      moved=true;
      var R=vpRect(), nx, ny;      /* v2.2：按真实可视区钳制，不再用不会变的 innerHeight */
      if(big){  /* 面板：允许拖到只露出一条边，但不会整块飞出屏幕 */
        var w=el.offsetWidth||430;
        nx=Math.max(R.left+80-w, Math.min(ox+dx, R.left+R.w-80));
        ny=Math.max(R.top,       Math.min(oy+dy, R.top+R.h-60));
      } else {
        nx=Math.max(R.left, Math.min(ox+dx, R.left+R.w-60));
        ny=Math.max(R.top,  Math.min(oy+dy, R.top+R.h-60));
      }
      el.style.left=nx+"px"; el.style.top=ny+"px";
    });
    handle.addEventListener("pointerup", function(e){
      if(!on) return;
      on=false;
      try{handle.releasePointerCapture(e.pointerId);}catch(_){}
      if(moved){
        if(el.id==="orb") orbSnap(el);      /* 只有球会贴边吸附，面板不吸 */
        try{ localStorage.setItem(key, Math.round(parseFloat(el.style.left||0))+","+Math.round(parseFloat(el.style.top||0))); }catch(_){}
        /* 位置已经写进 localStorage，下次打开 panelNear() 会用 */
        /* 拖完这一次不要触发点击 */
        el.__justDragged=true;
        setTimeout(function(){ el.__justDragged=false; }, 50);
      }
    });
  }
  bind(orbEl, orbEl, "sk_orb_pos", null);
  /* 标题栏：手机上也能拖（CSS 里给了 touch-action:none，不然会被吃掉变成滚页面） */
  if(bar) bind(bar, panelEl, "sk_panel_pos", function(e){
    return !!(e.target && e.target.closest && e.target.closest("button"));
  }, true);
  /* 双击标题栏空白处＝面板回到正中（手机上没有双击手势之外的复位入口，这个最好找） */
  if(bar) bar.addEventListener("dblclick", function(e){
    if(e.target && e.target.closest && e.target.closest("button")) return;
    panelReset();
  });
  /* 整块面板随便拖：避开所有要点的东西
     ⚠ v1.7 修的硬伤：pointerdown 里的 preventDefault() 会把后面的 click 一起吃掉，
       所以凡是「点了要有反应」的东西都必须在这儿豁免，否则点击静默失效。
       以前漏了 .gh（组头）→ 电脑上点组头只是启动拖面板，折叠永远不触发；
       手机上因为 .scroll/#list 整块豁免反而没事，所以只在电脑上复现。
       现在内容区（列表 / 弹窗 / 编辑区）整块让出去，不再分设备。 */
  bind(panelEl, panelEl, "sk_panel_pos", function(e){
    var t=e.target;
    if(!t || !t.closest) return false;
    if(t.closest(".bar")) return true;   /* 标题栏交给上面那条 */
    /* 滚得动、点得动的地方，一律不抢 */
    if(t.closest(".scroll,#list,.dlg,.ed-body")) return true;
    if(t.closest("button,input,textarea,select,a,.sw,.gh,[data-gh],[data-hd],.fold-hd,"
                 +".sum,.avframe,.avc,.chip,.filt span,.vhd,.hero")) return true;
    return false;
  }, true);
  /* 恢复位置；跑出屏幕（或整个藏到边外太多）就丢掉，回到右下角默认位 */
  try{
    var p=localStorage.getItem("sk_orb_pos"), R=vpRect();
    var w0=orbEl.offsetWidth||44, h0=orbEl.offsetHeight||44;
    if(p){ var a=p.split(","), L=parseFloat(a[0]), T=parseFloat(a[1]);
      var ed=""; try{ ed=localStorage.getItem("sk_orb_edge")||""; }catch(_){}
      /* 贴边时 left 可以是负的（藏 1/3 出去），所以上下限放宽一个球的宽度 */
      if(isFinite(L) && isFinite(T) && L>=R.left-w0 && T>=R.top
         && L<=R.left+R.w-w0/3 && T<=R.top+R.h-h0/2){
        orbPlace(orbEl, L, T, (ed==="l"||ed==="r")?ed:"");
      } else { try{ localStorage.removeItem("sk_orb_pos"); }catch(_){} }
    }
    orbClamp(orbEl);   /* v2.2：换设备 / 键盘弹出 / 转屏后，把球拉回看得见的地方 */
  }catch(_){}
}

/* ---- 悬浮球贴边吸附 ----
   拖到离左右边缘很近时，把球吸过去：1/3 藏到屏幕外，整体变淡（.edge）。
   指针靠上去会浮出来一点，点它照常开面板。方向记在 localStorage，重开还在原位。 */
function orbSnap(el){
  var R=vpRect(), w=el.offsetWidth||44, h=el.offsetHeight||44;
  var L=parseFloat(el.style.left||0), T=parseFloat(el.style.top||0);
  var hide=Math.round(w/3);            /* 藏出去的那部分 ≈ 三分之一 */
  var zone=Math.max(56, Math.round(w*1.5));   /* 离边这么近就算「想贴边」 */
  var side="";
  var rEdge=R.left+R.w-(L+w), lEdge=L-R.left;   /* 到右边缘 / 左边缘的距离（真实可视区） */
  if(lEdge<=zone && lEdge<=rEdge){ side="l"; L=R.left-hide; }
  else if(rEdge<=zone){ side="r"; L=R.left+R.w-w+hide; }
  T=Math.max(R.top+6, Math.min(T, R.top+R.h-h-6));
  orbPlace(el, L, T, side);
  return side;
}
function orbPlace(el, L, T, side){
  el.classList.add("snapping");        /* 给一次位移动画，别瞬移 */
  el.style.left=Math.round(L)+"px"; el.style.top=Math.round(T)+"px";
  el.style.right="auto"; el.style.bottom="auto";
  el.classList.toggle("edge", !!side);
  if(side) el.setAttribute("data-e", side); else el.removeAttribute("data-e");
  try{ localStorage.setItem("sk_orb_edge", side||""); }catch(_){}
  setTimeout(function(){ el.classList.remove("snapping"); }, 320);
}
function panelNear(){
  var panelEl=Q("panel");
  var R=vpRect();
  var vw=R.w||vpWin().innerWidth||0, vh=R.h||vpWin().innerHeight||0;
  /* v2.2：高度跟着真实可视区走。软键盘弹出时可视区只剩一小条，
     面板会自己变矮，不会再被切掉一截、也不会飘到屏幕外。 */
  var maxH=Math.max(200, Math.min(vh-16, 780));
  panelEl.style.maxHeight=Math.round(maxH)+"px";
  var w=panelEl.offsetWidth||Math.min(430, Math.max(240, vw-12));
  var h=panelEl.offsetHeight||Math.min(maxH, 620);
  /* 用户存过位置就用；但必须整块落在「现在真正看得见」的那一块里，否则回到正中 */
  try{
    var p=localStorage.getItem("sk_panel_pos");
    if(p){ var a=p.split(","), L=parseFloat(a[0]), T=parseFloat(a[1]);
      if(isFinite(L) && isFinite(T)
         && L>=R.left && T>=R.top
         && L<=R.left+vw-w && T<=R.top+vh-h){
        panelEl.style.left=Math.round(L)+"px"; panelEl.style.top=Math.round(T)+"px";
        panelEl.style.right="auto"; panelEl.style.bottom="auto"; return;
      }
    }
  }catch(_){}
  /* 默认：可视区正中（带上 offsetTop —— 键盘弹出时顶部会下移） */
  var left=Math.round(R.left+Math.max(8,(vw-w)/2));
  var top =Math.round(R.top +Math.max(8,(vh-h)/2));
  panelEl.style.left=left+"px"; panelEl.style.top=top+"px";
  panelEl.style.right="auto"; panelEl.style.bottom="auto";
}

/* ========================================================== 条目列表（v1.3 分组版）
   ⚠ 分组只影响「怎么显示」：ITEMS 数组本身不重排，写回预设的顺序因此不变。 */
function renderList(){
  var z=Q("list"),h="",n=0;
  var filtering = (filter!=="all"||!!keyword);
  var gs = gOrder(), bucket={};
  gs.forEach(function(g){ bucket[g.id]=[]; });
  ITEMS.forEach(function(it,i){
    if(filter==="on"  && !isOn(it)) return;
    if(filter==="def" && !(it.def===true)) return;
    if(filter==="mod" && !isMod(it)) return;
    if(keyword && it.name.toLowerCase().indexOf(keyword.toLowerCase())<0) return;
    var gid=gOf(it.name);
    if(!bucket[gid]) bucket[gid]=[];
    bucket[gid].push(i); n++;
  });

  gs.forEach(function(g){
    var arr=bucket[g.id]||[];
    /* 空组：你自己建的组照常显示（好往里加东西），默认组就不占位了 */
    if(!arr.length && !g.mine) return;
    var open = filtering ? true : gIsOpen(g.id);
    var on=0; arr.forEach(function(i){ if(isOn(ITEMS[i])) on++; });
    var pct = arr.length ? Math.round(on/arr.length*100) : 0;
    h+='<div class="gh'+(open?' open':'')+'" data-gh="'+esc(g.id)+'">'
      + '<span class="cv">▶</span>'
      + '<span class="nm">'+esc(g.nm)+'</span>'
      + '<span class="gb"><i style="width:'+pct+'%"></i></span>'
      + '<span class="ct">'+on+'/'+arr.length+'</span>'
      + '</div>';
    arr.forEach(function(i){
      var it=ITEMS[i];
      var slot = (it.def===null||it.def===undefined);
      h+='<div class="row'+(isOn(it)?'':' off')+(slot?' slot':'')
        + (it.def===true?' def':'')+(open?'':' gHidden')+'" data-i="'+i+'" data-g="'+esc(g.id)+'">'
        + '<span class="hdle" data-hd="'+i+'" title="按住拖动排序（组内）">'+icon('drag','sm')+'</span>'
        + '<span class="sw'+(isOn(it)?' on':'')+(slot?' dis':'')+'" data-sw="'+i+'"></span>'
        + '<span class="nm">'+esc(it.name)+'</span>';
      if(slot) h+='<span class="bg">槽位</span>';
      else if(!it.content) h+='<span class="bg">占位</span>';
      if(it.def===true) h+='<span class="bg def">默认开</span>';
      if(FLAVOR&&isVioItem(it)) h+='<span class="bg vio">暴力</span>';
      if(isMod(it)) h+='<span class="bg mod">已改</span>';
      h+= '<span class="op"><button data-ed="'+i+'" title="编辑">'+icon('edit','sm')+'</button></span></div>';
    });
  });

  z.innerHTML = n ? h : '<div class="empty">'+icon('empty')+'没有匹配的条目</div>';

  z.querySelectorAll("[data-gh]").forEach(function(el){
    el.onclick=function(){
      var id=el.dataset.gh;
      GUSER.open[id]=!gIsOpen(id); gSave(); renderList();
    };});
  z.querySelectorAll("[data-sw]").forEach(function(el){
    el.onclick=function(){
      if(locked){toast("已锁定，先点锁形按钮解锁");return;}
      var it=ITEMS[+el.dataset.sw];
      if(it.def===null||it.def===undefined){toast("酒馆固定槽位，不能关闭");return;}
      it.on=!it.on; renderList(); updFoot();
    };});
  z.querySelectorAll("[data-ed]").forEach(function(el){
    el.onclick=function(){openEditor(+el.dataset.ed);};});
  bindDrag(z);
}

/* ========================================================== 拖拽排序 */
var drag=null;
function bindDrag(z){
  z.querySelectorAll("[data-hd]").forEach(function(el){
    el.addEventListener("pointerdown", function(e){
      if(locked){toast("已锁定，不能拖动");return;}
      /* 安全：筛选/搜索状态下 DOM 只是子集，重排会丢失未显示的条目 */
      if(filter!=="all"||keyword){
        toast('请先切到「全部」并清空搜索，再拖动排序');return;}
      var row=el.closest(".row");
      if(!row) return;
      e.preventDefault();
      /* v1.3：拖动只在「同一组内」重排。跨组不动，保证别的组顺序纹丝不动 */
      var gid=row.dataset.g||"", slots=[];
      ITEMS.forEach(function(it,k){ if(gOf(it.name)===gid) slots.push(k); });
      drag={row:row,idx:+row.dataset.i,g:gid,old:ITEMS.slice(),slots:slots};
      row.classList.add("dragging");
      host.style.userSelect="none";
      root.addEventListener("pointermove",onDragMove);
      root.addEventListener("pointerup",onDragUp);
    });
  });
}
function onDragMove(e){
  if(!drag) return;
  var y=e.clientY;
  var rows=Array.from(root.querySelectorAll('#list .row[data-g="'+drag.g+'"]:not(.dragging)'));
  var target=null;
  for(var i=0;i<rows.length;i++){
    var rc=rows[i].getBoundingClientRect();
    if(y < rc.top + rc.height/2){ target=rows[i]; break; }
  }
  if(target) Q("list").insertBefore(drag.row, target);
  else {
    /* 落到本组最后一条后面：找同组最后一条，插到它后面 */
    var last=rows.length?rows[rows.length-1]:null;
    if(last && last.nextSibling) Q("list").insertBefore(drag.row, last.nextSibling);
    else Q("list").appendChild(drag.row);
  }
}
function onDragUp(){
  if(!drag) return;
  drag.row.classList.remove("dragging");
  host.style.userSelect="";
  document.removeEventListener("pointermove",onDragMove);
  document.removeEventListener("pointerup",onDragUp);
  /* v1.3：只把本组的新顺序回填到本组原来占的位置上，
     其余条目的位置一个都不动（ITEMS 长度与跨组顺序完全不变） */
  var OLD=drag.old, slots=drag.slots;
  var order=Array.from(root.querySelectorAll('#list .row[data-g="'+drag.g+'"]'))
              .map(function(r){return +r.dataset.i;});
  var changed = order.length===slots.length &&
                order.some(function(v,k){return v!==slots[k];});
  if(changed){
    slots.forEach(function(s,k){ ITEMS[s]=OLD[order[k]]; });
    toast("顺序已调整（组内）");
  }
  renderList(); updFoot();
  drag=null;
}

var VIO_IDS=["liwe-core", "world-logic", "narrative-frame", "npc-subjectivity", "new-character", "character-anchor", "info-boundary", "constraints", "flow-guide", "output-format", "reply-length-long"];
var VIO_DROP=["world-difficulty-max"];
var VIO_NAMES=["✦ Liwe 本体", "✦ 世界逻辑", "✦ 叙事总纲", "✷ NPC 主体性", "✷ 新角色入场", "✷ 角色锚", "✷ 信息边界·防全知", "✸ 约束", "✹ 推演流程", "✼ 输出·强制", "✹ 篇幅·长"];

/* ========================================================== 正常版 / 暴力版 */
var FLAVOR=0;
var VIO_BAK="sk_orb_viobak", VIO_KEY="sk_orb_flavor", VIO_SEEN="sk_orb_flv_seen";
function flavorLoad(){ try{ return localStorage.getItem(VIO_KEY)==="1"?1:0; }catch(e){ return 0; } }
/* 小红点：没点过这个按钮的人才显示（记永久标记），点过一次就再也不出现 */
function flavorSeen(){ try{ return localStorage.getItem(VIO_SEEN)==="1"?1:0; }catch(e){ return 0; } }
function flavorMarkSeen(){
  try{ localStorage.setItem(VIO_SEEN,"1"); }catch(e){}
  var d=Q("btnFlvDot"); if(d&&d.parentNode) d.parentNode.removeChild(d);
}
function isVioItem(it){
  if(!it) return false;
  if(it.id) return VIO_IDS.indexOf(it.id)>=0;
  return VIO_NAMES.indexOf(it.name)>=0;      /* 预览数据没有 id，退回按名字认 */
}
function flavorPaint(){
  var b=Q("btnFlv"); if(!b) return;
  b.innerHTML=icon(FLAVOR?"flame":"shield","sm")
    +'<span>'+(FLAVOR?"暴力版":"正常版")+'</span>'
    +(flavorSeen()?'':'<i class="dot" id="btnFlvDot"></i>');
  b.classList.toggle("v",!!FLAVOR);
  b.title=FLAVOR?"当前是暴力版（点此切回正常版）":"当前是正常版（点此切到暴力版）";
}
function flavorDo(f){
  if(mask.classList.contains("on")) return;
  HOOK.flavorSwitch(f,function(ok,msg,items){
    if(!ok){ toast("切换失败："+msg); return; }
    FLAVOR=f?1:0; flavorPaint();
    if(items&&items.length){ ITEMS=items; NEWITEMS=null; }
    renderList(); toast(msg);
  });
}
function flavorWarn(){
  if(mask.classList.contains("on")) return;
  dlg.innerHTML='<div class="vhd">'+icon("warn")+'究极无敌暴力版本</div>'
    +'<p class="vhot">这是究极无敌暴力版本。请勿轻易使用。</p>'
    +'<p>切过去之后：</p>'
    +'<ul class="vl">'
    +'<li>11 条核心条目换成暴力版内容</li>'
    +'<li>「'+VIO_NAMES[0]+'」…等条目不变，「✹ 世界难度·最高」整条移除</li>'
    +'<li>你的开关、分组、自建条目一律不动</li>'
    +'<li>随时可以切回来，来回切不丢东西</li>'
    +'</ul>'
    +'<div class="bt"><button id="flvNo">算了</button>'
    +'<button class="go" id="flvYes">我已知晓，仍要切换</button></div>';
  mask.classList.add("on");
  Q("flvNo").onclick=function(){ mask.classList.remove("on"); };
  Q("flvYes").onclick=function(){
    mask.classList.remove("on"); flavorDo(1); };
}

/* ========================================================== 锁定 */
var locked=false;
function setLock(v){
  locked=v;
  var b=Q("btnLock");
  b.innerHTML=icon(v?"lock":"unlock","sm");
  b.title=v?"已锁定（开关与排序已禁用，点此解锁）":"未锁定（可拖动排序 / 切换开关）";
  b.classList.toggle("on",v);
  Q("list").classList.toggle("locked",v);
  try{localStorage.setItem("sk_orb_lock",v?"1":"0");}catch(e){}
}

function updFoot(){
  var on=ITEMS.filter(isOn).length, mod=ITEMS.filter(isMod).length;
  Q("footSt").innerHTML =
    "<b>"+on+" / "+ITEMS.length+"</b> 条开启" + (mod? ' · <b>'+mod+'</b> 条已改动':'');
  Q("sub").textContent =
    PRESET.version+" · "+ITEMS.length+" 条";
}

/* ========================================================== 编辑器 */
var ed=Q("editor");
function openEditor(i){
  editing = (i===null||i===undefined) ? {name:"新条目",content:"",role:"system",on:true,def:false,isNew:true} : ITEMS[i];
  editing._i = (i===null||i===undefined) ? -1 : i;
  Q("edTitle").textContent = editing.isNew ? "新增条目" : "编辑条目";
  Q("edName").value = editing.name;
  Q("edRole").value = editing.role || "system";
  Q("edBody").value = editing.content || "";
  editing._oldName = editing.name;
  /* 分组下拉：当前所在组 + 全部组 + 新建 */
  var gs=Q("edGrp");
  if(gs){
    var cur=gOf(editing.name);
    gs.innerHTML="";
    gOrder().forEach(function(g){
      var o=document.createElement("option");
      o.value=g.id; o.textContent=g.nm;
      if(g.id===cur) o.selected=true;
      gs.appendChild(o);
    });
    var o2=document.createElement("option");
    o2.value="__new"; o2.textContent="＋ 新建分组…";
    gs.appendChild(o2);
    gs._old=cur;
  }
  var slot=(editing.def===null||editing.def===undefined);
  Q("edDelWrap").style.display =
    (editing.isNew || slot) ? "none" : "block";
  ed.classList.add("on");
  if(editing.isNew) Q("edName").select();
}
function closeEditor(){ed.classList.remove("on");editing=null;}
Q("edCancel").onclick=closeEditor;
Q("edDel").onclick=function(){
  if(!editing||editing._i<0) return;
  var it=ITEMS[editing._i];
  if(confirm('删除条目「'+it.name+'」？\n删除后无法撤销（演示环境不写盘）。')){
    ITEMS.splice(editing._i,1);closeEditor();renderList();updFoot();toast("已删除（未写盘）");}
};
Q("edSave").onclick=function(){
  if(!editing) return;
  var nm=Q("edName").value.trim();
  if(!nm){toast("条目名不能为空");return;}
  editing.name=nm;
  editing.role=Q("edRole").value;
  editing.content=Q("edBody").value;
  /* 分组：只记在脚本自己的覆盖表里，不写进预设条目 */
  var gs=Q("edGrp");
  if(gs){
    var gid=gs.value;
    if(gid==="__new"){
      var gn=prompt("新分组的名字：","我的分组");
      gid=gNew(gn);
      if(!gid) gid=gs._old||"__none";
    }
    if(editing._oldName && editing._oldName!==nm && GUSER.map[editing._oldName])
      delete GUSER.map[editing._oldName];
    gMove(nm,gid);
  }
  if(editing.isNew){delete editing.isNew;ITEMS.unshift(editing);}
  closeEditor(); renderList(); updFoot(); toast("已保存「"+nm+"」");
};

Q("btnAdd").onclick=function(){openEditor(null);};
/* 分组管理：新建组 / 全部展开 / 全部折叠 */
Q("btnGrp").onclick=function(){
  dlg.innerHTML='<h3>'+icon('merge')+'分组管理</h3>'
    +'<p style="font-size:12px;color:var(--ink2);margin-bottom:10px">'
    +'条目按用途分好组了，点组名展开 / 收起。<br>'
    +'<b>分组只影响显示</b>：预设里条目的顺序一个都没动，写入预设的顺序也就不会变。</p>'
    +'<div class="log">'
      +'<div>想自己开一组：点「新建分组」，然后在条目编辑里把它选到那组</div>'
      +'<div>你新建的组、挪过的条目都记在脚本里，<b>不会写进预设</b></div>'
    +'</div>'
    +'<div class="bt"><button id="gpNew">＋ 新建分组</button>'
    +'<button id="gpOpen">全部展开</button></div>'
    +'<div class="bt"><button id="gpFold">全部折叠</button>'
    +'<button class="go" id="gpOk">完成</button></div>';
  Q("gpNew").onclick=function(){
    var n=prompt("新分组的名字：","我的分组");
    var id=gNew(n);
    if(id){ toast("已建组「"+n+"」：在条目编辑里把它选进去"); gAllOpen(true); }
  };
  Q("gpOpen").onclick=function(){ gAllOpen(true); };
  Q("gpFold").onclick=function(){ gAllOpen(false); };
  Q("gpOk").onclick=function(){ mask.classList.remove("on"); renderList(); };
  mask.classList.add("on");
};
Q("btnReset").onclick=function(){
  if(confirm("把所有条目恢复成预设默认状态？")){
    ITEMS.forEach(function(it){if(it.def!==null&&it.def!==undefined)it.on=it.def;});
    renderList();updFoot();toast("已恢复默认");}
};

/* 搜索 / 筛选 */
Q("sch").oninput=function(){keyword=this.value.trim();renderList();};
root.querySelectorAll(".filt span").forEach(function(el){
  el.onclick=function(){
    root.querySelectorAll(".filt span").forEach(function(x){x.classList.remove("on");});
    el.classList.add("on");filter=el.dataset.f;renderList();};});

/* ========================================================== 作者与声明（防搬运 / 防冒充） */
var AUTHOR = {
  name:"Liwe（李伟）",
  preset:"斯德哥尔摩症",
  site:"",
  claim:[
    "本预设 <b>完全免费</b>。你要是从别的渠道花钱买到的 —— <b>那你就是被骗了</b>，去找卖家退款，作者从未授权任何付费渠道。",
    "严禁倒卖、严禁打包进付费合集、严禁挂任何平台售卖。",
    "允许自用与私下修改。<b>要二改可以，但必须保留作者署名 Liwe（李伟）</b>，并在改动处说明。",
    "去署名、改作者名、冒充原作者的 —— <b>我看见就超市你</b>。",
    "预设内不含任何 API Key、账号或个人聊天数据，可放心导入。"
  ]
};
/* 声明内容为写死的常量，允许内嵌 <b> 强调 */
function claimHtml(){
  return '<div class="claim"><div class="ch">'+icon('warn','sm')+'<span><b>'+esc(AUTHOR.name)
    +'</b> · 原创预设《'+esc(AUTHOR.preset)+'》</span></div>'
    +AUTHOR.claim.map(function(x){return '<div>'+x+'</div>';}).join('')+'</div>';
}

/* ========================================================== 在线更新（预设 / 脚本 两条通道分开）
   仓库只要一个入口：填「仓库根地址」，脚本自己去拼 <根>/update.json
   update.json 长这样（缺哪条通道就只更新另一条）：
   {
     "preset": {"version":"v1.9","file":"preset/斯德哥尔摩症_v1.9.json","changelog":["…"]},
     "script": {"version":"v1.0","file":"script/斯德哥尔摩·状态球.js","changelog":["…"]}
   }                                                                        */
var ORB_VER="v3.0";                 /* ← 本脚本自己的版本号，改这里＝改版本 */
var REMOTE = {
  base:"https://raw.githubusercontent.com/zhaoyichan/SillyTavern-Preset-Stockholm/main",
  mf:null,          /* 索引 */
  preset:null,      /* 远端预设 JSON */
  script:null,      /* 远端脚本文本 */
  want:{preset:true, script:true},
  have:{preset:true, script:true},   /* 仓库这次提供了哪几条通道（缺哪条就灰掉） */
  touched:false,                     /* 用户在弹窗里手动动过勾选吗（动过就听他的） */
  hist:[],                           /* update.json 里的 history：全部历史版本（最新在上） */
  sel:null,                          /* 用户选中要更新的那一版（null＝没走版本列表） */
  ahead:null,                        /* 本地比仓库还新的那几条（v1.7：「关于」里显示，不弹窗） */
  remote:{preset:"", script:""},     /* 最近一次查到的仓库版本 */
  pv:"", sv:"", plogs:[], slogs:[], plan:null
};
var mask=Q("mask"), dlg=Q("dlg");

function normBase(u){
  u=(u||"").trim().replace(/\/+$/,"");
  if(/update\.json$/i.test(u)) u=u.replace(/update\.json$/i,"");
  return u;
}
function joinUrl(b,f){
  b=normBase(b); if(!b) return "";
  if(/^https?:\/\//i.test(f||"")) return f;
  /* 逐段编码：中文文件名不编码会拼出非法地址，raw 直接 404 */
  return b+"/"+String(f||"").replace(/^\/+/,"").split("/").map(encodeURIComponent).join("/");
}
/* 老用法兼容：直接贴了某个 .json 的完整地址 → 当预设文件用 */
function isLegacyPresetUrl(u){
  var s=(u||"").trim();
  return /\.json$/i.test(s) && !/update\.json$/i.test(s);
}
function chanRow(key,title,desc,cur){
  var on=!!REMOTE.want[key], ok=!!REMOTE.have[key];
  if(!ok) return '<div class="chan na" data-c="'+key+'">'
    +'<span class="cbx"></span>'
    +'<div class="cx"><b>'+esc(title)+'</b><span>仓库这次没提供，跳过</span></div>'
    +'<em>未提供</em></div>';
  return '<div class="chan'+(on?" on":"")+'" data-c="'+key+'">'
    +'<span class="cbx"></span>'
    +'<div class="cx"><b>'+esc(title)+'</b><span>'+esc(desc)+'</span></div>'
    +'<em>'+esc(cur||"？")+'</em></div>';
}

/* ---- 本地导入：不用联网，直接选文件装 ----
   预设文件：酒馆导出的 .json（有 prompts 数组），或者干脆是一个条目数组
   脚本文件：悬浮球 .js 本体，或者酒馆助手导出的「脚本导入 .json」 */
function pickFile(id, cb){
  var el=Q(id);
  if(!el){ toast("找不到文件选择框"); return; }
  el.value="";
  el.onchange=function(){
    var f=el.files && el.files[0]; if(!f) return;
    var r=new FileReader();
    r.onload=function(){ cb(String(r.result||""), f.name||""); };
    r.onerror=function(){ toast("读文件失败："+(f.name||"")); };
    r.readAsText(f);
  };
  el.click();
}
/* AI（DeepSeek 等）常常把 JSON 包在 ```json 代码块里、前后还带几句废话，这里统统剥掉 */
function parseLoose(t){
  var s=String(t||"").trim();
  var m=s.match(/```(?:json)?\s*([\s\S]*?)```/);      /* 优先取代码块里的 */
  if(m) s=m[1].trim();
  try{ return JSON.parse(s); }catch(e){}
  var a=s.indexOf("{"), b=s.lastIndexOf("}");          /* 再从第一个 { 到最后一个 } */
  if(a>=0 && b>a){ try{ return JSON.parse(s.slice(a,b+1)); }catch(e2){} }
  return null;
}
function importPresetText(t,name){
  var j=parseLoose(t);
  if(!j){ toast("这不是合法的 JSON（AI 输出的话，把 ``` 代码块也一起复制进来）"); return false; }
  if(Array.isArray(j)) j={name:(name||"导入的预设"), prompts:j};
  if(!j || typeof j!=="object"){ toast("这不是预设文件"); return false; }
  /* 增量补丁：只写了改动条目（甚至只写了 remove），也认 */
  var isPatch = !!(j.remove && j.remove.length) || (j._spec && String(j._spec).indexOf("patch")>=0);
  if(!Array.isArray(j.prompts)) j.prompts=[];
  if(!j.prompts.length && !isPatch){
    toast("文件里没有 prompts 条目，不像预设文件"); return false;
  }
  REMOTE.mf=null; REMOTE.script=null;
  REMOTE.preset=j;
  REMOTE.pv=j.version||j.name||name||"导入的预设";
  REMOTE.plogs=Array.isArray(j.changelog)?j.changelog:[];
  REMOTE.plan=HOOK.plan?HOOK.plan(j):null;
  REMOTE.want={preset:true, script:false};
  openUpdate("plan");
  toast(isPatch
    ? ("补丁："+j.prompts.length+" 条改动"+(j.remove&&j.remove.length?(" / "+j.remove.length+" 条删除"):"")+"，确认后写入")
    : ("读到 "+j.prompts.length+" 条，确认后写入"));
  return true;
}
function importScriptText(t,name){
  var txt=String(t||"");
  if(/^\s*[\[{]/.test(txt)){                     /* 也可能是导出的脚本 json */
    try{
      var j=JSON.parse(txt);
      if(Array.isArray(j) && j.length && j[0] && typeof j[0].content==="string") txt=j[0].content;
      else if(j && typeof j.content==="string") txt=j.content;
    }catch(e){}
  }
  if(!txt || txt.length<200){ toast("这不像完整脚本（内容太短）"); return false; }
  REMOTE.mf=null; REMOTE.preset=null;
  REMOTE.script=txt;
  REMOTE.sv=name||"导入的脚本";
  REMOTE.slogs=["本地导入："+(name||"文件")];
  REMOTE.want={preset:false, script:true};
  openUpdate("plan");
  return true;
}
function importPresetFile(){ mask.classList.remove("on"); pickFile("filePreset", importPresetText); }
function importScriptFile(){ mask.classList.remove("on"); pickFile("fileScript", importScriptText); }

/* ---- 新版本弹窗里的通道行（v1.7）----
   跟「检查更新」那两个勾是一样的，只是多标了「当前版本 → 新版」。
   只想更新预设就把脚本的勾点掉：下面那两行版本对比、更新日志会跟着只剩预设的。 */
function askChanHtml(a){
  var h="";
  function row(key,title,desc,cur,nw,state){
    var on=!!REMOTE.want[key], ok=!!REMOTE.have[key];
    var cls, em;
    if(!ok || state==="na"){ cls="chan na"; em="未提供"; }
    else if(state!=="new"){ cls="chan na"; em=(state==="older"?"你的更新":"已是最新"); }
    else { cls="chan"+(on?" on":""); em="→ "+nw; }
    return '<div class="'+cls+'" data-a="'+key+'">'
      +'<span class="cbx"></span>'
      +'<div class="cx"><b>'+esc(title)+'</b><span>当前 '+esc(cur||"？")
      +(state==="older"?('　·　仓库还是 '+esc(nw||"")):'')+'</span></div>'
      +'<em>'+em+'</em></div>';
  }
  var lv=presetVer()||PRESET.version;
  h+=row("preset","预设","条目内容、正则、采样参数",lv,REMOTE.pv,
         a.newP?"new":(olderThan(REMOTE.pv,lv)?"older":"same"));
  h+=row("script","悬浮球脚本","界面、采集逻辑、头像参数",ORB_VER,REMOTE.sv,
         a.newS?"new":(olderThan(REMOTE.sv,ORB_VER)?"older":"same"));
  return h;
}

/* ---- 更新弹窗底部的「去点个星星」（v1.8）----
   只在有新版本要装的时候露一次。想点就点，不想看点「不再显示」就永远不出现
   （记在 localStorage sk_orb_star=1，跟「跳过某一版」是两码事）。 */
function repoHome(){
  var b=String(REMOTE.base||"").trim(), m;
  m=b.match(/raw\.githubusercontent\.com\/([^\/]+)\/([^\/]+)/);
  if(m) return "https://github.com/"+m[1]+"/"+m[2];
  m=b.match(/cdn\.jsdelivr\.net\/gh\/([^\/]+)\/([^@\/]+)/);   /* 后面的 @分支名 不算仓库名 */
  if(m) return "https://github.com/"+m[1]+"/"+m[2];
  return "https://github.com/zhaoyichan/SillyTavern-Preset-Stockholm";
}
function starHidden(){ var v=null; try{ v=localStorage.getItem("sk_orb_star"); }catch(e){} return v==="1"; }
function starHtml(){
  if(starHidden()) return "";
  return '<div class="star"><span class="stx">用着还行的话，去仓库点个 ⭐ 支持下。</span>'
    +'<button id="stGo">去点星</button><button id="stNo">不再显示</button></div>';
}
function starBind(redraw){
  var g=Q("stGo"), n=Q("stNo");
  if(g) g.onclick=function(){
    try{ if(typeof window.open==="function") window.open(repoHome(),"_blank"); }catch(e){}
    toast("仓库页面已打开，谢谢 ⭐");
  };
  if(n) n.onclick=function(){
    try{ localStorage.setItem("sk_orb_star","1"); }catch(e){}
    if(typeof redraw==="function") redraw();
    toast("以后不再显示这条了");
  };
}

function openUpdate(stage, arg){
  if(stage==="check"){
    REMOTE.touched=false;
    dlg.innerHTML='<h3>在线更新</h3>'
      +claimHtml()
      +'<p>填 <b>仓库根地址</b>（不用写文件名，脚本会自己找里面的 <b>update.json</b>）：</p>'
      +'<input class="repo" id="repoIn" value="'+esc(REMOTE.base)+'">'
      +'<p style="font-size:11px;color:var(--ink3);margin:2px 0 10px">'
      +'例如 <b>https://raw.githubusercontent.com/你的账号/仓库名/main</b>'
      +'　或　<b>https://cdn.jsdelivr.net/gh/你的账号/仓库名@main</b></p>'
      +'<p style="font-size:11.5px;color:var(--ink2);margin:0 0 8px">要更新哪一条？（可以只更一个）</p>'
      +chanRow("preset","预设","条目内容、正则、采样参数",presetVer()||PRESET.version)
      +chanRow("script","悬浮球脚本","界面、采集逻辑、头像参数",ORB_VER)
      +'<p style="font-size:11.5px;color:var(--ink2);margin:10px 0 12px">'
      +icon('merge','sm')+' <b>预设按条目合并</b>：只有<b>同名</b>的条目会换成新版内容，'
      +'你自己新增的条目完整保留。<br>'
      +'<span style="color:var(--ink3)">脚本更新会写回脚本库，<b>重开酒馆后生效</b>。'
      +'只填你自己的仓库——别人的仓库可能塞入恶意脚本。</span></p>'
      +'<div class="aside">'
      +'<div class="as-hd">没联网 / 只想装本地文件</div>'
      +'<div class="bt" style="margin-top:6px">'
      +'<button id="impPreset" class="gy">'+icon('merge','sm')+'导入预设文件</button>'
      +'<button id="impScript" class="gy">'+icon('down','sm')+'导入脚本文件</button></div>'
      +'</div>'
      /* v3.0：两个球各一个独立开关 —— 开关只写 localStorage，不碰脚本库 */
      +'<div class="aside" style="margin-top:10px">'
      +'<div class="as-hd">悬浮球开关（两个独立）</div>'
      +'<label style="display:flex;align-items:center;gap:7px;padding:6px 0;font-size:12px;color:var(--ink2);cursor:pointer">'
      +'<input type="checkbox" id="hideSelf"><span>隐藏斯德哥尔摩状态球</span></label>'
      +'<label style="display:flex;align-items:center;gap:7px;padding:6px 0;font-size:12px;color:var(--ink2);cursor:pointer">'
      +'<input type="checkbox" id="hidePm"><span>隐藏预设管理器球</span></label>'
      +'<p style="font-size:11px;color:var(--ink3);margin:4px 0 0">关掉后不重开酒馆也生效；状态球关掉后，可从管理器「关于」页恢复。</p>'
      +'</div>'
      +'<div class="bt"><button id="upCancel">取消</button><button class="go" id="upCheck">检查更新</button></div>';
    dlg.querySelectorAll(".chan").forEach(function(el){
      el.onclick=function(){
        var k=el.getAttribute("data-c");
        if(el.classList.contains("na")) return;      /* 仓库没提供的不能勾 */
        REMOTE.touched=true;                         /* 用户手动动过勾选，就听他的 */
        REMOTE.want[k]=!REMOTE.want[k];
        el.classList.toggle("on", !!REMOTE.want[k]);
      };
    });
    Q("impPreset").onclick=importPresetFile;
    Q("impScript").onclick=importScriptFile;
    Q("upCancel").onclick=function(){mask.classList.remove("on");};
    /* v3.0：两个隐藏开关；Q() 缺元素时返回占位 div，必须先验 checkbox 属性 */
    (function bindHide(id,key,apply,name){
      var el=Q(id);
      if(!el || !("checked" in el)) return;
      el.checked=hideGet(key);
      el.onchange=function(){
        hideSet(key,!!el.checked); apply();
        toast((el.checked?"已隐藏":"已显示")+name);
      };
    })("hideSelf",HIDE_ORB_KEY,hideSelfApply,"斯德哥尔摩状态球");
    (function bindHide(id,key,apply,name){
      var el=Q(id);
      if(!el || !("checked" in el)) return;
      el.checked=hideGet(key);
      el.onchange=function(){
        hideSet(key,!!el.checked); apply();
        /* 藏掉管理器球就自动打开菜单入口：两个球都藏了也必须还能找回管理器 */
        if(el.checked) try{ localStorage.setItem("sk_pm_menu","1"); }catch(e){}
        toast((el.checked?"已隐藏":"已显示")+name+(el.checked?" · 菜单入口已开":""));
      };
    })("hidePm",HIDE_PM_KEY,hidePmApply,"预设管理器球");
    Q("upCheck").onclick=function(){
      REMOTE.base=Q("repoIn").value.trim();
      try{ localStorage.setItem("sk_orb_repo", REMOTE.base); }catch(e){}
      openUpdate("loading"); upFetch();
    };
  } else if(stage==="loading"){
    dlg.innerHTML='<h3>正在连接仓库…</h3>'
      +'<div class="spinrow"><span class="sp"></span>拉取 update.json</div>';
  } else if(stage==="error"){
    dlg.innerHTML='<h3>'+icon('warn')+'没拉到</h3>'
      +'<div class="upwarn bad">'+esc(arg||"未知错误")+'</div>'
      +'<p style="font-size:11.5px;color:var(--ink3);margin:10px 0 12px">'
      +'常见原因：仓库地址写错、分支不是 main、是私有仓库、或者返回的是网页而不是 JSON。<br>'
      +'用浏览器打开 <b>'+esc(joinUrl(REMOTE.base,"update.json"))+'</b>，能看到一段 JSON 才对。</p>'
      +'<div class="bt"><button id="upCancel3">关闭</button><button class="go" id="upRetry">重试</button></div>';
    Q("upCancel3").onclick=function(){mask.classList.remove("on");};
    Q("upRetry").onclick=function(){openUpdate("loading");upFetch();};
  } else if(stage==="plan"){
    var s=REMOTE.plan||{upd:0,add:0,kept:0,rm:0,same:0,nochange:0,local:0}, h="";
    var nwLb=(REMOTE.sel&&!REMOTE.sel.latest)?"所选版本":"最新";
    var pickTip="";
    if(REMOTE.sel){
      pickTip='<div class="upwarn" style="color:var(--ink2);background:var(--paper2);'
        +'border-color:var(--line)">你选的是 <b>'+esc(REMOTE.sel.tag||"")+'</b>'
        +((REMOTE.sel.date)?('（'+esc(REMOTE.sel.date)+'）'):'')
        +((REMOTE.sel.latest)?'　·　这是最新版。':'　·　这是老版本，更新完等于退回这一版。')
        +'</div>';
    }
    h+=pickTip;
    /* 预设到底有没有变动：逐条比对过（plan.nochange）或者版本号压根一样 → 都算没变动。
       这种情况以前也会画成「更新 67 条」，看着像坏了；现在明说「没有变动」。 */
    var pVer=presetVer()||PRESET.version;
    var pNoChg=!!s.nochange || (String(pVer)===String(REMOTE.pv||""));
    REMOTE.pNoChg=pNoChg;      /* 写进 REMOTE，下面「更新」按钮和真正写入的时候都要看它 */
    if(REMOTE.want.preset && REMOTE.preset){
      h+='<div class="ver"><div class="a"><b>'+esc(pVer)+'</b>预设·当前</div>'
        +'<div class="ar">→</div><div class="a nw"><b>'+esc(REMOTE.pv||"远端")+'</b>'+nwLb+'</div></div>'
        +(pNoChg
          ? ('<div class="upwarn">预设<b>没有变动</b>：这版和你现在用的是同一份'
             +(s.local?('（'+s.local+' 条逐条比对过，内容完全一致）'):'')
             +'，不会改动任何条目。</div>')
          : ('<div class="planbox">'
             +  '<div class="pb"><b>'+s.upd+'</b><span>条更新</span></div>'
             +  '<div class="pb ad"><b>'+s.add+'</b><span>条新增</span></div>'
             +  '<div class="pb kp"><b>'+s.kept+'</b><span>条新版没有</span></div>'
             +  (s.rm?('<div class="pb rm"><b>'+s.rm+'</b><span>条删除</span></div>'):'')
             +'</div>'
             +'<ul class="uplegend">'
             +'<li><b>更新 '+s.upd+' 条</b>：同名条目换新版文字；你调过的<b>开关</b>、改过的<b>名字</b>保留。'
             +(s.same?('另有 <b>'+s.same+' 条</b>名字对得上但内容没变，原样不动。'):'')+'</li>'
             +'<li><b>新增 '+s.add+' 条</b>：新版多出来的，按作者默认开关加入。</li>'
             +'<li><b>新版没有 '+s.kept+' 条</b>：新版里找不到它们，脚本<b>一律不动</b>。'
             +keptHtml(s)
             +'</li>'
             +(s.rm?('<li><b>删除 '+s.rm+' 条</b>：作者这次明确要删掉的条目。</li>'):'')
             +'</ul>'))
        +((REMOTE.plogs&&REMOTE.plogs.length)
          ?('<p style="margin:10px 0 6px;font-size:12px;color:var(--ink2)">预设更新内容：</p><div class="log">'
            +REMOTE.plogs.map(function(x){return '<div>'+esc(x)+'</div>';}).join('')+'</div>'):'');
    }
    if(REMOTE.want.script && REMOTE.script){
      h+='<div class="ver" style="margin-top:12px"><div class="a"><b>'+esc(ORB_VER)+'</b>脚本·当前</div>'
        +'<div class="ar">→</div><div class="a nw"><b>'+esc(REMOTE.sv||"远端")+'</b>'+nwLb+'</div></div>'
        +((REMOTE.sv && olderThan(REMOTE.sv,ORB_VER))
          ?('<div class="upwarn">仓库这版（'+esc(REMOTE.sv)+'）比你现在的（'+esc(ORB_VER)+'）旧，'
            +'更新等于退回旧版。</div>'):'')
        +((REMOTE.slogs&&REMOTE.slogs.length)
          ?('<p style="margin:10px 0 6px;font-size:12px;color:var(--ink2)">脚本更新内容：</p><div class="log">'
            +REMOTE.slogs.map(function(x){return '<div>'+esc(x)+'</div>';}).join('')+'</div>')
          :'<p style="font-size:11.5px;color:var(--ink3);margin:8px 0 0">（作者没写脚本的更新说明）</p>')
        +'<p style="font-size:11.5px;color:var(--ink3);margin:8px 0 0">'
        +'脚本更新是<b>整段替换</b>（不是合并），写回脚本库后<b>重开酒馆生效</b>。</p>';
    }
    if(!h) h='<div class="upwarn">两个通道都没有可更新的内容。</div>';
    /* 预设没变动就不算进按钮文案：只更新脚本时按钮写「更新脚本」，不写「两个都更新」 */
    var wP=!!(REMOTE.want.preset && REMOTE.preset && !pNoChg);
    var wS=!!(REMOTE.want.script && REMOTE.script);
    var n=(wP?1:0)+(wS?1:0);
    /* 一条都不用改（比如预设内容已经是这版、只差记个版本号）→ 按钮说人话 */
    var label=n===2?"两个都更新":(wP?"更新预设":(wS?"更新脚本"
            :((REMOTE.want.preset&&REMOTE.preset&&REMOTE.pv)?("标记为 "+REMOTE.pv):"更新")));
    dlg.innerHTML='<h3>可以更新</h3>'+h
      +'<div class="bt"><button id="upCancel2">以后再说</button>'
      +'<button class="go" id="upGo">'+esc(label)+'</button></div>';
    keptBind();
    Q("upCancel2").onclick=function(){mask.classList.remove("on");};
    Q("upGo").onclick=upApply;
  } else if(stage==="versions"){
    dlg.innerHTML='<h3>'+icon('down','sm')+'选择版本</h3>'
      +'<p>最新的在最上面、默认展开。老版本折叠着，点开能看到那版改了什么，'
      +'也能直接选它来更新（等于退回旧版）。</p>'
      +'<div class="vlist">'+verListHtml()+'</div>'
      +'<div class="bt"><button id="upCancel4">关闭</button></div>';
    dlg.querySelectorAll("[data-vh]").forEach(function(el){
      el.onclick=function(){ el.parentNode.classList.toggle("open"); };
    });
    dlg.querySelectorAll("[data-go]").forEach(function(el){
      el.onclick=function(){ upPick(+el.getAttribute("data-go")); };
    });
    Q("upCancel4").onclick=function(){mask.classList.remove("on");};
  } else if(stage==="ask"){
    var a=arg||{};
    /* 只勾了哪条，就只显示哪条：版本对比 + 更新日志都跟着勾走 */
    var wP=!!(REMOTE.want.preset && a.newP && REMOTE.have.preset);
    var wS=!!(REMOTE.want.script && a.newS && REMOTE.have.script);
    var hh='<p>仓库里出了新版本，要装哪些？</p>'+askChanHtml(a);
    if(wS) hh+='<div class="ver" style="margin-top:10px"><div class="a"><b>'+esc(ORB_VER)+'</b>脚本·当前</div>'
      +'<div class="ar">→</div><div class="a nw"><b>'+esc(a.sv)+'</b>最新</div></div>';
    if(wP) hh+='<div class="ver" style="margin-top:'+(wS?'8':'10')+'px"><div class="a"><b>'
      +esc(presetVer()||PRESET.version)+'</b>预设·当前</div>'
      +'<div class="ar">→</div><div class="a nw"><b>'+esc(a.pv)+'</b>最新</div></div>';
    var logs=[];
    if(wS) logs=logs.concat(REMOTE.slogs||[]);
    if(wP) logs=logs.concat(REMOTE.plogs||[]);
    if(logs.length) hh+='<p style="margin:11px 0 6px;font-size:12px;color:var(--ink2)">更新内容：</p>'
      +'<div class="log">'+logs.map(function(x){return '<div>'+esc(x)+'</div>';}).join('')+'</div>';
    else hh+='<p style="font-size:11.5px;color:var(--ink3);margin:8px 0 0">'
      +'（两条都没勾，勾一个再更新）</p>';
    var nw=(wP?1:0)+(wS?1:0);
    var lb=nw===2?"两个都更新":(wP?"更新预设":(wS?"更新脚本":"更新"));
    dlg.innerHTML='<h3>'+icon('down','sm')+'有新版本</h3>'+hh
      +'<p style="font-size:11px;color:var(--ink3);margin:10px 0 0">'
      +'点「这次先不」只跳过这一版，下次出新版本还会提醒你。</p>'
      +'<div class="bt three"><button id="upSkip" class="gy">这次先不</button>'
      +'<button id="upVers" class="gy">挑版本</button>'
      +'<button class="go" id="upNow"'+(nw?"":" disabled")+'>'+esc(lb)+'</button></div>'
      +starHtml();
    starBind(function(){ openUpdate("ask", a); });
    dlg.querySelectorAll(".chan").forEach(function(el){
      el.onclick=function(){
        if(el.classList.contains("na")) return;            /* 没新版本 / 仓库没提供 → 点不动 */
        var k=el.getAttribute("data-a");
        REMOTE.want[k]=!REMOTE.want[k];
        openUpdate("ask", a);                              /* 立刻重画，日志与版本行跟着变 */
      };
    });
    Q("upSkip").onclick=function(){
      try{ localStorage.setItem("sk_orb_skipv", a.tag||""); }catch(e){}
      mask.classList.remove("on");
      toast("已跳过这一版，出了新版本还会提醒");
    };
    Q("upVers").onclick=function(){
      if(REMOTE.hist.length) openUpdate("versions");
      else { openUpdate("loading"); upFetch(); }
    };
    Q("upNow").onclick=function(){
      if(!nw){ toast("先勾一条再更新"); return; }
      if(REMOTE.hist.length) upPick(0);      /* history 第一条就是最新 */
      else { openUpdate("loading"); upFetch(); }
    };
  } else if(stage==="doing"){
    dlg.innerHTML='<h3>正在写入…</h3>'
      +'<div class="spinrow"><span class="sp"></span>'
      +esc(((REMOTE.want.preset&&REMOTE.preset&&!REMOTE.pNoChg)?("预设 "+REMOTE.pv+" "):"")
          +((REMOTE.want.script&&REMOTE.script)?("脚本 "+REMOTE.sv):""))+'</div>';
  }
  mask.classList.add("on");
}

/* v1.9：「新版没有」的那几条，把名字摆出来。
   这里面混着两类东西 —— 你自己加的，和作者在新版里删掉的。
   脚本手上只有「最新版」这一份参考，没有历史版本可对照，所以不替你判断，
   只列清单；要不要清理由你自己点按钮决定（默认一条不动）。 */
function keptHtml(s){
  var L=(s&&s.keptList)||[];
  if(!L.length){
    return '（<b>这个数是真数出来的</b>，不是写死的：这次在你<b>当前这个预设</b>里'
         + '没找到新版之外多出来的条目。）';
  }
  var h='<div class="keeplist">';
  L.slice(0,8).forEach(function(x){ h+='<div>'+esc(x.name||"(无名条目)")+'</div>'; });
  if(L.length>8) h+='<div class="kmore">……还有 '+(L.length-8)+' 条</div>';
  h+='</div><button class="kdrop" id="upDrop">把这 '+L.length+' 条从预设里移除</button>';
  return h;
}
/* 「清理」按钮的行为：第一次点只是变文案，再点一次才真删。
   删完立刻照新版重新算一遍清单，弹窗里的数字自己会变。 */
function keptBind(){
  var btn=Q("upDrop");
  if(!btn) return;
  btn.onclick=function(){
    var L=(REMOTE.plan&&REMOTE.plan.keptList)||[];
    if(!L.length) return;
    if(btn.getAttribute("data-cf")!=="1"){
      btn.setAttribute("data-cf","1");
      btn.textContent="再点一次，真的移除 "+L.length+" 条";
      return;
    }
    btn.disabled=true; btn.textContent="正在清理…";
    var ids=L.map(function(x){ return x.id||x.name; });
    HOOK.dropItems(ids,function(ok,msg){
      if(!ok){ openUpdate("error",msg||"清理失败"); return; }
      try{ if(HOOK.plan && REMOTE.preset) REMOTE.plan=HOOK.plan(REMOTE.preset); }catch(e){}
      openUpdate("plan");
      toast(msg||"已清理");
    });
  };
}

/* 版本列表：最新一条默认展开，其余默认折叠；每条都能单独拿去更新 */
function verListHtml(){
  var h="";
  REMOTE.hist.forEach(function(v,i){
    var pv=(v.preset&&v.preset.version)||"—";
    var sv=(v.script&&v.script.version)||"—";
    var cur  = (sv===ORB_VER);
    var back = !v.latest && !cur;
    h+='<div class="vrow'+(i===0?' open':'')+(v.latest?' latest':'')+'">'
      + '<div class="vhd" data-vh="'+i+'">'
      +   '<span class="cv">▶</span>'
      +   '<span class="nm">'+esc(v.tag||("版本 "+(i+1)))+'</span>'
      +   (v.latest?'<span class="vtag new">最新</span>':'')
      +   (cur?'<span class="vtag cur">正在用</span>':'')
      +   '<span class="vdate">'+esc(v.date||"")+'</span>'
      + '</div>'
      + '<div class="vbd">'
      +   '<div class="vvs">预设 '+esc(pv)+' · 脚本 '+esc(sv)+'</div>'
      +   ((v.changelog&&v.changelog.length)
            ?('<div class="log">'+v.changelog.map(function(x){return '<div>'+esc(x)+'</div>';}).join('')+'</div>')
            :'<div class="vvs">（作者没写这版的更新说明）</div>')
      +   '<div class="vbt"><button class="'+(v.latest?'go':'')+'" data-go="'+i+'">'
      +     (back?'回退到这个版本':'用这个版本更新')+'</button></div>'
      + '</div></div>';
  });
  return h;
}

/* 选中某个版本 → 只拉这个版本的文件 → 出清单 */
function upPick(i){
  var v=REMOTE.hist[i];
  if(!v){ openUpdate("error","这一版不存在"); return; }
  REMOTE.sel=v;
  REMOTE.pv=(v.preset&&v.preset.version)||"";
  REMOTE.sv=(v.script&&v.script.version)||"";
  REMOTE.plogs=(v.preset&&v.preset.changelog)||[];
  REMOTE.slogs=v.changelog||(v.script&&v.script.changelog)||[];
  REMOTE.preset=null; REMOTE.script=null;
  var raw=(REMOTE.base||"").trim(), jobs=[];
  if(REMOTE.want.preset && v.preset && v.preset.file) jobs.push("preset");
  if(REMOTE.want.script && v.script && v.script.file) jobs.push("script");
  if(!jobs.length){ openUpdate("error","这一版没有你要更新的通道"); return; }
  openUpdate("loading");
  var k=0;
  (function next(){
    if(k>=jobs.length){ openUpdate("plan"); return; }
    var t=jobs[k++];
    if(t==="preset"){
      HOOK.fetchPreset(joinUrl(raw, v.preset.file), function(ok,j,e){
        if(!ok){ openUpdate("error","预设拉取失败："+e); return; }
        REMOTE.preset=j;
        if(j&&j.name&&!REMOTE.pv) REMOTE.pv=j.name;
        REMOTE.plan=HOOK.plan?HOOK.plan(j):null;
        next();
      });
    }else{
      HOOK.fetchText(joinUrl(raw, v.script.file), function(ok,txt,e){
        if(!ok){ openUpdate("error","脚本拉取失败："+e); return; }
        REMOTE.script=txt; next();
      });
    }
  })();
}

/* 拉取索引 → 按勾选拉各通道文件 → 出清单 */
function upFetch(){
  var raw=(REMOTE.base||"").trim();
  if(!raw){ openUpdate("error","还没填仓库地址"); return; }
  if(isLegacyPresetUrl(raw)){                 /* 老用法：直接贴了预设 json 地址 */
    REMOTE.mf=null; REMOTE.want={preset:true, script:false}; REMOTE.script=null;
    REMOTE.have={preset:true, script:false};
    HOOK.fetchPreset(raw, function(ok,j,err){
      if(!ok){ openUpdate("error", err); return; }
      REMOTE.preset=j;
      REMOTE.pv=(j&&j.name)||"远端";
      REMOTE.plogs=(j&&Array.isArray(j.changelog))?j.changelog:[];
      REMOTE.plan=HOOK.plan?HOOK.plan(j):null;
      openUpdate("plan");
    });
    return;
  }
  HOOK.fetchManifest(joinUrl(raw,"update.json"), function(ok,mf,err){
    if(!ok){ openUpdate("error", err); return; }
    REMOTE.mf=mf; REMOTE.preset=null; REMOTE.script=null; REMOTE.sel=null;
    REMOTE.hist=Array.isArray(mf.history)?mf.history.slice():[];
    REMOTE.pv=(mf.preset&&mf.preset.version)||"";
    REMOTE.plogs=(mf.preset&&mf.preset.changelog)||[];
    REMOTE.sv=(mf.script&&mf.script.version)||"";
    REMOTE.slogs=(mf.script&&mf.script.changelog)||[];
    /* 仓库这次提供了哪几条：缺的那条灰掉，不用三个文件必须凑齐 */
    REMOTE.have={preset:!!(mf.preset&&mf.preset.file), script:!!(mf.script&&mf.script.file)};
    if(!REMOTE.touched) REMOTE.want={preset:REMOTE.have.preset, script:REMOTE.have.script};
    else{
      REMOTE.want.preset=REMOTE.want.preset&&REMOTE.have.preset;
      REMOTE.want.script=REMOTE.want.script&&REMOTE.have.script;
    }
    /* 仓库带了版本列表 → 先给选版本；没带（老仓库）→ 照旧直接拉最新 */
    if(REMOTE.hist.length){ openUpdate("versions"); return; }
    var jobs=[];
    if(REMOTE.want.preset) jobs.push("preset");
    if(REMOTE.want.script) jobs.push("script");
    if(!jobs.length){ openUpdate("error","update.json 里没有你要更新的通道（勾一个再试）"); return; }
    var i=0;
    (function next(){
      if(i>=jobs.length){ openUpdate("plan"); return; }
      var k=jobs[i++];
      if(k==="preset"){
        HOOK.fetchPreset(joinUrl(raw,mf.preset.file), function(ok,j,e){
          if(!ok){ openUpdate("error","预设拉取失败："+e); return; }
          REMOTE.preset=j;
          if(j&&j.name&&!REMOTE.pv) REMOTE.pv=j.name;
          REMOTE.plan=HOOK.plan?HOOK.plan(j):null;
          next();
        });
      }else{
        HOOK.fetchText(joinUrl(raw,mf.script.file), function(ok,t,e){
          if(!ok){ openUpdate("error","脚本拉取失败："+e); return; }
          REMOTE.script=t; next();
        });
      }
    })();
  });
}

/* ========================================================== 启动自动检查更新
   静默拉一次 update.json：有新版本就弹窗问一句「要不要更新」。
   「这次先不」只记下这一版 → 下次再出新版本照样提醒（不会永远闭嘴）。 */
/* 本地预设版本：酒馆没有单独的「预设版本」字段，版本号写在预设名末尾（…v2.0）。
   别拿 PRESET.version 的默认值去跟远端比 —— 那是演示占位值，比了永远不相等，
   会变成每次启动都误报「有新版本」。 */
function presetVer(){
  /* v2.4：优先用预设里记的版本号（extensions.sk_orb.pver，更新时写进去的）。
     以前只看预设名末尾，可合并更新时名字保留本地 → 版本号永远停在旧值。 */
  try{ if(PRESET.__pv) return String(PRESET.__pv); }catch(e){}
  var nm="";
  try{ nm=String(PRESET.name||""); }catch(e){}
  var m=nm.match(/v(\d+(?:\.\d+)*)\s*$/i);
  return m?("v"+m[1]):"";
}
/* ---- 版本号大小比较（v1.7） ----
   以前只比「字符串相不相等」，于是本地 v1.6 对上仓库 v1.5 也算"不一样"→ 照样弹「有新版本」。
   现在真比大小：只有仓库那版**确实比本地新**才算更新。
   返回  1：a 比 b 新   -1：a 比 b 旧   0：一样   NaN：有一边认不出（比如 "最新"、"beta"） */
function vcmp(a,b){
  function segs(s){
    var m=String(s==null?"":s).trim().match(/v?(\d+(?:\.\d+)*)/i);
    return m?m[1].split(".").map(function(x){return parseInt(x,10)||0;}):null;
  }
  var x=segs(a), y=segs(b);
  if(!x||!y) return NaN;
  var n=Math.max(x.length,y.length);
  for(var i=0;i<n;i++){
    var p=x[i]||0, q=y[i]||0;
    if(p>q) return 1;
    if(p<q) return -1;
  }
  return 0;
}
/* 仓库那版是不是真的更新：认不出版本号一律当「不是」（宁可不弹，也别瞎提醒） */
function newerThan(remote,local){
  if(!remote||!local) return false;
  var c=vcmp(remote,local);
  if(isNaN(c)) return false;
  return c>0;
}
/* 反过来：本地比仓库还新（自己改过 / 仓库还没发） */
function olderThan(remote,local){
  if(!remote||!local) return false;
  var c=vcmp(remote,local);
  if(isNaN(c)) return false;
  return c<0;
}
function updAutoOn(){
  try{ return localStorage.getItem("sk_orb_updauto")!=="0"; }catch(e){ return true; }
}
function updAutoSet(v){ try{ localStorage.setItem("sk_orb_updauto", v?"1":"0"); }catch(e){} }
function updAutoInit(){
  try{
    if(!updAutoOn()) return;
    var b=(REMOTE.base||"").trim();
    if(!b || isLegacyPresetUrl(b)) return;
    setTimeout(updAutoTick, 5000);      /* 别跟启动抢网络 */
  }catch(e){}
}
function updAutoTick(force){
  try{
    if(!updAutoOn()) return;
    /* v2.7：以前是「有弹窗在就退避 25 秒，只让一次」，结果公告一弹窗挂着不点，
       更新检查就永远不跑了。现在改成盯着弹窗：它一关就接着检查；
       万一真挂了 10 分钟没人管，就强行检查（更新比公告重要）。 */
    if(!force && mask && mask.classList.contains("on")){
      if(updAutoTick.__w) return;
      updAutoTick.__w=1;
      var t0=Date.now();
      var iv=setInterval(function(){
        if(mask && mask.classList.contains("on")){
          if(Date.now()-t0<600000) return;                 /* 还在等，继续等 */
          clearInterval(iv); updAutoTick.__w=0; updAutoTick(true);   /* 挂太久：强行检查 */
          return;
        }
        clearInterval(iv); updAutoTick.__w=0; updAutoTick();         /* 弹窗关了：接着检查 */
      },1000);
      return;
    }
    var pn=Q("panel");
    if(pn && pn.classList.contains("open")){ setTimeout(updAutoTick, 30000); return; }  /* 面板开着，等会儿 */
    HOOK.fetchManifest(joinUrl(REMOTE.base,"update.json"), function(ok, mf){
      if(!ok || !mf) return;                                        /* 拉不到就当没事，绝不弹错 */
      REMOTE.mf=mf; noticeFromManifest();   /* v2.7：索引里内嵌的公告，顺手对一下 id */
      var sv=(mf.script&&mf.script.version)||"", pv=(mf.preset&&mf.preset.version)||"";
      var lv=presetVer();                    /* 本地预设版本（从预设名末尾解析） */
      /* v1.7：真比大小。相等、或者本地比仓库还新 → 一律不弹（以前只要字符串不等就弹） */
      var newS=newerThan(sv, ORB_VER), newP=!!lv && newerThan(pv, lv);
      if(!newS && !newP){
        try{
          REMOTE.ahead={
            script: olderThan(sv,ORB_VER) ? {local:ORB_VER, remote:sv} : null,
            preset: (lv && olderThan(pv,lv)) ? {local:lv, remote:pv} : null
          };
          REMOTE.remote={preset:pv, script:sv};
        }catch(e){}
        return;                              /* 平级或超前，闭嘴 */
      }
      try{ REMOTE.remote={preset:pv, script:sv}; REMOTE.ahead=null; }catch(e){}
      var tag="";
      if(Array.isArray(mf.history) && mf.history.length) tag=mf.history[0].tag||"";
      if(!tag) tag=(sv||pv||"new");
      try{ if(localStorage.getItem("sk_orb_skipv")===tag) return; }catch(e){}
      REMOTE.mf=mf; REMOTE.preset=null; REMOTE.script=null; REMOTE.sel=null;
      REMOTE.hist=Array.isArray(mf.history)?mf.history.slice():[];
      REMOTE.pv=pv; REMOTE.sv=sv;
      REMOTE.plogs=(mf.preset&&mf.preset.changelog)||[];
      REMOTE.slogs=(mf.script&&mf.script.changelog)||[];
      REMOTE.have={preset:!!(mf.preset&&mf.preset.file), script:!!(mf.script&&mf.script.file)};
      REMOTE.want={preset:newP&&REMOTE.have.preset, script:newS&&REMOTE.have.script};
      REMOTE.touched=false;
      openUpdate("ask",{tag:tag, sv:sv, pv:pv, newS:newS, newP:newP});
    });
  }catch(e){}
}

/* 写入：先预设（合并）后脚本（整段替换） */
var NEWITEMS=null;   /* v2.0：写入成功后回填的新条目，刷新面板时优先用它 */
function upApply(){
  openUpdate("doing");
  var msgs=[];
  function after(){
    mask.classList.remove("on");
    panelRefresh();
    setTimeout(function(){toast(msgs.join(" ／ ")||"没有可更新的内容");},300);
  }
  function doScript(){
    if(!(REMOTE.want.script && REMOTE.script)){ after(); return; }
    HOOK.applyScript(REMOTE.script, function(ok,msg){
      msgs.push((ok?"✓ ":"✗ ")+msg); after();
    });
  }
  function doPreset(){
    /* v1.6：预设没有变动就干脆不写。
       v2.4：但要把版本号补上 —— 不然「内容已经是新版、只是版本号没记」的情况
       会一直被当成「有新版」反复提醒（点了更新也永远消不掉）。 */
    if(!(REMOTE.want.preset && REMOTE.preset)){ doScript(); return; }
    if(REMOTE.pNoChg){
      var pv=(REMOTE.pv||"").trim();
      if(pv && HOOK.stampVer){
        HOOK.stampVer(pv, function(ok,msg){
          msgs.push((ok?"✓ ":"✗ ")+(ok?("预设内容已经是 "+pv+"（"+msg+"）"):msg));
          doScript();
        });
        return;
      }
      msgs.push("·  预设没有变动，已跳过（你现在的就是这版）"); doScript(); return;
    }
    HOOK.apply(REMOTE.preset, function(ok,msg,items){
      if(items && items.length) NEWITEMS=items;   /* v2.0：拿写入的返回值，别再重读 */
      msgs.push((ok?"✓ ":"✗ ")+msg); doScript();
    });
  }
  doPreset();
}
/* v2.0：更新完刷新面板。
   ① 优先用写入返回的新条目 —— 官方文档说 updatePresetWith 的返回值就是「更新后的预设」，
      比写完之后再调 getPreset 重读可靠。以前就是靠重读，结果面板一直显示旧内容，
      而酒馆自己的界面是新的：两边读的不是同一份东西。
   ② 拿不到返回值才退回重读：重读后条目数还在变，说明写入还没同步到读取那一侧，
      延迟再试几轮（累计约 2.5 秒），等它稳下来再画。
   ③ 出错要说出来 —— 以前 catch 里是空的，界面不动也不吭声，
      根本看不出是刷新崩了还是压根没更新。 */
function panelRefresh(){
  var paint=function(){
    try{ gSync();renderList();updFoot(); }
    catch(e){ try{ console&&console.log&&console.log("[orb] 面板刷新出错",e); }catch(_){}
              try{ toast("面板刷新出错："+e); }catch(_){} }
  };
  if(NEWITEMS && NEWITEMS.length){ ITEMS=NEWITEMS; NEWITEMS=null; paint(); return; }
  var delays=[0,300,700,1500], k=0, last=-1;
  (function step(){
    try{ loadItems(); }
    catch(e){ try{ console&&console.log&&console.log("[orb] 重读预设出错",e); }catch(_){} }
    if(ITEMS.length!==last && k<delays.length-1){ last=ITEMS.length; k++; setTimeout(step,delays[k]); return; }
    paint();
  })();
}
Q("btnUp").onclick=function(){openUpdate("check");};

/* ========================================================== 头像 / 头图
   只用作者自带的图（不给上传入口）。
   每张底图配一组「构图参数」[缩放, 水平位移%, 垂直位移%]，
   用 contain + scale + translate 实现 —— 所以任何尺寸都不用重裁。
   界面上可以直接拖图 / 滚轮缩放微调，参数存 localStorage。 */
/* b=悬浮球/方形  f=面板头像  h=面板头图
   （这组数值是作者在酒馆里一张张拖出来的定稿，改这里＝改全体默认值） */
var AVLIST = [
  {k:"g1",  l:"格里菲斯", src:"data:image/jpeg;base64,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",  b:[1.4,-0.8,3.6],   f:[1.76,-5.1,5.3],  h:[4.43,-0.3,49.8]},
  {k:"w1",  l:"白鹰",     src:"data:image/jpeg;base64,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",  b:[1.67,0.0,55.0],                      h:[1.54,-1.2,12.5]},
  {k:"d23", l:"哥特",     src:"data:image/jpeg;base64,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", b:[2.06,10.3,63.8],                     h:[2.07,2.9,43.1]},
  {k:"ng1", l:"格·特写",  src:"data:image/jpeg;base64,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", b:[1.21,0.0,29.0],                      h:[1.21,0.0,8.0]},
  {k:"ng2", l:"格·白鹰",  src:"data:image/jpeg;base64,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", b:[1.94,0.0,68.1],                      h:[1.95,0.0,47.3]},
  {k:"ng3", l:"格·光鹰",  src:"data:image/jpeg;base64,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", b:[1.94,9.7,58.3],                      h:[1.95,2.7,37.5]},
  {k:"nl1", l:"利·特写",  src:"data:image/jpeg;base64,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", b:[1.25,0.8,0.4],                       h:[1.26,1.4,6.5]},
  {k:"nl2", l:"利·兵团",  src:"data:image/jpeg;base64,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", b:[2.06,-2.8,20.6],                     h:[2.07,2.3,43.1]},
  {k:"nl3", l:"利·握刀",  src:"data:image/jpeg;base64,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", b:[2.19,-48.1,72.2],                    h:[2.2,-13.5,51.5]},
  {k:"s17", l:"Q·香软",   src:"data:image/jpeg;base64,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", b:[1.17,9.3,26.8],  f:[2.01,-0.1,19.2], h:[1.17,2.6,5.9]},
  {k:"m26", l:"Q·兜帽",   src:"data:image/jpeg;base64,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", b:[1.59,38.2,33.4],                     h:[1.6,10.7,12.5]}
];
var AVMAP = {}; AVLIST.forEach(function(x){ AVMAP[x.k]=x; });
var AVSET = { orb:"g1", face:"g1", hero:"w1", sq:{}, fc:{}, hz:{} };
var AVDEF = {}; AVLIST.forEach(function(x){
  AVDEF[x.k]={ b:x.b, f:x.f || x.b, h:x.h };   /* f 没单独调过就跟球用同一套 */
});

/* orb→sq  face→fc  hero→hz：三组参数各自独立，互不干扰 */
function avGroup(g){ return (g==="hero") ? "hz" : (g==="face" ? "fc" : "sq"); }
function avGet(g,k){
  var pool = AVSET[avGroup(g)];
  if(!pool[k]){
    var d = AVDEF[k] || {b:[1,0,0], f:[1,0,0], h:[1,0,0]};
    pool[k] = (g==="hero" ? d.h : (g==="face" ? d.f : d.b)).slice();
  }
  return pool[k];
}
function avCss(p){
  return "translate(-50%,-50%) translate("+p[1]+"%,"+p[2]+"%) scale("+p[0]+")";
}
function avPaint(el, g, k){
  if(!el || !el.style) return;
  var d = AVMAP[k]; if(!d) return;
  el.src = d.src;
  el.style.transform = avCss(avGet(g,k));
}
function applyAvatar(){
  /* 组名必须与弹窗里用的 orb/face/hero 一致，否则读错参数池（face 会读到球的 sq） */
  avPaint(Q("orbImg"),  "orb",  AVSET.orb);
  avPaint(Q("faceImg"), "face", AVSET.face);
  avPaint(Q("heroImg"), "hero", AVSET.hero);
}
function saveAvatar(){
  try{ localStorage.setItem("sk_avatar", JSON.stringify(AVSET)); }catch(e){}
}
function avatarInit(){
  try{
    var v = JSON.parse(localStorage.getItem("sk_avatar")||"null");
    if(v && typeof v==="object"){
      if(AVMAP[v.orb])  AVSET.orb  = v.orb;
      if(AVMAP[v.face]) AVSET.face = v.face;
      if(AVMAP[v.hero]) AVSET.hero = v.hero;
      if(v.sq && typeof v.sq==="object") AVSET.sq = v.sq;
      if(v.hz && typeof v.hz==="object") AVSET.hz = v.hz;
      if(v.fc && typeof v.fc==="object") AVSET.fc = v.fc;
      else if(v.sq && typeof v.sq==="object") AVSET.fc = JSON.parse(JSON.stringify(v.sq));
      /* ↑ 旧存档里面板头像与球共用 sq，升级时先继承，之后各调各的 */
    }
  }catch(e){}
  /* 兜底：选项改过之后旧存档可能指向已删的图 */
  if(!AVMAP[AVSET.orb])  AVSET.orb  = "g1";
  if(!AVMAP[AVSET.face]) AVSET.face = "g1";
  if(!AVMAP[AVSET.hero]) AVSET.hero = "w1";
  applyAvatar();
}

var AVNAME = { orb:"悬浮球头像", face:"面板头像", hero:"面板头图" };
var AVSUB  = { orb:"右下角那个小球", face:"标题栏左边那张", hero:"顶部那条" };

function avRowHtml(g, cur){
  var h = '<div class="avrow" data-g="'+g+'">';
  AVLIST.forEach(function(it){
    h += '<button class="avc'+(cur===it.k?' on':'')+'" data-k="'+it.k+'" title="'+esc(it.l)+'">'
       + '<img src="'+it.src+'" alt=""><i>'+esc(it.l)+'</i>'
       + (cur===it.k ? '<b class="ck">&#10003;</b>' : '')
       + '</button>';
  });
  return h + '</div>';
}
/* 每组一段：磁贴行 + 独立的裁剪预览框（id 带 组名，三组互不覆盖） */
function avSectionHtml(g){
  var cls = (g==="hero") ? "hz" : "sq";
  return '<div class="avsec"><div class="avhd">'
    + '<span class="at">'+esc(AVNAME[g])+'</span><span>'+esc(AVSUB[g])+'</span>'
    + '<button class="avrs" data-g="'+g+'" title="把这组的构图恢复成默认">还原</button></div>'
    + avRowHtml(g, AVSET[g])
    + '<div class="avclip">'
    +   '<div class="avframe '+cls+'" id="avClip_'+g+'"><img id="avImg_'+g+'" alt=""></div>'
    +   '<div class="avzr">'
    +     '<button class="avzb" data-z="-" data-g="'+g+'" title="缩小">－</button>'
    +     '<input type="range" class="avzoom" id="avZoom_'+g+'" min="40" max="800" step="1">'
    +     '<button class="avzb" data-z="+" data-g="'+g+'" title="放大">＋</button>'
    +     '<b id="avZv_'+g+'">1.00×</b>'
    +   '</div>'
    + '</div></div>';
}
/* 绑定某一组的裁剪框：按住拖 = 改位置，滚轮 = 改缩放 */
function avBindOne(g){
  var frame = Q("avClip_"+g), img = Q("avImg_"+g);
  if(!frame || !img) return;
  var k = AVSET[g], p = avGet(g,k), d = AVMAP[k] || AVMAP.g1;
  var slider = Q("avZoom_"+g), zlab = Q("avZv_"+g);
  function paint(){
    img.src = d.src;
    img.style.transform = avCss(p);
  }
  function setZ(z){
    p[0] = Math.max(0.4, Math.min(8, Math.round(z*100)/100));
    paint(); showZ(); saveAvatar(); applyAvatar();
  }
  function showZ(){
    var v = Math.round(p[0]*100)/100;
    if(zlab) zlab.textContent = v.toFixed(2)+"×";
    if(slider) slider.value = Math.round(p[0]*100);
  }
  paint(); showZ();
  if(slider) slider.oninput = function(){
    p[0] = Math.max(0.4, Math.min(8, (+slider.value)/100));
    paint(); showZ(); applyAvatar();   /* 拖动时小球/面板上那张也实时跟着变 */
  };
  if(slider) slider.onchange = function(){ saveAvatar(); };

  /* 拖动位置 + 双指捏合缩放（手机没有滚轮，靠这两个） */
  var sx=0, sy=0, ox=0, oy=0, on=false;
  var pts={}, pinch=null;
  function dist(){
    var ks=Object.keys(pts); if(ks.length<2) return 0;
    var a=pts[ks[0]], b=pts[ks[1]];
    return Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y));
  }
  frame.addEventListener("pointerdown", function(e){
    pts[e.pointerId]={x:e.clientX,y:e.clientY};
    var ks=Object.keys(pts);
    if(ks.length>=2){                 /* 第二根手指落下 → 进入捏合，停止拖动 */
      on=false;
      pinch={d:dist()||1, z:p[0]};
      return;
    }
    var r = frame.getBoundingClientRect();
    if(!r.width) return;
    sx=e.clientX; sy=e.clientY; ox=p[1]; oy=p[2]; on=true;
    try{ frame.setPointerCapture(e.pointerId); }catch(_){}
    e.preventDefault();
  });
  frame.addEventListener("pointermove", function(e){
    if(pts[e.pointerId]) pts[e.pointerId]={x:e.clientX,y:e.clientY};
    if(pinch){
      var d0=dist();
      if(d0>0 && pinch.d>0){
        p[0]=Math.max(0.4, Math.min(8, Math.round(pinch.z*(d0/pinch.d)*100)/100));
        paint(); showZ(); applyAvatar();
      }
      e.preventDefault();
      return;
    }
    if(!on) return;
    var r = frame.getBoundingClientRect();
    if(!r.width) return;
    p[1] = Math.round((ox + (e.clientX-sx)/r.width*100)*10)/10;
    p[2] = Math.round((oy + (e.clientY-sy)/r.height*100)*10)/10;
    paint();
  });
  function up(e){
    delete pts[e.pointerId];
    if(Object.keys(pts).length<2) pinch=null;
    try{ frame.releasePointerCapture(e.pointerId); }catch(_){}
    if(on){ on=false; saveAvatar(); applyAvatar(); }
    else if(pinch===null){ saveAvatar(); applyAvatar(); }
  }
  frame.addEventListener("pointerup", up);
  frame.addEventListener("pointercancel", up);
  frame.addEventListener("wheel", function(e){
    e.preventDefault();
    setZ(p[0] * (e.deltaY < 0 ? 1.08 : 0.925));
  }, {passive:false});
}
/* 把当前三组的自定义参数导出成 JSON（调好后发给作者即可固化成默认值） */
function copyAvParams(){
  var txt = JSON.stringify({sq:AVSET.sq, fc:AVSET.fc, hz:AVSET.hz}, null, 1);
  function fallback(){
    dlg.innerHTML = '<h3>头像构图参数</h3>'
      + '<p style="font-size:12px;color:var(--ink2);margin-bottom:6px">全选复制下面这段，发给作者（或自己留着）：</p>'
      + '<textarea class="avjson" readonly>'+esc(txt)+'</textarea>'
      + '<div class="bt"><button id="avBack">返回</button></div>';
    var ta = dlg.querySelector(".avjson");
    if(ta){ ta.focus(); ta.select(); }
    Q("avBack").onclick = function(){ openAvatar(); };
  }
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ toast("参数已复制，发给作者即可固化成默认值"); }, fallback);
    } else fallback();
  }catch(e){ fallback(); }
}
function openAvatar(){
  dlg.innerHTML = '<h3>'+icon('avatar')+'头像 / 头图</h3>'
    + claimHtml()
    + avSectionHtml('orb')
    + avSectionHtml('face')
    + avSectionHtml('hero')
    + '<p class="avhint">每一组下面的预览框都可以<b>按住拖动</b>调位置、<b>滚轮</b>缩放；调完点「复制参数」发给我，就能固化成默认值。</p>'
    + '<div class="bt"><button id="avCopy">复制参数</button><button class="go" id="avOk">好了</button></div>';
  dlg.querySelectorAll(".avc").forEach(function(el){
    el.onclick = function(){
      var gg = el.parentNode.getAttribute("data-g");
      AVSET[gg] = el.getAttribute("data-k");
      saveAvatar(); applyAvatar(); openAvatar();
    };
  });
  dlg.querySelectorAll(".avrs").forEach(function(el){
    el.onclick = function(){
      var gg = el.getAttribute("data-g");
      delete AVSET[avGroup(gg)][AVSET[gg]];
      saveAvatar(); applyAvatar(); openAvatar();
    };
  });
  dlg.querySelectorAll(".avzb").forEach(function(el){
    el.onclick = function(){
      var gg = el.getAttribute("data-g"), z = el.getAttribute("data-z");
      var pp = avGet(gg, AVSET[gg]);
      pp[0] = Math.max(0.4, Math.min(8, Math.round(pp[0]*(z==="+"?1.08:0.925)*100)/100));
      saveAvatar(); applyAvatar(); openAvatar();
    };
  });
  Q("avCopy").onclick = copyAvParams;
  Q("avOk").onclick = function(){ mask.classList.remove("on"); };
  avBindOne("orb"); avBindOne("face"); avBindOne("hero");
  mask.classList.add("on");
}
Q("btnAvatar").onclick = function(){ openAvatar(); };

mask.onclick=function(e){if(e.target===mask)mask.classList.remove("on");};

/* 位置复位：面板／球都会被记住，想回到默认就用这两个 */
function panelReset(){
  try{ localStorage.removeItem("sk_panel_pos"); }catch(e){}
  panelNear();
  toast("面板已放回屏幕正中");
}
function orbReset(){
  try{ localStorage.removeItem("sk_orb_pos"); localStorage.removeItem("sk_orb_edge"); }catch(e){}
  var o=Q("orb");
  if(o){ o.style.left=""; o.style.top=""; o.style.right=""; o.style.bottom="";
    o.classList.remove("edge"); o.removeAttribute("data-e"); }
  toast("悬浮球已回到右下角");
}

/* ========================================================== 关于 / 首次引导 */
/* 「关于」里的版本状态：说清楚「你比仓库新 / 一样 / 仓库有新版 / 还没查过」 */
function verStateHtml(){
  var lv=presetVer()||PRESET.version, rm=REMOTE.remote||{}, ah=REMOTE.ahead||{};
  function line(nm, local, remote, ahead){
    var t;
    if(!remote) t='<span style="color:var(--ink3)">还没查过仓库</span>';
    else if(ahead) t='你是 <b>'+esc(local)+'</b>，仓库还是 <b>'+esc(remote)+'</b>'
      +'　·　<b style="color:var(--green)">你比仓库新</b>，不会弹更新';
    else if(vcmp(remote,local)===0) t='两边都是 <b>'+esc(local)+'</b>　·　已是最新';
    else t='你 <b>'+esc(local)+'</b>　→　仓库 <b>'+esc(remote)+'</b>';
    return '<div style="font-size:11.5px;color:var(--ink2);line-height:1.75">'+nm+'：'+t+'</div>';
  }
  return '<div class="aside"><div class="as-hd">版本状态</div>'
    +line('预设', lv, rm.preset||"", ah.preset)
    +line('脚本', ORB_VER, rm.script||"", ah.script)
    +'</div>';
}

function openAbout(done){
  dlg.innerHTML='<h3>'+icon('about')+'斯德哥尔摩 · 状态球</h3>'
    +claimHtml()
    +'<p style="margin-bottom:8px">这个悬浮球做什么：</p>'
    +'<div class="log">'
      +'<div>点右下角的<b>球</b>开合面板</div>'
      +'<div><b>此刻</b>：读最新楼层的 &lt;state&gt;，显示不可逆 / 本轮关系 / 在场 / 好感 / 摘要</div>'
      +'<div><b>条目</b>：预设全部条目，一条一行。偏<span style="color:var(--red)">红</span>的＝默认开启</div>'
      +'<div>'+icon('drag','sm k')+'行首按住可<b>拖动排序</b>；'+icon('edit','sm k')+'编辑名称与内容</div>'
      +'<div>怕误触就点 '+icon('lock','sm k')+'<b>锁定</b>，锁后不能拖动也不能改开关</div>'
      +'<div>'+icon('down','sm k')+'从你的 GitHub 仓库拉新版预设</div>'
    +'</div>'
    +'<p style="font-size:11.5px;color:var(--ink3);margin-bottom:12px">'
    +'本脚本<b>不注入正文、不保存长期记忆</b>，只读取与显示。长期记忆请交给记忆插件。</p>'
    +verStateHtml()
    +'<div class="aside"><div class="as-hd">新版本提醒</div>'
    +'<div class="aset"><span style="flex:1">启动时自动检查，有新版就弹窗问我</span>'
    +'<span class="tg'+(updAutoOn()?' on':'')+'" id="abAutoUpd"></span></div></div>'
    +'<div class="aside"><div class="as-hd">作者的话</div>'
    +'<div class="bt"><button id="abNotice" class="gy">'+icon('horn','sm')+'作者公告</button></div></div>'
    +'<div class="aside"><div class="as-hd">位置记不住想要的那次？</div>'
    +'<div class="bt"><button id="abPanel">面板回到正中</button>'
    +'<button id="abOrb">球回到右下角</button></div></div>'
    +'<div class="bt"><button id="abAgain">重看首次引导</button>'
    +'<button class="go" id="abOk">知道了</button></div>';
  Q("abOk").onclick=function(){
    mask.classList.remove("on");
    if(typeof done==="function") done();
  };
  var abAU=Q("abAutoUpd");
  if(abAU) abAU.onclick=function(){
    var v=!updAutoOn();
    updAutoSet(v);
    abAU.classList.toggle("on", v);
    toast(v?"启动自动检查更新：开":"启动自动检查更新：关");
  };
  var abNt=Q("abNotice");
  if(abNt) abNt.onclick=function(){ noticeOpenManual(); };
  Q("abPanel").onclick=function(){ mask.classList.remove("on"); panelReset(); };
  Q("abOrb").onclick=function(){ mask.classList.remove("on"); orbReset(); };
  Q("abAgain").onclick=function(){
    try{localStorage.removeItem("sk_orb_seen");}catch(e){}
    mask.classList.remove("on");
    openAbout(openPanel);
  };
  mask.classList.add("on");
}
Q("btnAbout").onclick=function(){openAbout();};

/* ========================================================== 作者公告（远程）
   内容存在仓库根目录的 notice.json —— 改公告不用发新版脚本，改完所有人下次
   打开酒馆就能看到。拉不到这个文件就完全不弹（不内置兜底，免得拿过期信息打扰人）。
   ⚠ v2.5 起：公告「每次打开酒馆都弹」，只有点了底部那行小字「我已知晓，不再显示」
     才记下 id 不再打扰。点红色「知道了」或点空白处＝只关这一次，下次开还会弹
     （太多人更新完手快一划就过去了，压根没看）。
     作者改了内容发布台会换一个新 id → 记录的 id 对不上，所有人又会重新看到。 */
var NOTICE={data:null,shownId:null,waiting:false,from:"remote"};
/* 内置兜底公告：构建时从 notice.json 烤进脚本（见 build_orb.py 的 __NOTICE_BUILTIN__）。
   远程一条都拿不到时弹它 —— v2.7 起「拉不到就闭嘴」改成了「拉不到还有内置的」。
   原型里这一恒为 null，只有构建产物才有内容。 */
var NOTICE_BUILTIN={"id": "20261019a", "title": "作者公告", "body": "由于作者没有模型，不好测试。", "qun": {"label": "新建了测试群 · QQ", "num": "458220931", "url": "https://qm.qq.com/q/u8ik4W3MJi", "joinText": "加群"}, "points": ["过个两天应该会更新**测试预设**", "到时候会艾特全体，确认可以之后会发帖", "此外，也欢迎在这个群里反馈、提出你关于预设的意见", "在群里单纯吹水、聊天、聊骚、问问题也没问题，欢迎欢迎"], "updated": "2026-10-19"};
/* 本地缓存：拿到过一次远程公告就存起来，下次开酒馆直接弹它，一个请求都不发。
   作者换了公告 id（发布台里改的）→ 索引 update.json 里的 id 对不上 → 才重新拉一次。 */
function noticeCacheGet(){ try{ return JSON.parse(localStorage.getItem("sk_orb_notice_cache")||"null"); }catch(e){ return null; } }
function noticeCacheSet(n){ try{ localStorage.setItem("sk_orb_notice_cache", JSON.stringify(n)); }catch(e){} }
function noticeOk(n){ return !!(n && n.id); }
/* 只记「明确说不想再看」的人。老 key（sk_orb_notice_id）是「看过就算」的旧语义，
   一律作废 → 以前看过的人这次也会重新弹一遍。 */
function noticeMuted(id){
  try{
    if(localStorage.getItem("sk_orb_notice_id")!==null) localStorage.removeItem("sk_orb_notice_id");
    return String(localStorage.getItem("sk_orb_notice_mute")||"")===String(id||"");
  }catch(e){ return false; }
}
function noticeMute(id){ try{ localStorage.setItem("sk_orb_notice_mute", String(id||"")); }catch(e){} }
function copyText(t, done){
  function fallback(s){
    try{
      var ta=document.createElement("textarea");
      ta.value=s; ta.style.position="fixed"; ta.style.top="-100px"; ta.style.opacity="0";
      document.body.appendChild(ta); ta.select();
      var r=document.execCommand("copy");
      document.body.removeChild(ta);
      return !!r;
    }catch(e){ return false; }
  }
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(function(){ done(true); },
                                            function(){ done(fallback(t)); });
      return;
    }
  }catch(e){}
  done(fallback(t));
}
function noticeFetch(cb){
  var b=(REMOTE.base||"").trim();
  if(!b || isLegacyPresetUrl(b)){ cb(null); return; }
  /* ⚠ 必须用 fetchJson，不能用 fetchManifest：
     fetchManifest 是给 update.json 写的，内部要求 JSON 里有 preset 或 script 键，
     没有就判失败 —— 拿它拉 notice.json 会 100% 被拒，公告永远拉不到（v2.4 修）。 */
  var f=HOOK.fetchJson || HOOK.fetchManifest;
  try{
    f(joinUrl(b,"notice.json"), function(ok,j){
      cb((ok && j && j.id) ? j : null);      /* 没有 id 就当没这回事，不做半成品渲染 */
    });
  }catch(e){ cb(null); }
}
/* 拿到一份公告：存起来 + 该弹就弹。cache=false 的（内置那份）不写缓存，
   免得把兜底内容顶掉以后再也拉不到远程的。 */
function noticeTake(n,cache,from){
  if(!noticeOk(n)) return false;
  NOTICE.data=n; NOTICE.from=from||"remote";
  if(cache!==false) noticeCacheSet(n);
  noticeWant(n);
  return true;
}
/* 弹不弹：点过「不再显示」的人不弹；同一个 id 不重复弹。
   ⚠ 去重必须按 id，不能按「弹过就完了」：否则先弹了缓存里的旧公告，
      作者换 id 后的新公告就被挡住永远出不来（v2.7 修）。 */
function noticeWant(n){
  if(NOTICE.shownId===n.id) return;
  try{ if(noticeMuted(n.id)) return; }catch(e){}
  if(mask && mask.classList.contains("on")){ noticeWait(n); return; }   /* 有弹窗占着 → 排队等 */
  NOTICE.shownId=n.id; openNotice(n);
}
/* v2.7：以前被弹窗挡住是「退避 30 秒 ×3，然后彻底放弃」，更新窗挂着不点就再也看不到公告。
   现在改成盯着弹窗，它一关就弹（最多等 10 分钟）。 */
function noticeWait(n){
  if(NOTICE.waiting) return;
  NOTICE.waiting=true;
  var t0=Date.now();
  var iv=setInterval(function(){
    if(mask && mask.classList.contains("on")){
      if(Date.now()-t0>600000){ clearInterval(iv); NOTICE.waiting=false; }
      return;
    }
    clearInterval(iv); NOTICE.waiting=false; noticeWant(n);
  },1000);
}
/* 远程一条都没有 → 用脚本内置那份兜底 */
function noticeFallback(){
  if(NOTICE.shownId) return;
  if(noticeOk(NOTICE_BUILTIN)) noticeTake(NOTICE_BUILTIN,false,"builtin");
}
function noticeInit(){
  /* ① 本地缓存里有 → 直接弹，一个请求都不发
     ② 没缓存 → 拉 notice.json，失败重试 3 次（0 / 4 / 10 秒）
     ③ 还是没有 → 弹脚本内置的兜底公告
     v2.7 以前是「拉不到就闭嘴」，手机网络抖一下这次打开就没公告了。 */
  NOTICE.shownId=null;      /* 新的一次启动：允许弹（同一次启动内同一个 id 只弹一次） */
  try{
    var c=noticeCacheGet();
    if(noticeOk(c) && noticeTake(c)) return;
    if(!updAutoOn()){ noticeFallback(); return; }   /* 关掉启动自动检查＝不想让脚本联网 */
  }catch(e){}
  noticeTry(0);
}
function noticeTry(i){
  noticeFetch(function(n){
    if(noticeOk(n) && noticeTake(n)) return;
    /* 第一次就没拉到：别让用户干等着，先把内置的弹出来。
       后面远程补到时 id 一样 → 只更新缓存，不会再弹一遍；
       id 不一样说明作者换了公告 → 那才值得再弹一次。 */
    if(i===0) noticeFallback();
    if(i>=2){ noticeFallback(); return; }   /* 试满了：确保兜底那份已经弹出来 */
    setTimeout(function(){ noticeTry(i+1); }, [0,1500,5000][i]);
  });
}
/* update.json 里也内嵌了一份公告（发布时同步进去的）。拿到索引时顺手对一下 id：
   跟手里这份不一样 ＝ 作者改了公告 → 重新拉一份并弹出来。 */
function noticeFromManifest(){
  try{
    var m=(REMOTE.mf&&REMOTE.mf.notice)?REMOTE.mf.notice:null;
    if(!noticeOk(m)) return;
    var have=NOTICE.data;
    if(have && have.id===m.id) return;                 /* 一样，不用动 */
    if(m && (!have || have.id!==m.id)){
      if(!updAutoOn()){ noticeTake(m); return; }
      noticeFetch(function(n){ if(noticeOk(n)) noticeTake(n); else noticeTake(m); });
    }
  }catch(e){}
}
function noticeOpenManual(){
  /* 「关于」里点进来的：手上有就直接开，没有就现拉一次，再没有就内置的 */
  if(noticeOk(NOTICE.data)){ NOTICE.shownId=null; openNotice(NOTICE.data); return; }
  noticeFetch(function(n){
    if(noticeOk(n)){ NOTICE.shownId=null; openNotice(n); return; }
    if(noticeOk(NOTICE_BUILTIN)){ NOTICE.shownId=null; openNotice(NOTICE_BUILTIN); return; }
    toast("没拿到公告：检查仓库地址或网络");
  });
}
/* 要点里的 **文字** 会加粗（先 esc 再转，不会放出 HTML） */
function mdB(s){ return String(s==null?"":s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>"); }
function openNotice(n){
  n = n || NOTICE.data;
  if(!n){ toast("还没拿到公告"); return; }
  var q=n.qun||{}, pts=(Array.isArray(n.points)?n.points:[]), num=String(q.num||"");
  /* v2.8 三段式：① 头＝标题 + 正文 + 群号（钉在顶上，永远不滚走）
                ② 中＝要点列表（内容长了就自己在中间滚）
                ③ 底＝知道了 + 不再显示 + 说明（钉在底下）
     手机浏览器上公告一撑满整屏，以前群号跟着顶部一起被裁 ——
     反馈的人连群号都看不到，这才是真问题。 */
  var hd='<div class="nt-hd"><h3>'+icon('horn')+esc(n.title||"作者公告")+'</h3>';
  if(n.body) hd+='<p>'+esc(n.body)+'</p>';
  if(num){
    hd+='<div class="qun"><div class="q-lb">'+esc(q.label||"群号")+'</div>'
      +'<div class="q-row"><b class="q-num">'+esc(num)+'</b><div class="q-btns">'
      +'<button id="ntCopy">'+icon('copy','sm')+'<span id="ntCopyTx">复制</span></button>'
      +(q.url?('<button id="ntJoin">'+icon('plus','sm')+esc(q.joinText||"加群")+'</button>'):'')
      +'</div></div></div>';
  }
  hd+='</div>';
  var bd='';
  if(pts.length){
    bd+='<ul class="nts">';
    for(var i=0;i<pts.length;i++) bd+='<li>'+mdB(esc(pts[i]))+'</li>';
    bd+='</ul>';
  }
  var ft='<div class="bt"><button class="go" id="ntOk">知道了</button></div>'
    +'<div class="nt-mute" id="ntMute">我已知晓，不再显示</div>'
    +'<p style="font-size:10.5px;color:var(--ink3);margin:8px 0 0;line-height:1.6">'
    +'这条公告每次打开酒馆都会再弹一次；不想再看到，就点上面那行小字。'
    +(NOTICE.from==="builtin"?'<br>本次没能连上仓库，显示的是脚本内置的那份公告，可能不是最新的。':'')
    +'</p>';
  dlg.classList.add("nt");
  dlg.innerHTML=hd+(bd?'<div class="nt-bd">'+bd+'</div>':'')+'<div class="nt-ft">'+ft+'</div>';
  /* 红色「知道了」＝只关这一次，下次开还弹（防止手快的人一划就过） */
  Q("ntOk").onclick=function(){ mask.classList.remove("on"); };
  /* 只有这行小字才真的不再弹 */
  var mb=Q("ntMute");
  if(mb) mb.onclick=function(){ noticeMute(n.id); mask.classList.remove("on"); toast("好，这条公告以后不再弹了"); };
  var cb=Q("ntCopy");
  if(cb) cb.onclick=function(){
    var btn=this, tx=Q("ntCopyTx");
    copyText(num, function(ok){
      if(ok){
        btn.classList.add("ok"); if(tx) tx.textContent="已复制";
        setTimeout(function(){ btn.classList.remove("ok"); if(tx) tx.textContent="复制"; },1400);
      } else toast("复制失败，请长按群号手动复制");
    });
  };
  var jb=Q("ntJoin");
  if(jb) jb.onclick=function(){
    /* 脚本跑在小 iframe 里，开链接要用主窗口的 open；不行就造个 a 标签点一下 */
    var W=vpWin();
    try{ if(W && W.open){ W.open(q.url,"_blank","noopener"); return; } }catch(e){}
    try{
      var a=document.createElement("a");
      a.href=q.url; a.target="_blank"; a.rel="noopener";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }catch(e){ toast("打不开链接，请先复制群号 "+num); }
  };
  mask.classList.add("on");
}

/* 首次：先弹说明 → 关掉后面板才展开（不再先亮面板再补弹窗） */
function openPanel(){
  if(SAMPLE && !SAMPLE._done){SAMPLE._done=true;apply(SAMPLE);}
  /* 先展开再定位：display:none 时量不到真实宽高 */
  panel.classList.add("open");
  panelNear();
}
/* 首次引导：讲三件事 → 点「开始」开面板
   （v1.6：原来这里要你选手机版 / 电脑版，现在只有一套样式，不用选了） */
function openWelcome(done){
  dlg.innerHTML='<h3>'+icon('about')+'斯德哥尔摩 · 状态球</h3>'
    +claimHtml()
    +'<p style="margin-bottom:8px">三件事：</p>'
    +'<div class="log">'
      +'<div>点右下角的<b>球</b>开合面板；<b>此刻</b>读最新楼层的状态，<b>条目</b>是预设全部条目</div>'
      +'<div>条目已经按用途<b>分好组</b>，点组名展开 / 收起；改完点底部<b>写入预设</b>才真的存进酒馆</div>'
      +'<div>怕误触就点 '+icon('lock','sm k')+'<b>锁定</b>；'+icon('down','sm k')+'可以从仓库拉新版预设</div>'
    +'</div>'
    +'<p style="font-size:11.5px;color:var(--ink3);margin:10px 0 8px">'
    +'手机和电脑是同一套样子：面板宽度会自己收窄，不用担心放不下。</p>'
    +'<div class="bt">'
      +'<button class="go" id="wlGo">开始</button>'
    +'</div>';
  Q("wlGo").onclick=function(){
    try{localStorage.setItem("sk_orb_ui","d");}catch(e){}
    mask.classList.remove("on");
    if(typeof done==="function") done();
  };
  mask.classList.add("on");
}
function firstRun(){
  var seen=false;
  try{seen=localStorage.getItem("sk_orb_seen")==="1";}catch(e){}
  if(seen) return false;
  try{localStorage.setItem("sk_orb_seen","1");}catch(e){}
  openWelcome(openPanel);
  return true;
}

/* ========================================================== 采集 / 写入 */
Q("btnRefresh").onclick=function(){
  var b=this;b.disabled=true;b.classList.add("spin");
  HOOK.collect(function(d,err){
    b.disabled=false;b.classList.remove("spin");
    if(err){toast(err);return;}
    SAMPLE=d;apply(d);lastTurn=d.turn;
    toast(d.stale?("R"+d.turn+"（来自更早楼层）"):("已更新到 R"+d.turn));
  });
};

/* ---- 自动采集：AI 每出一轮就自动刷新（底部「自动」可关） ----
   做法：注册酒馆事件（新楼层/刷楼层/改楼层/换聊天）→ 触发；
   事件不可用时退化为轮询 lastMessageId。 */
var AUTO=true, autoBusy=false, autoTimer=0, lastTurn=-1, autoSrc="";
try{ AUTO = localStorage.getItem("sk_orb_auto")!=="0"; }catch(e){}
function paintAuto(){
  var el=Q("btnAuto"); if(!el) return;
  el.classList.toggle("on", AUTO);
  el.title = AUTO ? ("自动采集：开"+(autoSrc?"（"+autoSrc+"）":"")+" · 每轮自动刷新")
                  : "自动采集：关 · 只能手动点「采集」";
}
function autoTick(force){
  if(!AUTO && !force) return;
  if(autoBusy) return;
  autoBusy=true;
  HOOK.collect(function(d,err){
    autoBusy=false;
    if(err || !d) return;                    /* 静默：没读到 state 不弹错误打扰你 */
    if(!force && d.turn===lastTurn) return;  /* 同一轮不重复刷 */
    lastTurn=d.turn; SAMPLE=d; apply(d);
    if(Q("panel").classList.contains("open"))
      toast(d.stale?("R"+d.turn+"（来自更早楼层）"):("已更新到 R"+d.turn));
  });
}
function autoKick(){ clearTimeout(autoTimer); autoTimer=setTimeout(function(){autoTick(false);},900); }
Q("btnAuto").onclick=function(){
  AUTO=!AUTO;
  try{ localStorage.setItem("sk_orb_auto", AUTO?"1":"0"); }catch(e){}
  paintAuto();
  toast(AUTO?"自动采集：开":"自动采集：关");
  if(AUTO) autoKick();
};
function autoInit(){
  paintAuto();
  if(HOOK.onNewMessage){
    try{ autoSrc = HOOK.onNewMessage(autoKick) || ""; }catch(e){ autoSrc=""; }
  }
  paintAuto();
  if(AUTO) autoKick();
}
Q("btnSave").onclick=function(){
  var b=this;b.disabled=true;
  HOOK.save(function(ok,msg){
    b.disabled=false;toast(msg);
  });
};

function apply(d){
  Q("turn").textContent="R"+d.turn;
  Q("chap").textContent="第 "+d.chapter+" 章";
  Q("time").textContent=d.time;
  Q("scene").textContent=d.scene;
  Q("scene").title=d.scene;
  renderNow(d);
  /* 球右上角原来有个「有不可逆」的小红点，用不上，去掉了（d.irreversible 只在这里显示） */
  Q("footSt").innerHTML=
    "<b>采集自 R"+d.turn+"</b> · "+new Date().toLocaleTimeString("zh-CN",{hour12:false});
}

/* ========================================================== 开关面板 */
var orb=Q("orb"),panel=Q("panel");
orb.onclick=function(){
  if(orb.__justDragged) return;
  if(panel.classList.contains("open")){panel.classList.remove("open");return;}
  if(firstRun()) return;      /* 首次：说明先弹，点「知道了」后面板才展开 */
  openPanel();
};
Q("btnLock").onclick=function(){setLock(!locked);};
FLAVOR=flavorLoad(); flavorPaint();
Q("btnFlv").onclick=function(){
  flavorMarkSeen();                     /* 碰过这个按钮，小红点就永远不再出现 */
  if(FLAVOR){ flavorDo(0); return; }     /* 切回来不弹窗，随手能切 */
  flavorWarn();
};
Q("btnClose").onclick=function(){panel.classList.remove("open");};
var btnTheme=Q("btnTheme");
function paintTheme(){
  btnTheme.innerHTML=icon(host.classList.contains("night")?"moon":"sun","sm");
}
btnTheme.onclick=function(){host.classList.toggle("night");paintTheme();};
pdoc.addEventListener("mousedown",function(e){
  if(!panel.classList.contains("open"))return;
  var t=e.target;
  /* 面板挂在 Shadow DOM 里：从外面看，面板内部的任何点击都会被重定向成宿主节点
     （id = sk-orb-host），所以必须先把这种情况判为「面板内」，否则点一下就关面板 */
  if(t && t.id==="sk-orb-host")return;
  if(panel.contains(t)||orb.contains(t))return;
  if(mask.classList.contains("on"))return;
  panel.classList.remove("open");});

/* 注：演示页顶部的 ghost 按钮只在 orb_v7.html 预览里存在，
   打包进酒馆时那一段会被 build_orb.py 去掉，所以这里不依赖它们。 */

/* 填充按钮图标（全部 SVG） */
Q("btnAvatar").innerHTML=icon("avatar","sm");
Q("btnAbout").innerHTML=icon("about","sm");
Q("btnUp").innerHTML=icon("down","sm");
Q("btnClose").innerHTML=icon("close","sm");
Q("btnAdd").innerHTML=icon("plus","sm")+"新增条目";
Q("btnReset").innerHTML=icon("reset","sm");
Q("btnGrp").innerHTML=icon("merge","sm");
Q("btnGrp").title="分组管理：新建组 / 全部展开折叠";
Q("btnRefresh").innerHTML=icon("refresh","sm")+"采集";
Q("btnSave").innerHTML=icon("save","sm")+"写入预设";
Q("btnUp2").innerHTML=icon("down","sm")+"更新";
Q("btnUp2").title="预设 / 脚本 在线更新";
try{ var rb=localStorage.getItem("sk_orb_repo"); if(rb) REMOTE.base=rb; }catch(e){}
Q("btnUp2").onclick=function(){openUpdate("check");};
paintTheme();

/* 恢复锁定状态 */
try{setLock(localStorage.getItem("sk_orb_lock")==="1");}catch(e){setLock(false);}
hideApplyAll();              /* v3.0：启动就按开关藏球，不等点开面板 */
try{ win.addEventListener("storage",function(e){
  if(e && (e.key===HIDE_ORB_KEY || e.key===HIDE_PM_KEY)) hideApplyAll();
}); }catch(e){}
gLoad();applyUI();          /* v1.3：读分组覆盖表 + 应用手机版/电脑版 */
dragInit();avatarInit();gSync();vpWatch();renderList();updFoot();renderNow(SAMPLE);autoInit();updAutoInit();noticeInit();


  /* 首次启动：读预设条目；读不到就提示 */
  if(!loadItems()){
    try{ var s=Q("sub"); if(s) s.textContent="读不到预设条目（请确认已加载预设）"; }catch(e){}
  }
  renderList(); updFoot(); renderNow(null);

  if(__MISS__.length){
    try{ localStorage.setItem("sk_orb_missing", __MISS__.join(",")); }catch(e){}
    console.warn("[SK-ORB] 面板里缺少这些元素: " + __MISS__.join(","));
  }
})();
