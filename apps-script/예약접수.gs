// 해수전복 들안길 본점 · 홈페이지 예약 문의 → '예약' 탭에 자동 추가
// 구글 시트 > 확장 프로그램 > Apps Script 에 붙여넣고 [배포 > 새 배포 > 웹 앱] 으로 배포합니다.

const 알림메일 = 'minjiyourfriend@gmail.com';
const 탭이름 = '예약';
const 시트ID = '1y9U-5JL7J4v6vuWjusOi7kAto9geqGZG0vY_scSJaUk';

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p['bot-field']) return 응답(true);                       // 스팸 차단
  if (!p.name || !p.phone || !p.date || !p.time || !p.people) return 응답(false);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) return 응답(false);

  const 자르기 = (s, n) => String(s || '').replace(/^[=+\-@]/, "'$&").slice(0, n);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = SpreadsheetApp.openById(시트ID).getSheetByName(탭이름);
    // 이름(F열)이 마지막으로 적힌 줄 바로 아래에 추가 → 기존 예약은 절대 건드리지 않음
    const 이름들 = sh.getRange('F2:F' + sh.getMaxRows()).getValues();
    let 마지막 = 0;
    이름들.forEach((v, i) => { if (String(v[0]).trim() !== '') 마지막 = i + 1; });
    const 줄 = 마지막 + 2;
    const 오늘 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    sh.getRange(줄, 1, 1, 9).setValues([[
      오늘, '온라인', p.date, 자르기(p.time, 5), Number(p.people) || 자르기(p.people, 5),
      자르기(p.name, 30), 자르기(p.phone, 20), 자르기(p.request, 300), '문의접수'
    ]]);
  } finally {
    lock.releaseLock();
  }

  MailApp.sendEmail(알림메일,
    '[해수전복] 새 홈페이지 예약 문의 · ' + p.name + ' ' + p.date + ' ' + p.time,
    '이름: ' + p.name + '\n연락처: ' + p.phone + '\n날짜: ' + p.date + ' ' + p.time +
    '\n인원: ' + p.people + '명\n요청사항: ' + (p.request || '-') +
    '\n\n시트 예약 탭에 "문의접수"로 들어갔어요. 확인 후 "예약확정"으로 바꿔 주세요.\n' +
    SpreadsheetApp.openById(시트ID).getUrl());
  return 응답(true);
}

function 응답(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}

// 홈페이지가 '공지'·'후기' 탭을 읽어 가는 주소 (개인정보가 있는 예약 탭은 절대 내보내지 않음)
function doGet() {
  const ss = SpreadsheetApp.openById(시트ID);
  const 읽기 = (탭) => {
    const sh = ss.getSheetByName(탭);
    if (!sh || sh.getLastRow() < 2) return [];
    return sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(sh.getLastColumn(), 5)).getDisplayValues();
  };
  const 공지 = 읽기('공지').filter(r => String(r[1]).trim()).slice(0, 3).map(r => [r[0], r[1]]);
  const 후기 = 읽기('후기').filter(r => String(r[0]).trim() && String(r[2]).trim() && String(r[3] || 'Y').trim().toUpperCase() !== 'N')
    .map(r => [r[0], r[1], r[2]]);
  return ContentService.createTextOutput(JSON.stringify({ notice: 공지, reviews: 후기 }))
    .setMimeType(ContentService.MimeType.JSON);
}
