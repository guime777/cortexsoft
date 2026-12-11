const GA_MEASUREMENT_ID = 'G-149KEPVC9K';
const CONSENT_STORAGE_KEY = 'cortexsoft-cookie-consent-v1';
const CONSENT_DURATION_MS = 180 * 24 * 60 * 60 * 1000;

function removeAnalyticsCookies() {
  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim();
    if (!/^_ga(?:_|$)/.test(name)) return;

    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
    if (
      location.hostname === 'cortexsoft.com.br'
      || location.hostname.endsWith('.cortexsoft.com.br')
    ) {
      document.cookie = `${name}=; Max-Age=0; Domain=.cortexsoft.com.br; Path=/; SameSite=Lax`;
    }
  });
}

function enableAnalytics() {
  const disableKey = `ga-disable-${GA_MEASUREMENT_ID}`;
  window[disableKey] = false;

  if (document.getElementById('cortex-ga4-script')) {
    window.gtag?.('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 15552000,
    cookie_update: false,
  });

  const script = document.createElement('script');
  script.id = 'cortex-ga4-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.addEventListener('error', () => {
    script.remove();
    console.error('Não foi possível carregar o Google Analytics 4.');
  }, { once: true });
  document.head.appendChild(script);
}

function disableAnalytics() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  window.gtag?.('consent', 'update', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  removeAnalyticsCookies();
}

export function readConsent() {
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!stored) return null;

    const preference = JSON.parse(stored);
    if (
      typeof preference.analytics !== 'boolean'
      || !Number.isFinite(preference.expiresAt)
      || preference.expiresAt <= Date.now()
    ) {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    return preference.analytics;
  } catch (error) {
    console.error('Não foi possível ler a preferência de cookies.', error);
    return null;
  }
}

export function saveConsent(analytics) {
  try {
    window.localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        analytics,
        expiresAt: Date.now() + CONSENT_DURATION_MS,
      }),
    );
  } catch (error) {
    console.error('Não foi possível salvar a preferência de cookies.', error);
  }
}

export function applyAnalyticsConsent(analyticsAllowed) {
  if (analyticsAllowed === true) {
    enableAnalytics();
  } else {
    disableAnalytics();
  }
}
