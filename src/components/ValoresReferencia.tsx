import { ArrowLeft, BookOpen } from 'lucide-react';
import {
  SECCIONES_REFERENCIA,
  BIBLIOGRAFIA,
  VERSION_REFERENCIAS,
  type SexoRef,
} from '../data/valoresReferencia';

interface Props {
  sexo: string; // "MASCULINO" | "FEMENINO"
  nombrePaciente?: string;
  onVolver: () => void;
}

const COLS: { key: 'normal' | 'leve' | 'moderado' | 'severo'; label: string; className: string }[] = [
  { key: 'normal', label: 'Normal', className: 'bg-emerald-50 text-emerald-800' },
  { key: 'leve', label: 'Leve', className: 'bg-yellow-50 text-yellow-800' },
  { key: 'moderado', label: 'Moderado', className: 'bg-orange-50 text-orange-800' },
  { key: 'severo', label: 'Severo', className: 'bg-red-50 text-red-800' },
];

export default function ValoresReferencia({ sexo, nombrePaciente, onVolver }: Props) {
  const sexoRef: SexoRef = sexo === 'FEMENINO' ? 'M' : 'H';
  const etiquetaSexo = sexoRef === 'M' ? 'Mujer' : 'Hombre';

  const secciones = SECCIONES_REFERENCIA.map((s) => ({
    ...s,
    filas: s.filas.filter((f) => f.sexo === 'A' || f.sexo === sexoRef),
  })).filter((s) => s.filas.length > 0);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight">Valores de Referencia</h1>
          <p className="text-sm text-slate-500 mt-1">
            Mostrando valores para: <span className="font-bold text-blue-600">{etiquetaSexo}</span>
            {nombrePaciente ? ` · Paciente: ${nombrePaciente}` : ''} · {VERSION_REFERENCIAS}
          </p>
          <p className="text-xs text-slate-400 mt-1">Para ver los valores del otro sexo, cambie el sexo en la ficha del paciente.</p>
        </div>
        <button
          onClick={onVolver}
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
        >
          <ArrowLeft size={16} /> Volver
        </button>
      </div>

      {/* Tablas por sección */}
      {secciones.map((s) => (
        <div key={s.titulo} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-blue-600 text-white font-semibold text-sm">{s.titulo}</div>
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-xs md:text-sm border-collapse min-w-[720px]">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[8%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="text-left p-2 font-semibold">Parámetro</th>
                  <th className="p-2 font-semibold">Unidad</th>
                  {COLS.map((c) => (
                    <th key={c.key} className={`p-2 font-semibold ${c.className}`}>{c.label}</th>
                  ))}
                  <th className="p-2 font-semibold">Fuente</th>
                </tr>
              </thead>
              <tbody>
                {s.filas.map((f, i) => (
                  <tr key={`${f.parametro}-${i}`} className="border-t border-slate-100 align-top">
                    <td className="p-2">
                      <div className="font-semibold text-slate-800">{f.parametro}</div>
                      {f.nota && <div className="text-[11px] text-slate-500 mt-0.5">{f.nota}</div>}
                    </td>
                    <td className="p-2 text-center text-slate-600 whitespace-nowrap">{f.unidad}</td>
                    {COLS.map((c) => (
                      <td key={c.key} className="p-2 text-center whitespace-pre-line">{f[c.key]}</td>
                    ))}
                    <td className="p-2 text-center text-slate-500">{f.fuente}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* Bibliografía */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
          <BookOpen size={16} className="text-blue-500" />
          <h2 className="font-semibold text-sm">Bibliografía</h2>
        </div>
        <ol className="p-4 space-y-2 text-xs text-slate-600">
          {BIBLIOGRAFIA.map((b) => (
            <li key={b.id} className="flex gap-2">
              <span className="font-bold text-slate-800 shrink-0">{b.id}</span>
              <span>
                {b.referencia} <span className="text-slate-400">— {b.uso}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="px-4 pb-4 text-[11px] text-slate-400">
          Valores para adultos. Su aplicación clínica queda bajo el criterio del médico tratante.
        </p>
      </div>

      <div className="flex justify-center pb-4">
        <button
          onClick={onVolver}
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
        >
          <ArrowLeft size={16} /> Volver
        </button>
      </div>
    </div>
  );
}
