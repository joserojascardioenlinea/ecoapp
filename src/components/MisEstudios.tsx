import { useEffect, useState } from 'react';
import { ArrowLeft, FilePlus, FolderOpen, Trash2, RefreshCw } from 'lucide-react';
import { listarEstudios, eliminarEstudio, type ResumenEstudio } from '../utils/estudios';
import { formatearFecha } from '../utils/reporteEco';
import { DIAS_EN_CURSO, DIAS_TERMINADO } from '../config/accesos';

interface Props {
  uid: string;
  estudioActualId: string | null;
  onAbrir: (id: string) => void;
  onNuevo: () => void;
  onVolver: () => void;
}

const fechaHora = (d: Date | null) =>
  d ? d.toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

export default function MisEstudios({ uid, estudioActualId, onAbrir, onNuevo, onVolver }: Props) {
  const [lista, setLista] = useState<ResumenEstudio[] | null>(null);
  const [error, setError] = useState('');
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    listarEstudios(uid)
      .then((l) => vigente && (setLista(l), setError('')))
      .catch((e) => vigente && setError(`No se pudieron cargar los estudios (${(e as { code?: string }).code ?? e}).`));
    return () => {
      vigente = false;
    };
  }, [uid, recarga]);

  const borrar = async (e: ResumenEstudio) => {
    if (!window.confirm(`¿Eliminar el estudio de ${e.nombre || 'paciente sin nombre'}? No se puede deshacer.`)) return;
    try {
      await eliminarEstudio(e.id);
      setLista((l) => l?.filter((x) => x.id !== e.id) ?? null);
    } catch {
      setError('No se pudo eliminar el estudio.');
    }
  };

  const grupos: { titulo: string; items: ResumenEstudio[] }[] = [
    { titulo: 'En curso', items: lista?.filter((e) => e.estado !== 'terminado') ?? [] },
    { titulo: 'Terminados', items: lista?.filter((e) => e.estado === 'terminado') ?? [] },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight">Mis estudios</h1>
          <p className="text-xs text-slate-500 mt-1">
            Los estudios en curso se borran solos tras {DIAS_EN_CURSO} días sin cambios; los terminados, tras {DIAS_TERMINADO} días.
          </p>
        </div>
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
          <button onClick={onNuevo} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg">
            <FilePlus size={16} /> Nuevo estudio
          </button>
          <button onClick={onVolver} className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 px-4 rounded-lg">
            <ArrowLeft size={16} /> Volver
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">{error}</div>}

      {lista === null && !error && <p className="text-sm text-slate-500 text-center">Cargando estudios…</p>}

      {lista !== null &&
        grupos.map((g) => (
          <div key={g.titulo} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-sm text-slate-700">
                {g.titulo} ({g.items.length})
              </h2>
              {g.titulo === 'En curso' && (
                <button onClick={() => setRecarga((x) => x + 1)} className="text-slate-500 hover:text-slate-700" aria-label="Actualizar lista">
                  <RefreshCw size={16} />
                </button>
              )}
            </div>
            {g.items.length === 0 ? (
              <p className="p-4 text-sm text-slate-400">No hay estudios.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {g.items.map((e) => (
                  <li key={e.id} className="p-3 md:p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-slate-800 truncate">
                        {e.nombre || 'Paciente sin nombre'}
                        {e.id === estudioActualId && <span className="ml-2 text-[11px] font-medium text-blue-600">(abierto)</span>}
                      </div>
                      <div className="text-xs text-slate-500">
                        {e.rut && `${e.rut} · `}
                        {e.fechaEstudio && `Estudio ${formatearFecha(e.fechaEstudio)} · `}
                        {e.centro === 'REDSALUD' ? 'Redsalud' : 'HHHA'} · Modificado {fechaHora(e.actualizado)}
                      </div>
                    </div>
                    <button
                      onClick={() => onAbrir(e.id)}
                      className="flex items-center gap-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-2 px-3 rounded-md"
                    >
                      <FolderOpen size={14} /> Abrir
                    </button>
                    <button onClick={() => borrar(e)} className="text-slate-400 hover:text-red-600 p-2" aria-label="Eliminar estudio">
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
    </div>
  );
}
