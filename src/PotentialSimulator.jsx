import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import WhatsAppLink from './WhatsAppLink.jsx';

function RangeControl({ id, label, value, min, max, step, formattedValue, onChange, hint }) {
  return (
    <div className="range-control">
      <div className="range-control__heading">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{formattedValue}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formattedValue}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span className="sr-only" id={`${id}-hint`}>
        Intervalo de {hint[0]} a {hint[1]}.
      </span>
      <div className="range-control__bounds" aria-hidden="true">
        <span>{hint[0]}</span>
        <span>{hint[1]}</span>
      </div>
    </div>
  );
}

export default function PotentialSimulator() {
  const [visits, setVisits] = useState(1200);
  const [contactRate, setContactRate] = useState(4);
  const [closingRate, setClosingRate] = useState(20);
  const [ticket, setTicket] = useState(350);

  const conversations = Math.round((visits * contactRate) / 100);
  const estimatedSales = Math.round((conversations * closingRate) / 100);
  const estimatedRevenue = estimatedSales * ticket;
  const numberFormat = new Intl.NumberFormat('pt-BR');
  const currencyFormat = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
  const simulatorMessage =
    `Olá! Vim pelo simulador da Cortex Soft e quero conversar sobre uma landing page para meu negócio em Brasília-DF. ` +
    `Meu cenário ilustrativo: ${numberFormat.format(visits)} visitas/mês, ${contactRate}% de contato, ` +
    `cerca de ${numberFormat.format(conversations)} conversas, ${closingRate}% de fechamento, ` +
    `ticket médio de ${currencyFormat.format(ticket)} e potencial estimado de ${currencyFormat.format(estimatedRevenue)}.`;

  return (
    <div className="simulator-card">
      <div className="simulator-controls">
        <div className="simulator-controls__intro">
          <span className="section-index">Seu cenário</span>
          <p>Use seus números para explorar uma possibilidade.</p>
        </div>
        <RangeControl
          id="monthly-visits"
          label="Visitas mensais"
          value={visits}
          min={100}
          max={10000}
          step={100}
          formattedValue={numberFormat.format(visits)}
          hint={['100', '10.000']}
          onChange={setVisits}
        />
        <RangeControl
          id="contact-rate"
          label="Taxa de contato estimada"
          value={contactRate}
          min={1}
          max={30}
          step={1}
          formattedValue={`${contactRate}%`}
          hint={['1%', '30%']}
          onChange={setContactRate}
        />
        <RangeControl
          id="closing-rate"
          label="Conversas que viram clientes"
          value={closingRate}
          min={1}
          max={100}
          step={1}
          formattedValue={`${closingRate}%`}
          hint={['1%', '100%']}
          onChange={setClosingRate}
        />
        <RangeControl
          id="average-ticket"
          label="Ticket médio"
          value={ticket}
          min={50}
          max={5000}
          step={50}
          formattedValue={currencyFormat.format(ticket)}
          hint={['R$ 50', 'R$ 5.000']}
          onChange={setTicket}
        />
      </div>

      <div className="simulator-results">
        <span className="simulator-results__label">Estimativa do cenário</span>
        <div className="simulator-result">
          <span>Conversas no WhatsApp</span>
          <strong>{numberFormat.format(conversations)}<small>/ mês</small></strong>
        </div>
        <div className="simulator-result">
          <span>Clientes estimados</span>
          <strong>{numberFormat.format(estimatedSales)}<small>/ mês</small></strong>
        </div>
        <div className="simulator-result simulator-result--revenue">
          <span>Potencial de faturamento</span>
          <strong>{currencyFormat.format(estimatedRevenue)}</strong>
        </div>
        <p className="simulator-results__note">
          Os valores iniciais são ilustrativos. Substitua pelas suas métricas: estimativas não garantem contatos, vendas ou faturamento.
        </p>
        <WhatsAppLink className="button button--primary simulator-results__cta" message={simulatorMessage}>
          <MessageCircle aria-hidden="true" />
          Conversar sobre este cenário
          <ArrowRight aria-hidden="true" />
        </WhatsAppLink>
      </div>
    </div>
  );
}
