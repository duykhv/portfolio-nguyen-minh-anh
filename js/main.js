(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const HOA = s => `<img src="assets/img/hoa.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2}px">`, CANH = (s, c) => `<b style="display:block;width:${s}px;height:${s * .72}px;margin:${-s / 2}px;border-radius:80% 0 80% 20%;background:${c || (Math.random() < .5 ? '#f7b3aa' : '#f4978a')}"></b>`;
/* chuột rắc cánh đào, chạm vào thì hoa bung ra */
const vet = (x, y) => { const s = ng(9, 18); ban(CANH(s), x, y, [{ transform: 'rotate(0deg)', opacity: .95 }, { transform: `translate(${ng(-40, 40)}px,${ng(50, 110)}px) rotate(${ng(-260, 260)}deg)`, opacity: 0 }], ng(1000, 1700)); };
const no = (x, y) => { ban(HOA(74), x, y, [{ transform: 'scale(0) rotate(-120deg)', opacity: 1 }, { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .5 }, { transform: 'scale(1.15) rotate(30deg)', opacity: 0 }], 900, 'cubic-bezier(.2,.9,.3,1)'); for (let i = 0; i < 12; i++) { const g = i / 12 * 6.28 + ng(-.2, .2), r = ng(70, 150); ban(CANH(ng(12, 24)), x, y, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) rotate(${ng(-200, 200)}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(g) * r * 1.2}px,${Math.sin(g) * r + 130}px) rotate(${ng(-420, 420)}deg)`, opacity: 0 }], ng(1300, 2100), 'cubic-bezier(.2,.7,.5,1)'); } };

/* mặt hồ gợn sóng */
const gon = (cha, x, y) => { for (let i = 0; i < 3; i++) { const e = document.createElement('i'); e.className = 'song-nuoc'; e.style.left = x + 'px'; e.style.top = y + 'px'; cha.append(e); e.animate([{ transform: 'scale(.05)', opacity: .95 }, { transform: 'scale(1)', opacity: 0 }], { duration: 2100, delay: i * 330, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); } };
{ const c = $('#dau .canh'), h = $('.ho'); h.addEventListener('click', e => { const r = c.getBoundingClientRect(); gon(c, (e.clientX || innerWidth * .4) - r.left, (e.clientY || innerHeight * .88) - r.top); }); setInterval(() => { if ($('#dau').classList.contains('song') && !document.hidden) gon(c, c.offsetWidth * ng(.38, .8), c.offsetHeight * ng(.82, .95)); }, 2600); }

/* viết chữ đúng thứ tự nét */
const vietChu = (g, nhip = 420) => { const N = $$('.net', g); N.forEach((n, i) => { n.getAnimations().forEach(a => a.cancel()); n.animate([{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], { duration: nhip * .95, delay: i * nhip, easing: 'ease-in-out', fill: 'backwards' }); }); return N.length * nhip; };
$$('.o-chu').forEach(o => o.addEventListener('click', () => vietChu(o)));
$$('.tranh').forEach(t => { nghieng(t, $('.mon', t), 13); });

/* đổi ảnh trong cổng tròn */
{ const A = $$('.anh img'), N = $$('.chon button'); let k = 0; const doi = i => { if (i === k) return; A.forEach(a => a.classList.remove('cu')); A[k].classList.remove('hien'); A[k].classList.add('cu'); A[i].classList.add('hien'); N[k].classList.remove('dang'); N[i].classList.add('dang'); k = i; }; let tay = 0; N.forEach((n, i) => n.addEventListener('click', () => { tay = performance.now(); doi(i); })); setInterval(() => { if (performance.now() - tay > 12000 && $('#gioi-thieu').classList.contains('song') && !document.hidden) doi((k + 1) % 3); }, 5000); A.forEach(a => a.loading = 'eager'); }

/* ô tập viết */
{
  const cv = $('#viet canvas'), g = cv.getContext('2d'), mau = $('.v-mau'), nghia = $('.v-nghia'), Y = { 学: ['xué', 'Học'], 理: ['lǐ', 'Lý, sắp xếp'], 寻: ['xún', 'Tầm, tìm kiếm'], 问: ['wèn', 'Vấn, đặt câu hỏi'], 合: ['hé', 'Hợp, chung sức'], 创: ['chuàng', 'Sáng, sáng tạo'], 信: ['xìn', 'Tín, trung thực'] };
  let cu = null, day = 0, het; const xoa = () => g.clearRect(0, 0, 720, 720), cho2 = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 720, (e.clientY - r.top) / r.height * 720]; };
  const xemMau = () => { clearTimeout(het); mau.classList.add('ro'); het = setTimeout(() => mau.classList.remove('ro'), vietChu(mau, 480) + 900); };
  cv.addEventListener('pointerdown', e => { cu = cho2(e); day = 30; cv.setPointerCapture(e.pointerId); g.fillStyle = '#173f3c'; g.beginPath(); g.arc(...cu, 15, 0, 7); g.fill(); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (!cu) return; const p = cho2(e), d = Math.hypot(p[0] - cu[0], p[1] - cu[1]); day += (kep(46 - d * .55, 16, 46) - day) * .3; g.strokeStyle = '#173f3c'; g.lineCap = 'round'; g.lineWidth = day; g.beginPath(); g.moveTo(...cu); g.lineTo(...p); g.stroke(); cu = p; });
  ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => cu = null));
  $('#vXoa').onclick = xoa; $('#vXem').onclick = () => { xoa(); xemMau(); };
  $$('.v-chon button').forEach(b => b.addEventListener('click', () => { $$('.v-chon button').forEach(x => x.classList.toggle('dang', x === b)); const s = $('svg', b).cloneNode(true); s.innerHTML = s.innerHTML.replace(/m(\d)-/g, 'x$1-'); mau.replaceChildren(s); nghia.innerHTML = `<b>${Y[b.dataset.chu][0]}</b> ${Y[b.dataset.chu][1]}`; xoa(); xemMau(); }));
  new MutationObserver((d, o) => { if ($('#viet').classList.contains('da')) { o.disconnect(); setTimeout(xemMau, 500); } }).observe($('#viet'), { attributes: true, attributeFilter: ['class'] });
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/ca.webp" alt="" style="rotate:60deg">';
/* phần nào hiện lần đầu thì có đàn hạc và gió hoa bay ngang */
const GIO = () => { const w = innerWidth, y0 = ng(.2, .5) * innerHeight; for (let i = 0; i < 3; i++) { const s = 120 - i * 26; ban(`<img src="assets/img/hac.webp" alt="" style="display:block;width:${s}px;max-width:none">`, -150 - i * 90, y0 + i * 50, [{ transform: 'rotate(4deg)' }, { transform: `translate(${w * .5}px,-90px) rotate(-6deg)`, offset: .5 }, { transform: `translate(${w + 460}px,-200px) rotate(2deg)` }], 2700, 'ease-in-out'); } for (let i = 0; i < 9; i++) ban(CANH(ng(13, 28)), -30, ng(.05, .9) * innerHeight, [{ transform: 'none' }, { transform: `translate(${w * .5}px,${ng(-90, 90)}px) rotate(${ng(200, 500)}deg)`, offset: .5 }, { transform: `translate(${w + 90}px,${ng(-140, 160)}px) rotate(${ng(600, 1100)}deg)` }], ng(1700, 2900), 'ease-in-out'); };
/* thả đèn hoa: đèn bay lên rồi nở thành pháo hoa cánh đào */
{
  const san = $('#ket'), troi = $('.troi-dem'), MP = ['#f4978a', '#fff3d6', '#ffffff', '#e5695a'], co = () => kep(innerWidth * .08, 70, 180);
  const thaDen = (x, y) => { const s = ng(58, 96), h = san.offsetHeight, e = document.createElement('img'); e.src = 'assets/img/den.webp'; e.alt = ''; e.style.cssText = `position:absolute;left:${x - s / 2}px;top:${y - s * .7}px;width:${s}px;max-width:none`; troi.append(e); e.animate([{ transform: `translate(${ng(-60, 60)}px,${h * .8 - y}px) scale(.3) rotate(-8deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1, offset: .86 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 2300, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'both' }).onfinish = () => e.remove(); setTimeout(() => phaoHoa(troi, x, y, MP, 'tron', co()), 1150); };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); thaDen(e.clientX, Math.min(e.clientY - r.top, r.height * .6)); });
  const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) thaDen((Math.random() < .5 ? ng(.08, .26) : ng(.74, .92)) * innerWidth, ng(.2, .44) * san.offsetHeight); setTimeout(hoi, ng(2300, 3900)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
