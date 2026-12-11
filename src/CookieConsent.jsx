import { useEffect, useState } from 'react';
import { applyAnalyticsConsent, readConsent, saveConsent } from './analytics.js';
import './CookieConsent.css';

function CookieConsent({ forceOpen, onClose }) {
  const [analyticsAllowed, setAnalyticsAllowed] = useState(readConsent);
  const [editing, setEditing] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(null);

  useEffect(() => {
    applyAnalyticsConsent(analyticsAllowed);
  }, [analyticsAllowed]);

  function chooseAnalytics(allowed) {
    saveConsent(allowed);
    setAnalyticsAllowed(allowed);
    setEditing(false);
    setDraftAnalytics(null);
    onClose();
  }

  function closePreferences() {
    setEditing(false);
    setDraftAnalytics(null);
    onClose();
  }

  if (analyticsAllowed !== null && !forceOpen) return null;

  const showSettings = editing || forceOpen;
  const currentDraft = draftAnalytics ?? (analyticsAllowed === true);

  return (
    <aside className="cookie-consent" aria-labelledby="cookie-consent-title">
      <div className="cookie-consent__copy">
        <p className="cookie-consent__eyebrow">PRIVACIDADE</p>
        <h2 id="cookie-consent-title">
          {showSettings ? 'Preferências de cookies' : 'Você escolhe sobre analytics'}
        </h2>
        {showSettings ? (
          <>
            <p>
              O armazenamento necessário para lembrar sua escolha fica ativo. O Google Analytics 4
              é opcional e só carrega quando você permite.
            </p>
            <label className="cookie-consent__toggle">
              <input
                type="checkbox"
                checked={currentDraft}
                onChange={(event) => setDraftAnalytics(event.target.checked)}
              />
              <span>Permitir medição de audiência (Google Analytics 4)</span>
            </label>
          </>
        ) : (
          <p>
            Usamos armazenamento local para guardar sua escolha. O Google Analytics 4 pode medir
            visitas e interações básicas somente se você permitir. Saiba mais na{' '}
            <a href="/politica-de-privacidade.html#cookies">Política de Privacidade e Cookies</a>.
          </p>
        )}
      </div>
      <div className="cookie-consent__actions">
        {showSettings ? (
          <>
            <button
              className="cookie-consent__button cookie-consent__button--primary"
              type="button"
              onClick={() => chooseAnalytics(currentDraft)}
            >
              Salvar preferências
            </button>
            <button
              className="cookie-consent__button"
              type="button"
              onClick={closePreferences}
            >
              Cancelar
            </button>
          </>
        ) : (
          <>
            <button
              className="cookie-consent__button cookie-consent__button--primary"
              type="button"
              onClick={() => chooseAnalytics(true)}
            >
              Permitir analytics
            </button>
            <button
              className="cookie-consent__button"
              type="button"
              onClick={() => chooseAnalytics(false)}
            >
              Recusar analytics
            </button>
            <button
              className="cookie-consent__button cookie-consent__button--text"
              type="button"
              onClick={() => {
                setDraftAnalytics(analyticsAllowed === true);
                setEditing(true);
              }}
            >
              Configurar
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export default CookieConsent;
