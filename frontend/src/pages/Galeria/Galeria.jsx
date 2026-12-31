import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header";
import Bandeirinhas from "../../components/Bandeirinhas/Bandeirinhas";
import api, { mensagemDeErro } from "../../services/api";
import { BOTECO, LINK_INSTAGRAM } from "../../utils/boteco";
import { dataPorExtenso } from "../../utils/formatar";
import "./Galeria.css";

/** Minúsculas e sem acento, para "domingao" achar "Domingão". */
const simples = (t) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Álbuns de fotos, um por noite. */
export default function Galeria() {
  const [albuns, setAlbuns] = useState(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");

  useEffect(() => {
    api.get("/api/albuns")
      .then(({ data }) => setAlbuns(data.filter((a) => a.total > 0)))
      .catch((err) => setErro(mensagemDeErro(err, "Não deu para carregar as fotos. Atualize a página.")));
  }, []);

  const termos = simples(busca).split(/\s+/).filter(Boolean);
  const achados = albuns?.filter((a) => {
    const [ano, mes, dia] = a.data.split("-");
    const alvo = simples(`${a.nome} ${dataPorExtenso(a.data)} ${dia}/${mes}/${ano}`);
    return termos.every((t) => alvo.includes(t));
  });

  return (
    <>
      <Header />
      <main className="fotos">
        <section className="fotos__topo">
          <Bandeirinhas />
          <div className="container">
            <h1>Procura seu sorriso.</h1>
            <p>Escolha a noite em que você veio e baixe as suas fotos.</p>
            {albuns?.length > 0 && (
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar por evento ou data" placeholder="Domingão, janeiro ou 03/01" />
            )}
          </div>
        </section>

        <div className="container fotos__conteudo">
          {erro && <p className="fotos__recado" role="alert">{erro}</p>}
          {!erro && albuns === null && <p className="fotos__recado">Carregando as fotos…</p>}
          {albuns?.length === 0 && (
            <div className="fotos__recado">
              <h2>As primeiras fotos chegam depois da próxima roda.</h2>
              <p>Enquanto isso, veja a casa no <a href={LINK_INSTAGRAM} target="_blank" rel="noreferrer">@{BOTECO.instagram}</a> ou <Link to="/eventos">escolha a sua noite</Link>.</p>
            </div>
          )}
          {albuns?.length > 0 && achados.length === 0 && (
            <p className="fotos__recado">Nenhuma noite com “{busca}”. Tente o mês ou o nome do evento.</p>
          )}
          <ul className="albuns">
            {achados?.map((a) => (
              <li key={a.id}>
                <Link to={`/fotos/${a.id}`} className="album">
                  <img src={a.fotos[0].miniaturaUrl} alt="" loading="lazy" />
                  <strong>{a.nome}</strong>
                  <span>{dataPorExtenso(a.data)} · {a.total} {a.total === 1 ? "foto" : "fotos"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
