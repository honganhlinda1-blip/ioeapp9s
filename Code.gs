/**
 * IOE Lớp 10 – Apps Script nhận kết quả từ ứng dụng HTML và tạo báo cáo.
 * CÁCH DÙNG: mở Google Sheet → Tiện ích mở rộng → Apps Script → dán toàn bộ file này.
 * Triển khai → Ứng dụng web: "Thực thi bằng: Tôi", "Ai có quyền truy cập: Bất kỳ ai".
 * Dán URL /exec vào tab "Giáo viên" trong ứng dụng HTML. Đổi SECRET bên dưới và nhập cùng mã đó vào ứng dụng.
 */
const CFG = {
  SECRET: 'ioe2026',                 // ĐỔI mã này
  TEACHER_EMAIL: '',                 // điền email để nhận báo cáo tuần (để trống = không gửi)
  TZ: 'Asia/Ho_Chi_Minh',
  A_MIN_PCT: 95,                     // nhóm A: đạt từ 95% mới rút ngắn thời gian
  A_SEC: 9,                          // nhóm A: giây/câu của đề mô phỏng
  B_REDO_PCT: 90,                    // nhóm B: dưới 90% phải làm lại
  B_SEC: 12,                         // nhóm B: mục tiêu giây/câu
  C_MIN_PER_WEEK: 2,                 // nhóm C: tối thiểu 2 vòng/tuần
  TARGETS: [                         // mục tiêu vòng IOE của nhóm A
    {round: 16, deadline: '2026-11-30'},
    {round: 18, deadline: '2026-12-14'},
    {round: 19, deadline: '2026-12-28'},
    {round: 20, deadline: '2027-01-02'}
  ]
};
const RES_HEAD = ['ts','name','cls','level','ioeRound','mode','total','answered','correct','pct','seconds','secPerQ','timerSec','cats'];
const WRG_HEAD = ['ts','name','cls','level','id','cat','question','chosen','answer','cause','important'];

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); if (head) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1,1,1,head.length).setFontWeight('bold'); } }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.key !== CFG.SECRET) return json_({ok:false, error:'bad key'});
    if (d.action === 'result') {
      const lock = LockService.getScriptLock(); lock.waitLock(20000);
      try {
        sheet_('Results', RES_HEAD).appendRow([d.ts, d.name, d.cls, d.level, d.ioeRound || '', d.mode, d.total, d.answered, d.correct, d.pct, d.seconds, d.secPerQ, d.timerSec, JSON.stringify(d.cats || {})]);
        const w = sheet_('Wrongs', WRG_HEAD);
        (d.wrongs || []).forEach(x => w.appendRow([d.ts, d.name, d.cls, d.level, x.id, x.cat, x.q, x.chosen, x.answer, x.cause || '', x.important ? 'x' : '']));
      } finally { lock.releaseLock(); }
      return json_({ok:true});
    }
    return json_({ok:false, error:'unknown action'});
  } catch (err) { return json_({ok:false, error:String(err)}); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.key !== CFG.SECRET) return json_({ok:false, error:'bad key'});
  if (p.action === 'summary') return json_({ok:true, data: computeSummary_()});
  if (p.action === 'build') { buildReport(); return json_({ok:true, msg:'Đã cập nhật các sheet Report, BySkill, Causes'}); }
  return json_({ok:true, msg:'IOE endpoint OK'});
}

function weekStart_(d) {
  const x = new Date(d); x.setHours(0,0,0,0);
  const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x.getTime();
}

function readResults_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Results');
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(2,1,sh.getLastRow()-1,RES_HEAD.length).getValues();
  return v.map(r => { const o = {}; RES_HEAD.forEach((h,i) => o[h] = r[i]); o.t = new Date(o.ts).getTime(); try { o.cats = JSON.parse(o.cats); } catch (_) { o.cats = {}; } return o; })
          .filter(o => !isNaN(o.t)).sort((a,b) => a.t - b.t);
}

function nextTarget_(round) {
  const now = new Date(); now.setHours(0,0,0,0);
  const cur = Number(round) || 0;
  const t = CFG.TARGETS.find(x => x.round > cur);
  if (!t) return {text:'Đã đạt mục tiêu cuối', late:false};
  const dl = new Date(t.deadline + 'T00:00:00');
  const days = Math.round((dl - now) / 86400000);
  return {text: 'Vòng ' + t.round + ' trước ' + Utilities.formatDate(dl, CFG.TZ, 'dd/MM') + (days < 0 ? ' (quá hạn ' + (-days) + ' ngày)' : ' (còn ' + days + ' ngày)'), late: days < 0};
}

function computeSummary_() {
  const rows = readResults_();
  const thisW = weekStart_(new Date()), prevW = thisW - 7*86400000;
  const map = {};
  rows.forEach(r => { const k = [r.level, r.cls, r.name].join('|'); (map[k] = map[k] || []).push(r); });
  const students = Object.keys(map).map(k => {
    const a = map[k], last = a[a.length-1];
    const inW = (w) => a.filter(x => weekStart_(x.t) === w);
    const avg = (arr) => arr.length ? arr.reduce((s,x) => s + Number(x.pct), 0) / arr.length : null;
    const tw = inW(thisW), pw = inW(prevW);
    const aT = avg(tw), aP = avg(pw);
    const trend = (aT !== null && aP !== null) ? Math.round((aT - aP) * 10) / 10 : null;
    const best = Math.max.apply(null, a.map(x => Number(x.pct)));
    let status = '';
    const lv = last.level;
    if (lv === 'A') {
      status = Number(last.pct) >= CFG.A_MIN_PCT ? (Number(last.secPerQ) <= CFG.A_SEC ? 'Đạt 95% đúng nhịp: có thể thử rút giờ' : 'Đạt 95% nhưng chưa kịp ' + CFG.A_SEC + 's/câu') : 'Chưa đạt 95%: giữ nhịp, ôn câu sai theo kỹ năng';
    } else if (lv === 'B') {
      status = Number(last.pct) < CFG.B_REDO_PCT ? 'Dưới 90%: làm lại vòng' : (Number(last.secPerQ) > CFG.B_SEC ? 'Đúng, cần nhanh hơn (mục tiêu ' + CFG.B_SEC + 's/câu)' : 'Đạt');
    } else if (lv === 'C') {
      status = tw.length >= CFG.C_MIN_PER_WEEK ? 'Đủ ' + tw.length + ' vòng tuần này' : 'Mới ' + tw.length + '/' + CFG.C_MIN_PER_WEEK + ' vòng tuần này';
    } else {
      status = trend === null ? 'Chưa có dữ liệu tuần trước: khen vì đã làm' : (trend > 0 ? 'Tăng ' + trend + ' điểm so với tuần trước: KHEN' : 'Giữ/ giảm nhẹ: động viên, so với chính em');
    }
    const ioe = Math.max.apply(null, a.map(x => Number(x.ioeRound) || 0));
    const nt = lv === 'A' ? nextTarget_(ioe) : {text:'', late:false};
    return {level: lv, cls: last.cls, name: last.name, attempts: a.length, weekAttempts: tw.length, lastPct: Number(last.pct), bestPct: best,
            lastSecPerQ: Number(last.secPerQ), trend: trend, ioeRound: ioe || '', nextTarget: nt.text, late: nt.late, status: status, lastTs: last.ts};
  }).sort((x,y) => (x.level + x.name).localeCompare(y.level + y.name));
  const groups = {};
  ['A','B','C','D'].forEach(L => {
    const s = students.filter(x => x.level === L);
    groups[L] = {students: s.length,
      avgLastPct: s.length ? Math.round(s.reduce((t,x) => t + x.lastPct, 0) / s.length * 10) / 10 : 0,
      meetRule: L === 'A' ? s.filter(x => x.lastPct >= CFG.A_MIN_PCT).length : L === 'B' ? s.filter(x => x.lastPct >= CFG.B_REDO_PCT).length : L === 'C' ? s.filter(x => x.weekAttempts >= CFG.C_MIN_PER_WEEK).length : s.filter(x => x.trend !== null && x.trend > 0).length,
      lateTargets: s.filter(x => x.late).length};
  });
  return {generated: new Date().toISOString(), groups: groups, students: students};
}

function buildReport() {
  const S = computeSummary_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Report'); if (sh) sh.clear(); else sh = ss.insertSheet('Report');
  sh.getRange(1,1).setValue('BÁO CÁO IOE LỚP 10 – cập nhật ' + Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm')).setFontWeight('bold').setFontSize(13);
  const rule = {A:'≥95% (rồi mới rút giờ)', B:'≥90% (dưới 90% làm lại)', C:'≥2 vòng/tuần', D:'tăng so với tuần trước'};
  const gh = [['Nhóm','Số em có dữ liệu','Điểm lần gần nhất TB (%)','Số em đạt quy tắc','Quy tắc','Số em quá hạn mục tiêu']];
  const gr = ['A','B','C','D'].map(L => [L, S.groups[L].students, S.groups[L].avgLastPct, S.groups[L].meetRule, rule[L], S.groups[L].lateTargets]);
  sh.getRange(3,1,1,6).setValues(gh).setFontWeight('bold').setBackground('#e8f0fe');
  sh.getRange(4,1,4,6).setValues(gr);
  const h2 = ['Nhóm','Lớp','Họ tên','Số lần làm','Lần trong tuần','Lần gần nhất (%)','Cao nhất (%)','Giây/câu','So với tuần trước','Vòng IOE','Mục tiêu kế tiếp','Trạng thái','Lần cuối'];
  sh.getRange(10,1,1,h2.length).setValues([h2]).setFontWeight('bold').setBackground('#e8f0fe');
  if (S.students.length) {
    const body = S.students.map(s => [s.level, s.cls, s.name, s.attempts, s.weekAttempts, s.lastPct, s.bestPct, s.lastSecPerQ, s.trend === null ? '' : s.trend, s.ioeRound, s.nextTarget, s.status, s.lastTs]);
    sh.getRange(11,1,body.length,h2.length).setValues(body);
    for (let i = 0; i < S.students.length; i++) {
      const s = S.students[i]; let color = null;
      if (s.level === 'A' && s.late) color = '#fde7e7';
      else if (s.level === 'B' && s.lastPct < CFG.B_REDO_PCT) color = '#fff4d6';
      else if (s.level === 'A' && s.lastPct >= CFG.A_MIN_PCT) color = '#e6f4ea';
      else if (s.level === 'D' && s.trend !== null && s.trend > 0) color = '#e6f4ea';
      if (color) sh.getRange(11+i,1,1,h2.length).setBackground(color);
    }
  }
  sh.autoResizeColumns(1, h2.length);

  const rows = readResults_();
  const sk = {};
  rows.forEach(r => Object.keys(r.cats).forEach(c => { const k = r.level + '|' + c; sk[k] = sk[k] || {c:0,t:0}; sk[k].c += r.cats[c].c; sk[k].t += r.cats[c].t; }));
  let sh2 = ss.getSheetByName('BySkill'); if (sh2) sh2.clear(); else sh2 = ss.insertSheet('BySkill');
  const skRows = Object.keys(sk).sort().map(k => { const p = k.split('|'); const v = sk[k]; return [p[0], p[1], v.t, v.c, v.t - v.c, v.t ? Math.round((v.t - v.c) / v.t * 1000) / 10 : 0]; });
  sh2.getRange(1,1,1,6).setValues([['Nhóm','Kỹ năng','Số câu làm','Đúng','Sai','Tỉ lệ sai (%)']]).setFontWeight('bold').setBackground('#e8f0fe');
  if (skRows.length) sh2.getRange(2,1,skRows.length,6).setValues(skRows);
  sh2.autoResizeColumns(1,6);

  let sh3 = ss.getSheetByName('Causes'); if (sh3) sh3.clear(); else sh3 = ss.insertSheet('Causes');
  const w = ss.getSheetByName('Wrongs'); const cc = {};
  if (w && w.getLastRow() > 1) w.getRange(2,1,w.getLastRow()-1,WRG_HEAD.length).getValues().forEach(r => { if (r[3] === 'B' && r[9]) { const k = r[1] + '|' + r[9]; cc[k] = (cc[k] || 0) + 1; } });
  const ccRows = Object.keys(cc).sort().map(k => { const p = k.split('|'); return [p[0], p[1], cc[k]]; });
  sh3.getRange(1,1,1,3).setValues([['Học sinh nhóm B','Nguyên nhân (thiếu từ / nhầm cấu trúc / đọc vội)','Số lần']]).setFontWeight('bold').setBackground('#e8f0fe');
  if (ccRows.length) sh3.getRange(2,1,ccRows.length,3).setValues(ccRows);
  sh3.autoResizeColumns(1,3);
  return S;
}

function weeklyReport() {
  const S = buildReport();
  if (!CFG.TEACHER_EMAIL) return;
  const g = S.groups;
  const body = ['A','B','C','D'].map(L => 'Nhóm ' + L + ': ' + g[L].students + ' em có dữ liệu, điểm gần nhất TB ' + g[L].avgLastPct + '%, đạt quy tắc ' + g[L].meetRule + (L === 'A' ? ', quá hạn mục tiêu ' + g[L].lateTargets : '')).join('\n');
  MailApp.sendEmail(CFG.TEACHER_EMAIL, 'Báo cáo IOE lớp 10 hằng tuần', body + '\n\nChi tiết: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

/** Chạy một lần để tạo trigger gửi báo cáo 18:00 Chủ nhật hằng tuần. */
function createWeeklyTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'weeklyReport').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('weeklyReport').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(18).create();
}
