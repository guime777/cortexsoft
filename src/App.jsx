import { useCallback, useState } from 'react';
import ReferencePage from './ReferencePage.jsx';
import CookieConsent from './CookieConsent.jsx';
import { NicheHeader, NicheSoon, NicheFooter } from './nichos/NicheShell.jsx';

// Etapa 1a do site por nichos: esqueleto novo (header com seletor de nicho
// + rodapé-catálogo) em volta da home atual. A navegação entre "páginas" é
// por estado, sem biblioteca nova. A home nova entra na 1b e a landing de
// Restaurantes na 1c; até lá cada nicho abre a tela breve "em construção".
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
  const [view, setView] = useState('home');
  const go = useCallback((next) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      <NicheHeader view={view} onGo={go} />
      {/* A home fica montada (só escondida) nas telas de nicho: o
          initReference() do reference.js roda uma única vez, então
          desmontar e remontar deixaria animações e simulador mortos. */}
      <div className="nx-home" style={view === 'home' ? undefined : { display: 'none' }}>
        <ReferencePage onOpenCookiePreferences={openCookiePreferences} />
      </div>
      {view !== 'home' && <NicheSoon niche={view} onGo={go} />}
      <NicheFooter onGo={go} onOpenCookiePreferences={openCookiePreferences} />
      <CookieConsent
        forceOpen={cookiePreferencesOpen}
        onClose={() => setCookiePreferencesOpen(false)}
      />
    </>
  );
}
