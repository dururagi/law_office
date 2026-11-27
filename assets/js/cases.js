/* ============================================================================
   업무 사례 불러오기
   ----------------------------------------------------------------------------
   변호사마다 자기 폴더가 있습니다.
       변호사 이주락 → 업무사례_이주락
       변호사 이보라 → 업무사례_이보라
   (폴더 이름은 content.js 의 lawyers 목록에 있는 caseFolder 값입니다)

   그 폴더에 텍스트 파일(.txt)을 넣으면 그 변호사의 업무 사례 페이지에
   자동으로 나타납니다.

     파일 이름 규칙 :  유형_사건제목.txt
        예) 지식재산권_1타 강사 저작권 다툼.txt
            → '지식재산권' 칸에 '1타 강사 저작권 다툼' 으로 표시
        밑줄(_)이 없으면 '그 밖의 일' 로 분류됩니다.
        이름이 _ 로 시작하는 파일은 화면에 나오지 않습니다(설명서 등).

     같은 이름의 사진(.jpg/.png)을 함께 넣으면 그 사례에 사진이 붙습니다.

   ※ 배포된 사이트에서는 각 폴더의 manifest.json 이 목록을 알려 줍니다.
     내 컴퓨터에서 그냥 열었을 때는 브라우저 보안 때문에 폴더를 읽지 못하므로,
     cases-fallback.js(미리보기용 사본)를 대신 씁니다.
     → "홈페이지 미리보기.cmd" 를 더블클릭하면 사본이 자동으로 갱신됩니다.
   ============================================================================ */
(function (global) {
'use strict';

var IMG_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

function parseName(fileName) {
  var base = fileName.replace(/\.txt$/i, '');
  var i = base.indexOf('_');
  var cat = '', title = base;
  if (i > 0) { cat = base.slice(0, i).trim(); title = base.slice(i + 1).trim(); }
  return { file: fileName, base: base, category: cat, title: title };
}

/* 배포 사이트: manifest.json → 폴더의 실제 파일 목록 */
function loadManifest(folder) {
  return fetch(folder + '/manifest.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('no manifest'); return r.json(); })
    .then(function (j) {
      var files = (j && j.files) || [];
      if (!files.length) throw new Error('empty manifest');
      return files;
    });
}

function loadText(folder, fileName) {
  return fetch(folder + '/' + encodeURIComponent(fileName), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .catch(function () { return ''; });
}

/* 미리보기용 사본 — 폴더 이름별로 담겨 있습니다 */
function fromFallback(folder) {
  var fb = global.CASES_FALLBACK;
  if (!fb) return null;
  var one = fb[folder];
  if (!one || !one.files) return null;
  return { files: one.files.slice(), texts: one.texts || {} };
}

function build(folder, files, texts, images) {
  return files
    .filter(function (f) { return /\.txt$/i.test(f) && f.charAt(0) !== '_'; })
    .map(function (f) {
      var meta = parseName(f);
      meta.text = (texts[f] || '').replace(/\r\n?/g, '\n').replace(/\s+$/, '');
      meta.image = images[meta.base] || '';
      return meta;
    })
    .sort(function (a, b) {
      if (a.category === b.category) return a.title.localeCompare(b.title, 'ko');
      if (!a.category) return 1;
      if (!b.category) return -1;
      return a.category.localeCompare(b.category, 'ko');
    });
}

/* 사진 짝 찾기 — 목록에 같은 이름의 이미지가 있으면 연결합니다 */
function pairImages(folder, allFiles) {
  var map = {};
  allFiles.forEach(function (f) {
    for (var i = 0; i < IMG_EXT.length; i++) {
      var ext = IMG_EXT[i];
      if (f.toLowerCase().slice(-ext.length) === ext) {
        map[f.slice(0, f.length - ext.length)] = folder + '/' + encodeURIComponent(f);
        return;
      }
    }
  });
  return map;
}

/* 한 변호사의 사례 목록을 읽어 옵니다 (배포본 우선, 실패하면 미리보기 사본) */
function loadCases(folder) {
  if (!folder) return Promise.resolve([]);
  return loadManifest(folder)
    .then(function (files) {
      var images = pairImages(folder, files);
      var txts = files.filter(function (f) { return /\.txt$/i.test(f) && f.charAt(0) !== '_'; });
      return Promise.all(txts.map(function (f) { return loadText(folder, f); }))
        .then(function (bodies) {
          var texts = {};
          txts.forEach(function (f, i) { texts[f] = bodies[i]; });
          return build(folder, txts, texts, images);
        });
    })
    .catch(function () {
      var fb = fromFallback(folder);
      if (!fb) return [];
      return build(folder, fb.files, fb.texts, pairImages(folder, fb.files));
    });
}

global.SiteCases = { load: loadCases, parseName: parseName };

})(window);
