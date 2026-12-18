/* Script portado fielmente da referência aprovada (conceito-novo-cortexsoft.html).
   GSAP/ScrollTrigger são carregados via CDN (mesmas versões da referência) em
   ReferencePage.jsx antes de chamar initReference(); sem GSAP a página
   continua funcionando (o próprio script testa window.gsap). */
/* global gsap, ScrollTrigger */

let iniciado = false;

export function initReference() {
  if (iniciado) return; // StrictMode monta 2x em dev: não duplicar listeners
  iniciado = true;
  // (módulos ES já rodam em strict mode)
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fino = window.matchMedia("(pointer: fine)").matches;
  var amp = reduzido ? .35 : 1; /* reduced-motion: parallax gentil, nunca zero */
  var temGsap = !!(window.gsap && window.ScrollTrigger);
  if (temGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- progresso de rolagem ---------- */
  var progresso = document.getElementById("progressoFill");
  function aoRolar(){
    if (!progresso) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progresso.style.transform = "scaleX(" + (max > 0 ? Math.min(1, (window.scrollY || 0) / max) : 0) + ")";
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* marquees já vêm duplicadas no HTML e as animações contínuas são CSS
     puro: nada aqui pode pausar ou travar o movimento da página */

  /* ---------- rede de partículas reagindo ao mouse ---------- */
  function criaRede(canvas, secao, densidade){
    if (!canvas || !secao) return;
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, pontos = [], rodando = false, raf = null;
    var mouse = { x: -9999, y: -9999 };
    function dimensiona(){
      var r = secao.getBoundingClientRect();
      var dpr = Math.min(1.25, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(W < 700 ? 40 : 62, Math.round(W * H / densidade));
      pontos = [];
      for (var i = 0; i < n; i++) {
        pontos.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .32 * (reduzido ? .45 : 1), vy: (Math.random() - .5) * .32 * (reduzido ? .45 : 1),
          r: 1 + Math.random() * 1.8,
          ambar: Math.random() < .12
        });
      }
    }
    function desenha(){
      ctx.clearRect(0, 0, W, H);
      var i, j, p, q, dx, dy, d2, dist = 112, dist2 = dist * dist;
      for (i = 0; i < pontos.length; i++) {
        p = pontos[i];
        {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
          dx = p.x - mouse.x; dy = p.y - mouse.y; d2 = dx * dx + dy * dy;
          if (d2 < 19600 && d2 > 1) {
            var f = (1 - d2 / 19600) * .011 * amp;
            p.x += dx * f; p.y += dy * f;
          }
        }
      }
      for (i = 0; i < pontos.length; i++) {
        p = pontos[i];
        for (j = i + 1; j < pontos.length; j++) {
          q = pontos[j];
          dx = p.x - q.x; dy = p.y - q.y; d2 = dx * dx + dy * dy;
          if (d2 < dist2) {
            ctx.strokeStyle = "rgba(34,211,238," + (0.15 * (1 - d2 / dist2)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        dx = p.x - mouse.x; dy = p.y - mouse.y; d2 = dx * dx + dy * dy;
        if (d2 < 40000) {
          ctx.strokeStyle = "rgba(103,232,249," + (0.42 * (1 - d2 / 40000)).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = p.ambar ? "rgba(165,243,252,.95)" : "rgba(103,232,249,.75)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    function loop(){
      if (!rodando) return;
      desenha();
      raf = requestAnimationFrame(loop);
    }
    dimensiona();
    window.addEventListener("resize", dimensiona);
    /* escuta na janela: elementos sobre o hero nao bloqueiam o mouse */
    window.addEventListener("pointermove", function(e){
      var r = secao.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    secao.addEventListener("pointerleave", function(){ mouse.x = -9999; mouse.y = -9999; });
    secao.addEventListener("pointercancel", function(){ mouse.x = -9999; mouse.y = -9999; });
    {
      /* começa já; o observer só desliga quando a seção sai da tela */
      rodando = true; loop();
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function(en){
          var visivel = en[0].isIntersecting;
          if (visivel && !rodando) { rodando = true; loop(); }
          if (!visivel && rodando) { rodando = false; if (raf) cancelAnimationFrame(raf); }
        }).observe(secao);
      }
    }
  }
  criaRede(document.getElementById("redeHero"), document.getElementById("hero"), 30000);
  criaRede(document.getElementById("redeCta"), document.getElementById("ctaFinal"), 28000);

  /* ---------- hero: parallax 3D (mouse) + arrastar para girar (toque) ----------
     touch-action:pan-y na cena: gesto horizontal gira o celular, gesto
     vertical rola a pagina normalmente. Ao soltar, volta suave ao centro. */
  var hero = document.getElementById("hero");
  var cenaHero = document.getElementById("cenaHero");
  var mundo = document.getElementById("mundoHero");
  var foneHero = document.getElementById("foneHero");
  var notifs = Array.prototype.slice.call(document.querySelectorAll("#mundoHero .notif"));
  if (hero && mundo) {
    var alvoX = 0, alvoY = 0, atualX = 0, atualY = 0, t0 = performance.now();
    var heroRect = null, arraste = null, heroRodando = false, heroRaf = null;
    function medeHero(){ heroRect = hero.getBoundingClientRect(); }
    hero.addEventListener("pointerenter", medeHero);
    window.addEventListener("resize", function(){ heroRect = null; }, { passive: true });
    hero.addEventListener("pointermove", function(e){
      if (arraste || e.pointerType !== "mouse") return;
      if (!heroRect) medeHero();
      alvoX = ((e.clientX - heroRect.left) / heroRect.width - .5) * 2;
      alvoY = ((e.clientY - heroRect.top) / heroRect.height - .5) * 2;
    });
    hero.addEventListener("pointerleave", function(){ if (!arraste) { alvoX = 0; alvoY = 0; } });
    if (cenaHero) {
      cenaHero.addEventListener("pointerdown", function(e){
        if (e.target.closest && e.target.closest("button, a")) return;
        arraste = { id: e.pointerId, x: e.clientX, y: e.clientY, baseX: alvoX, baseY: alvoY };
        cenaHero.classList.add("arrastando");
        try { cenaHero.setPointerCapture(e.pointerId); } catch {}
      });
      cenaHero.addEventListener("pointermove", function(e){
        if (!arraste || e.pointerId !== arraste.id) return;
        var dx = e.clientX - arraste.x, dy = e.clientY - arraste.y;
        alvoX = Math.max(-1.5, Math.min(1.5, arraste.baseX + dx / 130));
        alvoY = Math.max(-1.2, Math.min(1.2, arraste.baseY + dy / 170));
      });
      function soltaArraste(e){
        if (!arraste || (e && e.pointerId !== arraste.id)) return;
        arraste = null;
        cenaHero.classList.remove("arrastando");
        alvoX = 0; alvoY = 0; /* retorno suave pelo lerp do loop */
      }
      cenaHero.addEventListener("pointerup", soltaArraste);
      cenaHero.addEventListener("pointercancel", soltaArraste);
    }
    /* so transform/opacity por frame; flutuacao e sombra sao CSS.
       O loop pausa quando o hero sai da tela. */
    function animaHero(agora){
      if (!heroRodando) return;
      heroRaf = requestAnimationFrame(animaHero);
      atualX += (alvoX - atualX) * (arraste ? .16 : .055);
      atualY += (alvoY - atualY) * (arraste ? .16 : .055);
      var t = (agora - t0) / 1000;
      mundo.style.transform = "rotateY(" + (atualX * 4.5 * amp) + "deg) rotateX(" + (-atualY * 3.5 * amp) + "deg)";
      if (foneHero) {
        var ry = -10 + atualX * 11 * amp + Math.sin(t * .52) * (reduzido ? 1.2 : 2.4);
        var rx = 4 - atualY * 7 * amp + Math.cos(t * .44) * (reduzido ? .8 : 1.4);
        foneHero.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      }
      for (var i = 0; i < notifs.length; i++) {
        var d = parseFloat(notifs[i].getAttribute("data-depth")) || 14;
        notifs[i].style.transform = "translate3d(" + (atualX * d * .55 * amp) + "px," + (atualY * d * .45 * amp) + "px," + d + "px)";
      }
    }
    function ligaHero(){
      if (heroRodando) return;
      heroRodando = true;
      heroRaf = requestAnimationFrame(animaHero);
    }
    function desligaHero(){
      heroRodando = false;
      if (heroRaf) cancelAnimationFrame(heroRaf);
    }
    ligaHero();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(en){
        if (en[0].isIntersecting) ligaHero(); else desligaHero();
      }, { threshold: .02 }).observe(hero);
    }
  }

  /* ---------- conversa do hero se montando em loop (reiniciável) ---------- */
  function conversaLoop(chatId, digitandoId, inicio){
    var baloes = Array.prototype.slice.call(document.querySelectorAll("#" + chatId + " .balao"));
    var digitando = document.getElementById(digitandoId);
    if (!baloes.length) return { reinicia: function(){} };
    var passo = inicio, timer = null, geracao = 0;
    function ciclo(gen){
      if (gen !== geracao) return;
      if (passo < baloes.length) {
        if (baloes[passo].classList.contains("auto") && digitando) {
          digitando.classList.add("on");
          timer = setTimeout(function(){
            if (gen !== geracao) return;
            digitando.classList.remove("on");
            baloes[passo].classList.add("show");
            passo++; timer = setTimeout(function(){ ciclo(gen); }, reduzido ? 1500 : 1100);
          }, reduzido ? 950 : 780);
        } else {
          baloes[passo].classList.add("show");
          passo++; timer = setTimeout(function(){ ciclo(gen); }, reduzido ? 1400 : 1000);
        }
      } else {
        passo = 0;
        timer = setTimeout(function(){
          if (gen !== geracao) return;
          baloes.forEach(function(b){ b.classList.remove("show"); });
          timer = setTimeout(function(){ ciclo(gen); }, 450);
        }, reduzido ? 7000 : 5200);
      }
    }
    timer = setTimeout(function(){ ciclo(geracao); }, 700);
    return {
      reinicia: function(){
        geracao++;
        clearTimeout(timer);
        if (digitando) digitando.classList.remove("on");
        baloes.forEach(function(b){ b.classList.remove("show"); });
        passo = 0;
        var gen = geracao;
        timer = setTimeout(function(){ ciclo(gen); }, 320);
      }
    };
  }
  var conversaHero = conversaLoop("chatHero", "digitandoHero", 2);
  document.querySelectorAll(".demo-btn").forEach(function(btn){
    var rotulo = btn.querySelector("span");
    var textoOriginal = rotulo ? rotulo.textContent : "";
    var voltaTimer = null;
    btn.addEventListener("click", function(){
      conversaHero.reinicia();
      btn.classList.add("tocando");
      if (rotulo) rotulo.textContent = "A automação está respondendo…";
      clearTimeout(voltaTimer);
      voltaTimer = setTimeout(function(){
        btn.classList.remove("tocando");
        if (rotulo) rotulo.textContent = textoOriginal;
      }, 3400);
      /* no mobile o celular fica abaixo dos CTAs: leva a cena para a tela */
      if (window.matchMedia("(max-width: 700px)").matches && cenaHero) {
        cenaHero.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" });
      }
    });
  });

  /* ---------- fluxo do módulo WhatsApp sincronizado ---------- */
  var fluxoBtns = Array.prototype.slice.call(document.querySelectorAll("#fluxo .passo-fluxo"));
  var fluxoBaloes = Array.prototype.slice.call(document.querySelectorAll("#chatWhats .balao"));
  var fluxoAtual = 0, fluxoTimer = null, fluxoTween = null;
  function mostraFluxo(i){
    fluxoAtual = i;
    fluxoBtns.forEach(function(el, j){
      el.classList.toggle("ativo", j === i);
      el.setAttribute("aria-selected", j === i ? "true" : "false");
      var barra = el.querySelector(".barra");
      if (barra) barra.style.transform = "scaleX(0)";
    });
    fluxoBaloes.forEach(function(b){
      var etapa = parseInt(b.getAttribute("data-etapa"), 10);
      b.classList.toggle("show", etapa <= i);
    });
  }
  function agendaFluxo(){
    if (!fluxoBtns.length) return;
    clearTimeout(fluxoTimer);
    if (fluxoTween) fluxoTween.kill();
    var barra = fluxoBtns[fluxoAtual].querySelector(".barra");
    if (barra && window.gsap) fluxoTween = gsap.fromTo(barra, { scaleX: 0 }, { scaleX: 1, duration: reduzido ? 6.5 : 4.4, ease: "none" });
    fluxoTimer = setTimeout(function(){
      mostraFluxo((fluxoAtual + 1) % fluxoBtns.length);
      agendaFluxo();
    }, reduzido ? 6500 : 4400);
  }
  fluxoBtns.forEach(function(el, i){
    el.addEventListener("click", function(){ mostraFluxo(i); agendaFluxo(); });
  });
  if (fluxoBtns.length && "IntersectionObserver" in window) {
    mostraFluxo(0);
    new IntersectionObserver(function(en){
      if (en[0].isIntersecting) agendaFluxo();
      else { clearTimeout(fluxoTimer); if (fluxoTween) fluxoTween.kill(); }
    }, { threshold: .2 }).observe(document.getElementById("fluxo"));
  } else {
    mostraFluxo(0); agendaFluxo();
  }

  /* badges do módulo flutuam em CSS puro (.badge-flutua) */

  /* ---------- abas do sistema sincronizadas com o painel ---------- */
  var abas = Array.prototype.slice.call(document.querySelectorAll("#abas .aba"));
  var telas = Array.prototype.slice.call(document.querySelectorAll(".tela-painel"));
  var menuItens = Array.prototype.slice.call(document.querySelectorAll("#painelMenu span"));
  var abaTexto = document.getElementById("abaTexto");
  var textosAbas = [
    "<b>Quem vem e quem já confirmou</b> — numa tela só.",
    "<b>Histórico e aviso</b> de quem está na hora de voltar.",
    "<b>O que entrou e o que falta</b>, sem fechar o mês no escuro."
  ];
  var abaAtual = 0, abaTimer = null, abaTween = null;
  function mostraAba(i){
    abaAtual = i;
    abas.forEach(function(el, j){
      el.classList.toggle("ativa", j === i);
      el.setAttribute("aria-selected", j === i ? "true" : "false");
      var barra = el.querySelector(".barra");
      if (barra) barra.style.transform = "scaleX(0)";
    });
    telas.forEach(function(el, j){ el.classList.toggle("on", j === i); });
    menuItens.forEach(function(el, j){ el.classList.toggle("on", j === i); });
    if (abaTexto) abaTexto.innerHTML = textosAbas[i];
    var barras = document.querySelectorAll(".mini-barras i");
    if (i === 2 && window.gsap && barras.length) {
      gsap.fromTo(barras, { scaleY: .15 }, { scaleY: 1, duration: .7, stagger: .06, ease: "power3.out" });
    }
  }
  function agendaAba(){
    if (!abas.length) return;
    clearTimeout(abaTimer);
    if (abaTween) abaTween.kill();
    var barra = abas[abaAtual].querySelector(".barra");
    if (barra && window.gsap) abaTween = gsap.fromTo(barra, { scaleX: 0 }, { scaleX: 1, duration: reduzido ? 7.5 : 5, ease: "none" });
    abaTimer = setTimeout(function(){
      mostraAba((abaAtual + 1) % abas.length);
      agendaAba();
    }, reduzido ? 7500 : 5000);
  }
  abas.forEach(function(el, i){
    el.addEventListener("click", function(){ mostraAba(i); agendaAba(); });
  });
  if (abas.length && "IntersectionObserver" in window) {
    new IntersectionObserver(function(en){
      if (en[0].isIntersecting) agendaAba();
      else { clearTimeout(abaTimer); if (abaTween) abaTween.kill(); }
    }, { threshold: .2 }).observe(document.getElementById("abas"));
  }

  /* ---------- tilt 3D nos mockups: hover no mouse, arrastar no toque ----------
     touch-action:pan-y nos palcos mantem a rolagem vertical livre. */
  function tilt(el, palco, baseY, baseX, extra, forca){
    if (!el || !palco) return;
    forca = forca * amp;
    var arrastandoId = null;
    function aplica(e){
      var r = palco.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5;
      var y = (e.clientY - r.top) / r.height - .5;
      x = Math.max(-.7, Math.min(.7, x));
      y = Math.max(-.7, Math.min(.7, y));
      el.style.transform = "rotateY(" + (baseY + x * forca) + "deg) rotateX(" + (baseX - y * forca * .6) + "deg)" + (extra || "");
    }
    function solta(){
      arrastandoId = null;
      el.classList.add("retornando");
      el.style.transform = "";
      setTimeout(function(){ el.classList.remove("retornando"); }, 600);
    }
    palco.addEventListener("pointerdown", function(e){
      if (e.pointerType === "mouse") return;
      arrastandoId = e.pointerId;
      el.classList.remove("retornando");
      aplica(e);
    });
    palco.addEventListener("pointermove", function(e){
      if (e.pointerType === "mouse") { el.classList.remove("retornando"); aplica(e); }
      else if (arrastandoId === e.pointerId) aplica(e);
    });
    palco.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") solta(); });
    palco.addEventListener("pointerup", function(e){ if (arrastandoId === e.pointerId) solta(); });
    palco.addEventListener("pointercancel", function(e){ if (arrastandoId === e.pointerId) solta(); });
  }
  tilt(document.getElementById("painel"), document.getElementById("painelPalco"), 7, 2.5, "", 7);
  tilt(document.getElementById("browserMock"), document.getElementById("landingPalco"), -6, 2, " rotate(-1deg)", 7);
  var foneWhats = document.getElementById("foneWhats");
  var cenaWhats = document.getElementById("cenaWhats");
  if (foneWhats && cenaWhats) {
    var arrasteWhats = null;
    function aplicaWhats(e){
      var r = cenaWhats.getBoundingClientRect();
      var x = Math.max(-.7, Math.min(.7, (e.clientX - r.left) / r.width - .5));
      var y = Math.max(-.7, Math.min(.7, (e.clientY - r.top) / r.height - .5));
      foneWhats.style.setProperty("--ry", (9 + x * 11 * amp) + "deg");
      foneWhats.style.setProperty("--rx", (3.5 - y * 7 * amp) + "deg");
    }
    function soltaWhats(){
      arrasteWhats = null;
      /* retorno suave via transicao das variaveis nao existe: anima em JS */
      var ry0 = parseFloat(foneWhats.style.getPropertyValue("--ry")) || 9;
      var rx0 = parseFloat(foneWhats.style.getPropertyValue("--rx")) || 3.5;
      var inicio = null;
      (function volta(ts){
        if (arrasteWhats !== null) return;
        if (!inicio) inicio = ts;
        var p = Math.min(1, (ts - inicio) / 520);
        var k = 1 - Math.pow(1 - p, 3);
        foneWhats.style.setProperty("--ry", (ry0 + (9 - ry0) * k) + "deg");
        foneWhats.style.setProperty("--rx", (rx0 + (3.5 - rx0) * k) + "deg");
        if (p < 1) requestAnimationFrame(volta);
      })(performance.now());
    }
    cenaWhats.addEventListener("pointerdown", function(e){
      if (e.pointerType === "mouse") return;
      arrasteWhats = e.pointerId;
      aplicaWhats(e);
    });
    cenaWhats.addEventListener("pointermove", function(e){
      if (e.pointerType === "mouse") aplicaWhats(e);
      else if (arrasteWhats === e.pointerId) aplicaWhats(e);
    });
    cenaWhats.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") soltaWhats(); });
    cenaWhats.addEventListener("pointerup", function(e){ if (arrasteWhats === e.pointerId) soltaWhats(); });
    cenaWhats.addEventListener("pointercancel", function(e){ if (arrasteWhats === e.pointerId) soltaWhats(); });
  }

  /* ---------- cartões das três soluções: tilt leve + brilho seguindo o dedo/mouse ---------- */
  document.querySelectorAll("[data-tilt]").forEach(function(card){
    var arrastandoId = null;
    function aplica(e){
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5;
      var y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty("--mx", ((x + .5) * 100) + "%");
      card.style.setProperty("--my", ((y + .5) * 100) + "%");
      card.style.transform = "rotateY(" + (x * 7 * amp) + "deg) rotateX(" + (-y * 6 * amp) + "deg) translateY(-3px)";
    }
    function solta(){
      arrastandoId = null;
      card.classList.add("retornando");
      card.style.transform = "";
      setTimeout(function(){ card.classList.remove("retornando"); }, 600);
    }
    card.addEventListener("pointerdown", function(e){
      if (e.pointerType === "mouse") return;
      arrastandoId = e.pointerId;
      card.classList.remove("retornando");
      aplica(e);
    });
    card.addEventListener("pointermove", function(e){
      if (e.pointerType === "mouse") { card.classList.remove("retornando"); aplica(e); }
      else if (arrastandoId === e.pointerId) aplica(e);
    });
    card.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") solta(); });
    card.addEventListener("pointerup", function(e){ if (arrastandoId === e.pointerId) solta(); });
    card.addEventListener("pointercancel", function(e){ if (arrastandoId === e.pointerId) solta(); });
  });

  /* ---------- botão magnético ---------- */
  if (fino) {
    document.querySelectorAll(".magnetico").forEach(function(btn){
      btn.addEventListener("pointermove", function(e){
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * .16 * amp + "px," + y * .3 * amp + "px)";
      });
      btn.addEventListener("pointerleave", function(){ btn.style.transform = ""; });
    });
  }

  /* ---------- contadores ---------- */
  function animaConta(el){
    var alvo = parseInt(el.getAttribute("data-conta"), 10);
    if (isNaN(alvo)) { el.textContent = alvo; return; }
    var inicio = null;
    el.textContent = "0";
    (function passoNum(ts){
      if (!inicio) inicio = ts;
      var p = Math.min(1, (ts - inicio) / (reduzido ? 900 : 1200));
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passoNum);
    })(performance.now());
  }
  var contadores = document.querySelectorAll("[data-conta]");
  if ("IntersectionObserver" in window) {
    var ioConta = new IntersectionObserver(function(en){
      en.forEach(function(e){
        if (e.isIntersecting) { animaConta(e.target); ioConta.unobserve(e.target); }
      });
    }, { threshold: .5 });
    contadores.forEach(function(el){ ioConta.observe(el); });
  } else {
    contadores.forEach(animaConta);
  }

  /* ---------- simulador de rentabilidade ----------
     horas = atendimentos x minutos; valor = horas x (ticket / 4):
     premissa conservadora declarada na pagina — 1 em cada 4 horas
     recuperadas vira um atendimento pago no valor medio informado. */
  var sA = document.getElementById("simAtend"), sM = document.getElementById("simMin"),
      sT = document.getElementById("simTicket");
  var nA = document.getElementById("numAtend"), nM = document.getElementById("numMin"),
      nT = document.getElementById("numTicket");
  var elValor = document.getElementById("simValor"), elAno = document.getElementById("simAno"),
      elHoras = document.getElementById("simHoras"), elTexto = document.getElementById("simTexto");
  function fmtReal(v){ return "R$ " + Math.round(v).toLocaleString("pt-BR"); }
  var valorAtual = 2340, tweenSim = null, simPronto = false;
  function valorDigitado(campo, slider, min, max, origem){
    /* quem disparou o evento manda: arrastando o slider, vale o slider;
       digitando, vale o campo digitavel */
    var v = origem === slider ? +slider.value
      : campo && campo.value !== "" ? +campo.value : +slider.value;
    if (isNaN(v)) v = +slider.value;
    return Math.min(max, Math.max(min, v));
  }
  function pintaSlider(slider){
    if (!slider) return;
    var min = +slider.min || 0, max = +slider.max || 100;
    var pct = Math.min(100, Math.max(0, ((+slider.value - min) / (max - min)) * 100));
    slider.style.setProperty("--preenchido", pct + "%");
  }
  function calcula(origem){
    var a = valorDigitado(nA, sA, 0, 20000, origem),
        m = valorDigitado(nM, sM, 1, 120, origem),
        t = valorDigitado(nT, sT, 0, 5000, origem);
    /* slider acompanha o valor digitado (travando no limite dele) e
       o campo digitavel acompanha o slider, sem apagar o que a
       pessoa esta digitando */
    sA.value = Math.min(+sA.max, Math.max(+sA.min, a));
    sM.value = Math.min(+sM.max, Math.max(+sM.min, m));
    sT.value = Math.min(+sT.max, Math.max(+sT.min, t));
    if (nA && origem !== nA) nA.value = a;
    if (nM && origem !== nM) nM.value = m;
    if (nT && origem !== nT) nT.value = t;
    pintaSlider(sA); pintaSlider(sM); pintaSlider(sT);
    var horas = a * m / 60;
    var valor = horas * t / 4;
    var dias = Math.max(1, Math.round(horas / 8));
    var novoAno = fmtReal(valor * 12), novasHoras = Math.round(horas).toLocaleString("pt-BR") + " h";
    if (simPronto && (elAno.textContent !== novoAno || elHoras.textContent !== novasHoras)) {
      [elAno, elHoras].forEach(function(el){
        el.classList.remove("atualiza"); void el.offsetWidth; el.classList.add("atualiza");
      });
    }
    simPronto = true;
    elAno.textContent = novoAno;
    elHoras.textContent = novasHoras;
    elTexto.innerHTML = "São quase <b>" + dias + (dias === 1 ? " dia inteiro" : " dias inteiros") +
      "</b> por mês só respondendo mensagem — tempo que pode virar atendimento vendido.";
    var de = valorAtual, inicio = null;
    if (tweenSim) cancelAnimationFrame(tweenSim);
    (function passoNum(ts){
      if (!inicio) inicio = ts;
      var p = Math.min(1, (ts - inicio) / (reduzido ? 650 : 450));
      elValor.textContent = fmtReal(de + (valor - de) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) tweenSim = requestAnimationFrame(passoNum); else valorAtual = valor;
    })(performance.now());
  }
  if (sA && sM && sT) {
    [sA, sM, sT, nA, nM, nT].forEach(function(campo){
      if (!campo) return;
      campo.addEventListener("input", function(){ calcula(campo); });
      campo.addEventListener("change", function(){ calcula(); });
    });
    calcula();
  }

  /* ---------- manifesto: palavra a palavra no scroll ---------- */
  var frase = document.getElementById("fraseManifesto");
  function quebraPalavras(no){
    Array.prototype.slice.call(no.childNodes).forEach(function(filho){
      if (filho.nodeType === 3) {
        var frag = document.createDocumentFragment();
        filho.textContent.split(/(\s+)/).forEach(function(parte){
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(" ")); }
          else {
            var s = document.createElement("span");
            s.className = "w"; s.textContent = parte;
            frag.appendChild(s);
          }
        });
        no.replaceChild(frag, filho);
      } else if (filho.nodeType === 1) {
        quebraPalavras(filho);
      }
    });
  }
  if (frase && !reduzido) quebraPalavras(frase);

  /* ---------- GSAP ScrollTrigger: narrativa do scroll ---------- */
  var revelaveis = document.querySelectorAll(".reveal");
  if (reduzido) {
    /* sem scrub nem parallax de scroll: só fade gentil ao entrar na tela,
       títulos palavra a palavra com deslocamento curto */
    if ("IntersectionObserver" in window) {
      var ioR = new IntersectionObserver(function(en){
        en.forEach(function(e){
          if (e.isIntersecting) { e.target.classList.add("in"); ioR.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px 8% 0px", threshold: .02 });
      revelaveis.forEach(function(el){ ioR.observe(el); });
    } else {
      revelaveis.forEach(function(el){ el.classList.add("in"); });
    }
    if (temGsap) {
      document.querySelectorAll(".titulo").forEach(function(el){
        quebraPalavras(el);
        gsap.from(el.querySelectorAll(".w"), {
          y: 12, opacity: 0, duration: .6, stagger: .04, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });
      window.addEventListener("load", function(){ ScrollTrigger.refresh(); });
    }
    var trilhaR = document.getElementById("trilhaFill");
    if (trilhaR) trilhaR.style.transform = "none";
  } else if (temGsap) {
    revelaveis.forEach(function(el){
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function(){ el.classList.add("in"); }
      });
    });
    /* títulos de seção revelando palavra a palavra */
    document.querySelectorAll(".titulo").forEach(function(el){
      quebraPalavras(el);
      gsap.from(el.querySelectorAll(".w"), {
        y: 36, opacity: 0, rotate: 2.5, duration: .85, stagger: .05, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
    /* cena do hero se afasta ao rolar */
    gsap.to("#cenaHero", {
      y: 90, scale: .94, opacity: .35, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: .6 }
    });
    gsap.to(".hero-txt", {
      y: -60, opacity: .25, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: .6 }
    });
    /* manifesto acende palavra a palavra */
    if (frase) {
      gsap.to("#fraseManifesto .w", {
        opacity: 1, stagger: .06, ease: "none",
        scrollTrigger: { trigger: "#manifesto", start: "top 72%", end: "center 42%", scrub: .5 }
      });
    }
    /* visuais das cenas com leve parallax */
    gsap.utils.toArray(".modulo-visual").forEach(function(el){
      gsap.fromTo(el, { y: 40 }, {
        y: -26, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: .7 }
      });
    });
    /* linha do processo desenhando */
    var trilha = document.getElementById("trilhaFill");
    if (trilha) {
      var horizontal = window.matchMedia("(min-width: 920px)").matches;
      gsap.to(trilha, {
        scaleX: horizontal ? 1 : 1, scaleY: horizontal ? 1 : 1, ease: "none",
        scrollTrigger: { trigger: "#passos", start: "top 78%", end: "bottom 55%", scrub: .6 }
      });
      if (!horizontal) gsap.set(trilha, { scaleX: 1 });
    }
    window.addEventListener("load", function(){ ScrollTrigger.refresh(); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(en){
      en.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px 8% 0px", threshold: .02 });
    revelaveis.forEach(function(el){ io.observe(el); });
    if (frase) frase.querySelectorAll(".w").forEach(function(w){ w.style.opacity = "1"; });
    var trilhaF = document.getElementById("trilhaFill");
    if (trilhaF) trilhaF.style.transform = "none";
  } else {
    revelaveis.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------- CTA fixo no mobile ---------- */
  var ctaFixo = document.getElementById("ctaFixo");
  if (ctaFixo && hero && "IntersectionObserver" in window) {
    var heroVisivel = true, fimVisivel = false;
    function atualizaCta(){
      ctaFixo.classList.toggle("visivel", !heroVisivel && !fimVisivel);
    }
    new IntersectionObserver(function(en){
      heroVisivel = en[0].isIntersecting; atualizaCta();
    }, { threshold: .1 }).observe(hero);
    var fim = document.getElementById("ctaFinal");
    if (fim) new IntersectionObserver(function(en){
      fimVisivel = en[0].isIntersecting; atualizaCta();
    }, { threshold: .08 }).observe(fim);
  }

  /* ---------- FAQ com transição de altura ---------- */
  {
    document.querySelectorAll(".faq details").forEach(function(det){
      var sum = det.querySelector("summary");
      var corpo = det.querySelector("p");
      if (!sum || !corpo) return;
      var animando = false;
      sum.addEventListener("click", function(e){
        e.preventDefault();
        if (animando) return;
        animando = true;
        var inicio = det.offsetHeight;
        if (!det.open) {
          det.open = true;
          var fimH = det.offsetHeight;
          corpo.style.opacity = "0";
          det.style.overflow = "hidden";
          var anim = det.animate(
            [{ height: inicio + "px" }, { height: fimH + "px" }],
            { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }
          );
          corpo.animate([{ opacity: 0 }, { opacity: 1 }],
            { duration: 300, easing: "ease" }).onfinish = function(){ corpo.style.opacity = ""; };
          anim.onfinish = function(){ det.style.overflow = ""; animando = false; };
        } else {
          var fechado = sum.offsetHeight + 1;
          det.style.overflow = "hidden";
          corpo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease" });
          var anim2 = det.animate(
            [{ height: inicio + "px" }, { height: fechado + "px" }],
            { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" }
          );
          anim2.onfinish = function(){
            det.open = false; det.style.overflow = ""; animando = false;
          };
        }
      });
    });
  }
}
