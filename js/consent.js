(() => {
  const STORAGE_KEY = "wm_cookie_consent_v2";
  const CONSENT_GRANTED = {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
    analytics_storage: "granted",
  };
  const CONSENT_DENIED = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  };

  const isEn = document.documentElement.lang === "en";
  const isCompact = window.matchMedia("(max-width: 768px)").matches;
  const copy = isEn
    ? {
        title: "Cookies",
        text: isCompact
          ? "Analytics and ads cookies help improve the site. You can accept or reject them."
          : "I use analytics and advertising cookies to improve the website and measure campaigns. You can accept or reject non-essential cookies.",
        accept: "Accept",
        reject: "Reject",
        privacy: "Privacy policy",
        privacyHref: "/en/privacy/",
        close: "Close",
      }
    : {
        title: "Cookies",
        text: isCompact
          ? "Analytische en advertentiecookies helpen de site te verbeteren. U kunt ze accepteren of weigeren."
          : "Ik gebruik analytische en advertentiecookies om de website te verbeteren en campagnes te meten. U kunt niet-noodzakelijke cookies accepteren of weigeren.",
        accept: "Accepteren",
        reject: "Weigeren",
        privacy: "Privacybeleid",
        privacyHref: "/privacy/",
        close: "Sluiten",
      };

  function readChoice() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function writeChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore quota / private mode */
    }
  }

  function updateConsent(state) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", state);
  }

  function applyChoice(choice) {
    if (choice === "accepted") {
      updateConsent(CONSENT_GRANTED);
    } else if (choice === "rejected") {
      updateConsent(CONSENT_DENIED);
    }
  }

  let bannerEl = null;

  function hideBanner() {
    if (!bannerEl) return;
    bannerEl.hidden = true;
    document.documentElement.classList.remove("has-cookie-banner");
  }

  function showBanner() {
    if (!bannerEl) buildBanner();
    bannerEl.hidden = false;
    document.documentElement.classList.add("has-cookie-banner");
  }

  function buildBanner() {
    bannerEl = document.createElement("aside");
    bannerEl.id = "cookie-banner";
    bannerEl.className = "cookie-banner";
    bannerEl.setAttribute("role", "dialog");
    bannerEl.setAttribute("aria-labelledby", "cookie-banner-title");
    bannerEl.setAttribute("aria-describedby", "cookie-banner-text");
    bannerEl.hidden = true;
    bannerEl.innerHTML = `
      <div class="cookie-banner__inner">
        <div class="cookie-banner__copy">
          <p class="cookie-banner__title" id="cookie-banner-title">${copy.title}</p>
          <p class="cookie-banner__text" id="cookie-banner-text">${copy.text} <a href="${copy.privacyHref}">${copy.privacy}</a>.</p>
        </div>
        <div class="cookie-banner__actions">
          <button type="button" class="cookie-banner__btn cookie-banner__btn--ghost" data-cookie-reject>${copy.reject}</button>
          <button type="button" class="cookie-banner__btn cookie-banner__btn--solid" data-cookie-accept>${copy.accept}</button>
        </div>
      </div>
    `;
    document.body.appendChild(bannerEl);

    bannerEl.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
      writeChoice("accepted");
      applyChoice("accepted");
      if (typeof window.__wmLoadGtag === "function") window.__wmLoadGtag();
      hideBanner();
    });
    bannerEl.querySelector("[data-cookie-reject]")?.addEventListener("click", () => {
      writeChoice("rejected");
      applyChoice("rejected");
      hideBanner();
    });
  }

  function openSettings(event) {
    if (event) event.preventDefault();
    showBanner();
  }

  function init() {
    const choice = readChoice();
    if (choice === "accepted" || choice === "rejected") {
      applyChoice(choice);
      if (choice === "accepted" && typeof window.__wmLoadGtag === "function") {
        window.__wmLoadGtag();
      }
    } else {
      showBanner();
    }

    // Footer is injected asynchronously; use delegation.
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest?.("[data-cookie-settings]");
      if (!trigger) return;
      openSettings(event);
    });

    window.addEventListener("wm:open-cookie-settings", openSettings);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
