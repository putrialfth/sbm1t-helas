(function () {
  var WA_NUMBERS = [
    "6288985501916",
    "6288228814769"
  ];

  var GREETING =
    "Halo, saya tertarik untuk mengikuti program SBM1T (Sekolah Bisnis Manajemen 1 Triliun). Mohon informasi pendaftaran dan detail programnya. Terima kasih.";

  var STORAGE_KEY = "sbm1t_wa_rotator_index";

  function buildWaUrl(phone) {
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(GREETING);
  }

  function getRandomInitialIndex() {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] % WA_NUMBERS.length;
    }
    return Math.floor(Math.random() * WA_NUMBERS.length);
  }

  function readIndex() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed < WA_NUMBERS.length) {
        return parsed;
      }
    } catch (e) {
      // Abaikan jika localStorage tidak tersedia
    }
    var initial = getRandomInitialIndex();
    saveIndex(initial);
    return initial;
  }

  function saveIndex(idx) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(idx));
    } catch (e) {
      // Abaikan jika localStorage tidak tersedia
    }
  }

  var currentIndex = readIndex();

  function syncLinks(idx) {
    var url = buildWaUrl(WA_NUMBERS[idx]);
    var links = document.querySelectorAll("a[data-wa-cta]");
    for (var i = 0; i < links.length; i++) {
      links[i].href = url;
    }
  }

  function handleActivate(linkEl) {
    var assignedIndex = currentIndex;
    linkEl.href = buildWaUrl(WA_NUMBERS[assignedIndex]);

    currentIndex = (assignedIndex + 1) % WA_NUMBERS.length;
    saveIndex(currentIndex);

    setTimeout(function () {
      syncLinks(currentIndex);
    }, 100);
  }

  function init() {
    var links = document.querySelectorAll("a[data-wa-cta]");
    if (!links.length) return;

    syncLinks(currentIndex);

    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function () {
        handleActivate(this);
      });
      links[i].addEventListener("auxclick", function (event) {
        if (event.button === 1) {
          handleActivate(this);
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
