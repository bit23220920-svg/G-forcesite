window.setTimeout(function initializeAbout() {
  "use strict";
  var SLIDE_DURATION = 5000;
  var TRANSITION_SPEED = 900;
  var ACCENT_COLOR = "#e2231a";
  var section = document.getElementById("about");
  if (!section) return;

  section.style.setProperty("--about-slide-duration", SLIDE_DURATION + "ms");
  section.style.setProperty("--about-transition-speed", TRANSITION_SPEED + "ms");
  section.style.setProperty("--about-accent", ACCENT_COLOR);

  var visual = section.querySelector(".about-visual");
  var carousel = section.querySelector(".about-carousel");
  var slides = Array.prototype.slice.call(section.querySelectorAll(".about-slide"));
  var dots = Array.prototype.slice.call(section.querySelectorAll(".about-dot"));
  var status = section.querySelector(".about-slide-status");
  var previous = section.querySelector(".about-previous");
  var next = section.querySelector(".about-next");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!visual || !carousel || !slides.length || slides.length !== dots.length || !status || !previous || !next) {
    throw new Error("About slideshow markup is incomplete.");
  }

  var activeIndex = 0;
  var timer = 0;
  var frame = 0;
  var pointerInside = false;
  var focusInside = false;
  var pageHidden = document.hidden;

  function isPaused() {
    return reduceMotion.matches || pointerInside || focusInside || pageHidden;
  }

  function preload(index) {
    var image = slides[index].querySelector("img");
    if (!image || image.dataset.preloaded) return;
    var preloadImage = new Image();
    preloadImage.src = image.currentSrc || image.src;
    image.dataset.preloaded = "true";
  }

  function syncAutoplay() {
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    carousel.classList.remove("is-running");
    if (isPaused()) return;
    frame = window.requestAnimationFrame(function () {
      if (!isPaused()) carousel.classList.add("is-running");
    });
    timer = window.setTimeout(function () {
      showSlide(activeIndex + 1);
    }, SLIDE_DURATION);
  }

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      var isActive = i === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.setAttribute("aria-label", (i + 1) + " of " + slides.length);
      dots[i].setAttribute("aria-pressed", String(isActive));
    });
    var caption = slides[activeIndex].querySelector(".about-caption");
    status.textContent = "Slide " + (activeIndex + 1) + " of " + slides.length + ": " +
      (caption ? caption.textContent.replace(/\s+/g, " ").trim() : "");
    preload((activeIndex + 1) % slides.length);
    syncAutoplay();
  }

  previous.addEventListener("click", function () {
    showSlide(activeIndex - 1);
  });
  next.addEventListener("click", function () {
    showSlide(activeIndex + 1);
  });
  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () {
      showSlide(i);
    });
  });

  visual.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeIndex + 1);
    }
  });
  carousel.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "touch") return;
    carousel.dataset.touchStart = String(event.clientX);
    if (carousel.setPointerCapture) carousel.setPointerCapture(event.pointerId);
  });
  carousel.addEventListener("pointerup", function (event) {
    if (event.pointerType !== "touch" || carousel.dataset.touchStart === undefined) return;
    var distance = event.clientX - Number(carousel.dataset.touchStart);
    delete carousel.dataset.touchStart;
    if (Math.abs(distance) > 45) showSlide(activeIndex + (distance < 0 ? 1 : -1));
  });
  carousel.addEventListener("pointercancel", function () {
    delete carousel.dataset.touchStart;
  });

  visual.addEventListener("pointerenter", function (event) {
    if (event.pointerType === "touch") return;
    pointerInside = true;
    syncAutoplay();
  });
  visual.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "touch") return;
    pointerInside = false;
    syncAutoplay();
  });
  visual.addEventListener("focusin", function () {
    focusInside = true;
    syncAutoplay();
  });
  visual.addEventListener("focusout", function (event) {
    if (!visual.contains(event.relatedTarget)) {
      focusInside = false;
      syncAutoplay();
    }
  });
  document.addEventListener("visibilitychange", function () {
    pageHidden = document.hidden;
    syncAutoplay();
  });
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", syncAutoplay);
  } else if (typeof reduceMotion.addListener === "function") {
    reduceMotion.addListener(syncAutoplay);
  }

  var revealItems = Array.prototype.slice.call(section.querySelectorAll("[data-about-reveal]"));
  var counters = Array.prototype.slice.call(section.querySelectorAll("[data-count-target]"));

  function animateCounter(element) {
    var target = Number(element.getAttribute("data-count-target"));
    var suffix = element.getAttribute("data-count-suffix") || "";
    if (!Number.isFinite(target)) throw new Error("About statistic target must be numeric.");
    if (reduceMotion.matches) {
      element.textContent = target.toLocaleString("en-US") + suffix;
      return;
    }

    var duration = 600;
    var startedAt = 0;
    function tick(timestamp) {
      if (!startedAt) startedAt = timestamp;
      var progress = Math.min((timestamp - startedAt) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (progress < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    if (!reduceMotion.matches) {
      revealItems.forEach(function (item, i) {
        item.style.setProperty("--about-reveal-order", i % 6);
        item.classList.add("about-reveal-pending");
      });
    }
    var seen = new WeakSet();
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var target = entry.target;
        revealObserver.unobserve(target);
        if (target.hasAttribute("data-about-reveal")) target.classList.add("is-visible");
        if (target.hasAttribute("data-count-target") && !seen.has(target)) {
          seen.add(target);
          animateCounter(target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -24px 0px" });
    revealItems.concat(counters).forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    counters.forEach(function (counter) {
      counter.textContent = Number(counter.getAttribute("data-count-target")).toLocaleString("en-US") +
        (counter.getAttribute("data-count-suffix") || "");
    });
  }

  preload(1);
  syncAutoplay();
}, 0);
