import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  Zap,
} from 'lucide-react';
import WhatsAppLink from './WhatsAppLink.jsx';
import './SolutionPreview.css';

export default function SolutionPreview({
  activeSolution,
  profile,
  profiles,
  onProfileChange,
}) {
  const previewMessage =
    `Olá! Vim pela prévia de ${profile.label.toLowerCase()} na seção Soluções da Cortex Soft. ` +
    `${profile.greeting.replace(/^Olá!\s*/, '')}`;

  if (activeSolution === 'whatsapp') {
    return (
      <div className="solution-preview solution-preview--phone">
        <div className="preview-caption">
          <span>PRÉVIA DE ATENDIMENTO</span>
          <span className="preview-caption__status">
            <i aria-hidden="true" />
            WHATSAPP
          </span>
        </div>
        <div className="phone-frame">
          <div className="phone-frame__notch" aria-hidden="true" />
          <div className="phone-screen">
            <div className="phone-screen__top">
              <span className="phone-screen__avatar" aria-hidden="true">C</span>
              <span>
                <strong>{profile.business}</strong>
                <small>Atendimento pelo WhatsApp</small>
              </span>
              <span className="phone-screen__online" aria-hidden="true" />
            </div>
            <p className="phone-screen__date">HOJE</p>
            <div className="chat-bubble chat-bubble--business">
              Oi! Como podemos ajudar?
              <small>09:41</small>
            </div>
            <div className="chat-bubble chat-bubble--visitor">
              {profile.greeting}
              <small>09:41 <Check aria-hidden="true" /></small>
            </div>
            <div className="phone-screen__hint">
              A mensagem já chega com o contexto da página.
            </div>
            <WhatsAppLink
              className="phone-screen__action"
              message={previewMessage}
            >
              <MessageCircle aria-hidden="true" />
              Testar a conversa
              <ArrowUpRight aria-hidden="true" />
            </WhatsAppLink>
          </div>
        </div>
      </div>
    );
  }

  if (activeSolution === 'performance') {
    return (
      <div className="solution-preview solution-preview--dashboard">
        <div className="preview-caption">
          <span>PAINEL DE PERFORMANCE</span>
          <span className="preview-caption__status">PRÉVIA ILUSTRATIVA</span>
        </div>
        <div className="performance-window">
          <div className="performance-window__header">
            <div>
              <span className="window-kicker">VISÃO DO PROJETO</span>
              <h3>Presença digital</h3>
            </div>
            <span className="performance-window__icon"><Zap aria-hidden="true" /></span>
          </div>
          <div className="performance-score">
            <div className="performance-score__ring" role="img" aria-label="Pontuação a medir após a publicação">
              <span>—</span>
            </div>
            <div>
              <strong>Pontuação de performance</strong>
              <span>Medida após publicar a página</span>
            </div>
          </div>
          <div className="performance-checks">
            <div className="performance-check">
              <span><Check aria-hidden="true" /></span>
              <div><strong>Carregamento</strong><small>Estrutura enxuta, sem bibliotecas visuais pesadas</small></div>
              <b>BASE DO PROJETO</b>
            </div>
            <div className="performance-check">
              <span><Check aria-hidden="true" /></span>
              <div><strong>Experiência mobile</strong><small>Layout responsivo e ações fáceis de tocar</small></div>
              <b>INCLUÍDA</b>
            </div>
          </div>
          <div className="performance-location">
            <MapPin aria-hidden="true" />
            <span><strong>Brasília-DF</strong><small>Origem dos cliques aparece após configurar a mensuração.</small></span>
            <span className="performance-location__dots" aria-hidden="true">···</span>
          </div>
        </div>
        <p className="preview-footnote">
          Pontos, dados e nomes reais só podem ser confirmados com a página publicada e mensuração configurada.
        </p>
      </div>
    );
  }

  return (
    <div className="solution-preview solution-preview--website">
      <div className="preview-caption">
        <span>PRÉVIA DE PÁGINA LOCAL</span>
        <label className="preview-select">
          <span className="sr-only">Escolha um segmento para visualizar a página</span>
          <select
            value={profile.value}
            onChange={(event) => onProfileChange(event.target.value)}
          >
            {profiles.map((option) => (
              <option value={option.value} key={option.value}>{option.label}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
      </div>
      <div className="browser-window">
        <div className="browser-window__bar">
          <span className="browser-window__dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="browser-window__address">seunegocio.com.br</span>
          <span className="browser-window__lock" aria-hidden="true">●</span>
        </div>
        <div className="local-page">
          <div className="local-page__nav">
            <span className="local-page__brand"><i aria-hidden="true" />{profile.business}</span>
            <span className="local-page__menu">Serviços&nbsp;&nbsp;&nbsp; Sobre&nbsp;&nbsp;&nbsp; Contato</span>
          </div>
          <div className="local-page__hero">
            <div className="local-page__copy">
              <span className="local-page__eyebrow"><MapPin aria-hidden="true" /> BRASÍLIA · DF</span>
              <h3>{profile.headline}</h3>
              <p>{profile.description}</p>
              <WhatsAppLink className="local-page__button" message={previewMessage}>
                <MessageCircle aria-hidden="true" />
                {profile.action}
                <ArrowRight aria-hidden="true" />
              </WhatsAppLink>
            </div>
            <div className={`local-page__art local-page__art--${profile.value}`} aria-hidden="true">
              <span className="local-page__art-orbit" />
              <span className="local-page__art-sun" />
              <span className="local-page__art-card local-page__art-card--one" />
              <span className="local-page__art-card local-page__art-card--two" />
            </div>
          </div>
          <div className="local-page__footer">
            <span>FEITO PARA O SEU NEGÓCIO</span>
            <span>CONTATO DIRETO · BRASÍLIA-DF</span>
          </div>
        </div>
      </div>
      <p className="preview-footnote">Interface conceitual. Conteúdo e identidade adaptados ao seu negócio.</p>
    </div>
  );
}
