'use strict';
/* Quản lý chiến sĩ Xuân Tình Nguyện 2027 — single-page app, dữ liệu lưu trong localStorage.
   shortcut: đăng nhập và dữ liệu chỉ nằm ở trình duyệt này, cần backend + mật khẩu băm trước khi dùng thật cho nhiều máy. */

const KEY = 'xtn-db-v2';
const TET = new Date('2027-02-06T00:00:00+07:00'); // Mùng 1 Tết Đinh Mùi
const RANKS = ['Xuất sắc', 'Tốt', 'Khá', 'Chưa đạt'];
// Ca trực mỗi ngày của hoạt động quyên góp; có mặt ít nhất 75% tổng số ca mới được ghi nhận tham gia hoạt động
const SHIFTS = ['9:00–11:30', '11:30–13:00', '13:00–15:30', '15:30–17:00'];
const sk = (day, i) => `${day}#${i}`;  // khoá một ca: "ngày#chỉ số ca"

const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => ymd(new Date());
const addDays = n => ymd(new Date(Date.now() + n * 864e5));
const daysUntil = s => Math.round((new Date(s + 'T00:00') - new Date(today() + 'T00:00')) / 864e5);
const fmtDate = s => s ? s.split('-').reverse().join('/') : '';

function seed() {
  const names = ['Nguyễn Minh Anh', 'Trần Gia Bảo', 'Lê Thu Hà', 'Phạm Quốc Huy', 'Võ Ngọc Lan', 'Đặng Hoàng Nam', 'Bùi Khánh Linh', 'Huỳnh Tấn Phát', 'Đỗ Mai Phương'];
  const users = [{ id: 'bch', role: 'bch', name: 'Ban Chỉ Huy Chiến dịch', login: 'bch', pass: '123456', email: 'bch@xtn.vn' }]
    .concat(names.map((n, i) => ({ id: 'cs' + (i + 1), role: 'cs', name: n, login: '5230' + String(1001 + i), pass: '123456', email: `cs${i + 1}@student.tdtu.edu.vn` })));
  const A = (title, d, place, desc, slots, kind = '', itemTypes = [], days = 1) => ({ id: uid(), title, date: addDays(d), endDate: addDays(d + days - 1), place, desc, slots, kind, itemTypes });
  const activities = [
    A('Ra quân Chiến dịch Xuân Tình Nguyện', 0, 'Sân trường TDTU', 'Lễ ra quân, phát áo và phổ biến kế hoạch chiến dịch.', 60),
    A('Viết thư pháp – tặng câu đối đỏ', -6, 'Sảnh A', 'Viết chữ, tặng câu đối cho bà con và sinh viên ở lại trường đón Tết.', 15),
    A('Gói bánh chưng tặng bà con khó khăn', 12, 'Nhà văn hoá P. Tân Phong', 'Gói 300 đòn bánh chưng, bánh tét trao tận tay các hộ khó khăn.', 30),
    A('Chợ Tết 0 đồng', 30, 'Q. 7, TP.HCM', 'Mỗi gia đình được chọn 10 món hàng Tết miễn phí.', 40, '', [], 2),
    A('Xuân yêu thương – thăm mái ấm', 38, 'Mái ấm Hoa Hồng', 'Trao lì xì, quà Tết và vui xuân cùng các em nhỏ.', 20),
    A('Trực quyên góp quần áo, sách vở', 0, 'Sảnh B – TDTU', 'Nhận quần áo, sách vở, nhu yếu phẩm để mang tặng ở Chợ Tết 0 đồng.', 10, 'donation', ['Quần áo', 'Sách vở', 'Đồ dùng học tập', 'Nhu yếu phẩm'], 2),
  ];
  const d5 = activities[5].date, ca = (...i) => i.map(n => sk(d5, n));  // ca ngày đầu của hoạt động quyên góp
  const reg = (a, u, status, extra = {}) => ({ id: uid(), actId: activities[a].id, userId: 'cs' + u, status, present: null, ...extra });
  const registrations = [
    reg(1, 1, 'approved', { present: true }), reg(1, 2, 'approved', { present: true }),
    reg(1, 3, 'approved', { present: false }), reg(1, 5, 'approved', { present: true }),
    reg(0, 1, 'approved'), reg(0, 2, 'approved'), reg(0, 4, 'approved'), reg(0, 6, 'pending'),
    reg(2, 1, 'approved'), reg(2, 4, 'approved'), reg(2, 7, 'approved'), reg(2, 3, 'pending'), reg(2, 8, 'rejected'),
    reg(3, 2, 'approved'), reg(3, 5, 'approved'), reg(3, 7, 'pending'),
    reg(4, 3, 'approved'), reg(4, 6, 'approved'), reg(4, 9, 'approved'), reg(4, 1, 'pending'),
    reg(5, 1, 'approved', { shifts: ca(0, 1, 2), att: { [sk(d5, 0)]: true, [sk(d5, 1)]: true } }), reg(5, 5, 'approved', { shifts: ca(1, 2, 3), att: { [sk(d5, 1)]: true } }), reg(5, 8, 'approved', { shifts: ca(0, 3) }),
  ];
  const D = (name, mssv, items, phone, by) => ({ id: uid(), actId: activities[5].id, name, mssv, items, date: today(), phone, by, at: Date.now() });
  const donations = [D('Trương Mỹ Duyên', '52200314', ['Quần áo'], '0903112233', 'cs1'), D('Lâm Quang Khải', '', ['Sách vở', 'Đồ dùng học tập'], '0918456789', 'cs5')];
  const tasks = [
    { id: uid(), actId: activities[2].id, title: 'Liên hệ nhà tài trợ lá dong, nếp', desc: 'Chốt số lượng 50kg nếp, 600 lá dong.', due: addDays(5), assignees: ['cs1', 'cs4', 'cs7'], progress: { cs1: 60, cs4: 100, cs7: 20 }, reminded: false },
    { id: uid(), actId: activities[3].id, title: 'Thiết kế phiếu quà Chợ Tết 0 đồng', desc: 'In 200 phiếu, màu đỏ – vàng.', due: addDays(1), assignees: ['cs2'], progress: { cs2: 40 }, reminded: false },
    { id: uid(), actId: activities[4].id, title: 'Chuẩn bị bao lì xì cho mái ấm', desc: 'Gom 120 bao lì xì, ghi lời chúc.', due: addDays(20), assignees: ['cs3', 'cs6', 'cs9'], progress: { cs3: 0, cs6: 50, cs9: 100 }, reminded: false },
  ];
  const notifications = [{ id: uid(), to: 'all', title: 'Chúc mừng các chiến sĩ!', body: 'Chiến dịch Xuân Tình Nguyện lần thứ XIX chính thức khởi động. Cùng nhau mang Tết ấm đến mọi nhà nhé!', time: Date.now(), auto: false, readBy: [] }];
  return { users, activities, registrations, tasks, notifications, donations, evals: {} };
}

let db = load();
let me = db.users.find(u => u.id === sessionStorage.getItem('xtn-me')) || null;
let tab = null;
let charts = [];
let attendAct = null; // hoạt động đang mở điểm danh
let statsAct = null;  // hoạt động đang xem thống kê
let donateAct = null; // hoạt động đang mở sổ quyên góp
let attendDay = null; // ngày đang điểm danh của hoạt động nhiều ngày
let doneOpen = false;  // mục "Đã hoàn thành" đang mở hay gập

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.users) { d.donations ||= []; return d; } } catch (e) { /* dữ liệu hỏng → tạo lại */ }
  const d = seed(); localStorage.setItem(KEY, JSON.stringify(d)); return d;
}
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const user = id => db.users.find(u => u.id === id) || { name: '(đã xoá)', login: '', email: '' };
const act = id => db.activities.find(a => a.id === id);
const soldiers = () => db.users.filter(u => u.role === 'cs');
const regsOf = actId => db.registrations.filter(r => r.actId === actId);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}

function notify(to, title, body, auto = false) {
  db.notifications.unshift({ id: uid(), to, title, body, time: Date.now(), auto, readBy: [] });
}
const myNotifs = () => db.notifications.filter(n => n.to === 'all' || (Array.isArray(n.to) && n.to.includes(me.id)));

// Nhắc nhở tự động: hoạt động đã đăng ký lúc 21:00 tối hôm trước ngày bắt đầu, nhiệm vụ sắp hết hạn chưa xong.
// Mở web sau giờ đó (trước khi hoạt động bắt đầu) thì nhắc ngay; mỗi đơn chỉ nhắc một lần.
const remindAt = a => new Date(new Date(a.date + 'T00:00') - 3 * 36e5);
function autoRemind() {
  let n = 0;
  for (const a of db.activities) {
    const d = daysUntil(a.date);
    if (Date.now() < remindAt(a) || d < 0) continue;
    const rs = regsOf(a.id).filter(r => r.status === 'approved' && !r.reminded);  // duyệt sau 21:00 vẫn được nhắc
    if (!rs.length) continue;
    notify(rs.map(r => r.userId), `Nhắc lịch: ${a.title}`, `Hoạt động bắt đầu ${d === 0 ? 'hôm nay' : 'ngày mai'}: ${dateText(a)}, tại ${a.place}.${isDonation(a) ? ' Xem lại ca trực bạn đã đăng ký trong mục Đăng ký hoạt động.' : ''} BCH sẽ điểm danh tại chỗ, nhớ có mặt đúng giờ nhé!`, true);
    rs.forEach(r => r.reminded = true); n++;
  }
  for (const t of db.tasks) {
    const d = daysUntil(t.due);
    if (!t.reminded && d >= 0 && d <= 2) {
      const ids = t.assignees.filter(id => (t.progress[id] || 0) < 100);
      if (ids.length) { notify(ids, `Sắp hết hạn: ${t.title}`, `Nhiệm vụ hết hạn ngày ${fmtDate(t.due)}. Cập nhật tiến độ giúp BCH nhé.`, true); n++; }
      t.reminded = true;
    }
  }
  if (n) save();
  return n;
}

/* ---------- Tết bits ---------- */
const MAI = (n = 1, s = 22) => `<img class="mai" src="asset/tet/flower${n}.png" width="${s}" height="${s}" alt="">`;
const STRIP = `<img class="strip" src="asset/logo-strip.png" alt="Đại học Tôn Đức Thắng, Đoàn TN, Hội Sinh viên Việt Nam, Chiến dịch Xuân Tình Nguyện" width="652" height="119">`;
// Đèn lồng lấy từ bộ sticker Tết Đinh Mùi (asset/tet/lantern-*.png), đầu ảnh là vòng treo
const LANTERN = (cls, kind = 'round') => `<img class="lantern ${cls}" src="asset/tet/lantern-${kind}.png" alt="">`;

function countdown() {
  const ms = TET - Date.now();
  if (ms <= 0) return 'Chúc Mừng Năm Mới Đinh Mùi!';
  const cells = [[ms / 864e5, 'ngày'], [ms / 36e5 % 24, 'giờ'], [ms / 6e4 % 60, 'phút'], [ms / 1e3 % 60, 'giây']];
  return `<span class="clock">${cells.map(([n, label]) => `<span><b>${String(Math.floor(n)).padStart(2, '0')}</b> <small>${label}</small></span>`).join('<i aria-hidden="true">:</i>')}</span> <span>nữa là Tết Đinh Mùi</span>`;
}
setInterval(() => document.querySelectorAll('.countdown').forEach(e => e.innerHTML = countdown()), 1000);
setInterval(() => {
  if (me && autoRemind() && !document.activeElement?.form) render();
}, 30000);

/* ---------- Render ---------- */
function render() {
  charts.forEach(c => c.destroy()); charts = [];
  if (!me) return renderLogin();
  autoRemind();
  const T = me.role === 'bch'
    ? [['overview', 'Tổng quan'], ['activities', 'Hoạt động'], ['approvals', 'Đơn đăng ký'], ['tasks', 'Phân công'], ['notify', 'Thông báo'], ['evals', 'Đánh giá']]
    : [['browse', 'Đăng ký hoạt động'], ['mine', 'Của tôi'], ['mytasks', 'Nhiệm vụ'], ['inbox', 'Thông báo']];
  if (!T.some(t => t[0] === tab)) tab = T[0][0];
  const body = VIEWS[tab]();
  const unread = me.role === 'cs' ? myNotifs().filter(n => !n.readBy.includes(me.id)).length : 0;
  const pending = me.role === 'bch' ? db.registrations.filter(r => r.status === 'pending').length : 0;
  $('#app').innerHTML = `
  <div class="shell">
    <aside class="side">
      <div class="brand"><img src="asset/tet/goat7.png" alt=""><p>Xuân Tình Nguyện<small>2027 · Đinh Mùi</small></p></div>
      <nav class="tabs" role="tablist">${T.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" data-act="tab" data-k="${k}">${l}${k === 'inbox' && unread ? `<em>${unread}</em>` : ''}${k === 'approvals' && pending ? `<em>${pending}</em>` : ''}</button>`).join('')}</nav>
      <div class="side-art"><img src="asset/tet/scroll.png" alt="Câu đối Tết Đinh Mùi 2027"></div>
      <div class="side-foot"><p>${esc(me.name)}<small>${me.role === 'bch' ? 'Quản trị chiến dịch' : 'MSSV ' + esc(me.login)}</small></p>
        <button class="btn sm on-dark" data-act="logout">Đăng xuất</button></div>
    </aside>
    <div class="main">
    <header class="top">${STRIP}</header>
    <section class="hello">
      <div><p class="hello-role">${me.role === 'bch' ? 'Ban Chỉ Huy chiến dịch' : 'Chiến sĩ tình nguyện'}</p>
        <p class="hello-name">Xin chào, ${esc(me.role === 'bch' ? 'Ban Chỉ Huy' : me.name)}</p>
        <p class="countdown">${countdown()}</p></div>
      <img class="hello-cloud" src="asset/tet/cloud-gold.png" alt="">
      ${LANTERN('lt-a')}${LANTERN('lt-b', 'tall')}
    </section>
    <main class="wrap">${body}</main>
    <footer class="foot">${MAI(1)}${MAI(2)}<span>An khang thịnh vượng · Vạn sự như ý</span>${MAI(3)}${MAI(4)}</footer>
    </div>
  </div>`;
  // vẽ sau khi font tải xong, nếu không Chart.js đo chữ bằng font dự phòng rồi cắt nhãn
  if (tab === 'overview') document.fonts.ready.then(drawCharts);
}

function renderLogin() {
  $('#app').innerHTML = `
  <section class="login">
    <div class="stage">
      <span class="blob" aria-hidden="true"></span>
      <header class="stage-top">${STRIP}<p class="countdown">${countdown()}</p></header>
      <div class="hero">
        <svg class="garland" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q300 44 600 4" fill="none" stroke="#C9962E" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
        ${LANTERN('lt-l')}${LANTERN('lt-r')}
        <img class="wordmark" src="asset/Cụm chữ hiệu.png" alt="Chiến dịch Xuân Tình Nguyện lần thứ XIX – năm 2027" width="3397" height="1274">
        <div class="goats" aria-hidden="true">${['goat7', 'goat2', 'goat9', 'goat3'].map(g => `<img src="asset/tet/${g}.png" alt="">`).join('')}</div>
        <div class="flowers" aria-hidden="true">${[1, 2, 3, 4].map(n => MAI(n, 40)).join('')}</div>
      </div>
      <div class="login-side">
        <form data-form="login" class="login-form">
          <img class="corner tr" src="asset/tet/bigflower1.png" alt="">
          <img class="corner bl" src="asset/tet/bigflower3.png" alt="">
          <h1>Chào mừng đến với <b>Xuân Tình Nguyện</b></h1>
          <label>Tài khoản<input name="login" required autocomplete="username" placeholder="MSSV hoặc bch"></label>
          <label>Mật khẩu<input name="pass" type="password" required autocomplete="current-password" placeholder="Mật khẩu"></label>
          <button class="btn wide">Vào chiến dịch <span aria-hidden="true">→</span></button>
          <hr>
          <p class="hint">Tài khoản demo: <code>bch</code> (Ban Chỉ Huy) hoặc <code>52301001</code> (chiến sĩ), mật khẩu <code>123456</code>.</p>
        </form>
      </div>
    </div>
  </section>`;
}

const fmtTime = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
const autoTag = n => n.auto ? ' <span class="tag auto">Tự động</span>' : '';
const empty = msg => `<p class="empty"><img class="empty-art" src="asset/tet/banh-chung.png" alt="">${msg}</p>`;
const statusTag = s => `<span class="tag ${s}">${{ pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' }[s]}</span>`;
const bar = p => `<span class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></span><span class="pct">${p}%</span>`;

function stats() {
  const all = db.tasks.flatMap(t => t.assignees.map(id => t.progress[id] || 0));
  const marked = db.registrations.filter(r => r.status === 'approved' && presentOf(r) !== null);
  return {
    soldiers: soldiers().length,
    regs: db.registrations.length,
    pending: db.registrations.filter(r => r.status === 'pending').length,
    taskRate: all.length ? Math.round(all.filter(p => p >= 100).length / all.length * 100) : 0,
    attendRate: marked.length ? Math.round(marked.filter(r => presentOf(r)).length / marked.length * 100) : 0,
  };
}

const isDonation = a => a.kind === 'donation';
const kindTag = a => isDonation(a) ? ' <span class="tag kind">Trực quyên góp</span>' : '';
// BCH, hoặc chiến sĩ đã được duyệt trực hoạt động đó, mới được ghi sổ quyên góp
const canDonate = a => me.role === 'bch' || db.registrations.some(r => r.actId === a.id && r.userId === me.id && r.status === 'approved');
const donationsOf = actId => db.donations.filter(d => d.actId === actId);
// loại vật phẩm do BCH đặt khi đăng hoạt động; hoạt động cũ chưa có thì dùng bộ mặc định
const itemTypesOf = a => a.itemTypes?.length ? a.itemTypes : ['Quần áo', 'Sách vở', 'Nhu yếu phẩm', 'Khác'];
const itemsText = d => (d.items || [d.item]).join(', ');  // d.item: dữ liệu cũ dạng chữ tự do
const avgProgress = t => Math.round(t.assignees.reduce((s, id) => s + (t.progress[id] || 0), 0) / (t.assignees.length || 1));
const pct = (x, y) => y ? Math.round(x / y * 100) : null;
const pctText = v => v === null ? '–' : v + '%';
const endOf = a => a.endDate > a.date ? a.endDate : a.date;
// các ngày của hoạt động (từ ngày bắt đầu tới ngày kết thúc, tối đa 31 ngày)
const daysOf = a => { const out = []; for (let d = a.date; d <= endOf(a) && out.length < 31; d = ymd(new Date(new Date(d + 'T12:00').getTime() + 864e5))) out.push(d); return out; };
const dateText = a => endOf(a) > a.date ? `${fmtDate(a.date)} – ${fmtDate(endOf(a))}` : `${fmtDate(a.date)} (trong ngày)`;
const whenText = a => { const d = daysUntil(a.date), e = daysUntil(endOf(a));
  return d > 0 ? `còn ${d} ngày` : e < 0 ? 'Đã diễn ra' : d === 0 && e === 0 ? '<b class="red">Hôm nay</b>' : '<b class="red">Đang diễn ra</b>'; };
const totalShifts = a => daysOf(a).length * SHIFTS.length;
const need = a => Math.ceil(totalShifts(a) * 0.75);  // có mặt ≥ 75% tổng số ca của hoạt động
const keyDay = k => k.split('#')[0], keyCa = k => +k.split('#')[1];
const shiftsText = r => { const g = {}; for (const k of r.shifts || []) (g[keyDay(k)] ||= []).push(keyCa(k) + 1);
  return Object.entries(g).sort().map(([d, c]) => `${fmtDate(d).slice(0, 5)}: Ca ${c.sort().join(', ')}`).join(' · '); };
const hereCount = r => (r.shifts || []).filter(k => r.att?.[k] === true).length;
const shiftCount = (a, k) => regsOf(a.id).filter(r => r.status === 'approved' && (r.shifts || []).includes(k)).length;
// [số lượt ca có mặt, số lượt ca đã đăng ký] của một ngày
const dayCount = (a, day) => { let here = 0, reg = 0;
  for (const r of regsOf(a.id)) if (r.status === 'approved') for (const k of r.shifts || []) if (keyDay(k) === day) { reg++; if (r.att?.[k] === true) here++; }
  return [here, reg]; };
// Chọn ca của một ngày: mở 20:00 tối hôm trước, khoá 12:00 trưa hôm đó
const shiftWindow = day => { const d = new Date(day + 'T00:00'); return [new Date(d - 4 * 36e5), new Date(+d + 12 * 36e5)]; };
const shiftOpen = day => { const [o, c] = shiftWindow(day); return Date.now() >= o && Date.now() < c; };
// Có mặt ở một hoạt động: true / false / null (chưa xong). Quyên góp: có mặt đủ 75% tổng số ca;
// chỉ kết luận "chưa đạt" khi đã khoá chọn ca ngày cuối và mọi ca đã đăng ký đều được điểm danh.
function presentOf(r) {
  const a = act(r.actId);
  if (!a) return r.present;
  if (!isDonation(a)) {  // hoạt động thường: 1 ngày dùng r.present; nhiều ngày thì có mặt ít nhất 1 ngày là tham gia
    const days = daysOf(a);
    if (days.length === 1) return r.present;
    const v = days.map(d => r.att?.[d] ?? null);
    return v.includes(true) ? true : v.every(x => x === false) ? false : null;
  }
  if (hereCount(r) >= need(a)) return true;
  const over = Date.now() >= shiftWindow(endOf(a))[1];
  return over && (r.shifts || []).every(k => r.att?.[k] != null) ? false : null;
}
const daysHere = (r, a) => daysOf(a).filter(d => r.att?.[d] === true).length;
// tiến độ có mặt: "x/y ca" (quyên góp), "x/y ngày" (hoạt động thường nhiều ngày), '' (hoạt động 1 ngày)
const progress = (r, a) => isDonation(a) ? `${hereCount(r)}/${totalShifts(a)} ca` : daysOf(a).length > 1 ? `${daysHere(r, a)}/${daysOf(a).length} ngày` : '';
const attendTag = r => {
  const p = presentOf(r), a = act(r.actId), n = a ? progress(r, a) : '', tail = n ? ` · ${n}` : '', dn = a && isDonation(a);
  if (p === true) return `<span class="tag approved">${dn ? 'Đạt' : 'Có mặt'}${tail}</span>`;
  if (p === false) return `<span class="tag rejected">${dn ? 'Chưa đạt' : 'Vắng'}${tail}</span>`;
  return n ? `<span class="muted">${n}</span>` : '–';
};

// Số liệu của một hoạt động: đơn, điểm danh, nhiệm vụ gắn với hoạt động
function actStats(a) {
  const r = regsOf(a.id), ok = r.filter(x => x.status === 'approved');
  const present = ok.filter(x => presentOf(x) === true).length, absent = ok.filter(x => presentOf(x) === false).length;
  // quyên góp: chỉ tiêu "Số lượng cần" tính cho từng ca
  const cap = isDonation(a) ? a.slots * totalShifts(a) : a.slots, filled = isDonation(a) ? ok.reduce((n, x) => n + (x.shifts || []).length, 0) : ok.length;
  const tasks = db.tasks.filter(t => t.actId === a.id);
  const prog = tasks.flatMap(t => t.assignees.map(id => t.progress[id] || 0));
  return {
    total: r.length, approved: ok.length,
    pending: r.filter(x => x.status === 'pending').length, rejected: r.filter(x => x.status === 'rejected').length,
    fill: Math.min(100, pct(filled, cap) || 0), filled, cap,
    present, absent, unmarked: ok.length - present - absent,
    attendRate: pct(present, present + absent),  // chỉ tính trên người đã điểm danh
    tasks, taskRate: prog.length ? Math.round(prog.reduce((x, y) => x + y, 0) / prog.length) : null,
  };
}

// Thanh chia phần + chú thích. parts: [[nhãn, số lượng, lớp màu]]
const seg = parts => `<div class="seg" role="img" aria-label="${parts.map(p => p[0] + ' ' + p[1]).join(', ')}">${parts.filter(p => p[1]).map(p => `<i class="${p[2]}" style="flex:${p[1]}"></i>`).join('')}</div>
  <ul class="legend">${parts.map(p => `<li><i class="${p[2]}"></i>${p[0]} <b>${p[1]}</b></li>`).join('')}</ul>`;

function soldierSummary(u) {
  const mine = db.registrations.filter(r => r.userId === u.id && r.status === 'approved');
  const present = mine.filter(r => presentOf(r) === true);  // mỗi hoạt động có mặt = 1 hoạt động tham gia
  const tasks = db.tasks.filter(t => t.assignees.includes(u.id));
  const done = tasks.filter(t => (t.progress[u.id] || 0) >= 100).length;
  const suggest = RANKS[Math.max(0, 3 - present.length)];  // gợi ý: ≥3 hoạt động Xuất sắc, 2 Tốt, 1 Khá, 0 Chưa đạt
  return { present: present.length, joined: mine.length, tasks: tasks.length, done, suggest };
}

const VIEWS = {
  /* ===== Ban Chỉ Huy ===== */
  overview() {
    const s = stats();
    return `<h2>Tổng quan chiến dịch</h2>
    <div class="kpis">
      ${[['Chiến sĩ', s.soldiers], ['Lượt đăng ký', s.regs], ['Đơn chờ duyệt', s.pending], ['Hoàn thành nhiệm vụ', s.taskRate + '%'], ['Tỉ lệ có mặt', s.attendRate + '%']]
        .map(([l, v], i) => `<div class="kpi">${MAI(1 + i % 4, 26)}<span>${l}</span><strong>${v}</strong></div>`).join('')}
    </div>
    <div class="grid3">
      <div class="card"><h3>Đăng ký theo hoạt động</h3><div class="chart"><canvas id="c1" aria-label="Biểu đồ số đăng ký theo hoạt động"></canvas></div></div>
      <div class="card"><h3>Thống kê điểm danh</h3><div class="chart"><canvas id="c2" aria-label="Biểu đồ điểm danh"></canvas></div></div>
      <div class="card"><h3>Tiến độ từng nhiệm vụ</h3><div class="chart"><canvas id="c3" aria-label="Biểu đồ tiến độ từng nhiệm vụ"></canvas></div></div>
    </div>
    <h3>Thống kê theo hoạt động</h3><p class="muted">Bấm tên hoạt động để xem chi tiết.</p>
    <div class="card"><table class="act-stats">
      <thead><tr><th>Hoạt động</th><th>Lấp đầy chỉ tiêu</th><th>Có mặt</th><th>Nhiệm vụ</th></tr></thead>
      <tbody>${[...db.activities].sort((a, b) => a.date.localeCompare(b.date)).map(a => { const t = actStats(a); return `<tr>
        <td><button class="link-title" data-act="stats" data-id="${a.id}">${esc(a.title)}</button><small>${dateText(a)}</small></td>
        <td><div class="fill">${bar(t.fill)}</div><small>${t.filled}/${t.cap} ${isDonation(a) ? 'lượt ca' : 'chỗ'}${t.pending ? ` · ${t.pending} chờ duyệt` : ''}</small></td>
        <td>${t.present}/${t.approved}<small>${t.attendRate === null ? 'chưa điểm danh' : t.attendRate + '% có mặt'}</small></td>
        <td>${pctText(t.taskRate)}<small>${t.tasks.length} nhiệm vụ</small></td></tr>`; }).join('')}</tbody>
    </table></div>`;
  },

  activities() {
    if (attendAct && act(attendAct)) return attendanceView(act(attendAct));
    if (statsAct && act(statsAct)) return statsView(act(statsAct));
    if (donateAct && act(donateAct)) return donationView(act(donateAct));
    // hoạt động đã qua ngày kết thúc xuống mục "Đã hoàn thành", mới nhất ở trên
    const up = db.activities.filter(a => daysUntil(endOf(a)) >= 0).sort((a, b) => a.date.localeCompare(b.date));
    const done = db.activities.filter(a => daysUntil(endOf(a)) < 0).sort((a, b) => endOf(b).localeCompare(endOf(a)));
    const card = a => {
      const r = regsOf(a.id), ok = r.filter(x => x.status === 'approved').length;
      return `<article class="card act">
        <div class="date"><b>${a.date.slice(8)}</b><span>Th ${+a.date.slice(5, 7)}</span></div>
        <div class="body"><h3>${esc(a.title)}${kindTag(a)}</h3><p>${esc(a.place)} · ${dateText(a)} · ${whenText(a)}</p><p class="muted">${esc(a.desc)}</p>
          ${isDonation(a) ? `<p class="muted">Nhận: ${itemTypesOf(a).map(esc).join(', ')}</p>` : ''}
          <p>${isDonation(a) ? `<b>${ok}</b> chiến sĩ trực · ${daysOf(a).length} ngày × ${SHIFTS.length} ca · cần có mặt ≥ ${need(a)}/${totalShifts(a)} ca` : `<b>${r.length}</b> đăng ký · <b>${ok}</b>/${a.slots} đã duyệt`}</p></div>
        <div class="actions"><button class="btn" data-act="attend" data-id="${a.id}">Điểm danh</button>
          <button class="btn ghost" data-act="stats" data-id="${a.id}">Thống kê</button>
          ${isDonation(a) ? `<button class="btn ghost" data-act="donate" data-id="${a.id}">Sổ quyên góp (${donationsOf(a.id).length})</button>` : ''}
          <button class="btn ghost" data-act="excel" data-id="${a.id}">Xuất Excel</button>
          <button class="btn link" data-act="delAct" data-id="${a.id}">Xoá</button></div>
      </article>`;
    };
    return `<h2>Hoạt động</h2>
    <form data-form="addAct" class="card form-grid">
      <h3>Đăng hoạt động sắp diễn ra</h3>
      <label>Tên hoạt động<input name="title" required maxlength="120"></label>
      <label>Địa điểm<input name="place" required maxlength="120"></label>
      <label>Ngày bắt đầu<input name="date" type="date" required min="${today()}"></label>
      <label>Ngày kết thúc<input name="endDate" type="date" required min="${today()}" title="Chọn trùng ngày bắt đầu nếu hoạt động diễn ra trong ngày"></label>
      <label>Số lượng cần<input name="slots" type="number" min="1" value="20" required></label>
      <label>Loại hoạt động<select name="kind" data-kind><option value="">Hoạt động thường</option><option value="donation">Trực quyên góp</option></select></label>
      <label class="full" data-donation hidden>Các loại vật phẩm nhận quyên góp
        <input name="itemTypes" maxlength="300" placeholder="Quần áo, Sách vở, Nhu yếu phẩm" disabled>
        <small>Cách nhau bằng dấu phẩy. Người ghi sổ sẽ tick chọn trong các loại này. Mỗi ngày 4 ca; "Số lượng cần" tính cho mỗi ca.</small></label>
      <label class="full">Mô tả<textarea name="desc" rows="2" maxlength="600"></textarea></label>
      <button class="btn">Đăng hoạt động</button>
    </form>
    <h3>Sắp diễn ra (${up.length})</h3>
    <div class="list">${up.map(card).join('') || empty('Chưa có hoạt động sắp diễn ra.')}</div>
    ${done.length ? `<details class="done"${doneOpen ? ' open' : ''}><summary>Đã hoàn thành (${done.length})<small>Đã qua ngày kết thúc · mới nhất ở trên</small></summary>
      <div class="list">${done.map(card).join('')}</div></details>` : ''}`;
  },

  approvals() {
    const p = db.registrations.filter(r => r.status === 'pending');
    const done = db.registrations.filter(r => r.status !== 'pending').slice(-8).reverse();
    const row = (r, btns) => { const u = user(r.userId), a = act(r.actId); return `<tr><td>${esc(u.name)}<small>${esc(u.login)}</small></td><td>${esc(a?.title)}<small>${fmtDate(a?.date)}${r.shifts?.length ? ' · ' + shiftsText(r) : ''}</small></td><td>${btns}</td></tr>`; };
    return `<h2>Đơn đăng ký chờ duyệt</h2>
    ${p.length ? `<div class="card"><table class="cols3"><thead><tr><th>Chiến sĩ</th><th>Hoạt động</th><th></th></tr></thead><tbody>
      ${p.map(r => row(r, `<button class="btn sm" data-act="approve" data-id="${r.id}">Duyệt</button> <button class="btn sm ghost" data-act="reject" data-id="${r.id}">Từ chối</button>`)).join('')}</tbody></table>
      <p><button class="btn ghost sm" data-act="approveAll">Duyệt tất cả (${p.length})</button></p></div>` : empty('Không còn đơn nào chờ duyệt.')}
    <h3>Đã xử lý gần đây</h3>
    <div class="card"><table class="cols3"><thead><tr><th>Chiến sĩ</th><th>Hoạt động</th><th>Kết quả</th></tr></thead><tbody>${done.map(r => row(r, statusTag(r.status))).join('')}</tbody></table></div>`;
  },

  tasks() {
    return `<h2>Phân công nhiệm vụ</h2>
    <form data-form="addTask" class="card form-grid">
      <h3>Giao việc mới</h3>
      <label>Nhiệm vụ<input name="title" required maxlength="120"></label>
      <label>Hạn chót<input name="due" type="date" required min="${today()}"></label>
      <label class="full">Hoạt động<select name="act" data-pick-act required><option value="">— Chọn hoạt động —</option>${actOpts()}</select></label>
      <fieldset class="full pick"><legend>Giao cho chiến sĩ</legend><div data-pick-list>${pickList('')}</div></fieldset>
      <label class="full">Mô tả<textarea name="desc" rows="2" maxlength="600"></textarea></label>
      <button class="btn">Giao nhiệm vụ</button>
    </form>
    <div class="list">${db.tasks.map(t => `<article class="card">
      <div class="row"><h3>${esc(t.title)}</h3><span class="muted">Hạn ${fmtDate(t.due)}</span><button class="btn link" data-act="delTask" data-id="${t.id}">Xoá</button></div>
      ${act(t.actId) ? `<p class="muted">Hoạt động: ${esc(act(t.actId).title)}</p>` : ''}<p class="muted">${esc(t.desc)}</p>
      <ul class="people">${t.assignees.map(id => `<li>${esc(user(id).name)} ${bar(t.progress[id] || 0)}</li>`).join('')}</ul>
    </article>`).join('') || empty('Chưa giao nhiệm vụ nào.')}</div>`;
  },

  notify() {
    return `<h2>Gửi thông báo / nhắc nhở</h2>
    <form data-form="notify" class="card form-grid">
      <label class="full">Gửi tới<select name="act" data-pick-act required><option value="">— Chọn hoạt động —</option><option value="all">Tất cả chiến sĩ</option>${actOpts()}</select></label>
      <fieldset class="full pick"><legend>Người nhận</legend><div data-pick-list>${pickList('')}</div></fieldset>
      <label class="full">Tiêu đề<input name="title" required maxlength="120"></label>
      <label class="full">Nội dung<textarea name="body" rows="3" required maxlength="1000"></textarea></label>
      <label class="check"><input type="checkbox" name="email"> Gửi kèm email (mở ứng dụng mail với danh sách người nhận)</label>
      <button class="btn">Gửi thông báo</button>
    </form>
    <p class="muted">Hệ thống tự gửi nhắc nhở cho chiến sĩ 2 ngày trước hoạt động và trước hạn nhiệm vụ chưa hoàn thành.</p>
    <div class="list">${db.notifications.map(n => `<article class="card note"><div class="row"><h3>${esc(n.title)}${autoTag(n)}</h3><span class="muted">${fmtTime(n.time)}</span></div>
      <p>${esc(n.body)}</p><p class="muted">Tới: ${n.to === 'all' ? 'Tất cả' : n.to.map(id => esc(user(id).name)).join(', ')} · Đã đọc ${n.readBy.length}</p></article>`).join('')}</div>`;
  },

  evals() {
    return `<h2>Đánh giá & giấy chứng nhận</h2>
    <p class="muted">Xếp loại được gợi ý theo số hoạt động đã tham gia (từ 3 hoạt động: Xuất sắc, 2: Tốt, 1: Khá); BCH có thể chỉnh trước khi duyệt. Trực quyên góp được tính khi có mặt ít nhất 75% tổng số ca của hoạt động.</p>
    <div class="card"><table><thead><tr><th>Chiến sĩ</th><th>Hoạt động tham gia</th><th>Nhiệm vụ</th><th>Xếp loại</th><th></th></tr></thead><tbody>
    ${soldiers().map(u => {
      const s = soldierSummary(u), e = db.evals[u.id];
      return `<tr><td>${esc(u.name)}<small>${esc(u.login)}</small></td><td>${s.present}/${s.joined}</td><td>${s.done}/${s.tasks}</td>
      <td><select data-rank="${u.id}" aria-label="Xếp loại ${esc(u.name)}">${RANKS.map(r => `<option ${(e?.rank || s.suggest) === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
      <td>${e?.approved ? `<span class="tag approved">Đã duyệt</span> ${e.rank !== 'Chưa đạt' ? `<button class="btn sm" data-act="cert" data-id="${u.id}">Giấy chứng nhận</button>` : ''}`
        : `<button class="btn sm ghost" data-act="evalOk" data-id="${u.id}">Duyệt</button>`}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  },

  /* ===== Chiến sĩ ===== */
  browse() {
    const list = db.activities.filter(a => daysUntil(endOf(a)) >= 0).sort((a, b) => a.date.localeCompare(b.date));
    return `<h2>Hoạt động sắp diễn ra</h2><div class="list">${list.map(a => {
      const r = db.registrations.find(x => x.actId === a.id && x.userId === me.id);
      const full = regsOf(a.id).filter(x => x.status === 'approved').length >= a.slots;
      return `<article class="card act">
        <div class="date"><b>${a.date.slice(8)}</b><span>Th ${+a.date.slice(5, 7)}</span></div>
        <div class="body"><h3>${esc(a.title)}${kindTag(a)}</h3><p>${esc(a.place)} · ${dateText(a)}</p><p class="muted">${esc(a.desc)}</p>${isDonation(a) ? `<p class="muted">Nhận: ${itemTypesOf(a).map(esc).join(', ')}</p>${shiftForm(a, r)}` : ''}</div>
        <div class="actions">${isDonation(a) ? (r ? statusTag(r.status) : '') : r ? statusTag(r.status) : full ? '<span class="tag rejected">Đã đủ người</span>' : `<button class="btn" data-act="register" data-id="${a.id}">Đăng ký tham gia</button>`}</div>
      </article>`;
    }).join('') || empty('Chưa có hoạt động mới.')}</div>`;
  },

  mine() {
    if (donateAct && act(donateAct) && canDonate(act(donateAct))) return donationView(act(donateAct));
    const mine = db.registrations.filter(r => r.userId === me.id).map(r => ({ r, a: act(r.actId) })).filter(x => x.a).sort((x, y) => y.a.date.localeCompare(x.a.date));
    const e = db.evals[me.id], s = soldierSummary(me);
    return `<h2>Lịch sử hoạt động</h2>
    <div class="kpis">${[['Hoạt động đã tham gia', s.present], ['Hoạt động được duyệt', s.joined], ['Đơn chờ duyệt', mine.filter(x => x.r.status === 'pending').length]]
      .map(([l, v], i) => `<div class="kpi">${MAI(1 + i, 26)}<span>${l}</span><strong>${v}</strong></div>`).join('')}</div>
    ${e?.approved && e.rank !== 'Chưa đạt' ? `<div class="card banner">${MAI()} BCH đã xếp loại rèn luyện của bạn: <b>${e.rank}</b>. <button class="btn sm" data-act="cert" data-id="${me.id}">Xem giấy chứng nhận</button></div>` : ''}
    <div class="card"><table><thead><tr><th>Hoạt động</th><th>Ngày</th><th>Đơn</th><th>Điểm danh</th></tr></thead><tbody>
    ${mine.map(({ r, a }) => `<tr><td>${esc(a.title)}${kindTag(a)}${isDonation(a) && r.status === 'approved' ? `<br><button class="btn sm ghost" data-act="donate" data-id="${a.id}">Mở sổ quyên góp</button>` : ''}</td><td>${dateText(a)}</td><td>${statusTag(r.status)}</td>
      <td>${attendTag(r)}${r.shifts?.length ? `<small>Đăng ký ${shiftsText(r)}</small>` : ''}</td></tr>`).join('') || `<tr><td colspan="4">${empty('Bạn chưa đăng ký hoạt động nào.')}</td></tr>`}
    </tbody></table></div>`;
  },

  mytasks() {
    const list = db.tasks.filter(t => t.assignees.includes(me.id));
    return `<h2>Nhiệm vụ được giao</h2><div class="list">${list.map(t => {
      const p = t.progress[me.id] || 0;
      return `<article class="card"><div class="row"><h3>${esc(t.title)}</h3><span class="muted">Hạn ${fmtDate(t.due)}</span></div>
      ${act(t.actId) ? `<p class="muted">Hoạt động: ${esc(act(t.actId).title)}</p>` : ''}<p class="muted">${esc(t.desc)}</p>
      <label class="range">Tiến độ: <input type="range" min="0" max="100" step="10" value="${p}" data-progress="${t.id}" aria-label="Tiến độ ${esc(t.title)}"> <output>${p}%</output></label></article>`;
    }).join('') || empty('Chưa có nhiệm vụ nào.')}</div>`;
  },

  inbox() {
    const list = myNotifs();
    const html = `<h2>Thông báo từ Ban Chỉ Huy</h2><div class="list">${list.map(n => `<article class="card note ${n.readBy.includes(me.id) ? '' : 'unread'}">
      <div class="row"><h3>${esc(n.title)}${autoTag(n)}</h3><span class="muted">${fmtTime(n.time)}</span></div><p>${esc(n.body)}</p></article>`).join('') || empty('Chưa có thông báo.')}</div>`;
    list.forEach(n => { if (!n.readBy.includes(me.id)) n.readBy.push(me.id); });
    save();
    return html;
  },
};

function donationView(a) {
  const list = donationsOf(a.id).sort((x, y) => y.date.localeCompare(x.date) || y.at - x.at);
  return `<button class="btn link" data-act="back">← Quay lại</button>
  <h2>Sổ quyên góp: ${esc(a.title)}</h2><p class="muted">${dateText(a)} · ${esc(a.place)}</p>
  <form data-form="donate" class="card form-grid">
    <h3>Ghi nhận quyên góp</h3><input type="hidden" name="act" value="${a.id}">
    <label>Họ tên người quyên góp<input name="name" required maxlength="80" autocomplete="off"></label>
    <label>MSSV<input name="mssv" maxlength="12" pattern="[A-Za-z0-9]+" title="Chỉ gồm chữ và số" placeholder="Bỏ trống nếu không phải sinh viên" autocomplete="off"></label>
    <label>Số điện thoại liên lạc<input name="phone" type="tel" required pattern="(0|[+]84)([ .]?[0-9]){9}" title="10 số, bắt đầu bằng 0 hoặc +84" placeholder="0901 234 567" autocomplete="off"></label>
    <label>Ngày quyên góp<input name="date" type="date" required value="${today()}" max="${today()}"></label>
    <fieldset class="full pick"><legend>Vật phẩm quyên góp</legend>
      <div class="pick-grid">${itemTypesOf(a).map(t => `<label class="check"><input type="checkbox" name="items" value="${esc(t)}"> ${esc(t)}</label>`).join('')}</div></fieldset>
    <button class="btn">Lưu quyên góp</button>
  </form>
  <h3>Danh sách quyên góp (${list.length})</h3>
  ${list.length ? `<div class="card"><table class="donations"><thead><tr><th>Người quyên góp</th><th>Vật phẩm</th><th>Người nhập</th><th></th></tr></thead><tbody>
  ${list.map(d => `<tr><td>${esc(d.name)}<small>${d.mssv ? 'MSSV ' + esc(d.mssv) : 'Không có MSSV'}</small><small>SĐT ${esc(d.phone)}</small></td>
    <td>${esc(itemsText(d))}<small>Ngày quyên góp ${fmtDate(d.date)}</small></td>
    <td>${esc(user(d.by).name)}<small>${user(d.by).role === 'bch' ? 'BCH' : 'MSSV ' + esc(user(d.by).login)}</small><small>Nhập lúc ${fmtTime(d.at)}</small></td>
    <td>${me.role === 'bch' || d.by === me.id ? `<button class="btn link" data-act="delDon" data-id="${d.id}">Xoá</button>` : ''}</td></tr>`).join('')}
  </tbody></table></div>` : empty('Chưa có lượt quyên góp nào.')}
  ${me.role === 'bch' ? `<p class="page-actions"><button class="btn" data-act="excelDon" data-id="${a.id}">Xuất Excel tổng kết quyên góp</button></p>` : ''}`;
}

function statsView(a) {
  const s = actStats(a);
  const kpi = [['Lượt đăng ký', s.total], ['Đã duyệt', isDonation(a) ? s.approved : `${s.approved}<small>/${a.slots}</small>`], ['Tỉ lệ có mặt', pctText(s.attendRate)], ['Tiến độ nhiệm vụ', pctText(s.taskRate)]];
  return `<button class="btn link" data-act="back">← Danh sách hoạt động</button>
  <h2>Thống kê: ${esc(a.title)}</h2><p class="muted">${dateText(a)} · ${esc(a.place)} · ${whenText(a)}</p>
  <div class="kpis">${kpi.map(([l, v], i) => `<div class="kpi">${MAI(1 + i % 4, 26)}<span>${l}</span><strong>${v}</strong></div>`).join('')}</div>
  <div class="grid3">
    <div class="card"><h3>Đơn đăng ký</h3>
      ${seg([['Đã duyệt', s.approved, 'c-red'], ['Chờ duyệt', s.pending, 'c-gold'], ['Từ chối', s.rejected, 'c-line']])}
      <p class="sub">Lấp đầy chỉ tiêu (${s.filled}/${s.cap}${isDonation(a) ? ' lượt ca' : ''})</p><div class="fill">${bar(s.fill)}</div></div>
    <div class="card"><h3>Điểm danh</h3>
      ${isDonation(a) ? seg([[`Đạt (≥ ${need(a)}/${totalShifts(a)} ca)`, s.present, 'c-red'], ['Chưa đạt', s.absent, 'c-dark'], ['Chưa xong', s.unmarked, 'c-gold']])
        + `<p class="sub">Lượt ca có mặt / đã đăng ký theo ngày</p><ul class="legend">${daysOf(a).map(day => `<li>${fmtDate(day).slice(0, 5)} <b>${dayCount(a, day).join('/')}</b></li>`).join('')}</ul>`
        : daysOf(a).length > 1 ? seg([['Có mặt (≥ 1 ngày)', s.present, 'c-red'], ['Vắng cả hoạt động', s.absent, 'c-dark'], ['Chưa xong', s.unmarked, 'c-gold']])
          + `<p class="sub">Có mặt theo ngày</p><ul class="legend">${daysOf(a).map(day => `<li>${fmtDate(day).slice(0, 5)} <b>${regsOf(a.id).filter(r => r.status === 'approved' && r.att?.[day] === true).length}/${s.approved}</b></li>`).join('')}</ul>`
        : seg([['Có mặt', s.present, 'c-red'], ['Vắng', s.absent, 'c-dark'], ['Chưa điểm danh', s.unmarked, 'c-gold']])}</div>
    <div class="card"><h3>Nhiệm vụ của hoạt động</h3>
      ${s.tasks.length ? `<ul class="people stack">${s.tasks.map(t => `<li><span>${esc(t.title)}</span>${bar(avgProgress(t))}</li>`).join('')}</ul>` : '<p class="muted">Chưa giao nhiệm vụ nào cho hoạt động này.</p>'}</div>
    ${isDonation(a) ? `<div class="card"><h3>Quyên góp</h3><p><b>${donationsOf(a.id).length}</b> lượt quyên góp</p>
      ${donationsOf(a.id).length ? `<p class="sub">Theo loại vật phẩm</p><ul class="legend">${itemTypesOf(a).map(t => `<li>${esc(t)} <b>${donationsOf(a.id).filter(d => (d.items || []).includes(t)).length}</b></li>`).join('')}</ul>
      <p class="sub">Người nhập</p><ul class="legend">${[...new Set(donationsOf(a.id).map(d => d.by))].map(id => `<li>${esc(user(id).name)} <b>${donationsOf(a.id).filter(d => d.by === id).length}</b></li>`).join('')}</ul>` : ''}
      <p class="page-actions"><button class="btn sm ghost" data-act="donate" data-id="${a.id}">Mở sổ quyên góp</button><button class="btn sm ghost" data-act="excelDon" data-id="${a.id}">Xuất Excel</button></p></div>` : ''}
  </div>
  <p class="page-actions"><button class="btn" data-act="attend" data-id="${a.id}">Điểm danh</button><button class="btn ghost" data-act="excel" data-id="${a.id}">Xuất Excel</button></p>`;
}

function attendanceView(a) {
  const dn = isDonation(a), days = daysOf(a), multi = days.length > 1;
  // hoạt động nhiều ngày: điểm danh theo ngày đang chọn (mặc định hôm nay, hoặc ngày gần nhất)
  const day = days.includes(attendDay) ? attendDay : days.includes(today()) ? today() : days[today() < a.date ? 0 : days.length - 1];
  const r = regsOf(a.id).filter(x => x.status === 'approved' && (!dn || (x.shifts || []).some(k => keyDay(k) === day)));
  const sel = (name, v, label) => `<select name="${name}" aria-label="${label}"><option value="">–</option><option value="1" ${v === true ? 'selected' : ''}>Có mặt</option><option value="0" ${v === false ? 'selected' : ''}>Vắng</option></select>`;
  return `<button class="btn link" data-act="back">← Danh sách hoạt động</button>
  <h2>Điểm danh: ${esc(a.title)}</h2><p class="muted">${dateText(a)} · ${esc(a.place)}${dn ? ` · Có mặt ít nhất ${need(a)}/${totalShifts(a)} ca (75%) mới được ghi nhận tham gia` : multi ? ' · Có mặt ít nhất 1 ngày được ghi nhận tham gia' : ''}</p>
  ${days.length > 1 ? `<div class="day-pick" role="group" aria-label="Chọn ngày điểm danh"><span>Ngày điểm danh</span>${days.map(d =>
    `<button type="button" class="btn sm${d === day ? '' : ' ghost'}" data-act="attDay" data-day="${d}" aria-pressed="${d === day}">${fmtDate(d).slice(0, 5)}</button>`).join('')}</div>` : ''}
  ${r.length ? `<form data-form="attend" class="card"><input type="hidden" name="act" value="${a.id}"><table class="${dn ? 'shift-att' : ''}">
    <thead><tr><th>Chiến sĩ</th>${dn ? SHIFTS.map((t, i) => `<th>Ca ${i + 1}<small>${t}</small></th>`).join('') + '<th>Cả hoạt động</th>' : multi ? `<th>Ngày ${fmtDate(day).slice(0, 5)}</th><th>Cả hoạt động</th>` : '<th>Điểm danh</th>'}</tr></thead><tbody>
    ${r.map(x => { const u = user(x.userId), p = presentOf(x); return `<tr><td>${esc(u.name)}<small>${esc(u.login)}</small></td>
      ${dn ? SHIFTS.map((_, i) => { const k = sk(day, i); return `<td>${(x.shifts || []).includes(k) ? sel(`att_${x.id}_${k}`, x.att?.[k], `Ca ${i + 1} ${esc(u.name)}`) : '<small>Không đăng ký</small>'}</td>`; }).join('')
          + `<td>${hereCount(x)}/${totalShifts(a)} ca${p === true ? '<br><span class="tag approved">Đạt</span>' : p === false ? '<br><span class="tag rejected">Chưa đạt</span>' : ''}</td>`
        : multi ? `<td>${sel(`att_${x.id}_${day}`, x.att?.[day] ?? null, `Ngày ${fmtDate(day)} ${esc(u.name)}`)}</td><td>${attendTag(x)}</td>`
        : `<td>${sel(`present_${x.id}`, x.present, `Có mặt ${esc(u.name)}`)}</td>`}</tr>`; }).join('')}
    </tbody></table><p><button class="btn">Lưu điểm danh${days.length > 1 ? ' ngày ' + fmtDate(day).slice(0, 5) : ''}</button> <button type="button" class="btn ghost" data-act="excel" data-id="${a.id}">Xuất Excel (tất cả các ngày)</button></p></form>`
    : empty(dn ? `Chưa có chiến sĩ đăng ký ca ngày ${fmtDate(day)}.` : 'Chưa có chiến sĩ nào được duyệt cho hoạt động này.')}`;
}

// Chiến sĩ tự tick ca trực theo từng ngày; mỗi ngày chỉ mở chọn ca trong khung giờ của ngày đó
function shiftForm(a, r) {
  const mine = r?.shifts || [], days = daysOf(a).filter(d => d >= today());
  return `<form data-form="shifts" class="shifts"><input type="hidden" name="act" value="${a.id}">
    ${days.map(day => { const open = shiftOpen(day), [o] = shiftWindow(day);
      return `<fieldset class="pick"${open ? '' : ' disabled'}><legend>Ca trực ngày ${fmtDate(day)} <span class="tag auto">${open ? 'Đang mở chọn ca' : Date.now() < o ? `Mở lúc ${fmtTime(+o)}` : 'Đã khoá'}</span></legend>
        <div class="pick-grid">${SHIFTS.map((t, i) => { const k = sk(day, i), n = shiftCount(a, k), has = mine.includes(k);
          return `<label class="check"><input type="checkbox" name="shift" value="${k}"${has ? ' checked' : ''}${!has && n >= a.slots ? ' disabled' : ''}> Ca ${i + 1} · ${t} <small>${n}/${a.slots} người</small></label>`; }).join('')}</div></fieldset>`; }).join('')}
    <p class="muted">Cần có mặt ít nhất ${need(a)}/${totalShifts(a)} ca (75% số ca của hoạt động) để được ghi nhận tham gia. Mỗi ngày mở chọn ca từ 20:00 tối hôm trước đến 12:00 trưa hôm đó.</p>
    ${days.some(shiftOpen) ? `<button class="btn sm">${r ? 'Cập nhật ca trực' : 'Đăng ký ca trực'}</button>` : ''}
  </form>`;
}

const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(); // màu lấy từ token CSS

function drawCharts() {
  if (!window.Chart || !$('#c1') || charts.length) return;
  const RED = tok('--red-600'), GOLD = tok('--gold-400');
  Object.assign(Chart.defaults, { color: tok('--muted'), borderColor: tok('--peach-100') });
  Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif";
  Object.assign(Chart.defaults.plugins.legend, { position: 'bottom' });
  Chart.defaults.datasets.bar.maxBarThickness = 26;
  Object.assign(Chart.defaults.plugins.legend.labels, { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 14 });
  const A = [...db.activities].sort((a, b) => a.date.localeCompare(b.date));
  const cnt = (a, s) => regsOf(a.id).filter(r => r.status === s).length;
  // nhãn trục: tối đa 2 dòng ~16 ký tự, để Chart.js không cắt chữ ở mép trái
  const short = t => {
    const lines = [];
    for (const w of t.split(' ')) {
      const last = lines.at(-1);
      if (last && (last + ' ' + w).length <= 16) lines[lines.length - 1] = last + ' ' + w; else lines.push(w);
    }
    return lines.length > 2 ? [lines[0], lines[1] + '…'] : lines;
  };
  charts.push(new Chart($('#c1'), { type: 'bar', data: { labels: A.map(a => short(a.title)), datasets: [
    { label: 'Đã duyệt', data: A.map(a => cnt(a, 'approved')), backgroundColor: RED, borderRadius: 4 },
    { label: 'Chờ duyệt', data: A.map(a => cnt(a, 'pending')), backgroundColor: GOLD, borderRadius: 4 },
    { label: 'Từ chối', data: A.map(a => cnt(a, 'rejected')), backgroundColor: tok('--line-strong'), borderRadius: 4 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, ticks: { precision: 0 }, grid: { display: false } }, y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false } } } } }));
  const ap = db.registrations.filter(r => r.status === 'approved');
  charts.push(new Chart($('#c2'), { type: 'doughnut', data: { labels: ['Có mặt', 'Vắng', 'Chưa điểm danh'], datasets: [{
    data: [ap.filter(r => presentOf(r) === true).length, ap.filter(r => presentOf(r) === false).length, ap.filter(r => presentOf(r) === null).length],
    backgroundColor: [RED, tok('--red-900'), GOLD], borderColor: tok('--surface'), borderWidth: 3 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '62%' } }));
  charts.push(new Chart($('#c3'), { type: 'bar', data: { labels: db.tasks.map(t => short(t.title)), datasets: [{ label: 'Tiến độ TB (%)', data: db.tasks.map(avgProgress), backgroundColor: GOLD, borderRadius: 4 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { max: 100, ticks: { callback: v => v + '%' } }, y: { grid: { display: false }, ticks: { autoSkip: false } } }, plugins: { legend: { display: false } } } }));
}

const fileSlug = a => `${a.date}_${a.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/\W+/g, '-').toLowerCase()}`;

/* ---------- Excel: hàng tiêu đề đỏ chữ trắng, viền mảnh, sọc kem, trạng thái tô màu ---------- */
function xlStyles() {
  const c = n => ({ rgb: tok(n).slice(1).toUpperCase() });  // cùng màu với token giao diện
  const line = { style: 'thin', color: c('--line-strong') }, border = { top: line, bottom: line, left: line, right: line };
  const font = (o = {}) => ({ name: 'Arial', sz: 11, color: c('--ink'), ...o });
  const status = { 'Có mặt': '--success-fg', 'Đã duyệt': '--success-fg', 'Vắng': '--red-600', 'Từ chối': '--red-600', 'Chờ duyệt': '--warn-fg', 'Đạt': '--success-fg', 'Chưa đạt': '--red-600', 'Chưa điểm danh': '--warn-fg' };
  return {
    title: { font: font({ sz: 15, bold: true, color: c('--red-900') }), alignment: { vertical: 'center' } },
    info: { font: font({ color: c('--muted') }), alignment: { vertical: 'center' } },
    head: { font: font({ bold: true, color: { rgb: 'FFFFFF' } }), fill: { fgColor: c('--red-600') }, border, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } },
    label: { font: font({ bold: true }), fill: { fgColor: c('--cream-100') }, border, alignment: { vertical: 'center', wrapText: true } },
    cell: (v, striped, align = 'left') => ({ font: font(status[v] ? { bold: true, color: c(status[v]) } : {}), border,
      alignment: { horizontal: align, vertical: 'center', wrapText: true }, ...(striped && { fill: { fgColor: c('--cream-50') } }) }),
  };
}
const xlSet = (ws, r, c, s) => { const a = XLSX.utils.encode_cell({ r, c }); (ws[a] ||= { t: 's', v: '' }).s = s; };

// Trang bảng: tiêu đề + dòng thông tin, rồi bảng có lọc. cols: [[tên cột, độ rộng, căn lề]]
function xlTable(S, title, info, cols, rows) {
  if (!rows.length) rows = [['Chưa có dữ liệu']];
  const h = info.length + 2, last = cols.length - 1;
  const ws = XLSX.utils.aoa_to_sheet([[title], ...info.map(t => [t]), [], cols.map(c => c[0]), ...rows]);
  ws['!cols'] = cols.map(c => ({ wch: c[1] }));
  ws['!rows'] = [{ hpt: 26 }, ...info.map(() => ({ hpt: 18 })), { hpt: 8 }, { hpt: 30 }];
  ws['!merges'] = [title, ...info].map((_, r) => ({ s: { r, c: 0 }, e: { r, c: last } }));
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: h, c: 0 }, e: { r: h + rows.length, c: last } }) };
  xlSet(ws, 0, 0, S.title); info.forEach((_, i) => xlSet(ws, i + 1, 0, S.info));
  // cao hàng theo số dòng chữ ước tính (Excel không tự giãn khi đã đặt chiều cao), tối thiểu 22pt cho thoáng
  rows.forEach((row, i) => { const n = Math.max(1, ...cols.map((c, k) => Math.ceil(String(row[k] ?? '').length / c[1])));
    ws['!rows'][h + 1 + i] = { hpt: Math.max(22, n * 15 + 6) }; });
  cols.forEach((col, c) => {
    xlSet(ws, h, c, S.head);
    rows.forEach((row, i) => xlSet(ws, h + 1 + i, c, S.cell(row[c], i % 2 === 1, col[2])));
  });
  return ws;
}

// Trang tổng kết: các bảng nhỏ 2 cột xếp dọc. sections: [[[tiêu đề 1, tiêu đề 2], hàng[]]]
function xlSummary(S, title, info, sections) {
  const aoa = [[title], ...info.map(t => [t])], marks = [];
  for (const [head, rows] of sections) {
    const body = rows.length ? rows : [['Chưa có dữ liệu', '']];
    aoa.push([]); marks.push([aoa.length, body.length, head[1] === '']); aoa.push(head, ...body);  // head[1] '' = bảng thông tin, còn lại là bảng đếm
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 28 }, { wch: 50 }];
  ws['!rows'] = [{ hpt: 26 }];
  ws['!merges'] = [title, ...info].map((_, r) => ({ s: { r, c: 0 }, e: { r, c: 1 } }))
    .concat(marks.filter(m => m[2]).map(([r]) => ({ s: { r, c: 0 }, e: { r, c: 1 } })));
  xlSet(ws, 0, 0, S.title); info.forEach((_, i) => xlSet(ws, i + 1, 0, S.info));
  marks.forEach(([r0, n, info]) => {
    xlSet(ws, r0, 0, S.head); xlSet(ws, r0, 1, S.head); ws['!rows'][r0] = { hpt: 24 };
    for (let i = 1; i <= n; i++) {
      xlSet(ws, r0 + i, 0, S.label); xlSet(ws, r0 + i, 1, S.cell(null, false, info ? 'left' : 'center')); ws['!rows'][r0 + i] = { hpt: 21 };
    }
  });
  return ws;
}

function exportExcel(a) {
  if (!window.XLSX) return toast('Chưa tải được thư viện Excel, kiểm tra kết nối mạng.');
  const S = xlStyles(), regs = regsOf(a.id), ok = regs.filter(r => r.status === 'approved'), dn = isDonation(a), multi = !dn && daysOf(a).length > 1;
  const word = v => v === true ? 'Có mặt' : v === false ? 'Vắng' : '';
  const result = r => { const p = presentOf(r); return dn || multi ? (p === true ? 'Đạt' : p === false ? 'Chưa đạt' : '') : word(p); };
  const yes = ok.filter(r => presentOf(r) === true).length, no = ok.filter(r => presentOf(r) === false).length;
  const info = [`Hoạt động: ${a.title}`, `Ngày: ${dateText(a)}   ·   Địa điểm: ${a.place}`,
    dn ? `Chiến sĩ trực: ${ok.length}   ·   Cần có mặt ≥ ${need(a)}/${totalShifts(a)} ca   ·   Đạt: ${yes}   ·   Chưa đạt: ${no}   ·   Xuất lúc: ${fmtTime(Date.now())}`
      : multi ? `Đã duyệt: ${ok.length}/${a.slots}   ·   Đạt (có mặt ≥ 1 ngày): ${yes}   ·   Chưa đạt: ${no}   ·   Xuất lúc: ${fmtTime(Date.now())}`
      : `Đăng ký: ${regs.length}   ·   Đã duyệt: ${ok.length}/${a.slots}   ·   Có mặt: ${yes}   ·   Vắng: ${no}   ·   Xuất lúc: ${fmtTime(Date.now())}`];
  const base = [['STT', 5, 'center'], ['MSSV', 12, 'center'], ['Họ tên', 24], ['Email', 30], ['Trạng thái đơn', 14, 'center']];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, xlTable(S, dn ? 'TỔNG HỢP ĐIỂM DANH TRỰC QUYÊN GÓP' : multi ? 'TỔNG HỢP ĐIỂM DANH' : 'DANH SÁCH ĐIỂM DANH', info,
    dn ? [...base, ['Số ca đăng ký', 12, 'center'], ['Số ca có mặt', 12, 'center'], ['Ghi nhận tham gia', 16, 'center']]
      : multi ? [...base, ['Số ngày có mặt', 14, 'center'], ['Ghi nhận tham gia', 16, 'center']] : [...base, ['Điểm danh', 12, 'center']],
    regs.map((r, i) => { const u = user(r.userId); return [i + 1, u.login, u.name, u.email, { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' }[r.status],
      ...(dn ? [(r.shifts || []).length, `${hereCount(r)}/${totalShifts(a)}`, result(r)] : multi ? [`${daysHere(r, a)}/${daysOf(a).length}`, result(r)] : [result(r)])]; })),
    dn || multi ? 'Tổng hợp' : 'Điểm danh');
  if (multi) {  // mỗi chiến sĩ mỗi ngày một dòng
    const rows = [];
    for (const day of daysOf(a)) for (const r of ok) { const u = user(r.userId); rows.push([rows.length + 1, fmtDate(day), u.login, u.name, word(r.att?.[day]) || 'Chưa điểm danh']); }
    XLSX.utils.book_append_sheet(wb, xlTable(S, 'CHI TIẾT ĐIỂM DANH THEO NGÀY', info.slice(0, 2),
      [['STT', 5, 'center'], ['Ngày', 12, 'center'], ['MSSV', 12, 'center'], ['Họ tên', 24], ['Điểm danh', 15, 'center']], rows), 'Chi tiết theo ngày');
  }
  if (dn) {  // mỗi ca đã đăng ký là một dòng, đủ mọi ngày của hoạt động
    const rows = [];
    for (const day of daysOf(a)) SHIFTS.forEach((t, i) => {
      for (const r of ok) if ((r.shifts || []).includes(sk(day, i))) {
        const u = user(r.userId); rows.push([rows.length + 1, fmtDate(day), `Ca ${i + 1}`, t, u.login, u.name, word(r.att?.[sk(day, i)]) || 'Chưa điểm danh']);
      }
    });
    XLSX.utils.book_append_sheet(wb, xlTable(S, 'CHI TIẾT ĐIỂM DANH THEO CA', info.slice(0, 2),
      [['STT', 5, 'center'], ['Ngày', 12, 'center'], ['Ca', 7, 'center'], ['Giờ', 13, 'center'], ['MSSV', 12, 'center'], ['Họ tên', 24], ['Điểm danh', 15, 'center']], rows), 'Chi tiết theo ca');
  }
  XLSX.writeFile(wb, `diem-danh_${fileSlug(a)}.xlsx`);
}

// File tổng kết quyên góp của một hoạt động: trang "Tổng kết" + trang "Sổ quyên góp"
function exportDonations(a) {
  if (!window.XLSX) return toast('Chưa tải được thư viện Excel, kiểm tra kết nối mạng.');
  const S = xlStyles(), at = fmtTime(Date.now());
  const list = donationsOf(a.id).sort((x, y) => x.date.localeCompare(y.date) || x.at - y.at);
  const byDay = {}, byWho = {};
  list.forEach(d => { byDay[d.date] = (byDay[d.date] || 0) + 1; byWho[d.by] = (byWho[d.by] || 0) + 1; });
  const summary = xlSummary(S, 'TỔNG KẾT QUYÊN GÓP', [`Xuất lúc: ${at}`], [
    [['Thông tin chung', ''], [['Hoạt động', a.title], ['Ngày', dateText(a)], ['Địa điểm', a.place], ['Tổng lượt quyên góp', list.length],
      ['Số người quyên góp', new Set(list.map(d => d.name.toLowerCase() + '|' + d.phone)).size]]],
    [['Loại vật phẩm', 'Số lượt'], itemTypesOf(a).map(t => [t, list.filter(d => (d.items || []).includes(t)).length])],
    [['Ngày quyên góp', 'Số lượt'], Object.entries(byDay).map(([d, n]) => [fmtDate(d), n])],
    [['Người nhập', 'Số lượt đã nhập'], Object.entries(byWho).map(([id, n]) => [user(id).name, n])],
  ]);
  const ws = xlTable(S, 'SỔ QUYÊN GÓP', [`Hoạt động: ${a.title}`, `Ngày: ${dateText(a)}   ·   Địa điểm: ${a.place}   ·   Tổng: ${list.length} lượt   ·   Xuất lúc: ${at}`],
    [['STT', 5, 'center'], ['Họ tên', 24], ['MSSV', 12, 'center'], ['Vật phẩm quyên góp', 34], ['Ngày quyên góp', 14, 'center'],
     ['SĐT liên lạc', 14, 'center'], ['Người nhập', 22], ['MSSV người nhập', 14, 'center'], ['Thời điểm nhập', 17, 'center']],
    list.map((d, i) => [i + 1, d.name, d.mssv || '–', itemsText(d), fmtDate(d.date), d.phone, user(d.by).name, user(d.by).role === 'bch' ? 'BCH' : user(d.by).login, fmtTime(d.at)]));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, summary, 'Tổng kết'); XLSX.utils.book_append_sheet(wb, ws, 'Sổ quyên góp');
  XLSX.writeFile(wb, `quyen-gop_${fileSlug(a)}.xlsx`);
}

function showCert(id) {
  const u = user(id), e = db.evals[id], s = soldierSummary(u);
  const c = $('#cert');
  c.innerHTML = `<div class="cert-page">
    <img src="asset/logo-strip.png" alt="" class="cert-strip">
    <p class="cert-kicker">Ban Chỉ Huy Chiến dịch Xuân Tình Nguyện lần thứ XIX – năm 2027</p>
    <h1>Giấy Chứng Nhận</h1>
    <p>Chứng nhận đồng chí</p><h2>${esc(u.name)}</h2>
    <p>MSSV ${esc(u.login)}</p>
    <p>Đã hoàn thành nhiệm vụ chiến sĩ Chiến dịch Xuân Tình Nguyện năm 2027<br>với ${s.present} hoạt động tham gia, xếp loại rèn luyện: <b>${esc(e.rank)}</b>.</p>
    <p class="cert-date">TP. Hồ Chí Minh, ngày ${fmtDate(e.date)}<br><b>T/M Ban Chỉ Huy</b></p>
    <div class="cert-mai">${MAI(1, 40)}${MAI(2, 32)}${MAI(3, 40)}</div>
    <p class="no-print"><button class="btn" data-act="print">In / Lưu PDF</button> <button class="btn ghost" data-act="closeCert">Đóng</button></p>
  </div>`;
  c.hidden = false;
}

/* ---------- Events ---------- */
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const id = b.dataset.id, r = db.registrations.find(x => x.id === id);
  switch (b.dataset.act) {
    case 'tab': tab = b.dataset.k; attendAct = statsAct = donateAct = null; break;
    case 'logout': me = null; sessionStorage.removeItem('xtn-me'); break;
    case 'attend': attendAct = id; attendDay = null; statsAct = donateAct = null; break;
    case 'attDay': attendDay = b.dataset.day; break;
    case 'stats': tab = 'activities'; statsAct = id; attendAct = donateAct = null; scrollTo(0, 0); break;
    case 'donate': donateAct = id; attendAct = statsAct = null; scrollTo(0, 0); break;
    case 'back': attendAct = statsAct = donateAct = null; break;
    case 'delDon': {
      const d = db.donations.find(x => x.id === id);
      if (!d || !(me.role === 'bch' || d.by === me.id) || !confirm(`Xoá lượt quyên góp của ${d.name}?`)) return;
      db.donations = db.donations.filter(x => x.id !== id); save(); break;
    }
    case 'excel': return exportExcel(act(id));
    case 'excelDon': return me.role === 'bch' && act(id) && exportDonations(act(id));
    case 'delAct':
      if (!confirm('Xoá hoạt động này cùng toàn bộ đơn đăng ký, điểm danh và sổ quyên góp?')) return;
      db.activities = db.activities.filter(a => a.id !== id); db.registrations = db.registrations.filter(x => x.actId !== id);
      db.donations = db.donations.filter(x => x.actId !== id); save(); break;
    case 'approve': case 'reject': {
      r.status = b.dataset.act === 'approve' ? 'approved' : 'rejected';
      notify([r.userId], `Đơn đăng ký ${r.status === 'approved' ? 'đã được duyệt' : 'bị từ chối'}`, `Hoạt động: ${act(r.actId)?.title}`, true); save(); break;
    }
    case 'approveAll':
      db.registrations.filter(x => x.status === 'pending').forEach(x => { x.status = 'approved'; notify([x.userId], 'Đơn đăng ký đã được duyệt', `Hoạt động: ${act(x.actId)?.title}`, true); });
      save(); break;
    case 'delTask':
      if (!confirm('Xoá nhiệm vụ này?')) return;
      db.tasks = db.tasks.filter(t => t.id !== id); save(); break;
    case 'evalOk': {
      const rank = document.querySelector(`[data-rank="${id}"]`).value;
      db.evals[id] = { rank, approved: true, date: today() };
      notify([id], 'Kết quả rèn luyện đã được duyệt', `Xếp loại của bạn: ${rank}.`, true); save(); break;
    }
    case 'cert': return showCert(id);
    case 'print': return window.print();
    case 'closeCert': $('#cert').hidden = true; return;
    case 'register': {
      const a = act(id);
      if (db.registrations.some(x => x.actId === id && x.userId === me.id)) return;
      db.registrations.push({ id: uid(), actId: id, userId: me.id, status: 'pending', present: null });
      save(); toast(`Đã gửi đơn đăng ký "${a.title}". Chờ BCH duyệt nhé!`); break;
    }
    default: return;
  }
  render();
});

// Danh sách checkbox chiến sĩ đã được duyệt vào hoạt động; mặc định tick hết.
function pickList(actId) {
  if (!actId) return '<p class="muted">Chọn hoạt động để hiện danh sách chiến sĩ.</p>';
  const ids = actId === 'all' ? soldiers().map(u => u.id) : regsOf(actId).filter(r => r.status === 'approved').map(r => r.userId);
  if (!ids.length) return '<p class="muted">Hoạt động này chưa có chiến sĩ nào được duyệt.</p>';
  return `<label class="check all"><input type="checkbox" data-all checked> Chọn tất cả (${ids.length})</label>
    <div class="pick-grid">${ids.map(id => `<label class="check"><input type="checkbox" name="uid" value="${id}" checked> ${esc(user(id).name)} <small>${esc(user(id).login)}</small></label>`).join('')}</div>`;
}

document.addEventListener('change', ev => {
  const t = ev.target, f = t.form;
  if (t.name === 'date' && f?.dataset.form === 'addAct') { f.endDate.min = t.value; if (!f.endDate.value || f.endDate.value < t.value) f.endDate.value = t.value; }
  if ('pickAct' in t.dataset) f.querySelector('[data-pick-list]').innerHTML = pickList(t.value);
  if ('kind' in t.dataset) {  // hiện ô loại vật phẩm khi chọn "Trực quyên góp"
    const on = t.value === 'donation';
    f.querySelectorAll('[data-donation]').forEach(box => { const i = box.querySelector('input'); box.hidden = !on; i.disabled = !on; i.required = on; });
  }
  if ('all' in t.dataset) f.querySelectorAll('input[name=uid]').forEach(c => c.checked = t.checked);
  if (t.name === 'uid' && f.querySelector('[data-all]')) f.querySelector('[data-all]').checked = [...f.querySelectorAll('input[name=uid]')].every(c => c.checked);
  if (t.dataset.progress) {
    const task = db.tasks.find(x => x.id === t.dataset.progress);
    task.progress[me.id] = +t.value; save(); toast(+t.value === 100 ? 'Hoàn thành nhiệm vụ, cảm ơn bạn!' : 'Đã cập nhật tiến độ');
  }
});
document.addEventListener('toggle', ev => { if (ev.target.matches?.('details.done')) doneOpen = ev.target.open; }, true); // toggle không nổi bọt nên bắt ở pha capture
document.addEventListener('input', ev => { if (ev.target.dataset.progress) ev.target.nextElementSibling.value = ev.target.value + '%'; });

const actOpts = () => [...db.activities].sort((a, b) => a.date.localeCompare(b.date))
  .map(a => `<option value="${a.id}">${esc(a.title)} · ${fmtDate(a.date)}</option>`).join('');

document.addEventListener('submit', ev => {
  const f = ev.target, kind = f.dataset.form; if (!kind) return;
  ev.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  switch (kind) {
    case 'login': {
      const u = db.users.find(x => x.login === v.login.trim() && x.pass === v.pass);
      if (!u) return toast('Sai tài khoản hoặc mật khẩu.');
      me = u; sessionStorage.setItem('xtn-me', u.id); tab = null; break;
    }
    case 'donate': {
      const a = act(v.act); if (!a || !canDonate(a)) return;
      const items = new FormData(f).getAll('items').filter(x => itemTypesOf(a).includes(x));
      if (!v.name.trim()) return toast('Điền họ tên người quyên góp.');
      if (!items.length) return toast('Chọn ít nhất một loại vật phẩm.');
      db.donations.push({ id: uid(), actId: a.id, name: v.name.trim(), mssv: v.mssv.trim().toUpperCase(), items,
        date: v.date, phone: v.phone.replace(/[ .]/g, ''), by: me.id, at: Date.now() });
      save(); toast('Đã ghi nhận quyên góp.'); break;
    }
    case 'addAct': {
      const donation = v.kind === 'donation';
      const itemTypes = donation ? [...new Set((v.itemTypes || '').split(',').map(x => x.trim()).filter(Boolean))].slice(0, 20) : [];
      if (donation && !itemTypes.length) return toast('Nhập ít nhất một loại vật phẩm nhận quyên góp.');
      const endDate = v.endDate || v.date;
      if (endDate < v.date) return toast('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
      if ((new Date(endDate) - new Date(v.date)) / 864e5 > 30) return toast('Hoạt động kéo dài tối đa 31 ngày.');
      db.activities.push({ id: uid(), title: v.title.trim(), date: v.date, endDate, place: v.place.trim(), desc: v.desc.trim(), slots: Math.max(1, +v.slots), kind: donation ? 'donation' : '', itemTypes });
      notify('all', `Hoạt động mới: ${v.title.trim()}`, `${endDate > v.date ? `Từ ${fmtDate(v.date)} đến ${fmtDate(endDate)}` : `Ngày ${fmtDate(v.date)} (trong ngày)`} tại ${v.place.trim()}. Đăng ký ngay!`, true);
      save(); toast('Đã đăng hoạt động và thông báo tới chiến sĩ.'); break;
    }
    case 'addTask': {
      const ids = [...f.querySelectorAll('input[name=uid]:checked')].map(c => c.value);
      if (!ids.length) return toast('Chọn ít nhất một chiến sĩ.');
      db.tasks.unshift({ id: uid(), actId: v.act, title: v.title.trim(), desc: v.desc.trim(), due: v.due, assignees: ids, progress: Object.fromEntries(ids.map(i => [i, 0])), reminded: false });
      notify(ids, `Nhiệm vụ mới: ${v.title.trim()}`, `Hạn chót ${fmtDate(v.due)}. ${v.desc.trim()}`, true);
      save(); toast(`Đã giao cho ${ids.length} chiến sĩ.`); break;
    }
    case 'notify': {
      const boxes = [...f.querySelectorAll('input[name=uid]')], picked = boxes.filter(c => c.checked).map(c => c.value);
      if (!picked.length) return toast('Chọn ít nhất một người nhận.');
      // giữ 'all' khi gửi cả đơn vị để chiến sĩ đăng ký sau vẫn thấy thông báo
      const ids = v.act === 'all' && picked.length === boxes.length ? 'all' : picked;
      notify(ids, v.title.trim(), v.body.trim()); save();
      if (v.email) {
        const mails = (ids === 'all' ? soldiers() : ids.map(user)).map(u => u.email).join(',');
        location.href = `mailto:?bcc=${encodeURIComponent(mails)}&subject=${encodeURIComponent('[XTN 2027] ' + v.title.trim())}&body=${encodeURIComponent(v.body.trim())}`;
      }
      toast('Đã gửi thông báo.'); break;
    }
    case 'attend': {
      if (me.role !== 'bch') return toast('Chỉ Ban Chỉ Huy được điểm danh.');
      const a = act(v.act); if (!a) return;
      for (const r of regsOf(a.id)) {
        if ('present_' + r.id in v) r.present = v['present_' + r.id] === '' ? null : v['present_' + r.id] === '1';
        // nhiều ngày: khoá là ngày (hoạt động thường) hoặc ngày#ca (quyên góp); form chỉ có ô của ngày đang chọn
        for (const k of [...daysOf(a), ...(r.shifts || [])]) {
          const n = `att_${r.id}_${k}`;
          if (n in v) (r.att ||= {})[k] = v[n] === '' ? null : v[n] === '1';
        }
      }
      save(); toast('Đã lưu điểm danh.'); break;
    }
    case 'shifts': {
      const a = act(v.act);
      if (!a || !isDonation(a) || me.role !== 'cs') return;
      const open = daysOf(a).filter(shiftOpen);
      if (!open.length) return toast('Đã ngoài giờ chọn ca (mở 20:00 tối hôm trước, khoá 12:00 trưa ngày trực).');
      const r = db.registrations.find(x => x.actId === a.id && x.userId === me.id), had = r?.shifts || [];
      const picked = new FormData(f).getAll('shift').filter(k => open.includes(keyDay(k)) && SHIFTS[keyCa(k)]);
      // chỉ thay ca của ngày đang mở; ca của ngày đã khoá giữ nguyên
      const next = [...had.filter(k => !open.includes(keyDay(k))), ...picked].sort();
      if (!next.length) return toast('Chọn ít nhất một ca trực.');
      const full = picked.find(k => !had.includes(k) && shiftCount(a, k) >= a.slots);
      if (full) return toast(`Ca ${keyCa(full) + 1} ngày ${fmtDate(keyDay(full))} đã đủ người.`);
      // tự tick là đăng ký luôn, không chờ BCH duyệt vì giờ chọn ca chỉ mở từ tối hôm trước
      if (r) r.shifts = next;
      else db.registrations.push({ id: uid(), actId: a.id, userId: me.id, status: 'approved', present: null, shifts: next, att: {} });
      save(); toast(`Đã lưu ca trực: ${shiftsText({ shifts: next })}.`); break;
    }
  }
  render();
});

render();
