/* ============================================================================
   법률사무소 두루라기 — 홈페이지 동작
   ----------------------------------------------------------------------------
   문구는 전부 content.js 에 있습니다. 이 파일은 그 문구를 화면에 그리고,
   버튼·폼 같은 움직임을 담당합니다. (평소 고치실 일은 없습니다)
   ============================================================================ */
(function () {
'use strict';

var C = window.SITE_CONTENT || {};
var R = window.SiteRender;
var $  = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

/* content.js 의 "office.name" 같은 경로로 값을 꺼냅니다 */
function get(path) {
  return String(path).split('.').reduce(function (o, k) {
    return (o && o[k] != null) ? o[k] : null;
  }, C);
}
function el(tag, cls, html) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
function setText(node, value) { if (node) node.innerHTML = R.richText(value); }
function digits(s) { return String(s || '').replace(/\D/g, ''); }

var PIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
  '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<circle cx="12" cy="10" r="3"/></svg>';


/* ==========================================================================
   1. content.js 의 문구를 화면에 채웁니다
   ========================================================================== */

/* data-c="경로" 가 붙은 곳을 한 번에 채웁니다 */
$$('[data-c]').forEach(function (node) {
  var v = get(node.getAttribute('data-c'));
  if (v != null && v !== '') node.innerHTML = R.richText(v);
});

/* ── 머리말(SEO) ── */
(function () {
  var seo = C.seo || {};
  if (seo.title) { document.title = seo.title; setMeta('property', 'og:title', seo.title); }
  if (seo.description) { setMeta('name', 'description', seo.description); setMeta('property', 'og:description', seo.description); }
  if (seo.keywords) setMeta('name', 'keywords', seo.keywords);
  if (seo.url) { setMeta('property', 'og:url', seo.url); var cn = $('link[rel="canonical"]'); if (cn) cn.href = seo.url; }
  if (seo.ogImage) setMeta('property', 'og:image', seo.ogImage);
  if (seo.naverVerify) setMeta('name', 'naver-site-verification', seo.naverVerify);
  if (seo.googleVerify) setMeta('name', 'google-site-verification', seo.googleVerify);

  function setMeta(attr, key, val) {
    var m = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
    m.setAttribute('content', val);
  }

  /* 구조화 데이터 (검색엔진이 사무소 정보를 이해하도록) */
  var o = C.office || {};
  var ld = {
    '@context': 'https://schema.org', '@type': 'LegalService',
    name: o.name, url: seo.url, image: seo.ogImage,
    telephone: '+82-' + digits(o.phone).replace(/^0/, ''),
    email: o.email,
    address: (C.offices || []).map(function (of) {
      return {
        '@type': 'PostalAddress',
        streetAddress: ((of.address || '') + ' ' + (of.detail || '')).trim(),
        addressRegion: '서울특별시', addressCountry: 'KR'
      };
    }),
    areaServed: 'KR',
    employee: (C.lawyers || []).map(function (L) {
      return { '@type': 'Attorney', name: L.name, jobTitle: L.role };
    })
  };
  var s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
})();

/* ── 글자 크기 ── */
(function () {
  var a = C.appearance || {}, r = document.documentElement.style;
  if (a.heroHeadlineSize)  r.setProperty('--hero-headline-size', a.heroHeadlineSize + 'px');
  if (a.sectionTitleSize)  r.setProperty('--sec-title-size', a.sectionTitleSize + 'px');
  if (a.bodySize)          r.setProperty('--body-size', a.bodySize + 'px');
  if (a.lawyerNameSize)    r.setProperty('--lawyer-name-size', a.lawyerNameSize + 'px');
  if (a.caseTitleSize)     r.setProperty('--case-title-size', a.caseTitleSize + 'px');
  if (a.brandNameSize)     r.setProperty('--brand-name-size', a.brandNameSize + 'px');
})();

/* ── 전화 링크 ── */
(function () {
  var o = C.office || {};
  var tel = 'tel:' + digits(o.phone);
  $$('a[href^="tel:"]').forEach(function (a) { a.href = tel; });
})();

/* ── 히어로 ── */
(function () {
  var h = C.hero || {};
  if (h.eyebrow)  $('#heroEyebrow').innerHTML = R.rich(h.eyebrow);
  if (h.headline) $('#heroHeadline').innerHTML = R.richText(h.headline);
  if (h.lead)     setText($('#heroLead'), h.lead);
  if (h.note)     setText($('#heroNote'), h.note);
  if (h.ctaPrimary && $('#heroCta1')) $('#heroCta1').innerHTML = R.rich(h.ctaPrimary);

  /* 변호사 사진을 나란히 */
  var box = $('#heroFigure');
  var list = C.lawyers || [];
  if (!box || !list.length) return;
  box.className = 'hero__figure' + (list.length > 1 ? ' hero__figure--multi' : '');
  list.forEach(function (L) {
    var fig = el('figure', 'hero__portrait');
    var img = new Image();
    img.src = L.photo; img.alt = (L.role || '변호사') + ' ' + L.name;
    img.width = 440; img.height = 550;
    img.loading = 'eager'; img.decoding = 'async';
    if (L.photoPos) img.style.objectPosition = L.photoPos;
    fig.appendChild(img);
    fig.appendChild(el('figcaption', null,
      '<strong>' + R.esc(L.name) + '</strong><span>' + R.esc(L.role || '변호사') + '</span>'));
    box.appendChild(fig);
  });
})();

/* ── 문제 공감 ── */
(function () {
  var e = C.empathy || {};
  setText($('#empathyQuote'), e.quote);
  if (e.sign) { var s = $('#empathySign'); s.hidden = false; setText(s, e.sign); }
  setText($('#empathyAfter'), e.after);

  var box = $('#empathyList'); if (!box) return;
  var check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
              '<path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  (e.items || []).forEach(function (t) {
    box.appendChild(el('li', null, check + '<span>' + R.richText(t) + '</span>'));
  });
})();

/* ── 변호사 카드 ── */
(function () {
  var box = $('#lawyerCards'); if (!box) return;
  (C.lawyers || []).forEach(function (L) {
    var card = el('article', 'lawyer');

    var top = el('div', 'lawyer__top');
    var photo = el('div', 'lawyer__photo');
    if (L.photo) {
      photo.innerHTML = '<img src="' + R.esc(L.photo) + '" alt="' + R.esc(L.name) + ' 변호사"' +
        (L.photoPos ? ' style="object-position:' + R.esc(L.photoPos) + '"' : '') +
        ' loading="lazy" decoding="async">';
    } else {
      photo.className = 'lawyer__photo lawyer__photo--empty';
      photo.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
        '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" stroke-linecap="round"/></svg>';
    }
    top.appendChild(photo);

    var head = el('div', 'lawyer__head');
    head.innerHTML =
      '<p class="lawyer__role">' + R.esc(L.role || '변호사') + '</p>' +
      '<h3 class="lawyer__name">' + R.esc(L.name) +
        (L.sub ? ' <small>' + R.esc(L.sub) + '</small>' : '') + '</h3>' +
      (L.word ? '<p class="lawyer__word">' + R.richText(L.word) + '</p>' : '');
    top.appendChild(head);
    card.appendChild(top);

    var body = el('div', 'lawyer__body');
    (L.groups || []).forEach(function (g) {
      var grp = el('div', 'lawyer__group', '<h4>' + R.esc(g.title) + '</h4>');
      if (g.type === 'tags') {
        grp.appendChild(el('div', 'lawyer__tags',
          (g.items || []).map(function (i) { return '<span>' + R.esc(i) + '</span>'; }).join('')));
      } else {
        grp.appendChild(el('ul', null,
          (g.items || []).map(function (i) { return '<li>' + R.richText(i) + '</li>'; }).join('')));
      }
      body.appendChild(grp);
    });

    /* 업무 사례 보기 단추 — 변호사별 별도 페이지(cases.html)로 이어집니다 */
    if (L.caseFolder) {
      var link = el('a', 'lawyer__cases',
        '<span>' + R.rich(L.casesLabel || (L.name + ' 변호사의 업무 사례 보기')) + '</span>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
        '<path d="m9 18 6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      link.href = 'cases.html?lawyer=' + encodeURIComponent(L.id || '');
      body.appendChild(link);
    }

    card.appendChild(body);
    box.appendChild(card);
  });
})();

/* ── 상담 신청 — 연락처 목록 (변호사별로 주소 · 이메일) ──
      content.js 의 offices 목록을 그대로 씁니다.
      한 사무실 = 한 변호사 칸.  이메일이 비어 있으면 대표 이메일(office.email)을 씁니다. ── */
(function () {
  var box = $('#contactList'); if (!box) return;
  var o = C.office || {}, cs = C.consult || {};
  setText($('#consultLead'), cs.lead);
  setText($('#formFoot'), cs.formFoot);

  var PERSON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' +
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var kOffice = R.esc(cs.officeLabel || '사무실');
  var kEmail  = R.esc(cs.emailLabel || '이메일');

  (C.offices || []).forEach(function (of) {
    var who = String(of.label || '').replace(/^\s*\[|\]\s*$/g, '').trim();
    var mail = of.email || o.email || '';
    var html = PERSON_SVG + '<dl>';
    if (who) html += '<dt class="contact-list__who">' + R.esc(who) + '</dt>';
    if (of.address) {
      html += '<dd class="contact-list__addr"><span class="contact-list__k">' + kOffice + '</span>' + R.esc(of.address) +
              (of.detail ? '<small>' + R.esc(of.detail) + '</small>' : '') + '</dd>';
    }
    if (mail) {
      html += '<dd><span class="contact-list__k">' + kEmail + '</span>' +
              '<a href="mailto:' + R.esc(mail) + '">' + R.esc(mail) + '</a></dd>';
    }
    box.appendChild(el('li', null, html + '</dl>'));
  });
})();

/* ── 푸터 ── */
(function () {
  var f = C.footer || {};
  setText($('#footerLegal'), f.legal);
  setText($('#footerNoSpam'), f.noSpam);
  setText($('#footerCopyright'), f.copyright);
})();


/* ==========================================================================
   2. 움직임
   ========================================================================== */

/* ── 헤더 그림자 / 맨위로 ── */
var header = $('#siteHeader'), toTop = $('#toTop');
function onScroll() {
  var y = window.scrollY || document.documentElement.scrollTop;
  if (header) header.classList.toggle('is-stuck', y > 8);
  if (toTop)  toTop.classList.toggle('is-on', y > 600);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

/* ── 스크롤 등장 효과
      '숨김'은 스크립트가 켜질 때만 적용합니다(.js-anim).
      스크립트가 실패하면 애니메이션만 없어질 뿐, 글은 정상적으로 보입니다. ── */
var revealItems = $$('.reveal');
if (revealItems.length) {
  document.documentElement.classList.add('js-anim');
  var tick = false;
  function checkReveal() {
    tick = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var i = revealItems.length - 1; i >= 0; i--) {
      var r = revealItems[i].getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) { revealItems[i].classList.add('is-in'); revealItems.splice(i, 1); }
    }
  }
  function queue() { if (!tick) { tick = true; window.requestAnimationFrame(checkReveal); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', checkReveal);
  checkReveal();
  window.setTimeout(function () {          /* 최후의 안전장치 */
    revealItems.forEach(function (e) { e.classList.add('is-in'); });
    revealItems.length = 0;
  }, 6000);
  window.revealRecheck = queue;
}


/* ==========================================================================
   3. 오시는 길 — 사무실 탭 + 네이버 지도
      content.js 의 offices 목록이 탭이 됩니다. 첫 번째가 기본값입니다.
      map.clientId 가 있으면 진짜 지도를, 없으면 주소 안내 카드를 보여줍니다.
   ========================================================================== */
(function () {
  var tabsBox = $('#locTabs'), mapBox = $('#mapBox'), infoBox = $('#locInfo');
  if (!tabsBox || !mapBox || !infoBox) return;
  var offices = C.offices || [];
  var M = C.map || {}, o = C.office || {}, loc = C.location || {};
  if (!offices.length) { var sec = $('#location'); if (sec) sec.remove(); return; }

  var current = 0;
  var nmap = null, marker = null;

  function num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }

  /* 길찾기 주소 — 링크가 비어 있으면 주소 검색으로 자동 연결합니다 */
  function mapLink(of) {
    if (of.naverMap) return of.naverMap;
    return 'https://map.naver.com/p/search/' +
           encodeURIComponent(((of.address || '') + ' ' + (of.detail || '')).trim());
  }

  /* 탭 */
  offices.forEach(function (of, i) {
    var b = el('button', null, R.rich(of.tab || of.label || ('사무실 ' + (i + 1))));
    b.type = 'button';
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', function () { select(i); });
    tabsBox.appendChild(b);
  });

  function drawInfo() {
    var of = offices[current];
    var html = '<dl>';
    html += '<div><dt>주소</dt><dd>' +
            R.esc(((of.label ? of.label + ' ' : '') + (of.address || '')).trim()) +
            (of.detail ? '<small>' + R.esc(of.detail) + '</small>' : '') + '</dd></div>';
    if (of.station) {
      html += '<div><dt>가까운 역</dt><dd>' + R.esc(of.station) +
              (of.stationNote ? '<small>' + R.esc(of.stationNote) + '</small>' : '') + '</dd></div>';
    }
    if (o.hours) {
      html += '<div><dt>상담 시간</dt><dd>' + R.esc(o.hours) +
              (o.hoursNote ? '<small>' + R.esc(o.hoursNote) + '</small>' : '') + '</dd></div>';
    }
    html += '</dl>';
    html += '<a class="btn btn--teal" target="_blank" rel="noopener" href="' + R.esc(mapLink(of)) + '">' +
            PIN_SVG + R.esc(loc.mapButton || '네이버 지도로 길찾기') + '</a>';
    infoBox.innerHTML = html;
  }

  /* 지도 키가 없을 때 — 주소 안내 카드 */
  function drawPlaceholder() {
    var of = offices[current];
    mapBox.className = 'location__map location__map--empty';
    mapBox.innerHTML = '<a href="' + R.esc(mapLink(of)) + '" target="_blank" rel="noopener">' +
      PIN_SVG +
      '<strong>' + R.esc(of.address || '') + '</strong>' +
      (of.detail ? '<em>' + R.esc(of.detail) + '</em>' : '') +
      '<span>누르면 네이버 지도가 새 창으로 열립니다</span></a>';
  }

  function select(i) {
    current = i;
    $$('button', tabsBox).forEach(function (b, bi) { b.setAttribute('aria-pressed', String(bi === i)); });
    drawInfo();
    var of = offices[i], lat = num(of.lat), lng = num(of.lng);
    if (nmap && lat != null && lng != null) {
      var pos = new naver.maps.LatLng(lat, lng);
      nmap.setCenter(pos);
      marker.setPosition(pos);
      marker.setTitle((o.name || '') + ' ' + (of.label || ''));
    } else if (!nmap) {
      drawPlaceholder();
    }
  }

  if (M.clientId) {
    /* 네이버가 지도 키를 거부하면(키 오류, 등록되지 않은 주소, 내 컴퓨터에서 열기 등)
       스크립트는 '불러와진' 것처럼 보여도 지도 칸이 비어 버립니다.
       네이버가 그때 부르는 공식 신호를 받아 주소 안내 카드로 바꿉니다. */
    var authFailed = false;
    window.navermap_authFailure = function () { authFailed = true; nmap = null; marker = null; drawPlaceholder(); };
    var s = document.createElement('script');
    s.src = 'https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=' + encodeURIComponent(M.clientId);
    s.onerror = drawPlaceholder;
    s.onload = function () {
      if (authFailed) return;          /* 이미 거부됐으면 빈 지도를 만들지 않습니다 */
      try {
        var of = offices[current];
        var pos = new naver.maps.LatLng(num(of.lat), num(of.lng));
        mapBox.className = 'location__map location__map--live';
        mapBox.innerHTML = '';
        nmap = new naver.maps.Map(mapBox, { center: pos, zoom: M.zoom || 17 });
        marker = new naver.maps.Marker({ position: pos, map: nmap, title: o.name || '' });
      } catch (e) { nmap = null; drawPlaceholder(); }
    };
    document.head.appendChild(s);
    /* 지도가 5초 안에 안 뜨면 안내 카드로 대체 */
    window.setTimeout(function () { if (!nmap) drawPlaceholder(); }, 5000);
  } else {
    drawPlaceholder();
  }
  drawInfo();
})();


/* ==========================================================================
   4. 상담 신청 폼 (3단계) → 구글 폼으로 전달
   ========================================================================== */
(function () {
  var form = $('#consultForm'); if (!form) return;
  var G = C.googleForm || {}, cs = C.consult || {};
  var LABELS = { 1: '상담 방식 · 변호사', 2: '상담 내용', 3: '연락처', 4: '접수 완료' };
  var state = { step: 1, way: '', lawyer: '' };

  /* ── 화면 만들기 ── */
  $('#lawyerTitle').innerHTML = R.rich(G.lawyerLabel || '어느 변호사와 상담하시겠습니까?');
  $('#caseLabel').innerHTML = R.rich(G.caseLabel || '어떤 일을 겪고 계신가요?');
  $('#hopeLabel').innerHTML = R.rich(G.hopeLabel || '어떤 도움을 바라시나요?');
  $('#phoneLabel').innerHTML = R.rich(G.phoneLabel || '연락받을 전화번호');
  $('#timeLabel').innerHTML = R.rich(G.timeLabel || '희망 상담 시간');
  setText($('#timeNote'), G.timeNote);
  $('#caseText').placeholder = G.casePlaceholder || '';
  $('#hopeText').placeholder = G.hopePlaceholder || '';
  $('#consentTitle').innerHTML = R.rich(cs.consentTitle || '개인정보 수집·이용 동의');
  $('#consentCheck').innerHTML = R.rich(cs.consentCheck || '위 내용에 동의합니다.');
  $('#consentItems').innerHTML = (cs.consentItems || []).map(function (t) {
    return '<li>' + R.richText(t) + '</li>';
  }).join('');
  $('#doneTitle').innerHTML = R.rich(cs.doneTitle || '접수되었습니다');
  setText($('#doneText'), cs.doneText);

  /* Step1 — 선택 단추 묶음 만들기 (상담 방식 / 변호사) */
  function buildChoices(boxSel, options, key, errSel) {
    var box = $(boxSel);
    (options || []).forEach(function (v) {
      var b = el('button', 'choice', '<span class="choice__dot"></span>' + R.esc(v));
      b.type = 'button'; b.dataset.value = v; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        state[key] = v;
        $(errSel).hidden = true;
        if (lastStatus) applyStatus(lastStatus);   /* 변호사·방식을 바꾸면 그 일정으로 */
      });
      box.appendChild(b);
    });
  }
  buildChoices('#wayChoices', G.wayOptions || ['통화 상담', '대면 상담'], 'way', '#wayError');
  buildChoices('#lawyerChoices', G.lawyerOptions || ['이주락 변호사', '이보라 변호사'], 'lawyer', '#lawyerError');

  /* Step3 — 희망 시간 표
     구글 폼의 [시간] 질문은 '체크박스 그리드'라서 같은 시각에 여러 날을 함께 고를 수 있습니다.
     칸 하나를 누르면 그 칸만 켜지고 꺼지며, 다른 칸은 건드리지 않습니다.
     (선택 상태는 따로 기억하지 않고 칸의 켜짐 표시를 그대로 읽습니다 — 어긋날 일이 없습니다) */
  var grid = $('#timeGrid');
  var cols = G.timeCols || [], rows = G.timeRows || [];
  if (grid && rows.length && cols.length) {
    var thead = '<thead><tr><th class="timegrid__corner"></th>' +
      cols.map(function (c) { return '<th>' + R.esc(c) + '</th>'; }).join('') + '</tr></thead>';
    var tbody = '<tbody>' + rows.map(function (r, ri) {
      return '<tr><th scope="row">' + R.esc(r.label) + '</th>' +
        cols.map(function (c, ci) {
          return '<td><button type="button" class="timecell" aria-pressed="false"' +
                 ' data-row="' + ri + '" data-col="' + ci + '"' +
                 ' aria-label="' + R.esc(c + ' ' + r.label) + '"></button></td>';
        }).join('') + '</tr>';
    }).join('') + '</tbody>';
    grid.innerHTML = thead + tbody;

    $$('.timecell', grid).forEach(function (cell) {
      cell.addEventListener('click', function () {
        var on = cell.getAttribute('aria-pressed') === 'true';
        cell.setAttribute('aria-pressed', on ? 'false' : 'true');
      });
    });
  } else if (grid) {
    grid.closest('.field-row').hidden = true;
  }

  /* 변호사님이 '시간 차단' 시트에서 막은 시간 + 이미 지난 시간을 회색으로 끕니다.
     googleForm.statusUrl(시트에 붙인 Apps Script 웹 앱 주소)을 읽습니다.
     주소가 비어 있거나 읽기에 실패하면 지금처럼 모든 칸이 열린 채로 둡니다.
     (읽어오는 것은 '어느 칸이 막혔는지'뿐입니다 — 비밀번호·키 없음) */
  var dayLabels = [], lastStatus = null;
  /* 변호사마다 막힌 시간이 다릅니다. 1단계에서 고른 변호사의 일정을 씁니다.
     ('이주락 변호사' / '이주락' 처럼 '변호사'·띄어쓰기 차이는 같은 사람으로 봅니다) */
  function normName(x) { return String(x || '').replace(/\s|변호사/g, ''); }
  function normWay(x) { return String(x || '').replace(/\s|상담/g, ''); }
  function daysFor(s) {
    /* 변호사 × 상담 방식(통화·대면)마다 따로 막을 수 있습니다 */
    if (s.slots && state.lawyer && state.way) {
      var wl = normName(state.lawyer), ww = normWay(state.way);
      for (var key in s.slots) {
        var part = String(key).split('|');
        if (normName(part[0]) === wl && normWay(part[1]) === ww && Array.isArray(s.slots[key])) return s.slots[key];
      }
    }
    if (s.lawyers && state.lawyer) {
      var want = normName(state.lawyer);
      for (var k in s.lawyers) {
        if (normName(k) === want && Array.isArray(s.lawyers[k])) return s.lawyers[k];
      }
    }
    return s.days;   /* 변호사를 모를 때 : 두 분 중 한 분이라도 막은 시간 */
  }
  function applyStatus(s) {
    if (!grid || !s || s.ok !== true) return;
    lastStatus = s;
    var days = daysFor(s);
    if (!Array.isArray(days)) return;
    var anyOff = false;
    var heads = $$('thead th', grid).slice(1);
    cols.forEach(function (c, ci) {
      var d = days[ci];
      if (!d) return;
      dayLabels[ci] = typeof d.label === 'string' ? d.label : '';
      if (heads[ci] && dayLabels[ci]) {
        heads[ci].innerHTML = R.esc(c) + '<small class="timegrid__date">' + R.esc(dayLabels[ci]) + '</small>';
      }
      var closed = Array.isArray(d.closed) ? d.closed.map(String) : [];
      rows.forEach(function (r, ri) {
        var cell = $('.timecell[data-row="' + ri + '"][data-col="' + ci + '"]', grid);
        if (!cell) return;
        var off = closed.indexOf(r.label) >= 0;
        cell.disabled = off;
        if (off) { cell.setAttribute('aria-pressed', 'false'); anyOff = true; }
        cell.setAttribute('aria-label', c + (dayLabels[ci] ? ' ' + dayLabels[ci] : '') + ' ' + r.label + (off ? ' (예약 불가)' : ''));
      });
    });
    var note = $('#timeOffNote');
    if (note) { note.hidden = !anyOff; if (anyOff) setText(note, G.timeOffNote || '회색 칸은 이미 예약이 찼거나 지난 시간입니다.'); }
  }
  function loadStatus() {
    if (!grid || !G.statusUrl || !window.fetch) return;
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? window.setTimeout(function () { ctl.abort(); }, 8000) : null;
    fetch(G.statusUrl, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(applyStatus)
      .catch(function () { /* 못 읽으면 모든 칸을 열어 둡니다 */ })
      .then(function () { if (timer) window.clearTimeout(timer); });
  }
  loadStatus();

  /* 지금 켜져 있는 시간 칸 목록 — 날짜 순, 같은 날 안에서는 시각 순 */
  function pickedTimes() {
    return $$('.timecell[aria-pressed="true"]', form)
      .map(function (c) {
        var ri = Number(c.dataset.row), ci = Number(c.dataset.col);
        return { ri: ri, ci: ci, entry: rows[ri] && rows[ri].entry, time: rows[ri] ? rows[ri].label : '', day: cols[ci], date: dayLabels[ci] || '' };
      })
      .filter(function (t) { return t.day != null; })
      .sort(function (a, b) { return (a.ci - b.ci) || (a.ri - b.ri); });
  }

  /* ── 단계 이동 ── */
  var steps = $$('.fstep', form);
  var progressBox = $('#formProgress');
  function goStep(n, scroll) {
    state.step = n;
    steps.forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
    if (n >= 4) { progressBox.hidden = true; }
    else {
      progressBox.hidden = false;
      $('#progressFill').style.width = (n / 3 * 100) + '%';
      $('#progressNow').textContent = String(n);
      $('#progressLabel').textContent = LABELS[n];
    }
    if (n === 3) loadStatus();   /* 시간 표를 보기 직전에 한 번 더 최신 상태로 */
    if (scroll !== false) {
      var card = form.closest('.form-card');
      if (card) window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    }
  }

  /* ── 글자수 ── */
  [['#caseText', '#caseCount'], ['#hopeText', '#hopeCount']].forEach(function (p) {
    var t = $(p[0]), c = $(p[1]);
    t.addEventListener('input', function () {
      c.textContent = String(t.value.length);
      if (t.getAttribute('aria-invalid') === 'true' && t.value.trim()) setInvalid(t, null, false);
    });
  });

  /* ── 전화번호 자동 하이픈 ── */
  var phone = $('#phone');
  phone.addEventListener('input', function () {
    var d = digits(phone.value).slice(0, 11), out = d;
    if (d.length > 3 && d.length <= 7) out = d.slice(0, 3) + '-' + d.slice(3);
    else if (d.length > 7)             out = d.slice(0, 3) + '-' + d.slice(3, d.length - 4) + '-' + d.slice(-4);
    phone.value = out;
    if (phone.getAttribute('aria-invalid') === 'true' && isPhone(out)) setInvalid(phone, '#phoneError', false);
  });
  phone.addEventListener('blur', function () {
    if (phone.value) setInvalid(phone, '#phoneError', !isPhone(phone.value));
  });
  function isPhone(v) {
    var d = digits(v);
    return /^01[016789]\d{7,8}$/.test(d) || /^0\d{1,2}\d{7,8}$/.test(d);
  }
  function setInvalid(node, errSel, bad) {
    node.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (errSel) { var e = $(errSel); if (e) e.hidden = !bad; }
  }

  /* ── 다음 / 이전 ── */
  $$('[data-go]', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var t = Number(b.dataset.go);
      if (t > state.step && !validate(state.step)) return;
      goStep(t);
    });
  });

  function validate(n) {
    if (n === 1) {
      var ok1 = true;
      if (!state.way)    { $('#wayError').hidden = false; ok1 = false; }
      if (!state.lawyer) { $('#lawyerError').hidden = false; ok1 = false; }
      return ok1;
    }
    if (n === 2) {
      var ok2 = true;
      [['#caseText', '#caseError'], ['#hopeText', '#hopeError']].forEach(function (p) {
        var t = $(p[0]), bad = !t.value.trim();
        setInvalid(t, p[1], bad);
        if (bad) ok2 = false;
      });
      if (!ok2) { var f = $('[aria-invalid="true"]', form); if (f) f.focus(); }
      return ok2;
    }
    return true;
  }

  /* ── 제출 ── */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var agree = $('#agree'), ok = true;

    if (!isPhone(phone.value)) { setInvalid(phone, '#phoneError', true); ok = false; }
    $('#agreeError').hidden = agree.checked;
    if (!agree.checked) ok = false;
    if (!ok) { (phone.getAttribute('aria-invalid') === 'true' ? phone : agree).focus(); return; }

    var data = {
      way: state.way,
      lawyer: state.lawyer,
      caseText: $('#caseText').value.trim(),
      hopeText: $('#hopeText').value.trim(),
      phone: phone.value.trim(),
      times: pickedTimes()
    };

    var btn = $('#submitBtn');
    btn.disabled = true; btn.textContent = '접수 중…';

    send(data).then(function (mode) {
      renderDone(data, mode);
      goStep(4);
      btn.disabled = false; btn.textContent = '상담 신청하기';
    });
  });

  /* 구글 폼으로 전달합니다. 화면은 그대로 있고 뒤에서 조용히 전송됩니다.
     ★ 변호사 선택(lawyerEntry)이 아직 구글 폼에 없으면,
       [사건] 답변 맨 앞에  [희망 변호사] ○○○  로 함께 적어 보냅니다.
       (구글 폼에 질문을 추가한 뒤 entry 번호를 넣으면 별도 열로 들어갑니다) */
  function send(data) {
    if (!G.postUrl || !G.wayEntry || !G.phoneEntry) {
      var u = (C.links && C.links.form) || '';
      if (u) window.open(u, '_blank', 'noopener');
      return Promise.resolve('handoff');
    }
    var fd = new FormData();
    fd.append(G.wayEntry, data.way);

    var caseBody = data.caseText;
    if (G.lawyerEntry) {
      fd.append(G.lawyerEntry, data.lawyer);
    } else if (data.lawyer) {
      caseBody = '[희망 변호사] ' + data.lawyer + '\n\n' + caseBody;
    }
    if (G.caseEntry) fd.append(G.caseEntry, caseBody);
    if (G.hopeEntry) fd.append(G.hopeEntry, data.hopeText);
    fd.append(G.phoneEntry, data.phone);
    /* 같은 시각 줄에서 여러 날을 골랐으면 같은 질문 번호로 날짜마다 한 번씩 보냅니다
       (구글 폼이 체크박스 그리드를 보내는 방식과 똑같습니다) */
    data.times.forEach(function (t) {
      if (t.entry) fd.append(t.entry, t.day);
    });
    fd.append('fvv', '1');
    fd.append('pageHistory', '0');

    return fetch(G.postUrl, { method: 'POST', mode: 'no-cors', body: fd })
      .then(function () { return 'sent'; })
      .catch(function () { return 'sent'; });
  }

  function renderDone(data, mode) {
    var box = $('#doneSummary'); if (!box) return;
    var rowsHtml =
      '<div><b>상담 방식</b> · ' + R.esc(data.way) + '</div>' +
      '<div><b>변호사</b> · ' + R.esc(data.lawyer) + '</div>' +
      '<div><b>연락처</b> · ' + R.esc(data.phone) + '</div>';
    if (data.times.length) {
      /* 날짜별로 묶어 보여줍니다 — 예) 오늘 오전 10시·오후 1시 / 내일 오전 10시 */
      var byDay = [];
      data.times.forEach(function (t) {
        var last = byDay[byDay.length - 1];
        if (last && last.day === t.day) last.times.push(t.time);
        else byDay.push({ day: t.day, date: t.date, times: [t.time] });
      });
      rowsHtml += '<div><b>희망 시간</b> · ' + byDay.map(function (d) {
        return R.esc(d.day) + (d.date ? ' ' + R.esc(d.date) : '') + ' ' + R.esc(d.times.join('·'));
      }).join(' / ') + '</div>';
    }
    if (mode === 'handoff') {
      rowsHtml += '<div class="done-warn">새 창으로 열린 <b>상담 예약 양식</b>에 위 내용을 한 번 더 입력해 주시면 접수가 완료됩니다.</div>';
    }
    box.innerHTML = rowsHtml;
  }

  $('#resetForm').addEventListener('click', function () {
    form.reset();
    state.way = ''; state.lawyer = '';
    $$('#wayChoices button, #lawyerChoices button', form).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    $$('.timecell', form).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    loadStatus();
    $$('[aria-invalid]', form).forEach(function (e) { e.setAttribute('aria-invalid', 'false'); });
    $$('.field-error', form).forEach(function (e) { e.hidden = true; });
    $('#caseCount').textContent = '0'; $('#hopeCount').textContent = '0';
    goStep(1);
  });

  goStep(1, false);
})();

})();
