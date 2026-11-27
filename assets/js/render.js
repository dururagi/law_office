/* ============================================================================
   글자 꾸미기 변환기  (index.html 과 admin.html 이 함께 씁니다)
   ----------------------------------------------------------------------------
   덕분에 admin.html 의 미리보기가 실제 화면과 항상 똑같이 보입니다.
   ※ 이 파일은 고치실 일이 없습니다. 문구는 content.js 에 있습니다.

     **굵게**              → 굵게
     {크게|글자}            → 크기 (작게 · 크게 · 아주크게)
     {강조|글자}            → 금색 강조 (제목에 쓰면 눈에 띕니다)
     /크게  (줄 맨 앞)      → 그 줄 전체가 크게 (/작게 · /아주크게 도 같음)
     빈 줄                 → 화면에도 빈 줄 그대로
     겹쳐 쓰기 —  {크게|**중요**}
   ============================================================================ */
(function (global) {
'use strict';

/* 적으신 글이 HTML로 해석되지 않게 막습니다 (보안) */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

var RICH_SIZE = { '작게': '0.86em', '크게': '1.18em', '아주크게': '1.4em' };
var RICH_RE = /\{(작게|크게|아주크게|강조)\|([^{}]*)\}/g;
var LINE_RE = /^\/(작게|크게|아주크게)\s+(.*)$/;

function applyInline(out) {
  out = out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  for (var i = 0; i < 6; i++) {
    var next = out.replace(RICH_RE, function (m, name, inner) {
      if (name === '강조') return '<em class="hl">' + inner + '</em>';
      return '<span style="font-size:' + RICH_SIZE[name] + '">' + inner + '</span>';
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

/* 한 줄짜리 글 (버튼 이름·제목 등) */
function rich(s) { return applyInline(esc(s)); }

/* 여러 줄짜리 글 (문단·사례 본문) — 엔터와 빈 줄이 적은 그대로 나옵니다 */
function richText(s) {
  var lines = String(s == null ? '' : s).replace(/\r\n?/g, '\n').split('\n')
    .map(function (line) {
      var m = line.match(LINE_RE);
      if (m) return '<span style="font-size:' + RICH_SIZE[m[1]] + '">' + esc(m[2]) + '</span>';
      return esc(line);
    });
  return applyInline(lines.join('\n')).replace(/\n/g, '<br>');
}

/* 꾸미기 기호를 걷어낸 순수 글자 — 검색엔진용 설명문·미리보기 요약에 씁니다 */
function plain(s) {
  return String(s == null ? '' : s)
    .replace(/\r\n?/g, '\n')
    .replace(LINE_RE, '$2')
    .replace(RICH_RE, '$2')
    .replace(/\*\*([^*]+)\*\*/g, '$1');
}

global.SiteRender = {
  esc: esc, rich: rich, richText: richText, plain: plain, richSizes: RICH_SIZE
};

})(window);
