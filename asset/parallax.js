(function () {
  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealVisibleInViewport(revealEls, vh) {
    for (var i = 0; i < revealEls.length; i++) {
      var el = revealEls[i];
      if (el.classList.contains("is-visible")) continue;
      var rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.96 && rect.bottom >= 0) {
        el.classList.add("is-visible");
      }
    }
  }

  function initMobileNav() {
    var nav = document.querySelector(".sticky-nav");
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("nav-menu");
    if (!nav || !toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    }

    toggle.addEventListener("click", function () {
      setOpen(!menu.classList.contains("is-open"));
    });

    var links = menu.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function () {
        setOpen(false);
      });
    }

    document.addEventListener("click", function (event) {
      if (menu.classList.contains("is-open") && !nav.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && menu.classList.contains("is-open")) {
        setOpen(false);
      }
    }, { passive: true });
  }

  function initTabs() {
    var groups = document.querySelectorAll("[data-tabs]");
    for (var g = 0; g < groups.length; g++) {
      (function (group) {
        var buttons = group.querySelectorAll("[data-tab-target]");
        var panels = group.querySelectorAll("[data-tab-panel]");
        if (!buttons.length || !panels.length) return;

        for (var i = 0; i < buttons.length; i++) {
          buttons[i].addEventListener("click", function () {
            var targetId = this.getAttribute("data-tab-target");

            for (var b = 0; b < buttons.length; b++) {
              var activeBtn = buttons[b] === this;
              buttons[b].classList.toggle("is-active", activeBtn);
              buttons[b].setAttribute("aria-selected", activeBtn ? "true" : "false");
            }

            for (var p = 0; p < panels.length; p++) {
              var activePanel = panels[p].getAttribute("data-tab-panel") === targetId;
              panels[p].classList.toggle("is-active", activePanel);
              if (activePanel) {
                var hiddenReveals = panels[p].querySelectorAll("[data-reveal]");
                for (var r = 0; r < hiddenReveals.length; r++) {
                  hiddenReveals[r].classList.add("is-visible");
                }
              }
            }
          });
        }
      })(groups[g]);
    }
  }

  function initScrollReveal(revealEls) {
    if (!revealEls.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      for (var i = 0; i < revealEls.length; i++) {
        revealEls[i].classList.add("is-visible");
      }
      return;
    }

    document.documentElement.classList.add("js-anim");

    var observer = new IntersectionObserver(
      function (entries, obs) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) {
            entries[j].target.classList.add("is-visible");
            obs.unobserve(entries[j].target);
          }
        }
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -10px 0px"
      }
    );

    for (var k = 0; k < revealEls.length; k++) {
      observer.observe(revealEls[k]);
    }
  }

  function initParallax(revealEls) {
    var navEl = document.querySelector(".sticky-nav");
    var layerEls = document.querySelectorAll("[data-parallax-speed]");
    var mediaEls = document.querySelectorAll("[data-parallax-img]");

    var ticking = false;

    function update() {
      ticking = false;

      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var isMobile = window.innerWidth < 768;
      var mobileFactor = isMobile ? 0.72 : 1;

      if (navEl) {
        if (scrollY > 12) {
          navEl.classList.add("is-scrolled");
        } else {
          navEl.classList.remove("is-scrolled");
        }
      }

      if (prefersReducedMotion) return;

      // Pastikan elemen yang masuk viewport saat scroll cepat di mobile tetap tampil
      if (revealEls.length) {
        revealVisibleInViewport(revealEls, vh);
      }

      // 1. Parallax kedalaman untuk hero & aksen latar
      for (var i = 0; i < layerEls.length; i++) {
        var el = layerEls[i];
        var speed = parseFloat(el.getAttribute("data-parallax-speed")) || 0;
        var anchor = el.getAttribute("data-parallax-anchor");
        var offset = 0;

        if (anchor === "top") {
          if (scrollY <= vh * 1.8) {
            offset = Math.max(-140, Math.min(140, scrollY * speed * mobileFactor));
            el.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
          }
        } else {
          var parent = el.parentElement || el;
          var rect = parent.getBoundingClientRect();
          if (rect.bottom >= -120 && rect.top <= vh + 120) {
            var centerDelta = rect.top + rect.height / 2 - vh / 2;
            offset = Math.max(-100, Math.min(100, centerDelta * speed * mobileFactor));
            el.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
          }
        }
      }

      // 2. Window parallax untuk foto penuh (peserta kelas) — proporsional di desktop & mobile
      for (var m = 0; m < mediaEls.length; m++) {
        var img = mediaEls[m];
        var box = img.parentElement;
        if (!box) continue;

        var boxRect = box.getBoundingClientRect();
        if (boxRect.bottom >= -100 && boxRect.top <= vh + 100) {
          var progress =
            (boxRect.top + boxRect.height / 2 - vh / 2) /
            (vh / 2 + boxRect.height / 2);
          progress = Math.max(-1, Math.min(1, progress));

          var maxShift = Math.min(46, boxRect.height * 0.13);
          var shiftY = progress * maxShift;
          img.style.transform = "translate3d(0, " + shiftY.toFixed(2) + "px, 0)";
        }
      }
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("touchmove", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
    window.addEventListener("orientationchange", requestTick, { passive: true });
    update();
  }

  function init() {
    var revealEls = document.querySelectorAll("[data-reveal]");
    initMobileNav();
    initTabs();
    initScrollReveal(revealEls);
    initParallax(revealEls);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
