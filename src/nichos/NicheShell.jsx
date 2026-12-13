import './nichos.css';

// Etapa 1a do site por nichos: esqueleto (header com seletor de nicho,
// navegação por estado e rodapé-catálogo), fiel ao conceito aprovado em
// cortexsoft-conceito-por-nichos. A home atual continua sendo a
// ReferencePage (etapa 1b troca o conteúdo); cada nicho abre a tela breve
// "em construção" até a landing dele entrar (Restaurantes na 1c, demais na
// parte 2). Não publicar só a 1a: merge só no fechamento da parte 1.

const NICHOS = [
  { id: 'clinicas', label: 'Clínicas' },
  { id: 'restaurantes', label: 'Restaurantes' },
  { id: 'imobiliarias', label: 'Imobiliárias' },
  { id: 'moveis', label: 'Móveis' },
];

const SOON = {
  clinicas: {
    title: 'Clínicas',
    text: 'A landing de Clínicas segue o mesmo esqueleto da de Restaurantes: hero do nicho, produtos demonstrados, simulador, processo e FAQ. Os produtos dela:',
    items: [
      'Agente de IA que agenda e confirma',
      'Lembrete automático anti-falta',
      'Preenchimento de horário vago',
      'Prospecção de pacientes da região',
      'Landing page da clínica',
    ],
    wa: 'Olá! Tenho uma clínica e quero saber dos produtos da CortexSoft para o meu nicho.',
  },
  restaurantes: {
    title: 'Restaurantes',
    text: 'A landing de Restaurantes é a primeira completa do novo site: cardápio digital demonstrável, com busca, carrinho e pedido pelo WhatsApp. Os produtos dela:',
    items: [
      'Cardápio digital com QR por mesa',
      'Pedido direto no WhatsApp',
      'Fidelidade premiada',
      'Agente de IA no atendimento',
    ],
    wa: 'Olá! Tenho um restaurante e quero saber dos produtos da CortexSoft para o meu nicho.',
  },
  imobiliarias: {
    title: 'Imobiliárias',
    text: 'A landing de Imobiliárias segue o mesmo esqueleto da de Restaurantes: hero do nicho, produtos demonstrados, simulador, processo e FAQ. Os produtos dela:',
    items: [
      'Vídeos de imóveis a partir das fotos',
      'Atualização de carteira com o proprietário',
      'Agente que qualifica o interessado',
      'Prospecção de proprietários da região',
    ],
    wa: 'Olá! Tenho uma imobiliária e quero saber dos produtos da CortexSoft para o meu nicho.',
  },
  moveis: {
    title: 'Lojas de móveis',
    text: 'A landing de Lojas de móveis segue o mesmo esqueleto da de Restaurantes: hero do nicho, produtos demonstrados, simulador, processo e FAQ. Os produtos dela:',
    items: [
      'Assistente no WhatsApp da loja',
      'Orçamento pela tabela da loja',
      'Prévia de tecido e cor',
      'Prospecção de clientes da região',
    ],
    wa: 'Olá! Tenho uma loja de móveis e quero saber dos produtos da CortexSoft para o meu nicho.',
  },
};

const WA = 'https://wa.me/5561995568526';

function WaIcon() {
  return (
    <svg className="nx-wa-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z" />
    </svg>
  );
}

export function NicheHeader({ view, onGo }) {
  return (
    <header className="nx-header">
      <div className="nx-wrap nx-header-in">
        <button type="button" className="nx-logo" onClick={() => onGo('home')} aria-label="CortexSoft — início">
          <img src="/logo-cortex.jpg" alt="" width="623" height="640" />
          <span>Cortex<b>Soft</b></span>
        </button>
        <nav className="nx-pills" aria-label="Escolha o seu nicho">
          {NICHOS.map((n) => (
            <button
              key={n.id}
              type="button"
              className={view === n.id ? 'active' : undefined}
              aria-current={view === n.id ? 'page' : undefined}
              onClick={() => onGo(n.id)}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <a
          className="nx-btn nx-btn-wa nx-btn-sm nx-header-cta"
          target="_blank"
          rel="noopener"
          href={`${WA}?text=${encodeURIComponent('Olá! Quero falar com a CortexSoft sobre automação para a minha empresa.')}`}
        >
          <WaIcon />
          Falar<span className="nx-cta-long">&nbsp;com a CortexSoft</span>
        </a>
      </div>
    </header>
  );
}

export function NicheSoon({ niche, onGo }) {
  const d = SOON[niche];
  if (!d) return null;
  const lastSpace = d.title.lastIndexOf(' ');
  const title = lastSpace > 0
    ? <>{d.title.slice(0, lastSpace)} <em>{d.title.slice(lastSpace + 1)}</em></>
    : d.title;
  return (
    <main className="nx-soon-main">
      <section className="nx-soon-section">
        <div className="nx-wrap nx-soon-wrap">
          <div className="nx-breadcrumb">
            <button type="button" onClick={() => onGo('home')}>← Início</button>
            <span>/</span>
            <span>{d.title}</span>
          </div>
          <div className="nx-soon-card">
            <span className="nx-tag">Página em construção</span>
            <h2>{title}</h2>
            <p className="nx-lead">{d.text}</p>
            <div className="nx-soon-list">
              {d.items.map((item) => <span key={item}>{item}</span>)}
            </div>
            <div className="nx-soon-ctas">
              <button type="button" className="nx-btn nx-btn-cyan" onClick={() => onGo('home')}>
                Ver a home atual
              </button>
              <a
                className="nx-btn nx-btn-wa"
                target="_blank"
                rel="noopener"
                href={`${WA}?text=${encodeURIComponent(d.wa)}`}
              >
                Falar com a CortexSoft
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function NicheFooter({ onGo, onOpenCookiePreferences }) {
  const goAnchor = (hash) => {
    onGo('home');
    requestAnimationFrame(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    });
  };
  return (
    <footer className="nx-footer">
      <div className="nx-wrap">
        <div className="nx-foot-grid">
          <div>
            <button type="button" className="nx-logo" onClick={() => onGo('home')} aria-label="CortexSoft — voltar ao início">
              <img src="/logo-cortex.jpg" alt="" width="623" height="640" loading="lazy" />
              <span>Cortex<b>Soft</b></span>
            </button>
            <p className="nx-foot-about">
              Atendimento e prospecção no automático para empresas locais.
              Brasília-DF, atendendo pelo WhatsApp.
            </p>
            <a
              className="nx-btn nx-btn-wa nx-btn-sm nx-foot-wa"
              target="_blank"
              rel="noopener"
              href={`${WA}?text=${encodeURIComponent('Olá! Quero falar com a CortexSoft.')}`}
            >
              (61) 99556-8526
            </a>
          </div>
          <nav aria-label="Produtos">
            <h4>Produtos</h4>
            <ul>
              <li><button type="button" onClick={() => goAnchor('#whatsapp')}>Agente de IA no WhatsApp</button></li>
              <li><button type="button" onClick={() => onGo('clinicas')}>Prospecção ativa</button></li>
              <li><button type="button" onClick={() => onGo('restaurantes')}>Cardápio digital</button></li>
              <li><button type="button" onClick={() => onGo('imobiliarias')}>Vídeos de imóveis</button></li>
              <li><button type="button" onClick={() => onGo('imobiliarias')}>Atualização de carteira</button></li>
              <li><button type="button" onClick={() => onGo('restaurantes')}>Fidelidade premiada</button></li>
              <li><button type="button" onClick={() => onGo('moveis')}>Assistente para lojas de móveis</button></li>
              <li><button type="button" onClick={() => goAnchor('#paginas')}>Sites e landing pages</button></li>
            </ul>
          </nav>
          <nav aria-label="Nichos">
            <h4>Nichos</h4>
            <ul>
              {NICHOS.map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => onGo(n.id)}>
                    {n.id === 'moveis' ? 'Lojas de móveis' : n.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h4>Contato</h4>
            <ul>
              <li><a target="_blank" rel="noopener" href={WA}>WhatsApp (61) 99556-8526</a></li>
              <li><a href="mailto:cortexsoft.br@gmail.com">cortexsoft.br@gmail.com</a></li>
              <li><a target="_blank" rel="noopener" href="https://cortexsoft.com.br/">cortexsoft.com.br</a></li>
            </ul>
          </div>
        </div>
        <div className="nx-foot-base">
          <span>© CortexSoft · Brasília-DF</span>
          <nav className="nx-foot-legal" aria-label="Links legais">
            <a href="/politica-de-privacidade.html">Privacidade e cookies</a>
            <a href="/termos-de-uso.html">Termos de uso</a>
            <a href="/politica-de-cancelamento-e-reembolso.html">Cancelamento e reembolso</a>
            <button type="button" onClick={onOpenCookiePreferences}>Preferências de cookies</button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
