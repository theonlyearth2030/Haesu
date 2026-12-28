(function(){
  var SHEET='1y9U-5JL7J4v6vuWjusOi7kAto9geqGZG0vY_scSJaUk';
  function csvURL(gid){return 'https://docs.google.com/spreadsheets/d/'+SHEET+'/gviz/tq?tqx=out:csv&gid='+gid+'&_='+Date.now();}
  function parseCSV(t){var rows=[],row=[],f='',q=false;for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c=='"')q=true;else if(c==','){row.push(f);f='';}else if(c=='\n'){row.push(f);rows.push(row);row=[];f='';}else if(c!='\r')f+=c;}if(f||row.length){row.push(f);rows.push(row);}return rows;}
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  function $(id){return document.getElementById(id);}

  // 공지·후기: 구글시트 → Apps Script(doGet)로 읽기 (예약 탭은 내보내지 않음)
  var API='https://script.google.com/macros/s/AKfycbzZxWB_ahZ2S2en3eMl7sWwclBEoXynAyDJ4HsKKKl7vqTDDP1DXXrOczE-7if2WCYr/exec';
  var notice=$('notice'), list=$('notice-list'), rvList=$('rv-list'), PAGE=5;
  function stars(v){var n=parseInt(v,10);if(!(n>=1&&n<=5))return '';return '<div style="color:#E0A21B;font-size:18px;margin:6px 0 0" aria-label="별점 '+n+'점">'+'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)+'</div>';}
  function card(r){return '<div class="rv" style="background:#F6F7F9;border:1px solid #E3E5EA;border-radius:16px;padding:24px"><strong style="font-size:17px">'+esc(r[0])+'</strong>'+stars(r[1])+'<p style="margin:10px 0 0;font-size:17px;line-height:1.8;white-space:pre-wrap">'+esc(r[2])+'</p></div>';}
  fetch(API).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
    if(notice&&list){
      var ns=(d.notice||[]).filter(function(r){return r[1]&&String(r[1]).trim();}).slice(0,3);
      if(!ns.length){notice.hidden=true;}
      else list.innerHTML=ns.map(function(r){var t=String(r[0]||'').trim();return '<li style="font-size:17px;line-height:1.6">'+(t?'<strong class="nd" style="margin-right:10px">'+esc(t)+'</strong>':'')+esc(String(r[1]).trim())+'</li>';}).join('');
    }
    var rows=d.reviews||[];
    if(rvList&&rows.length){
      var shown=0, more=$('rv-more');
      function render(){shown=Math.min(rows.length,shown+PAGE);rvList.innerHTML=rows.slice(0,shown).map(card).join('');
        if(more){more.hidden=shown>=rows.length;more.textContent='후기 더보기 ('+shown+' / '+rows.length+')';}}
      render(); if(more)more.addEventListener('click',render);
      var st=rows.map(function(r){return parseInt(r[1],10);}).filter(function(n){return n>=1&&n<=5;});
      if(st.length){$('rv-avgwrap').hidden=false;$('rv-avg').textContent=(st.reduce(function(a,b){return a+b;},0)/st.length).toFixed(1);}
      $('rv-count').textContent=rows.length;$('rv-sum').style.visibility='visible';
    }
  }).catch(function(){});

  // 메뉴 탭
  var tabs=document.querySelectorAll('.tabbtn');
  tabs.forEach(function(b){b.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false');});
    document.querySelectorAll('.tabpanel').forEach(function(p){p.hidden=p.getAttribute('data-panel')!==b.getAttribute('data-tab');});
  });});

  // 메뉴판 사진 크게 보기
  var modal=$('modal'),img=$('modal-img'),last=null;
  function close(){modal.hidden=true;img.src='';if(last)last.focus();}
  document.querySelectorAll('[data-menu]').forEach(function(b){b.addEventListener('click',function(){
    last=b;img.src=b.getAttribute('data-menu');img.alt=b.getAttribute('data-label')+' 메뉴판 사진';
    $('modal-title').textContent=b.getAttribute('data-label')+' 메뉴판';modal.hidden=false;$('modal-close').focus();
  });});
  if(modal){$('modal-close').addEventListener('click',close);modal.addEventListener('click',function(e){if(e.target===modal)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close();});}

  // 친구에게 추천 / 링크 복사
  var url=location.origin+'/', msg='대구 수성구 들안길 전복요리 해수전복 추천해요! 053-743-1415';
  function copied(){var c=$('copied');if(!c)return;c.hidden=false;setTimeout(function(){c.hidden=true;},2500);}
  function copy(){if(navigator.clipboard){navigator.clipboard.writeText(url).then(copied,function(){prompt('아래 주소를 복사하세요',url);});}else{prompt('아래 주소를 복사하세요',url);}}
  if($('btn-copy'))$('btn-copy').addEventListener('click',copy);
  if($('btn-share'))$('btn-share').addEventListener('click',function(){if(navigator.share){navigator.share({title:'해수전복 들안길 본점',text:msg,url:url}).catch(function(){});}else copy();});
})();

// 온라인 예약 · 메뉴 미리 주문
var moItems = [].slice.call(document.querySelectorAll('.mo-item'));
function moPicked(){ return moItems.filter(function(r){ return +r.dataset.qty > 0; }).map(function(r){ return r.dataset.name + ' ' + r.dataset.qty; }); }
function moTotal(){ return moItems.reduce(function(s,r){ return s + (+r.dataset.qty||0) * (+r.dataset.price); }, 0); }
(function(){
  var box = document.getElementById('mo-box'); if (!box) return;
  moItems.forEach(function(r){
    r.dataset.qty = 0; var q = r.querySelector('.mo-qty');
    function set(n){ r.dataset.qty = Math.max(0, Math.min(99, n)); q.textContent = r.dataset.qty; r.style.background = +r.dataset.qty ? '#FFF6DC' : ''; document.getElementById('mo-total').textContent = moTotal().toLocaleString() + '원'; }
    r.querySelector('.mo-plus').addEventListener('click', function(){ set(+r.dataset.qty + 1); });
    r.querySelector('.mo-minus').addEventListener('click', function(){ set(+r.dataset.qty - 1); });
  });
  document.querySelectorAll('input[name="menu_mode"]').forEach(function(x){ x.addEventListener('change', function(){ box.hidden = !(x.checked && x.value === 'pre'); if (x.value==='later' && x.checked) box.hidden = true; }); });
})();

// 홈페이지 예약 문의 → Netlify Forms(메일) + 구글시트(Apps Script)
var RSV_SHEET_URL = 'https://script.google.com/macros/s/AKfycbzZxWB_ahZ2S2en3eMl7sWwclBEoXynAyDJ4HsKKKl7vqTDDP1DXXrOczE-7if2WCYr/exec'; // Apps Script 웹앱 주소
(function(){
  var f = document.getElementById('rsv-form'); if(!f) return;
  var d = document.getElementById('rs-date');
  var t = new Date(); t.setMinutes(t.getMinutes()-t.getTimezoneOffset());
  d.min = t.toISOString().slice(0,10);
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var btn = document.getElementById('rs-btn'); btn.disabled = true; btn.textContent = '보내는 중…';
    var fd = new FormData(f), parts = [], oc = fd.get('occasion');
    if (oc) parts.push('[' + oc + ']');
    if (fd.get('menu_mode') === 'pre') {
      var picked = moPicked();
      if (!picked.length) { alert('미리 주문할 메뉴를 골라 주세요. 아니면 "가서 주문할게요"를 눌러 주세요.'); btn.disabled = false; btn.textContent = '온라인 예약 신청하기'; return; }
      parts.push('메뉴: ' + picked.join(', ') + ' (예상 ' + moTotal().toLocaleString() + '원)');
    } else parts.push('현장주문');
    if ((fd.get('request') || '').trim()) parts.push('요청: ' + fd.get('request').trim());
    fd.set('request', parts.join(' / ')); fd.delete('occasion'); fd.delete('menu_mode');
    var body = new URLSearchParams(fd).toString();
    var jobs = [fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: body})];
    if (RSV_SHEET_URL) jobs.push(fetch(RSV_SHEET_URL, {method:'POST', mode:'no-cors', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: body}));
    Promise.allSettled(jobs).then(function(r){
      var ok = r.some(function(x){ return x.status === 'fulfilled' && (x.value.type === 'opaque' || x.value.ok); });
      if (ok) { f.querySelectorAll('input,select,textarea,button').forEach(function(el){ el.disabled = true; }); btn.hidden = true; document.getElementById('rs-done').hidden = false; }
      else { btn.disabled = false; btn.textContent = '온라인 예약 신청하기'; document.getElementById('rs-err').hidden = false; }
    });
  });
})();

// 떠 있는 예약하기 버튼 → 전화 예약 / 온라인 예약 선택
(function(){
  var b = document.getElementById('fab-btn'), m = document.getElementById('fab-menu');
  if (!b || !m) return;
  function close(){ m.hidden = true; b.setAttribute('aria-expanded','false'); }
  b.addEventListener('click', function(e){ e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); });
  m.addEventListener('click', function(e){ if (e.target.closest('a')) close(); });
  document.addEventListener('click', function(e){ if (!e.target.closest('.fabwrap')) close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
})();
