import Header from "../Header/Header";
import Balcao from "../Balcao/Balcao";
import "./Entrada.css";

/** Moldura das telas de conta (login, cadastro, senha): o balcão de um lado, o formulário do outro. */
export default function Entrada({ chamada, texto, placa, children }) {
  return (
    <>
      <Header />
      <main className="entrada">
        <section className="entrada__casa">
          <div className="entrada__chamada">
            <p className="entrada__titulo">{chamada[0]} <span>{chamada[1]}</span></p>
            <p className="entrada__texto">{texto}</p>
          </div>
          <Balcao placa={placa} />
        </section>
        <section className="entrada__lado">
          <div className="entrada__cartao">{children}</div>
        </section>
      </main>
    </>
  );
}
