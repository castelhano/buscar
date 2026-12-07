import { useState } from "react";
import type { Condutor } from "../../api/types";
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll";
import { formatarData, hojeIso } from "../../utils/data";

interface Props {
  condutores: Condutor[];
  /** Data aberta na tela -- default de inicio e fim. */
  dataInicial: string;
  aplicando: boolean;
  onFechar: () => void;
  onConfirmar: (periodo: { inicio: string; fim: string }) => void;
}

export default function LancarFaltaModal({ condutores, dataInicial, aplicando, onFechar, onConfirmar }: Props) {
  useLockBodyScroll();
  const [inicio, setInicio] = useState(dataInicial);
  const [fim, setFim] = useState(dataInicial);

  const hoje = hojeIso();
  const periodoInvalido = !inicio || !fim || fim < inicio;
  const nomes = condutores.map((c) => c.apelido || c.nome).join(", ");

  function alterarInicio(valor: string) {
    setInicio(valor);
    // mantem o fim acompanhando o inicio quando ficaria antes dele
    if (valor && fim && fim < valor) setFim(valor);
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Lancar falta</h3>
        <p>
          Condutor{condutores.length > 1 ? "es" : ""}: <b style={{ textTransform: "uppercase" }}>{nomes}</b>
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <div className="campo">
            <label>Inicio</label>
            <input type="date" value={inicio} onChange={(e) => alterarInicio(e.target.value)} />
          </div>
          <div className="campo">
            <label>Fim</label>
            <input type="date" value={fim} min={inicio || undefined} onChange={(e) => setFim(e.target.value)} />
          </div>
        </div>
        {inicio && inicio < hoje && (
          <div className="aviso-discreto" style={{ marginTop: "0.6rem" }}>
            Atencao: o inicio ({formatarData(inicio)}) e anterior a data atual ({formatarData(hoje)}). A falta sera lancada
            retroativamente.
          </div>
        )}
        {fim && inicio && fim < inicio && (
          <div className="aviso-discreto" style={{ marginTop: "0.6rem" }}>
            A data fim deve ser igual ou posterior ao inicio.
          </div>
        )}
        <p style={{ color: "var(--cor-texto-suave)", fontSize: "0.85rem", marginTop: "0.6rem" }}>
          Lanca falta em cada dia do periodo e retira o condutor dos carros desses dias (o veiculo permanece). Dias de
          ferias sao ignorados.
        </p>
        <div className="linha-toolbar" style={{ marginTop: "1rem" }}>
          <button
            className="btn btn-perigo"
            disabled={periodoInvalido || aplicando}
            onClick={() => onConfirmar({ inicio, fim })}
          >
            Lancar falta
          </button>
          <button className="btn" onClick={onFechar}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
