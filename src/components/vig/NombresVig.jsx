// Lista de vigilantes como botones grandes (más rápido que una lista desplegable, sobre todo en el celular).
export default function NombresVig({ nombres, actual, onPick, disabled }) {
  return (
    <div className="grid sm:grid-cols-2 gap-2.5">
      {nombres.map((n) => (
        <button
          key={n}
          disabled={disabled}
          onClick={() => onPick(n)}
          className={"min-h-[60px] px-4 rounded-lg border-2 text-lg font-medium text-left transition-colors disabled:opacity-60 " +
            (actual === n ? "border-[#2a64b8] bg-[#eef3fb] text-[#16386a]" : "border-[#cdd4d4] hover:border-[#2a64b8] text-[#16386a] bg-white")}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
