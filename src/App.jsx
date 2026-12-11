import { useCallback, useState } from 'react';
import ReferencePage from './ReferencePage.jsx';
import CookieConsent from './CookieConsent.jsx';

// Página = porte fiel do conceito aprovado (ReferencePage).
// CookieConsent continua sendo o do projeto (banner + GA4 com consentimento):
// não apagar nem substituir CookieConsent.jsx / CookieConsent.css.
// Se na sua branch existir src/analytics.js importado aqui no App.jsx,
// recolocar a linha de import dele logo abaixo dos imports acima.

export default function App() {
  const [cookiePreferencesOpen, setCookiePreferencesOpen] = useState(false);
  const openCookiePreferences = useCallback(
    () => setCookiePreferencesOpen(true),
    [],
  );

  return (
    <>
      <ReferencePage onOpenCookiePreferences={openCookiePreferences} />
      <CookieConsent
        forceOpen={cookiePreferencesOpen}
        onClose={() => setCookiePreferencesOpen(false)}
      />
    </>
  );
}
