// TRANG COPY HASHTAG -- giao dien: hien dong chu, cham la copy (dung CopyHashtag trong copy.js), dan thu.
(function () {
  'use strict';
  var C = window.CopyHashtag;
  var cur = null;           // {n: nhan video, t: dong copy} dang hien tren man hinh
  var pasteOpen = false;
  var KHO = 'hashtag_da_copy_v1';

  function $(id) { return document.getElementById(id); }

  if (!C) {                 // copy.js khong tai duoc (mang chap chon)
    $('zone').className = 'loi';
    $('text').textContent = 'Trang chưa tải xong. Kéo xuống để tải lại trang.';
    return;
  }

  // Nho dong nao da copy (chi tren chinh iPhone nay) de hien "Da copy luc ..."
  function khoa(t) {
    var h = 2166136261;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36) + '.' + t.length.toString(36);
  }
  function docKho() {
    try { return JSON.parse(localStorage.getItem(KHO) || '{}') || {}; } catch (e) { return {}; }
  }
  function ghiKho(k) {
    try {
      var d = docKho(), now = new Date();
      function hai(x) { return ('0' + x).slice(-2); }
      d[k] = { ms: now.getTime(), s: hai(now.getHours()) + ':' + hai(now.getMinutes()) + ' · ' +
               hai(now.getDate()) + '/' + hai(now.getMonth() + 1) };
      var ks = Object.keys(d);
      if (ks.length > 400) {
        ks.sort(function (a, b) { return (d[a].ms || 0) - (d[b].ms || 0); });
        for (var i = 0; i < ks.length - 400; i++) delete d[ks[i]];
      }
      localStorage.setItem(KHO, JSON.stringify(d));
    } catch (e) {}
  }
  function veDau() {
    var m = $('mark'), d = cur ? docKho()[khoa(cur.t)] : null;
    if (!cur) { m.innerHTML = '&nbsp;'; m.className = ''; return; }
    if (d && d.s) { m.textContent = '✓ Đã copy dòng này lúc ' + d.s; m.className = 'ok'; }
    else { m.textContent = 'Chưa copy dòng này'; m.className = ''; }
  }

  function render() {
    var h = location.hash || (location.href.indexOf('#') >= 0 ? location.href.slice(location.href.indexOf('#')) : '');
    cur = C.giaiMa(h);
    if (!cur) {
      $('zone').className = 'loi';
      $('text').textContent = (h && h.length > 1)
        ? 'Đường link bị hỏng hoặc thiếu chữ.\nMở lại file a/b/c hashtag rồi bấm nút 📋 lần nữa.'
        : 'Trang này chỉ mở từ nút 📋 CHẠM VÀO ĐÂY ĐỂ COPY trong file a hashtag, b hashtag, c hashtag.';
      $('nhan').textContent = 'Copy hashtag';
      document.title = 'Copy hashtag';
      veDau();
      return;
    }
    $('zone').className = '';
    $('text').textContent = cur.t;
    $('zone').scrollTop = 0;
    $('nhan').textContent = cur.n || 'Copy hashtag';
    document.title = (cur.n ? cur.n + ' · ' : '') + 'copy';
    veDau();
    if (pasteOpen) checkPaste();
  }

  var flashTimer = null;
  function flash(ok, l1, l2) {
    var f = $('flash');
    $('f1').textContent = l1 || (ok ? 'ĐÃ COPY ✓' : 'COPY LỖI ✗');
    $('f2').textContent = l2 || (ok ? 'Sang TikTok dán vào phần mô tả' : 'Chạm lại một lần nữa');
    f.className = 'show ' + (ok ? 'ok' : 'err');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { f.className = ''; }, ok ? 900 : 1800);
  }

  // Tu thoat sau khi copy -- xem noiThoat trong copy.js. Safari chuyen nen roi thi thu dong tab.
  var dangThoat = false;
  function thoatSauCopy() {
    var dich = cur ? C.noiThoat(cur.x) : '';
    if (!dich) return false;
    if (!dangThoat) {
      dangThoat = true;
      setTimeout(function () { C.moApp(dich); }, 500);
      setTimeout(function () { if (document.visibilityState === 'visible') dangThoat = false; }, 3000);
    }
    return true;
  }
  document.addEventListener('visibilitychange', function () {
    if (dangThoat && document.visibilityState === 'hidden') { try { window.close(); } catch (e) {} }
  });

  function daCopy(text) {
    ghiKho(khoa(text));
    veDau();
    if (thoatSauCopy()) flash(true, 'ĐÃ COPY ✓', 'Đang quay lại app Tệp…');
    else flash(true);
  }

  $('zone').addEventListener('click', function () {
    if (!cur) return;
    var text = cur.t;                       // chu da co san -- KHONG goi mang truoc khi copy
    if (C.copyText(text)) { daCopy(text); return; }
    if (navigator.clipboard && window.isSecureContext) {   // trang https
      navigator.clipboard.writeText(text).then(function () { daCopy(text); }, function () { flash(false); });
      return;
    }
    flash(false);
  });

  function norm(s) { return (s || '').replace(/\r\n?/g, '\n'); }
  function checkPaste() {
    var v = norm($('paste').value), r = $('pasteResult');
    if (!v) { r.textContent = 'Chưa dán gì'; r.className = ''; return; }
    if (cur && v === norm(cur.t)) {
      r.textContent = 'KHỚP 100% ✓ (đủ dấu, emoji, xuống dòng)'; r.className = 'ok';
    } else {
      r.textContent = 'KHÁC dòng đang hiện (' + v.length + ' / ' + (cur ? cur.t.length : 0) + ' ký tự)';
      r.className = 'err';
    }
  }
  $('testbtn').addEventListener('click', function () {
    pasteOpen = !pasteOpen;
    $('panel').style.display = pasteOpen ? 'block' : 'none';
    if (pasteOpen) checkPaste();
  });
  $('paste').addEventListener('input', checkPaste);
  $('clear').addEventListener('click', function () { $('paste').value = ''; checkPaste(); });

  window.addEventListener('hashchange', render);
  window.addEventListener('pageshow', function (e) { if (e.persisted) render(); });
  render();
})();
