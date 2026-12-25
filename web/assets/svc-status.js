// سطر حالة الإنتاج (بند طابور اللوحة m0denaqvxev.2859430): حين يكون وكيل الإنتاج offline يظهر العنصر #svcStatus
// (نصه في كل صفحة، بلا وعد زمني)، وحين يعود online يختفي. يقرأ api.sawwerha.app/health (حالة فقط، والبوت يسمح لأصول
// الموقع وحدها بقراءته)، ويفشل بصمت: لا يحجب الرفع ولا يظهر شيء إن تعذّر الاتصال. يعيد الفحص كل 3 دقائق ما دام ظاهراً.
(function () {
  var el = document.getElementById("svcStatus");
  if (!el || !window.fetch) return;
  function check() {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 6000) : 0;
    fetch("https://api.sawwerha.app/health", { cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        clearTimeout(timer);
        if (!j || !j.agent) return;
        el.hidden = j.agent !== "offline";
        if (!el.hidden) setTimeout(check, 180000);
      })
      .catch(function () { clearTimeout(timer); });
  }
  check();
})();
