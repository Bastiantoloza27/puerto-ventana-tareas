// Tabla del formulario de recolección: presencia durante el accidente y presencia habitual.
// Cada factor se responde Sí, No o No aplica.
const COLS = [["acc", "Durante el accidente"], ["hab", "Presencia habitual"]];
export const OPC_FACTOR = [["si", "Sí"], ["no", "No"], ["na", "No aplica"]];

function SiNo({ val, onChange }) {
  return (
    <div className="inline-flex rounded-md border border-[#cdd4d4] overflow-hidden whitespace-nowrap">
      {OPC_FACTOR.map(([k, l]) => (
        <button key={k} type="button" onClick={() => onChange(val === k ? "" : k)} className={"px-3 py-1.5 text-xs " + (val === k ? "bg-[#2a64b8] text-white" : "bg-white text-[#3c4849]")}>{l}</button>
      ))}
    </div>
  );
}

export default function R3Tabla({ p, v, set }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-[#6b7778]">
            <th className="font-medium py-2 pr-3">Factor</th>
            {COLS.map(([k, l]) => <th key={k} className="font-medium py-2 px-2 whitespace-nowrap">{l}</th>)}
          </tr>
        </thead>
        <tbody>
          {p.filas.map((f, i) => (
            <tr key={f} className="border-t border-[#e3e9f1]">
              <td className="py-2 pr-3">{f}</td>
              {COLS.map(([k]) => {
                const clave = `${p.k}_${i}_${k}`;
                return <td key={k} className="py-2 px-2"><SiNo val={v[clave]} onChange={(x) => set(clave, x)} /></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}