import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { applyAnalyticsConsent, readConsent } from './analytics.js';
import CookieConsent from './CookieConsent.jsx';
import WhatsAppLink from './WhatsAppLink.jsx';
import './App.css';

const SolutionPreview = lazy(() => import('./SolutionPreview.jsx'));
const PotentialSimulator = lazy(() => import('./PotentialSimulator.jsx'));

const CONTACT_MESSAGES = {
  header:
    'Olá! Vim pelo botão do cabeçalho da Cortex Soft. Quero conversar sobre uma landing page para meu negócio em Brasília-DF.',
  hero:
    'Olá! Vim pela seção inicial da Cortex Soft. Tenho um negócio em Brasília-DF e quero uma página com contato direto pelo WhatsApp.',
  faq:
    'Olá! Vim pela seção de dúvidas da Cortex Soft. Quero saber mais sobre a criação de uma landing page para meu negócio em Brasília-DF.',
  final:
    'Olá! Vim pelo convite no final da página da Cortex Soft. Quero começar um projeto para meu negócio em Brasília-DF.',
  footer:
    'Olá! Encontrei o contato no rodapé da Cortex Soft. Quero conversar sobre presença digital para meu negócio em Brasília-DF.',
};

const segments = [
  'Clínicas & Saúde',
  'Gastronomia',
  'Varejo Local',
  'Advocacia & Consultoria',
  'Estética',
  'Serviços Especializados',
];

const previewProfiles = [
  {
    value: 'clinica',
    label: 'Clínicas & saúde',
    business: 'Sua clínica',
    headline: 'Cuidado de confiança, perto de você.',
    description: 'Apresente seus serviços e facilite o primeiro contato.',
    action: 'Agendar pelo WhatsApp',
    greeting: 'Olá! Encontrei sua clínica pela página e gostaria de saber mais.',
  },
  {
    value: 'gastronomia',
    label: 'Gastronomia',
    business: 'Seu restaurante',
    headline: 'Um bom encontro começa por aqui.',
    description: 'Cardápio, localização e pedidos em um só lugar.',
    action: 'Fazer um pedido',
    greeting: 'Olá! Vi o cardápio pela página e gostaria de fazer um pedido.',
  },
  {
    value: 'varejo',
    label: 'Varejo local',
    business: 'Sua loja',
    headline: 'O que você procura, mais perto.',
    description: 'Mostre seus produtos e convide clientes a conversar.',
    action: 'Consultar disponibilidade',
    greeting: 'Olá! Conheci sua loja pela página e quero consultar um produto.',
  },
  {
    value: 'consultoria',
    label: 'Escritórios & consultoria',
    business: 'Seu escritório',
    headline: 'Experiência que inspira confiança.',
    description: 'Explique como você ajuda e abra um canal direto.',
    action: 'Falar com um especialista',
    greeting: 'Olá! Encontrei seu escritório pela página e quero conversar.',
  },
];

const solutions = [
  {
    id: 'presenca',
    number: '01',
    shortTitle: 'Landing page local',
    title: 'Explique seu serviço com clareza',
    summary:
      'Organizamos seus serviços, diferenciais e contato para o cliente entender como falar com você.',
    points: ['Informações objetivas', 'Conteúdo local', 'Contato em destaque'],
  },
  {
    id: 'whatsapp',
    number: '02',
    shortTitle: 'Atendimento no WhatsApp',
    title: 'Contato direto pelo WhatsApp',
    summary:
      'O botão abre uma conversa com uma mensagem pronta, sem formulário extenso.',
    points: ['Mensagem contextual', 'Um clique para conversar', 'Sem etapas desnecessárias'],
  },
  {
    id: 'performance',
    number: '03',
    shortTitle: 'Velocidade no celular',
    title: 'Rápida e fácil de usar no celular',
    summary:
      'Layout responsivo e conteúdo organizado para apresentar seu negócio em diferentes telas.',
    points: ['Feita para celular', 'Conteúdo organizado', 'Medição configurável'],
  },
];

const processSteps = [
  {
    number: '01',
    title: 'Conversa inicial',
    description:
      'Entendemos seu negócio, seu público e o que a página precisa comunicar.',
  },
  {
    number: '02',
    title: 'Texto e estrutura',
    description:
      'Organizamos as informações para o cliente entender seu serviço e como entrar em contato.',
  },
  {
    number: '03',
    title: 'Design e desenvolvimento',
    description:
      'Criamos uma página sob medida, responsiva e fácil de usar no celular.',
  },
  {
    number: '04',
    title: 'Publicação & suporte',
    description:
      'Com o projeto aprovado, colocamos a página no ar e alinhamos os próximos passos.',
  },
];

const differentiators = [
  {
    number: '01',
    title: 'Conteúdo para o seu negócio',
    description:
      'Apresentamos seus serviços e deixamos claro como o cliente pode falar com você.',
  },
  {
    number: '02',
    title: 'Voltada a clientes de Brasília',
    description:
      'Textos e informações pensados para quem procura seu serviço na região.',
  },
  {
    number: '03',
    title: 'Escopo e custos combinados',
    description:
      'Alinhamos entregas e possíveis custos com domínio, hospedagem ou manutenção antes de começar.',
  },
];

const questions = [
  {
    question: 'Quanto tempo leva para colocar a página no ar?',
    answer:
      'O prazo depende do escopo, dos materiais e das aprovações. Depois de entender o projeto, confirmamos um cronograma antes de começar.',
  },
  {
    question: 'Preciso já ter domínio, textos e fotos?',
    answer:
      'Não precisa chegar com tudo decidido. Na conversa inicial, identificamos o que já existe e o que falta; domínio, hospedagem e materiais ficam alinhados na proposta.',
  },
  {
    question: 'Posso pedir alterações depois da publicação?',
    answer:
      'Sim. A proposta define o que está incluído na entrega e como ajustes posteriores podem ser feitos. Isso fica claro antes da aprovação.',
  },
  {
    question: 'Há mensalidade ou o projeto é cobrado uma vez?',
    answer:
      'A proposta separa a criação da página de possíveis itens recorrentes, como domínio, hospedagem ou manutenção. O formato é combinado antes de aprovar.',
  },
  {
    question: 'A página funciona bem no celular e no Google?',
    answer:
      'A experiência é desenhada primeiro para telas móveis e pode incluir uma estrutura técnica e conteúdo local bem organizados. Nenhuma posição no Google ou resultado de vendas é garantido.',
  },
  {
    question: 'Vocês atendem qual tipo de negócio em Brasília?',
    answer:
      'Clínicas e saúde, gastronomia, varejo, advocacia, consultoria, estética e serviços especializados. A proposta é adaptada ao seu segmento.',
  },
];

function DeferredRender({ children, className }) {
  const ref = useRef(null);
  const [shouldRender, setShouldRender] = useState(
    () => !('IntersectionObserver' in window),
  );

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShouldRender(true);
      observer.disconnect();
    }, { rootMargin: '300px 0px' });

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {shouldRender ? children : null}
    </div>
  );
}

function App() {
  const [activeSolution, setActiveSolution] = useState(solutions[0].id);
  const [activeProfile, setActiveProfile] = useState(previewProfiles[0].value);
  const [openQuestion, setOpenQuestion] = useState(0);
  const [initialConsent] = useState(readConsent);
  const [cookieConsentNeedsDecision] = useState(initialConsent === null);
  const [cookiePreferencesOpen, setCookiePreferencesOpen] = useState(
    () => new URLSearchParams(window.location.search).get('cookies') === '1',
  );

  useEffect(() => {
    applyAnalyticsConsent(initialConsent);
  }, [initialConsent]);

  const currentSolution = solutions.find((solution) => solution.id === activeSolution);
  const currentProfile = previewProfiles.find((profile) => profile.value === activeProfile);
  const solutionMessage =
    `Olá! Vim pela seção Soluções da Cortex Soft. Quero conversar sobre a solução "${currentSolution.shortTitle}" ` +
    'para meu negócio em Brasília-DF.';

  return (
    <div className="site-shell">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>

      <header className="site-header">
        <div className="site-header__main container">
          <a className="brand" href="#inicio" aria-label="Cortex Soft, início">
            <picture>
              <source srcSet="/logo-cortex-mark.webp" type="image/webp" />
              <img
                src="/logo-cortex-mark.png"
                alt=""
                width="96"
                height="116"
                fetchPriority="high"
              />
            </picture>
            <span>cortex<span className="brand__accent">soft</span></span>
          </a>

          <nav className="site-nav site-nav--desktop" aria-label="Navegação principal">
            <a href="#solucoes">Soluções</a>
            <a href="#simulador">Simulador</a>
            <a href="#processo">Como funciona</a>
            <a href="#duvidas">Dúvidas</a>
          </nav>

          <WhatsAppLink className="button button--header" message={CONTACT_MESSAGES.header}>
            <MessageCircle aria-hidden="true" />
            <span>Falar no WhatsApp</span>
          </WhatsAppLink>
        </div>

        <nav className="site-nav site-nav--mobile container" aria-label="Navegação rápida">
          <a href="#solucoes">Soluções</a>
          <a href="#simulador">Simulador</a>
          <a href="#processo">Como funciona</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
      </header>

      <main id="conteudo">
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero__atmosphere" aria-hidden="true" />
          <div className="hero__floating hero__floating--left" aria-hidden="true">
            <span className="hero__floating-icon"><MapPin /></span>
            <span>Feita para Brasília<br /><strong>e região</strong></span>
          </div>
          <div className="hero__floating hero__floating--right" aria-hidden="true">
            <span className="hero__floating-icon"><MessageCircle /></span>
            <span>Contato direto<br /><strong>no WhatsApp</strong></span>
          </div>
          <div className="container hero__inner">
            <p className="hero__eyebrow"><MapPin aria-hidden="true" /> BRASÍLIA-DF <i>·</i> LANDING PAGES PARA NEGÓCIOS LOCAIS</p>
            <h1 id="hero-title">
              Transforme buscas locais em <em>conversas no WhatsApp.</em>
            </h1>
            <p className="hero__description">
              Apresente seus serviços com clareza e facilite o contato de clientes de Brasília pelo WhatsApp.
            </p>
            <div className="hero__actions">
              <WhatsAppLink className="button button--primary" message={CONTACT_MESSAGES.hero}>
                <MessageCircle aria-hidden="true" />
                Quero uma página para meu negócio
                <ArrowRight aria-hidden="true" />
              </WhatsAppLink>
              <a className="button button--secondary" href="#solucoes">
                Conhecer as soluções
                <ArrowDownRight aria-hidden="true" />
              </a>
            </div>
            <div className="hero__proof" aria-label="O que você encontra em cada projeto">
              <article className="proof-card">
                <span className="proof-card__index">CONTATO</span>
                <strong>WhatsApp sem desvios</strong>
                <span>Uma ação clara para começar a conversa.</span>
              </article>
              <article className="proof-card">
                <span className="proof-card__index">CELULAR</span>
                <strong>Fácil de usar no celular</strong>
                <span>Leitura simples e confortável no celular.</span>
              </article>
              <article className="proof-card">
                <span className="proof-card__index">PROJETO</span>
                <strong>Conteúdo sob medida</strong>
                <span>Informações alinhadas ao seu serviço e público.</span>
              </article>
            </div>
            <a className="hero__scroll" href="#segmentos">
              Conheça os segmentos atendidos
              <ArrowDownRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="segment-marquee" id="segmentos" aria-label="Segmentos atendidos">
          <p className="sr-only">
            Segmentos atendidos em Brasília: {segments.join(', ')}.
          </p>
          <div className="segment-marquee__viewport" aria-hidden="true">
            <div className="segment-marquee__track">
              {[0, 1].map((copy) => (
                <div className={`segment-marquee__group${copy ? ' segment-marquee__group--duplicate' : ''}`} key={copy}>
                  {segments.map((segment) => (
                    <span className="segment-marquee__item" key={segment}>
                      <i aria-hidden="true" />
                      {segment}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="solutions-section section-shell" id="solucoes" aria-labelledby="solutions-title">
          <div className="container">
            <div className="section-heading">
              <p className="section-index">Soluções</p>
              <h2 id="solutions-title">Mostre o que você faz e <em>facilite o contato.</em></h2>
              <p>
                Apresentamos seus serviços e diferenciais e deixamos o próximo passo claro para o cliente.
              </p>
            </div>

            <div className="solutions-layout">
              <div className="solutions-copy">
                <div className="solution-switcher" role="group" aria-label="Escolha uma solução para visualizar">
                  {solutions.map((solution) => (
                    <button
                      type="button"
                      className="solution-option"
                      aria-pressed={activeSolution === solution.id}
                      key={solution.id}
                      onClick={() => setActiveSolution(solution.id)}
                    >
                      <span className="solution-option__number">{solution.number}</span>
                      <span>{solution.shortTitle}</span>
                      <ArrowRight aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <div className="solution-detail" aria-live="polite">
                  <h3>{currentSolution.title}</h3>
                  <p>{currentSolution.summary}</p>
                  <ul>
                    {currentSolution.points.map((point) => (
                      <li key={point}><Check aria-hidden="true" />{point}</li>
                    ))}
                  </ul>
                  <WhatsAppLink className="text-link" message={solutionMessage}>
                    Conversar sobre esta solução
                    <ArrowUpRight aria-hidden="true" />
                  </WhatsAppLink>
                </div>
              </div>

              <div className="solutions-visual">
                <DeferredRender className="solution-preview-placeholder">
                  <Suspense fallback={null}>
                    <SolutionPreview
                      activeSolution={activeSolution}
                      profile={currentProfile}
                      profiles={previewProfiles}
                      onProfileChange={setActiveProfile}
                    />
                  </Suspense>
                </DeferredRender>
              </div>
            </div>
          </div>
        </section>

        <section className="simulator-section section-shell" id="simulador" aria-labelledby="simulator-title">
          <div className="container">
            <div className="section-heading section-heading--split">
              <div>
                <p className="section-index">Simulador</p>
                  <h2 id="simulator-title">Estime contatos com os números do seu negócio.</h2>
              </div>
              <p>
                Ajuste os controles com os dados do seu negócio e veja como as taxas escolhidas mudam o cenário.
              </p>
            </div>
            <DeferredRender className="simulator-placeholder">
              <Suspense fallback={null}>
                <PotentialSimulator />
              </Suspense>
            </DeferredRender>
          </div>
        </section>

        <section className="process-section section-shell" id="processo" aria-labelledby="process-title">
          <div className="container">
            <div className="section-heading section-heading--split">
              <div>
                <p className="section-index">Como funciona</p>
                  <h2 id="process-title">Etapas claras, do primeiro contato à publicação.</h2>
              </div>
              <p>
                Você acompanha cada etapa e sabe o que está sendo construído antes da publicação.
              </p>
            </div>
            <div className="process-grid">
              {processSteps.map((step) => (
                <article className="process-card" key={step.number}>
                  <span className="process-card__number">{step.number}</span>
                  <span className="process-card__rule" aria-hidden="true" />
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="difference-section section-shell" id="diferenciais" aria-labelledby="difference-title">
          <div className="container difference-layout">
            <div className="difference-intro">
              <p className="section-index">Por que a Cortex Soft</p>
              <h2 id="difference-title">Uma página para explicar seu serviço e <em>facilitar o contato.</em></h2>
              <p>
                Organizamos serviços, informações e chamadas para clientes de Brasília entenderem o que você oferece e como falar com você.
              </p>
              <a className="text-link" href="#duvidas">
                Tire suas dúvidas
                <ArrowDownRight aria-hidden="true" />
              </a>
            </div>
            <div className="difference-list">
              {differentiators.map((item) => (
                <article className="difference-card" key={item.number}>
                  <span>{item.number}</span>
                  <div><h3>{item.title}</h3><p>{item.description}</p></div>
                  <Check aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="faq-section section-shell" id="duvidas" aria-labelledby="faq-title">
          <div className="container faq-layout">
            <div className="faq-intro">
              <p className="section-index">Dúvidas</p>
              <h2 id="faq-title">Dúvidas comuns sobre o projeto.</h2>
              <p>Não encontrou o que procura? Pode perguntar direto no WhatsApp.</p>
              <WhatsAppLink className="text-link" message={CONTACT_MESSAGES.faq}>
                Falar com a Cortex Soft
                <ArrowUpRight aria-hidden="true" />
              </WhatsAppLink>
            </div>
            <div className="faq-list">
              {questions.map((item, index) => {
                const isOpen = openQuestion === index;
                const questionId = `faq-question-${index}`;
                const answerId = `faq-answer-${index}`;

                return (
                  <article className="faq-item" key={item.question}>
                    <h3>
                      <button
                        id={questionId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        onClick={() => setOpenQuestion(isOpen ? -1 : index)}
                      >
                        <span>{item.question}</span>
                        <span className="faq-item__icon"><ChevronDown aria-hidden="true" /></span>
                      </button>
                    </h3>
                    <div
                      id={answerId}
                      className={`faq-item__answer${isOpen ? ' is-open' : ''}`}
                      role="region"
                      aria-labelledby={questionId}
                      aria-hidden={!isOpen}
                    >
                      <div><p>{item.answer}</p></div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="final-cta-section" aria-labelledby="final-cta-title">
          <div className="container">
            <div className="final-cta">
              <div className="final-cta__copy">
                <p className="section-index">Próximo passo</p>
                <h2 id="final-cta-title">Vamos criar uma página para <em>seu negócio.</em></h2>
                <p>Conte o que você oferece e como seus clientes podem entrar em contato. A conversa começa pelo WhatsApp.</p>
              </div>
              <WhatsAppLink className="button button--final" message={CONTACT_MESSAGES.final}>
                <MessageCircle aria-hidden="true" />
                Falar sobre meu projeto
                <ArrowUpRight aria-hidden="true" />
              </WhatsAppLink>
              <span className="final-cta__stamp" aria-hidden="true">BRASÍLIA<br />DF</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a href="#inicio" aria-label="Cortex Soft, voltar ao início">
                <img
                  src="/logo-cortex-footer.png"
                  alt=""
                  width="256"
                  height="311"
                  loading="lazy"
                  decoding="async"
                />
                <span>cortex<span>soft</span></span>
              </a>
              <p>Presença digital feita para negócios locais de Brasília-DF.</p>
            </div>
            <div className="footer-links">
              <span>NAVEGAÇÃO</span>
              <a href="#solucoes">Soluções</a>
              <a href="#simulador">Simulador</a>
              <a href="#processo">Como funciona</a>
              <a href="#duvidas">Dúvidas</a>
              <span className="footer-links__heading">LEGAL</span>
              <a href="/politica-de-privacidade.html">Privacidade e cookies</a>
              <a href="/termos-de-uso.html">Termos de uso</a>
              <a href="/politica-de-cancelamento-e-reembolso.html">Cancelamento e reembolso</a>
              <button
                className="footer-links__button"
                type="button"
                onClick={() => setCookiePreferencesOpen(true)}
              >
                Preferências de cookies
              </button>
            </div>
            <div className="footer-contact">
              <span>CONVERSE COM A CORTEX</span>
              <WhatsAppLink className="footer-contact__link" message={CONTACT_MESSAGES.footer}>
                <MessageCircle aria-hidden="true" />
                +55 (61) 99556-8526
                <ArrowUpRight aria-hidden="true" />
              </WhatsAppLink>
              <a className="footer-contact__link footer-contact__email" href="mailto:cortexsoft.br@gmail.com">
                cortexsoft.br@gmail.com
              </a>
              <span className="footer-contact__location"><MapPin aria-hidden="true" /> Brasília-DF, Brasil</span>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© Cortex Soft</span>
            <span>Desenvolvido em Brasília-DF.</span>
            <a href="#inicio">Voltar ao topo <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
      </footer>
      {(cookieConsentNeedsDecision || cookiePreferencesOpen) && (
        <Suspense fallback={null}>
          <CookieConsent
            forceOpen={cookiePreferencesOpen}
            onClose={() => setCookiePreferencesOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
