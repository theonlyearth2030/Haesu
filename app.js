(function(){
  var SHEET='1y9U-5JL7J4v6vuWjusOi7kAto9geqGZG0vY_scSJaUk';
  function csvURL(gid){return 'https://docs.google.com/spreadsheets/d/'+SHEET+'/gviz/tq?tqx=out:csv&gid='+gid+'&_='+Date.now();}
  function parseCSV(t){var rows=[],row=[],f='',q=false;for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c=='"')q=true;else if(c==','){row.push(f);f='';}else if(c=='\n'){row.push(f);rows.push(row);row=[];f='';}else if(c!='\r')f+=c;}if(f||row.length){row.push(f);rows.push(row);}return rows;}
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  function $(id){return document.getElementById(id);}

  // 공지 (구글시트 '공지' 탭: A 날짜, B 공지 한 줄)
  var notice=$('notice'), list=$('notice-list');
  if(notice&&list){
    fetch(csvURL('1256404236')).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      var rows=parseCSV(t).slice(1).filter(function(r){return r[1]&&r[1].trim();}).slice(0,3);
      if(!rows.length){notice.hidden=true;return;}
      list.innerHTML=rows.map(function(r){var d=(r[0]||'').trim();return '<li style="font-size:17px;line-height:1.6">'+(d?'<strong style="color:#EFB52E;margin-right:10px">'+esc(d)+'</strong>':'')+esc(r[1].trim())+'</li>';}).join('');
    }).catch(function(){});
  }

  // 후기 (구글시트 '후기' 탭: A 지역·이름, B 별점, C 후기, D 노출 Y/N)
  var rvList=$('rv-list');
  if(rvList){
    fetch(csvURL('1001')).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      var rows=parseCSV(t).slice(1).filter(function(r){return r[0]&&r[2]&&String(r[3]||'Y').trim().toUpperCase()!=='N';});
      if(!rows.length)return;
      var sum=0;
      rvList.innerHTML=rows.map(function(r){var n=Math.max(1,Math.min(5,parseInt(r[1],10)||5));sum+=n;
        return '<div class="rv" style="background:#F6F7F9;border:1px solid #E3E5EA;border-radius:16px;padding:24px"><strong style="font-size:17px">'+esc(r[0])+'</strong><div style="color:#E0A21B;font-size:18px;margin:6px 0 10px" aria-label="별점 '+n+'점">'+'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)+'</div><p style="margin:0;font-size:17px;line-height:1.8;white-space:pre-wrap">'+esc(r[2])+'</p></div>';}).join('');
      $('rv-avg').textContent=(sum/rows.length).toFixed(1);$('rv-count').textContent=rows.length;
    }).catch(function(){});
  }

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
    var body = new URLSearchParams(new FormData(f)).toString();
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
