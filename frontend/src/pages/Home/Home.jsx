import logo from "../../assets/logo.webp";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header";
import Fachada from "../../components/Fachada/Fachada";
import Bandeirinhas from "../../components/Bandeirinhas/Bandeirinhas";
import api from "../../services/api";
import { BOTECO, LINK_INSTAGRAM, LINK_MAPA, linkTelefone } from "../../utils/boteco";
import "./Home.css";

const LETREIRO = ["Samba", "Pagode", "Cerveja gelada", "Petisco na mesa", `Desde ${BOTECO.desde}`, "Barreiro, BH"];

const dataCurta = (iso) => {
  const d = new Date(iso);
  return {
    dia: d.toLocaleDateString("pt-BR", { day: "2-digit" }),
    mes: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
    quando: `${d.toLocaleDateString("pt-BR", { weekday: "long" })}, ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`,
  };
};

export default function Home() {
  const [eventos, setEventos] = useState([]);
  const [fotos, setFotos] = useState([]);

  useEffect(() => {
    api.get("/api/eventos").then(({ data }) => setEventos(data.slice(0, 3))).catch(() => {});
    api.get("/api/albuns")
      .then(({ data }) => setFotos(data.flatMap((a) => a.fotos.map((f) => ({ ...f, album: a }))).slice(0, 5)))
      .catch(() => {});
  }, []);

  return (
    <>
      <Header />

      <main className="home">
        <section className="hero">
          <div className="hero__painel">
            <div className="hero__content">
              <p className="hero__selo">Desde {BOTECO.desde} · {BOTECO.cidade}</p>
              <h1 className="hero__title">
                Boteco{" "}
                <span>do Hudson</span>
              </h1>
              <p className="hero__subtitle">
                Samba e pagode ao vivo, cerveja gelada e uma roda que sempre tem lugar pra mais um.
              </p>
              <div className="hero__actions">
                <Link to="/reservar" className="btn btn--marrom">Reservar minha mesa</Link>
                <Link to="/eventos" className="btn btn--contorno">Ver agenda</Link>
              </div>
            </div>
          </div>
          <div className="hero__cena"><Fachada /></div>
        </section>

        {/* O texto vai duas vezes para o letreiro rodar sem emenda; a cópia é só visual. */}
        <div className="letreiro">
          {[0, 1].map((copia) => (
            <ul key={copia} aria-hidden={copia === 1}>
              {[...LETREIRO, ...LETREIRO].map((t, i) => <li key={i} aria-hidden={i >= LETREIRO.length}>{t}</li>)}
            </ul>
          ))}
        </div>

        <section className="faixa faixa--creme">
          <div className="container">
            <div className="faixa__topo">
              <h2 className="faixa__titulo">Próximas rodas</h2>
              <Link to="/eventos" className="faixa__link">Agenda completa →</Link>
            </div>
            {eventos.length === 0 ? (
              <p className="faixa__texto">Logo tem samba novo na casa. Fique de olho na agenda.</p>
            ) : (
              <div className={`rodas rodas--${eventos.length}`}>
                {eventos.map((ev) => {
                  const d = dataCurta(ev.dataInicio);
                  return (
                    <article className="roda" key={ev.id}>
                      <div className="roda__cartaz">
                        {ev.imagemUrl
                          ? <img src={ev.imagemUrl} alt={`Cartaz: ${ev.nome}`} loading="lazy" />
                          : <span aria-hidden="true">Samba</span>}
                      </div>
                      <div className="roda__info">
                        <div className="roda__topo">
                          <p className="roda__data"><strong>{d.dia}</strong>{d.mes}</p>
                          <div>
                            <p className="roda__quando">{d.quando}</p>
                            <h3>{ev.nome}</h3>
                          </div>
                        </div>
                        <div className="roda__acoes">
                          {ev.reservasAbertas && <Link to={`/reservar?evento=${ev.id}`} className="btn btn--laranja">Reservar mesa</Link>}
                          {ev.url && <a href={ev.url} target="_blank" rel="noopener noreferrer" className="faixa__link">Ingressos ↗</a>}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="faixa faixa--caramelo casa">
          <Bandeirinhas />
          <div className="container casa__grade">
            <div>
              <h2 className="faixa__titulo">Aqui só entra boa energia.</h2>
              <p className="faixa__texto">
                O Boteco do Hudson está no Barreiro, em Belo Horizonte, desde {BOTECO.desde}.
                Domingo e segunda são dias de roda: petisco na mesa, copo cheio e
                gente que chega cliente e vira amigo.
              </p>
            </div>
            <ul className="casa__numeros">
              <li><strong>{BOTECO.desde}</strong>ano de abertura</li>
              <li><strong>2</strong>noites por semana</li>
              <li><strong>4,7</strong>nota no Google</li>
            </ul>
          </div>
        </section>

        {fotos.length > 0 && (
          <section className="faixa faixa--marrom">
            <div className="container">
              <div className="faixa__topo">
                <h2 className="faixa__titulo">Procura seu sorriso</h2>
                <Link to="/fotos" className="faixa__link">Ver todas as fotos →</Link>
              </div>
              <div className={`mosaico mosaico--${fotos.length}`}>
                {fotos.map((f) => (
                  <Link key={f.id} to={`/fotos/${f.album.id}`}>
                    <img src={f.url} alt={`Foto da noite ${f.album.nome}`} loading="lazy" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="faixa faixa--laranja">
          <div className="container niver">
            <div>
              <h2 className="faixa__titulo">Seu aniversário é na roda.</h2>
              <p className="faixa__texto">
                Reserve a mesa, ganhe um convite com a sua foto e mande no grupo.
                Bateu a meta de confirmados, a mesa é sua.
              </p>
              <Link to="/reservar" className="btn btn--marrom">Fazer meu convite</Link>
            </div>
            <div className="convite-exemplo" aria-hidden="true">
              <p className="convite-exemplo__topo">Você foi chamado</p>
              <p className="convite-exemplo__nome">Cola no meu<br />aniversário!</p>
              <p className="convite-exemplo__data">Domingo, 17h · Boteco do Hudson</p>
              <p className="convite-exemplo__meta">3 de 4 confirmados</p>
              <span className="convite-exemplo__barra" />
            </div>
          </div>
        </section>

        <section className="faixa faixa--marrom" id="onde-estamos">
          <div className="container">
            <h2 className="faixa__titulo">Cola na roda.</h2>
            <div className="visita">
              <div>
                <h3>Horários</h3>
                {BOTECO.noites.map((n) => (
                  <p key={n.dia}><strong>{n.dia}, {n.horario}</strong><br />{n.nome}</p>
                ))}
              </div>
              <div>
                <h3>Endereço</h3>
                <p>
                  <strong>{BOTECO.endereco}</strong><br />
                  {BOTECO.bairro}<br />
                  {BOTECO.cidadeUf} · {BOTECO.cep}
                </p>
                <a href={LINK_MAPA} target="_blank" rel="noreferrer">Ver no mapa →</a>
              </div>
              <div>
                <h3>Contato</h3>
                {BOTECO.telefones.map((t) => <a key={t} href={linkTelefone(t)}>{t}</a>)}
                <a href={LINK_INSTAGRAM} target="_blank" rel="noreferrer">@{BOTECO.instagram}</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <img className="footer__logo" src={logo} alt="Boteco do Hudson" width="288" height="288" loading="lazy" />
          <span>{BOTECO.cidade} · Desde {BOTECO.desde} · <Link to="/privacidade">Privacidade</Link></span>
        </div>
      </footer>
    </>
  );
}
