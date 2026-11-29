// TRANG COPY HASHTAG -- phan loi: doc dong chu tu duong link + copy. Giao dien o trang.js.
// Cach copy giong het test_copy_iphone.py (chu kenh da chay duoc tren iPhone that 29/11): chu co san tren trang
// TRUOC khi cham, luc cham goi execCommand('copy') ngay (khong cho mang).
(function () {
  'use strict';

  // "#v1.<base64url cua JSON UTF-8 {"n": nhan video, "t": dong copy, "x": noi quay ve}>" -> {n, t, x}; sai -> null
  // x = "files": copy xong mo lai app Tep (link cu khong co x -> x = '' -> trang dung yen)
  function giaiMa(h) {
    var m = /^#?v1\.([A-Za-z0-9_-]+)=*$/.exec(h || '');
    if (!m) return null;
    try {
      var s = m[1].replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      var bin = atob(s), bytes = new Uint8Array(bin.length), i, json;
      for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (window.TextDecoder) {
        json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } else {
        var p = '';
        for (i = 0; i < bytes.length; i++) p += '%' + ('0' + bytes[i].toString(16)).slice(-2);
        json = decodeURIComponent(p);
      }
      var o = JSON.parse(json);
      if (!o || typeof o.t !== 'string' || !o.t) return null;
      return { n: typeof o.n === 'string' ? o.n : '', t: o.t, x: o.x === 'files' ? 'files' : '' };
    } catch (e) { return null; }
  }

  // Copy kieu cu: chay ca tren http, iOS 10+. PHAI goi dong bo ngay trong su kien cham.
  // Cach 1 (giong clipboard.js): textarea tam co readonly -> select() -> execCommand('copy').
  function copyViaTextarea(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');                 // readonly: iPhone khong bat ban phim
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;margin:0;border:0;' +
                       'opacity:0;font-size:16px;';     // 16px: iOS khong tu phong to trang
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ta.setSelectionRange(0, ta.value.length);      // iOS can dong nay moi chon het chu
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    ta.blur();
    window.getSelection().removeAllRanges();
    document.body.removeChild(ta);
    return ok;
  }
  // Cach 2 (du phong): boi den mot khoi <pre> an roi execCommand('copy').
  function copyViaSelection(text) {
    var n = document.createElement('pre');
    n.textContent = text;
    n.style.cssText = 'position:fixed;top:5px;left:0;width:1px;height:1px;overflow:hidden;margin:0;' +
                      'white-space:pre;color:transparent;background:transparent;';
    document.body.appendChild(n);
    var sel = window.getSelection(), range = document.createRange(), ok = false;
    try {
      range.selectNodeContents(n);
      sel.removeAllRanges();
      sel.addRange(range);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    sel.removeAllRanges();
    document.body.removeChild(n);
    return ok;
  }

  // TU THOAT sau khi copy (chi iPhone/iPad, chi link co x = "files"): Safari iOS khong cho trang tu dong tab mo tu
  // app khac, nen mo lai app Tep (shareddocuments://) -- Safari co the hoi "Open in Files?". trang.js goi sau 500 ms:
  // van con tinh la do nguoi dung cham (WebKit giu cu cham qua setTimeout <= 1 s).
  var DICH_THOAT = { files: 'shareddocuments://' };
  function laIOS() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  }

  window.CopyHashtag = {
    giaiMa: giaiMa,
    copyText: function (text) { return copyViaTextarea(text) || copyViaSelection(text); },
    noiThoat: function (x) { return (DICH_THOAT[x] && laIOS()) ? DICH_THOAT[x] : ''; },
    moApp: function (url) { window.location.href = url; }    // mo app khac (vd app Tep); kiem thu thay ham nay
  };
})();
