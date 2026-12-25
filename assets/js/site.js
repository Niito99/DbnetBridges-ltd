/* Clean standalone site interactivity for OGE (Optical Global Engineers) */
(function () {
  "use strict";

  var rootScript = document.querySelector("script[data-site-root]");
  var SITE_ROOT = (rootScript && rootScript.getAttribute("data-site-root")) || "";

  function toSiteUrl(path) {
    if (!path) return SITE_ROOT + "index.html";
    if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
    var clean = path.replace(/^\/+/, "");
    if (!clean) return SITE_ROOT + "index.html";
    if (/\.[a-z0-9]{2,5}$/i.test(clean)) return SITE_ROOT + clean;
    return SITE_ROOT + clean.replace(/\/+$/, "") + "/index.html";
  }

  /* 1. Hero Revolution Slider */
  function initHeroSliders() {
    var wraps = document.querySelectorAll("rs-module-wrap");
    wraps.forEach(function (wrap) {
      var slides = Array.prototype.slice.call(wrap.querySelectorAll("rs-slide"));
      if (!slides.length) return;

      slides.forEach(function (slide) {
        // Wrap layers inside .oge-slide-content if not already wrapped
        if (!slide.querySelector(".oge-slide-content")) {
          var content = document.createElement("div");
          content.className = "oge-slide-content";
          var layers = Array.prototype.slice.call(slide.querySelectorAll(":scope > rs-layer"));
          layers.forEach(function (layer) {
            if (!layer.classList.contains("tp-shape")) {
              content.appendChild(layer);
            }
          });
          slide.appendChild(content);
        }

        // Wire CTA button links from data-actions
        slide.querySelectorAll("rs-layer.rev-btn[data-actions]").forEach(function (btn) {
          var actions = btn.getAttribute("data-actions") || "";
          var m = actions.match(/url:([^;]+)/);
          if (m && m[1]) {
            var targetHref = toSiteUrl(m[1].trim());
            btn.setAttribute("role", "link");
            btn.setAttribute("tabindex", "0");
            btn.addEventListener("click", function (e) {
              e.preventDefault();
              window.location.href = targetHref;
            });
            btn.addEventListener("keydown", function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                window.location.href = targetHref;
              }
            });
          }
        });
      });

      var current = 0;
      var dots = [];

      // Controls bar
      var controls = document.createElement("div");
      controls.className = "oge-slider-controls";

      var dotsWrap = document.createElement("div");
      dotsWrap.className = "oge-slider-dots";

      slides.forEach(function (_, idx) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "oge-slider-dot";
        dot.setAttribute("aria-label", "Go to slide " + (idx + 1));
        dot.addEventListener("click", function () {
          goTo(idx);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });

      var arrowsWrap = document.createElement("div");
      arrowsWrap.className = "oge-slider-arrows";

      var prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "oge-slider-arrow";
      prevBtn.setAttribute("aria-label", "Previous slide");
      prevBtn.innerHTML = "&#8249;";
      prevBtn.addEventListener("click", function () {
        goTo((current - 1 + slides.length) % slides.length);
      });

      var nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "oge-slider-arrow";
      nextBtn.setAttribute("aria-label", "Next slide");
      nextBtn.innerHTML = "&#8250;";
      nextBtn.addEventListener("click", function () {
        goTo((current + 1) % slides.length);
      });

      arrowsWrap.appendChild(prevBtn);
      arrowsWrap.appendChild(nextBtn);
      controls.appendChild(dotsWrap);
      if (slides.length > 1) controls.appendChild(arrowsWrap);
      wrap.appendChild(controls);

      function goTo(idx) {
        slides.forEach(function (s, i) {
          s.classList.toggle("oge-slide-active", i === idx);
        });
        dots.forEach(function (d, i) {
          d.classList.toggle("active", i === idx);
        });
        current = idx;
      }

      goTo(0);

      if (slides.length > 1) {
        var timer = setInterval(function () {
          goTo((current + 1) % slides.length);
        }, 6500);
        wrap.addEventListener("mouseenter", function () {
          clearInterval(timer);
        });
        wrap.addEventListener("mouseleave", function () {
          clearInterval(timer);
          timer = setInterval(function () {
            goTo((current + 1) % slides.length);
          }, 6500);
        });
      }
    });
  }

  /* 2. Navigation Mega Menu & Mobile Toggle */
  function initMenu() {
    var wrap = document.getElementById("mega-menu-wrap-menu-header");
    if (!wrap) return;

    var menuList = document.getElementById("mega-menu-menu-header");
    if (menuList) menuList.classList.remove("mega-no-js");

    var mmToggle = wrap.querySelector(".mega-menu-toggle");
    var mainToggle = document.getElementById("vamtam-megamenu-main-menu-toggle");
    var toggles = document.querySelectorAll("#vamtam-megamenu-main-menu-toggle, #mega-toggle-block-1, .mega-menu-toggle");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var isOpen = wrap.classList.toggle("oge-mobile-open");
        if (mmToggle) mmToggle.classList.toggle("mega-menu-open", isOpen);
        if (mainToggle) mainToggle.classList.toggle("mega-menu-open", isOpen);
      });
    });

    var parentItems = wrap.querySelectorAll("li.mega-menu-item-has-children");
    parentItems.forEach(function (item) {
      var link = item.querySelector(":scope > a.mega-menu-link");
      if (!link) return;
      var indicator = link.querySelector(":scope > span.mega-indicator");
      if (indicator) {
        indicator.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var wasOpen = item.classList.contains("mega-toggle-on");
          if (item.parentElement) {
            Array.prototype.forEach.call(item.parentElement.children, function (sib) {
              if (sib !== item) sib.classList.remove("mega-toggle-on");
            });
          }
          item.classList.toggle("mega-toggle-on", !wasOpen);
        });
      }
      link.addEventListener("click", function (e) {
        var href = (link.getAttribute("href") || "").trim();
        if (href === "#" || !href) {
          e.preventDefault();
          var wasOpen = item.classList.contains("mega-toggle-on");
          if (item.parentElement) {
            Array.prototype.forEach.call(item.parentElement.children, function (sib) {
              if (sib !== item) sib.classList.remove("mega-toggle-on");
            });
          }
          item.classList.toggle("mega-toggle-on", !wasOpen);
        }
      });
    });

    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target) && !e.target.closest("#vamtam-megamenu-main-menu-toggle")) {
        parentItems.forEach(function (item) {
          item.classList.remove("mega-toggle-on");
        });
      }
    });
  }

  /* 3. Sticky Header */
  function initStickyHeader() {
    var header = document.querySelector("header.main-header");
    if (!header) return;
    window.addEventListener("scroll", function () {
      if (window.scrollY > 140) {
        header.classList.add("oge-sticky");
      } else {
        header.classList.remove("oge-sticky");
      }
    }, { passive: true });
  }

  /* 4. Site Search Overlay */
  function initSearchOverlay() {
    var overlay = document.getElementById("vamtam-overlay-search");
    if (!overlay) return;

    var triggers = document.querySelectorAll(".vamtam-overlay-search-trigger");
    var closeBtn = document.getElementById("vamtam-overlay-search-close");
    var form = overlay.querySelector("form.searchform");
    var input = overlay.querySelector('input[type="search"], input[type="text"]');

    var resultsBox = overlay.querySelector(".oge-search-results");
    if (!resultsBox) {
      resultsBox = document.createElement("div");
      resultsBox.className = "oge-search-results";
      overlay.appendChild(resultsBox);
    }

    var pagesIndex = [
      { title: "Home – Optical Global Engineers", url: "" },
      { title: "Company Overview", url: "company/" },
      { title: "About Us & Management Team", url: "about/" },
      { title: "Our Partners", url: "partners/" },
      { title: "Fiber Optics & IT Security", url: "fiber-optics-training/" },
      { title: "Internet Solutions (Starlink Operations)", url: "internet-solutions/" },
      { title: "Precious Minerals & Mining", url: "minerals-and-mining/" },
      { title: "Oil & Gas Energy", url: "energy/oil-gas-energy/" },
      { title: "Solar Energy", url: "energy/solar-training/" },
      { title: "Consult OGE", url: "consult/" },
      { title: "Project Funding", url: "project-funding/" },
      { title: "Project Funding Application Form", url: "admission-forms/" },
      { title: "Project Funding Terms & Conditions", url: "project-funding-terms-and-conditions/" },
      { title: "Careers", url: "careers/" },
      { title: "News", url: "news/" },
      { title: "Media Gallery", url: "media-2/" },
      { title: "Contact Africa (Accra, Ghana)", url: "contact-africa/" },
      { title: "Contact Europe (London, UK)", url: "contact-europe/" },
      { title: "Privacy Policy", url: "privacy/" },
      { title: "Terms of Use", url: "terms-of-use/" },
      { title: "Sitemap", url: "sitemap/" }
    ];

    function renderResults(q) {
      var term = (q || "").trim().toLowerCase();
      resultsBox.innerHTML = "";
      if (!term) return;
      var matches = pagesIndex.filter(function (p) {
        return p.title.toLowerCase().indexOf(term) !== -1 || p.url.toLowerCase().indexOf(term) !== -1;
      });
      if (!matches.length) {
        resultsBox.innerHTML = '<div class="oge-search-result-item">No matching pages found for "' + term.replace(/</g, "&lt;") + '".</div>';
        return;
      }
      matches.forEach(function (m) {
        var a = document.createElement("a");
        a.className = "oge-search-result-item";
        a.href = toSiteUrl(m.url);
        a.textContent = m.title;
        resultsBox.appendChild(a);
      });
    }

    triggers.forEach(function (t) {
      t.addEventListener("click", function (e) {
        e.preventDefault();
        overlay.classList.add("oge-open");
        if (input) {
          input.focus();
          renderResults(input.value);
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function (e) {
        e.preventDefault();
        overlay.classList.remove("oge-open");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") overlay.classList.remove("oge-open");
    });

    if (input) {
      input.addEventListener("input", function () {
        renderResults(input.value);
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (input) renderResults(input.value);
      });
    }
  }

  /* 5. News CubePortfolio Horizontal Carousel */
  function initCarousels() {
    var sliders = document.querySelectorAll(".vamtam-cubeportfolio.cbp-slider-edge");
    sliders.forEach(function (slider) {
      var items = Array.prototype.slice.call(slider.querySelectorAll(":scope > .cbp-item"));
      if (!items.length) return;

      var track = document.createElement("div");
      track.className = "oge-cbp-track";
      items.forEach(function (it) {
        track.appendChild(it);
      });
      slider.insertBefore(track, slider.firstChild);

      if (items.length <= 1) return;

      var idx = 0;
      var nav = document.createElement("div");
      nav.className = "oge-cbp-nav";

      var prev = document.createElement("button");
      prev.type = "button";
      prev.className = "oge-cbp-btn";
      prev.textContent = "← Previous";

      var next = document.createElement("button");
      next.type = "button";
      next.className = "oge-cbp-btn";
      next.textContent = "Next →";

      function update() {
        track.style.transform = "translateX(-" + (idx * 100) + "%)";
      }

      prev.addEventListener("click", function () {
        idx = (idx - 1 + items.length) % items.length;
        update();
      });

      next.addEventListener("click", function () {
        idx = (idx + 1) % items.length;
        update();
      });

      nav.appendChild(prev);
      nav.appendChild(next);
      slider.appendChild(nav);
    });
  }

  /* 6. Static Form Handlers (Subscribe, Contact, Consult, Application) */
  function initForms() {
    // VamTam Subscribe box on Homepage
    document.querySelectorAll(".fl-subscribe-form").forEach(function (box) {
      var btn = box.querySelector(".fl-form-button a.vamtam-button");
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var nameInput = box.querySelector('input[name="fl-subscribe-form-name"]');
        var emailInput = box.querySelector('input[name="fl-subscribe-form-email"]');
        var email = emailInput ? emailInput.value.trim() : "";
        var name = nameInput ? nameInput.value.trim() : "";
        if (!email || email.indexOf("@") === -1) {
          alert("Please enter a valid email address.");
          if (emailInput) emailInput.focus();
          return;
        }
        var fb = box.querySelector(".oge-form-feedback");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "oge-form-feedback";
          box.appendChild(fb);
        }
        var subject = encodeURIComponent("OGE Newsletter Subscription");
        var body = encodeURIComponent("Please subscribe me to Optical Global Engineers updates.\nName: " + name + "\nEmail: " + email);
        fb.innerHTML = 'Thank you, <strong>' + (name || "Subscriber").replace(/</g, "&lt;") + '</strong>. <a href="mailto:consult@optge.com?subject=' + subject + '&body=' + body + '">Click here to confirm via email</a>.';
      });
    });

    // Rendered Ninja Forms (.oge-static-form)
    document.querySelectorAll("form.oge-static-form").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        var lines = [];
        var fields = form.querySelectorAll("input, select, textarea");
        fields.forEach(function (el) {
          if (el.type === "submit" || el.type === "button" || !el.name) return;
          if (el.type === "file") {
            if (el.files && el.files[0]) lines.push(el.name + ": " + el.files[0].name);
          } else if (el.value && el.value.trim()) {
            lines.push(el.name + ": " + el.value.trim());
          }
        });
        var isFunding = window.location.pathname.indexOf("admission-forms") !== -1 || window.location.pathname.indexOf("project-funding") !== -1;
        var recipient = isFunding ? "project.funding@optge.com" : "consult@optge.com";
        var subject = encodeURIComponent((form.getAttribute("data-form-title") || "DBNET BRIDGES GROUP LTD Website Inquiry"));
        var body = encodeURIComponent(lines.join("\n"));

        var fb = form.querySelector(".oge-form-feedback");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "oge-form-feedback";
          form.appendChild(fb);
        }
        fb.innerHTML = 'Your details have been prepared. <a href="mailto:' + recipient + '?subject=' + subject + '&body=' + body + '">Send directly to ' + recipient + '</a>.';
      });
    });
  }

  /* 7. Hide any unarchived external images that fail to load instead of showing broken-image icons */
  function initBrokenImageFallback() {
    document.querySelectorAll("img").forEach(function (img) {
      function hideBroken() {
        img.style.display = "none";
      }
      if (img.complete && img.naturalWidth === 0) {
        hideBroken();
      } else {
        img.addEventListener("error", hideBroken);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeroSliders();
    initMenu();
    initStickyHeader();
    initSearchOverlay();
    initCarousels();
    initForms();
    initBrokenImageFallback();
  });
})();
