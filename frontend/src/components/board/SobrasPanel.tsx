import { useState } from "react";
import type { Sobras } from "../../api/types";

interface Props {
  sobras: Sobras;
  onMarcarFolga: (condutorIds: number[]) => void;
  onLancarFalta: (condutorIds: number[]) => void;
  /** Ausente: desfaz Folga/Falta do dia. Sem handler (dia travado), o botao some. */
  onDesfazerAusencia?: (condutorId: number) => void;
  aplicando: boolean;
  /** Dia travado: desabilita lancamento de folga/falta. */
  bloqueado?: boolean;
}

export default function SobrasPanel({
  sobras,
  onMarcarFolga,
  onLancarFalta,
  onDesfazerAusencia,
  aplicando,
  bloqueado = false,
}: Props) {
  const [selecionados, setSelecionados] = useState<number[]>([]);

  function alternar(id: number) {
    setSelecionados((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function aplicar(acao: (ids: number[]) => void) {
    if (selecionados.length === 0) return;
    acao(selecionados);
    setSelecionados([]);
  }

  const semSelecao = bloqueado || aplicando || selecionados.length === 0;

  return (
    <div className="painel">
      <h3>Sobrando no dia</h3>
      <div className="sobras-painel">
        <div className="sobras-lista">
          <h4>Condutores ({sobras.condutores.length})</h4>
          {sobras.condutores.map((c) => (
            <label key={c.id} className="sobras-item">
              <span>
                <input type="checkbox" checked={selecionados.includes(c.id)} onChange={() => alternar(c.id)} />{" "}
                <strong>{c.periodo === "Manha" ? "M" : "T"}</strong> • {c.nome}
              </span>
            </label>
          ))}
          {sobras.condutores.length === 0 && <p style={{ color: "var(--cor-texto-suave)", fontSize: "0.85rem" }}>Nenhum condutor sobrando.</p>}
          <div style={{ display: "flex", gap: "0.3rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
            <button className="btn btn-sm btn-primario" onClick={() => aplicar(onMarcarFolga)} disabled={semSelecao}>
              Marcar Folga
            </button>
            <button className="btn btn-sm btn-perigo" onClick={() => aplicar(onLancarFalta)} disabled={semSelecao}>
              Lancar Falta
            </button>
          </div>
        </div>
        <div className="sobras-lista">
          <h4>Folga / Falta no dia ({sobras.ausentes.length})</h4>
          {sobras.ausentes.map((a) => (
            <div key={a.condutor.id} className="sobras-item">
              <span>
                <span className={`tag${a.tipo === "Falta" ? " tag-inativo" : ""}`}>{a.tipo}</span>{" "}
                <strong>{a.condutor.periodo === "Manha" ? "M" : "T"}</strong> • {a.condutor.nome}
              </span>
              {onDesfazerAusencia && (
                <button
                  className="btn btn-sm"
                  title={`Desfazer ${a.tipo.toLowerCase()} nesse dia`}
                  disabled={aplicando}
                  onClick={() => onDesfazerAusencia(a.condutor.id)}
                >
                  Desfazer
                </button>
              )}
            </div>
          ))}
          {sobras.ausentes.length === 0 && <p style={{ color: "var(--cor-texto-suave)", fontSize: "0.85rem" }}>Nenhuma folga/falta lancada.</p>}
        </div>
        <div className="sobras-lista">
          <h4>Veiculos sobrando de manha ({sobras.veiculos_manha.length})</h4>
          {sobras.veiculos_manha.map((v) => (
            <div key={v.id} className="sobras-item">
              <span>{v.prefixo} ({v.placa})</span>
            </div>
          ))}
          {sobras.veiculos_manha.length === 0 && <p style={{ color: "var(--cor-texto-suave)", fontSize: "0.85rem" }}>Nenhum veiculo sobrando.</p>}
        </div>
        <div className="sobras-lista">
          <h4>Veiculos sobrando a tarde ({sobras.veiculos_tarde.length})</h4>
          {sobras.veiculos_tarde.map((v) => (
            <div key={v.id} className="sobras-item">
              <span>{v.prefixo} ({v.placa})</span>
            </div>
          ))}
          {sobras.veiculos_tarde.length === 0 && <p style={{ color: "var(--cor-texto-suave)", fontSize: "0.85rem" }}>Nenhum veiculo sobrando.</p>}
        </div>
      </div>
    </div>
  );
}
