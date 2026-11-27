/* ============================================================================
   업무 사례 페이지 (cases.html) 동작
   ----------------------------------------------------------------------------
   주소 뒤에 ?변호사 를 붙여 어느 변호사의 사례를 볼지 정합니다.
       cases.html?lawyer=jurak   → 변호사 이주락
       cases.html?lawyer=bora    → 변호사 이보라
   (jurak / bora 는 content.js 의 lawyers 목록에 있는 id 값입니다)
   아무것도 안 붙이면 첫 번째 변호사가 나옵니다.
   ============================================================================ */
(function () {
'use strict';

var C = window.SITE_CONTENT || {};
var R = window.SiteRender;
var $  = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

function el(tag, cls, html) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

var LAWYERS = C.lawyers || [];
var CS = C.cases || {};

/* ── 어느 변호사인지 정하기 ── */
var wanted = new URLSearchParams(location.search).get('lawyer');
var idx = 0;
if (wanted) {
  var found = LAWYERS.findIndex(function (L) { return L.id === wanted; });
  if (found >= 0) idx = found;
}
var L = LAWYERS[idx];

if (!L) {
  $('#casePage').innerHTML = '<p class="case-loading">변호사 정보를 찾을 수 없습니다.</p>';
  return;
}

/* ── 머리말 ── */
var pageName = L.name + ' ' + (L.role || '변호사');
document.title = pageName + ' 업무 사례 | ' + ((C.office && C.office.name) || '법률사무소 두루라기');
var desc = pageName + '가 실제로 수행해 온 업무 사례입니다.';
var m = document.head.querySelector('meta[name="description"]');
if (m) m.setAttribute('content', desc);

$('#brandName').innerHTML = R.rich((C.office && C.office.name) || '법률사무소 두루라기');
$('#brandSub').innerHTML = R.rich((C.office && C.office.nameEn) || '');
$('#backLink').innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
  '<path d="m15 18-6-6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
  R.esc(CS.backLabel || '첫 화면으로');

$('#caseEyebrow').innerHTML = R.rich(CS.eyebrow || 'Our Work');
$('#caseTitle').innerHTML = R.esc(pageName) + ' 업무 사례';
$('#caseLead').innerHTML = R.richText(CS.lead || '');
$('#caseDisclaimer').innerHTML = R.richText(CS.disclaimer || '');

/* 변호사 사진 + 이름 */
var who = $('#caseWho');
who.innerHTML =
  (L.photo ? '<img src="' + R.esc(L.photo) + '" alt="' + R.esc(L.name) + ' 변호사"' +
             (L.photoPos ? ' style="object-position:' + R.esc(L.photoPos) + '"' : '') + '>' : '') +
  '<span><strong>' + R.esc(L.name) + '</strong><em>' + R.esc(L.role || '변호사') + '</em></span>';

/* ── 변호사 전환 탭 (두 명 이상일 때만) ── */
if (LAWYERS.length > 1) {
  var tabs = $('#caseLawyerTabs');
  LAWYERS.forEach(function (one, i) {
    var a = el('a', null, R.esc(one.name) + ' ' + R.esc(one.role || '변호사'));
    a.href = 'cases.html?lawyer=' + encodeURIComponent(one.id || '');
    a.setAttribute('aria-current', i === idx ? 'page' : 'false');
    tabs.appendChild(a);
  });
} else {
  $('#caseLawyerTabs').remove();
}

/* ── 사례 불러오기 ── */
var grid = $('#caseGrid'), filterBox = $('#caseFilter'), loading = $('#caseLoading');

window.SiteCases.load(L.caseFolder).then(function (list) {
  if (loading) loading.remove();

  if (!list.length) {
    grid.appendChild(el('p', 'case-empty',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M14 2v6h6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + R.richText(CS.noneText || '아직 정리해 둔 업무 사례가 없습니다.') + '</span>'));
    filterBox.remove();
    return;
  }

  /* 분야 단추 — 파일 이름 앞부분에서 자동으로 만들어집니다 */
  var cats = [];
  list.forEach(function (c) {
    var k = c.category || (CS.otherLabel || '그 밖의 일');
    if (cats.indexOf(k) === -1) cats.push(k);
  });

  if (cats.length > 1) {
    addFilter(CS.allLabel || '전체', '__all', true);
    cats.forEach(function (k) { addFilter(k, k, false); });
  } else {
    filterBox.remove();
  }
  function addFilter(label, key, on) {
    var b = el('button', null, R.esc(label));
    b.type = 'button';
    b.setAttribute('aria-pressed', String(!!on));
    b.addEventListener('click', function () {
      $$('button', filterBox).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.case', grid).forEach(function (card) {
        card.hidden = !(key === '__all' || card.dataset.cat === key);
      });
    });
    filterBox.appendChild(b);
  }

  /* 카드 */
  list.forEach(function (c) {
    var cat = c.category || (CS.otherLabel || '그 밖의 일');
    var card = el('article', 'case');
    card.dataset.cat = cat;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', c.title + ' 자세히 보기');

    var body = (c.text || '').trim();
    var html = '<span class="case__cat">' + R.esc(cat) + '</span>';
    html += '<h3>' + R.esc(c.title) + '</h3>';
    if (c.image) html += '<div class="case__thumb"><img src="' + R.esc(c.image) + '" alt="" loading="lazy"></div>';
    html += '<div class="case__text">' + (body ? R.richText(body) : R.esc(CS.emptyText || '기록을 정리하는 중입니다.')) + '</div>';
    html += '<span class="case__more">자세히 보기' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
            '<path d="m9 18 6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    card.innerHTML = html;

    card.addEventListener('click', function () { openCase(c, cat); });
    card.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openCase(c, cat); }
    });
    grid.appendChild(card);
  });
});

/* ── 자세히 보기 팝업 ── */
var modal = $('#caseModal'), lastFocus = null;
function openCase(c, cat) {
  lastFocus = document.activeElement;
  $('#caseModalCat').textContent = cat;
  $('#caseModalTitle').textContent = c.title;
  var img = $('#caseModalImg');
  if (c.image) { img.src = c.image; img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
  $('#caseModalText').innerHTML = c.text
    ? R.richText(c.text)
    : R.esc(CS.emptyText || '기록을 정리하는 중입니다.');
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.case-modal__close', modal).focus();
}
function closeCase() {
  modal.hidden = true;
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', closeCase); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeCase(); });

/* ── 글자 크기 ── */
(function () {
  var a = C.appearance || {}, r = document.documentElement.style;
  if (a.sectionTitleSize) r.setProperty('--sec-title-size', a.sectionTitleSize + 'px');
  if (a.bodySize)         r.setProperty('--body-size', a.bodySize + 'px');
  if (a.caseTitleSize)    r.setProperty('--case-title-size', a.caseTitleSize + 'px');
  if (a.brandNameSize)    r.setProperty('--brand-name-size', a.brandNameSize + 'px');
})();

/* ── 푸터 ── */
(function () {
  var f = C.footer || {};
  $('#footerLegal').innerHTML = R.richText(f.legal || '');
  $('#footerNoSpam').innerHTML = R.richText(f.noSpam || '');
  $('#footerCopyright').innerHTML = R.richText(f.copyright || '');
  $('#footerPrivacy').innerHTML = R.rich(f.privacyLabel || '개인정보 처리방침');
})();

})();
