import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header";
import Fachada from "../../components/Fachada/Fachada";
import api from "../../services/api";
import { BOTECO, LINK_INSTAGRAM, LINK_MAPA, linkTelefone } from "../../utils/boteco";
import "./Home.css";

export default function Home() {
  const [proximo, setProximo] = useState(null);

  useEffect(() => {
    api.get("/api/eventos").then(({ data }) => setProximo(data[0] ?? null)).catch(() => {});
  }, []);

  return (
    <>
      <Header />

      <main>
        {/* HERO */}
        <section className="hero">
          <Fachada className="hero__fachada" />
          <div className="hero__overlay" />
          <div className="container hero__content">
            <div className="hero__tags">
              <span className="hero__tag">Desde {BOTECO.desde}</span>
              <span className="hero__tag">{BOTECO.cidade}</span>
            </div>

            <h1 className="hero__title">
              Boteco
              <span className="hero__title--accent">do Hudson</span>
            </h1>

            <p className="hero__subtitle">
              Samba e pagode ao vivo, cerveja gelada e uma roda que sempre tem lugar pra mais um.
            </p>

            <div className="hero__actions">
              <Link to="/reservar" className="btn btn--primary">
                Reservar minha mesa
              </Link>
              <Link to="/eventos" className="btn btn--ghost">
                Ver agenda
              </Link>
            </div>
          </div>
        </section>

        {/* A CASA */}
        <section className="about container">
          <span className="eyebrow">A Casa</span>
          <h2 className="about__title">Aqui só entra boa energia.</h2>
          <div className="about__grid">
            <p className="about__text">
              O Boteco do Hudson está no Barreiro, em Belo Horizonte, desde {BOTECO.desde}.
              Domingo e segunda são dias de roda: petisco na mesa, copo cheio e
              gente que chega cliente e vira amigo.
            </p>
            <div className="about__stats">
              <div className="about__stat">
                <span className="about__stat-number">{BOTECO.desde}</span>
                <span className="about__stat-label">ano de abertura</span>
              </div>
              <div className="about__stat">
                <span className="about__stat-number">2</span>
                <span className="about__stat-label">noites por semana</span>
              </div>
              <div className="about__stat">
                <span className="about__stat-number">4,7</span>
                <span className="about__stat-label">nota no Google</span>
              </div>
            </div>
          </div>
        </section>

        {/* RESERVA + PRÓXIMO EVENTO */}
        <section className="teaser container">
          <div className="teaser__card teaser__card--dish">
            <span className="eyebrow">Aniversário no boteco</span>
            <h3 className="teaser__title">Chama a roda pelo link</h3>
            <p className="teaser__text">
              Reserve a mesa, ganhe um convite com a sua foto e mande no grupo.
              Bateu a meta de confirmados, a mesa é sua.
            </p>
            <div className="teaser__footer">
              <Link to="/reservar" className="teaser__link">
                Como funciona a reserva →
              </Link>
            </div>
          </div>

          <div
            className="teaser__card teaser__card--event"
            style={proximo?.imagemUrl ? { backgroundImage: `linear-gradient(180deg, rgba(18,12,8,.35), rgba(18,12,8,.95)), url(${proximo.imagemUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            <span className="eyebrow">
              {proximo
                ? `Próximo evento · ${new Date(proximo.dataInicio).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}`
                : "Agenda"}
            </span>
            <h3 className="teaser__title">{proximo ? proximo.nome : "Agenda em breve"}</h3>
            <p className="teaser__text">
              {proximo ? "Garanta sua mesa antes que esgote." : "Fique de olho: logo tem samba novo na casa."}
            </p>
            <div className="teaser__footer">
              <Link to={proximo ? `/reservar?evento=${proximo.id}` : "/eventos"} className="btn btn--primary btn--small">
                {proximo ? "Reservar mesa" : "Ver eventos"}
              </Link>
            </div>
          </div>
        </section>

        {/* ONDE E QUANDO */}
        <section className="visita container" id="onde-estamos">
          <span className="eyebrow">Onde e quando</span>
          <h2 className="about__title">Cola na roda.</h2>
          <div className="visita__grid">
            <div className="visita__item">
              <h3 className="visita__rotulo">Horários</h3>
              {BOTECO.noites.map((n) => (
                <p key={n.dia}>
                  <strong>{n.dia}, {n.horario}</strong><br />{n.nome}
                </p>
              ))}
            </div>
            <div className="visita__item">
              <h3 className="visita__rotulo">Endereço</h3>
              <p>
                <strong>{BOTECO.endereco}</strong><br />
                {BOTECO.bairro}<br />
                {BOTECO.cidadeUf} · {BOTECO.cep}
              </p>
              <a href={LINK_MAPA} target="_blank" rel="noreferrer" className="visita__link">Ver no mapa →</a>
            </div>
            <div className="visita__item">
              <h3 className="visita__rotulo">Contato</h3>
              {BOTECO.telefones.map((t) => (
                <a key={t} href={linkTelefone(t)} className="visita__link">{t}</a>
              ))}
              <a href={LINK_INSTAGRAM} target="_blank" rel="noreferrer" className="visita__link">@{BOTECO.instagram}</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span className="footer__brand">Boteco do Hudson</span>
          <span className="footer__meta">
            {BOTECO.cidade} · Desde {BOTECO.desde} · <Link to="/privacidade">Privacidade</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
