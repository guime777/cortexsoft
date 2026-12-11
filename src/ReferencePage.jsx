import { useEffect, useRef } from 'react';
import markup from './reference-markup.html?raw';
import { initReference } from './reference.js';
import './reference.css';

// Porte fiel do conceito aprovado (conceito-novo-cortexsoft.html).
// O markup, o CSS e o script vêm da referência sem redesenho:
// - reference-markup.html = corpo da página da referência
// - reference.css         = <style> da referência (+ fontes e links legais)
// - reference.js          = <script> da referência, como initReference()
// Não editar o visual aqui na mão: ajuste no conceito, reexporte e reporte.

const GSAP_SCRIPTS = [
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
];

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    // Sem GSAP a página continua funcionando: reference.js testa window.gsap.
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });
}

export default function ReferencePage({ onOpenCookiePreferences }) {
  const rootRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('js');
    let cancelado = false;
    (async () => {
      for (const src of GSAP_SCRIPTS) {
        await loadScript(src);
      }
      if (!cancelado) initReference();
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !onOpenCookiePreferences) return undefined;
    const aoClicar = (event) => {
      if (event.target.closest('[data-cookie-prefs]')) {
        onOpenCookiePreferences();
      }
    };
    root.addEventListener('click', aoClicar);
    return () => root.removeEventListener('click', aoClicar);
  }, [onOpenCookiePreferences]);

  return <div ref={rootRef} dangerouslySetInnerHTML={{ __html: markup }} />;
}
