/* Widget partenaires HeavenFox – moteur partagé (admin + lien OBS) */
(function(){
  function rgba(hex, a){ var h=hex.replace('#',''); if(h.length===3) h=h.split('').map(function(c){return c+c;}).join(''); var n=parseInt(h,16); return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'; }
  var TRANS = {
    fade:   { enter:'none', exit:'none' },
    slide:  { enter:'translateX(35%)', exit:'translateX(-35%)' },
    slideup:{ enter:'translateY(45%)', exit:'translateY(-45%)' },
    zoom:   { enter:'scale(.7)', exit:'scale(1.18)' },
    flip:   { enter:'rotateY(-90deg)', exit:'rotateY(90deg)' },
    blur:   { enter:'scale(1.04)', exit:'scale(.96)', blur:true }
  };
  function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  window.buildWidget = function(s, logos, opts){
    opts = opts || {};
    var T = TRANS[s.trans] || TRANS.fade;
    var cardCss = '';
    if (s.card === 'glass') cardCss += 'background:rgba(255,255,255,.10);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.22);';
    if (s.card === 'solid') cardCss += 'background:'+rgba(s.bg, s.bgAlpha)+';';
    if (s.card !== 'none') {
      cardCss += 'border-radius:'+s.radius+'px;';
      if (s.border) cardCss += 'border:2px solid '+s.accent+';';
      if (s.shadow) cardCss += 'box-shadow:0 10px 30px rgba(0,0,0,.35);';
    }
    function fl(white, blur){ var a=[]; if (white || s.mono) a.push('brightness(0) invert(1)'); if (s.glow) a.push('drop-shadow(0 0 8px '+rgba(s.accent,.9)+')'); if (blur) a.push('blur(10px)'); return 'filter:'+(a.length?a.join(' '):'none')+';'; }
    var td = s.transDur;
    var showBar = s.progress && (logos.length > 1 || s.periodic);
    var cfg = { duration:s.duration, transDur:td, periodic: opts.preview ? false : s.periodic, every:s.every, loops:s.loops, showBar:showBar };
    var labelHtml = s.label ? '<div class="lbl">'+esc(s.label)+'</div>' : '';
    var P = s.pad;
    var imgs = logos.map(function(l){
      var k = (l.scale || 100) / 100, st = '';
      if (k !== 1) { var inner = '(100% - '+(2*P)+'px)';
        st = ' style="left:calc('+P+'px + '+inner+' * '+((1-k)/2)+');top:calc('+P+'px + '+inner+' * '+((1-k)/2)+');width:calc('+inner+' * '+k+');height:calc('+inner+' * '+k+')"'; }
      return '<img class="logo'+(l.white?' w':'')+'" alt="'+esc(l.name)+'" src="'+esc(l.src)+'"'+st+'>'; }).join('');

    var css =
      ':root{color-scheme:normal}html,body{margin:0;width:100%;height:100%;background:transparent!important;overflow:hidden}'+
      '*{box-sizing:border-box}'+
      '#w{position:absolute;inset:0;padding:10px;display:flex;flex-direction:'+(s.labelPos==='bottom'?'column-reverse':'column')+';align-items:center;justify-content:center;gap:8px}'+
      '#w.periodic{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease}'+
      '#w.periodic.vis{opacity:1;transform:none}'+
      '.lbl{font:800 '+s.labelSize+'px/1.1 "Segoe UI",system-ui,-apple-system,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:'+s.labelColor+';text-shadow:0 2px 8px rgba(0,0,0,.55);white-space:nowrap}'+
      '.card{position:relative;width:100%;flex:1;min-height:0;overflow:hidden;perspective:900px;'+cardCss+'}'+
      '.logo{position:absolute;left:'+s.pad+'px;top:'+s.pad+'px;width:calc(100% - '+(2*s.pad)+'px);height:calc(100% - '+(2*s.pad)+'px);object-fit:contain;opacity:0;'+
        'transform:'+T.enter+';'+fl(false, T.blur)+
        'transition:opacity '+td+'s ease,transform '+td+'s cubic-bezier(.2,.8,.2,1),filter '+td+'s ease;backface-visibility:hidden;will-change:opacity,transform}'+
      '.logo.on{opacity:1;transform:none;'+fl(false,false)+'}'+
      '.logo.out{opacity:0;transform:'+T.exit+';'+fl(false, T.blur)+'}'+
      '.logo.w{'+fl(true, T.blur)+'}.logo.w.on{'+fl(true,false)+'}.logo.w.out{'+fl(true, T.blur)+'}'+
      '#bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:'+s.accent+';transform-origin:left;transform:scaleX(0);opacity:.9}';

    var js =
      'var C=JSON.parse(document.getElementById("cfg").textContent).run;'+
      'var w=document.getElementById("w"),bar=document.getElementById("bar"),L=[].slice.call(document.querySelectorAll(".logo")),i=-1;'+
      'function bar0(){if(!bar)return;bar.style.transition="none";bar.style.transform="scaleX(0)";void bar.offsetWidth;bar.style.transition="transform "+C.duration+"s linear";bar.style.transform="scaleX(1)";}'+
      'function show(n){var nx=L[n],cur=L[i];if(cur&&cur!==nx){cur.classList.remove("on");cur.classList.add("out");}'+
        'if(cur!==nx){nx.style.transition="none";nx.classList.remove("out","on");void nx.offsetWidth;nx.style.transition="";nx.classList.add("on");}i=n;bar0();}'+
      'if(L.length){'+
        'if(!C.periodic){show(0);if(L.length>1)setInterval(function(){show((i+1)%L.length);},C.duration*1000);}'+
        'else{w.classList.add("periodic");'+
          'var tour=function(){var steps=L.length*C.loops,k=0;i=-1;L.forEach(function(e){e.className="logo";});w.classList.add("vis");show(0);'+
          'var t=setInterval(function(){k++;if(k>=steps){clearInterval(t);w.classList.remove("vis");setTimeout(tour,C.every*60000);return;}show(k%L.length);},C.duration*1000);};'+
          'setTimeout(tour,600);}'+
      '}';

    var stored = { version:1, settings:s, logos:logos, run:cfg };
    var json = JSON.stringify(stored).replace(/</g,'\\u003c');

    return '<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><title>Widget partenaires</title>'+
      '<style>'+css+'</style></head><body>'+
      '<div id="w">'+labelHtml+'<div class="card">'+imgs+(showBar?'<div id="bar"></div>':'')+'</div></div>'+
      '<script id="cfg" type="application/json">'+json+'<'+'/script>'+
      '<script>'+js+'<'+'/script>'+
      '</body></html>';
  };
})();
