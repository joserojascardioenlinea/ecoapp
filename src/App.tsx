import { useState, useMemo, useEffect, useRef, type ReactNode, type ChangeEvent } from 'react';
import { ChevronDown, ChevronUp, User, Clipboard, FileText, Check, Building2, BookOpen, LogIn, LogOut, FolderOpen, FilePlus, CloudCheck, CloudOff, CheckCircle2, RotateCcw } from 'lucide-react';
import MisEstudios from './components/MisEstudios';
import { useAuth } from './hooks/useAuth';
import { guardarEstudio, abrirEstudio, nuevoIdEstudio, type EstadoEstudio } from './utils/estudios';
import ValoresReferencia from './components/ValoresReferencia';
import BullsEye from './components/BullsEye';
import { COLORES_MOTILIDAD } from './utils/coloresMotilidad';
import {
  generarMediciones,
  generarConclusiones,
  generarInformeTexto,
  motilidadInicial,
  indiceMotilidad,
  ESTADOS_MOTILIDAD,
  type Motilidad,
  formatearFecha,
  num,
  type Paciente,
  type Valores,
} from './utils/reporteEco';

const hoyLocal = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

type CentroId = 'HHHA' | 'REDSALUD';
type Vista = 'medidas' | 'referencias' | 'estudios';

const pacienteInicial = (): Paciente => ({
    nombre: '', rut: '', fechaEstudio: hoyLocal(), edad: '', sexo: 'MASCULINO', peso: '', talla: '', bsa: 0
  });

const medidasIniciales = (): Valores => ({
  // 1. VI
  dtdvi: '', dtsvi: '', siv: '', pp: '', vfd: '', vfs: '',
  // 2. VD
  vdBasal: '', tapse: '', ondaSvd: '', vdCaf: '',
  // 3. AI
  diametroAI: '', volAI: '',
  // 4. AD
  areaAD: '',
  // 5. Aórtica
  aoVmax: '', aoGradMed: '', ava: '',
  hasIAo: false, iaoVc: '', iaoPht: '', iaoPisaR: '', iaoVa: '', iaoVmaxReg: '', iaoVti: '',
  hasEAo: false, tsviDiam: '', tsviVti: '', aoVtiStenosis: '',
  // 6. Mitral
  mitralE: '', mitralA: '', mitralEprimaSeptal: '', mitralEprimaLateral: '',
  hasIM: false, imVc: '', imPisaR: '', imVa: '', imVmaxReg: '', imVti: '',
  hasEM: false, emAreaPlan: '', emPht: '', emGradMed: '',
  // 7. Tricúspide
  vmaxRT: '', padEst: '3', // Presión estimada AD por defecto
  // 8. Pulmonar
  pulmVmax: '', pulmTap: '',
  // 9. Pericardio
  derramePeri: 'Ninguno'
});

const firmaDatos = (centro: string, patient: Paciente, measures: Valores, motilidad: Motilidad, estado: EstadoEstudio) =>
  JSON.stringify([centro, patient, measures, motilidad, estado]);

/** true si el formulario tiene algo ingresado (además de los valores por defecto). */
const tieneDatos = (patient: Paciente, measures: Valores, motilidad: Motilidad) => {
  const p0 = pacienteInicial();
  return (
    JSON.stringify({ ...patient, fechaEstudio: '' }) !== JSON.stringify({ ...p0, fechaEstudio: '' }) ||
    JSON.stringify(measures) !== JSON.stringify(medidasIniciales()) ||
    motilidad.evaluada
  );
};

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Accordion = ({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) => (
  <div className="border-b border-slate-100 last:border-0">
    <button
      onClick={onToggle}
      className="w-full px-4 py-3 flex justify-between items-center bg-slate-50 hover:bg-slate-100 transition-colors"
    >
      <span className="font-semibold text-slate-700">{title}</span>
      {isOpen ? <ChevronUp size={18} className="text-slate-500" /> : <ChevronDown size={18} className="text-slate-500" />}
    </button>
    {isOpen && <div className="p-4 bg-white space-y-4">{children}</div>}
  </div>
);

const InputGroup = ({
  label,
  unit,
  value,
  onChange,
  type = "number",
  placeholder = "",
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
}) => (
  <div>
    <label className="block text-[11px] font-semibold text-slate-500 mb-1 uppercase tracking-wider">{label}</label>
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm transition-all"
      />
      {unit && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium pointer-events-none">
          {unit}
        </span>
      )}
    </div>
  </div>
);

export default function App() {
  const [centro, setCentro] = useState<CentroId>('HHHA');
  const [vista, setVista] = useState<Vista>('medidas');
  function irA(v: Vista) {
    setVista(v);
    window.scrollTo({ top: 0 });
  }

  const [patient, setPatient] = useState<Paciente>(pacienteInicial);

  const [measures, setMeasures] = useState<Valores>(medidasIniciales);

  const [openSections, setOpenSections] = useState({
    vi: true, mot: false, vd: false, ai: false, ad: false,
    ao: true, mitral: false, tric: false, pulm: false, peri: false
  });

  const [copied, setCopied] = useState(false);

  const [motilidad, setMotilidad] = useState<Motilidad>(motilidadInicial);

  // ---- Sesión con Google y guardado en la nube
  const { usuario, cargando: cargandoSesion, error: errorSesion, iniciarSesion, cerrarSesion } = useAuth();
  const [estudioId, setEstudioId] = useState<string | null>(null);
  const [estadoEstudio, setEstadoEstudio] = useState<EstadoEstudio>('en_curso');
  const [guardado, setGuardado] = useState<{ estado: 'inactivo' | 'guardando' | 'guardado' | 'error'; hora?: Date; mensaje?: string }>({ estado: 'inactivo' });
  const ultimaFirma = useRef('');

  useEffect(() => {
    if (!usuario) return;
    const firma = firmaDatos(centro, patient, measures, motilidad, estadoEstudio);
    if (firma === ultimaFirma.current) return;
    if (!estudioId && !tieneDatos(patient, measures, motilidad)) return;
    const t = setTimeout(async () => {
      const id = estudioId ?? nuevoIdEstudio();
      if (!estudioId) setEstudioId(id);
      setGuardado({ estado: 'guardando' });
      try {
        await guardarEstudio(id, usuario.uid, usuario.email ?? '', { centro, patient, measures, motilidad }, estadoEstudio);
        ultimaFirma.current = firma;
        setGuardado({ estado: 'guardado', hora: new Date() });
      } catch (e) {
        const code = (e as { code?: string }).code ?? '';
        setGuardado({
          estado: 'error',
          mensaje: code === 'permission-denied'
            ? 'Sin permiso para guardar: revise las reglas de Firestore.'
            : code === 'not-found' || code === 'failed-precondition'
              ? 'La base de datos Firestore no está creada.'
              : 'No se pudo guardar. Se reintentará con el próximo cambio.',
        });
      }
    }, 1200);
    return () => clearTimeout(t);
  }, [usuario, centro, patient, measures, motilidad, estudioId, estadoEstudio]);

  const cargarEnFormulario = (c: string, p: Paciente, m: Valores, mot: Motilidad, estado: EstadoEstudio, id: string | null) => {
    setCentro(c as CentroId);
    setPatient(p);
    setMeasures(m);
    setMotilidad(mot);
    setEstadoEstudio(estado);
    setEstudioId(id);
    ultimaFirma.current = firmaDatos(c, p, m, mot, estado);
  };

  const nuevoEstudio = () => {
    cargarEnFormulario(centro, pacienteInicial(), medidasIniciales(), motilidadInicial(), 'en_curso', null);
    setGuardado({ estado: 'inactivo' });
    irA('medidas');
  };

  const abrirEstudioGuardado = async (id: string) => {
    try {
      const r = await abrirEstudio(id);
      if (!r) return;
      const { datos } = r;
      cargarEnFormulario(
        datos.centro,
        { ...pacienteInicial(), ...datos.patient },
        { ...medidasIniciales(), ...datos.measures },
        datos.motilidad ?? motilidadInicial(),
        r.estado,
        id,
      );
      setGuardado({ estado: 'guardado' });
      irA('medidas');
    } catch {
      setGuardado({ estado: 'error', mensaje: 'No se pudo abrir el estudio.' });
    }
  };

  const salir = async () => {
    await cerrarSesion();
    // Al cerrar sesión se limpia el formulario para no dejar datos del paciente en pantalla.
    cargarEnFormulario(centro, pacienteInicial(), medidasIniciales(), motilidadInicial(), 'en_curso', null);
    setGuardado({ estado: 'inactivo' });
    irA('medidas');
  };
  const tocarSegmento = (i: number) =>
    setMotilidad(prev => ({
      evaluada: true,
      segmentos: prev.segmentos.map((v, j) => (j === i ? (v + 1) % ESTADOS_MOTILIDAD.length : v)),
    }));

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updatePatient = <K extends keyof Paciente>(field: K, value: Paciente[K]) => {
    setPatient(prev => {
      const updated = { ...prev, [field]: value };
      const peso = num(updated.peso);
      const talla = num(updated.talla);
      if (!Number.isNaN(peso) && !Number.isNaN(talla)) {
        updated.bsa = Number(Math.sqrt((peso * talla) / 3600).toFixed(2));
      } else {
        updated.bsa = 0;
      }
      return updated;
    });
  };

  const updateMeasure = <K extends keyof Valores>(field: K, value: Valores[K]) => {
    setMeasures(prev => ({ ...prev, [field]: value }));
  };

  const configCentro: Record<CentroId, { nombre: string; logo: string }> = {
    HHHA: { nombre: 'Hospital Dr. Hernán Henríquez Aravena', logo: '/HHHA logo.jpg' },
    REDSALUD: { nombre: 'Clínica Mayor - Redsalud', logo: '/logo redsalud.png' }
  };

  const medicionesLines = useMemo(
    () => generarMediciones(patient, measures),
    [patient, measures]
  );

  const conclusionesLines = useMemo(
    () => generarConclusiones(patient, measures, motilidad),
    [patient, measures, motilidad]
  );

  const fallbackCopy = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard fallback errors
    }
    document.body.removeChild(textArea);
  };

  const copyToClipboard = () => {
    const text = generarInformeTexto(configCentro[centro].nombre, patient, measures, motilidad);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };


  if (vista === 'estudios' && usuario) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
        <div className="max-w-4xl mx-auto">
          <MisEstudios
            uid={usuario.uid}
            estudioActualId={estudioId}
            onAbrir={abrirEstudioGuardado}
            onNuevo={nuevoEstudio}
            onVolver={() => irA('medidas')}
          />
        </div>
      </div>
    );
  }

  if (vista === 'referencias') {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
        <div className="max-w-7xl mx-auto">
          <ValoresReferencia sexo={patient.sexo} nombrePaciente={patient.nombre} onVolver={() => irA('medidas')} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center p-2 shrink-0 overflow-hidden">
              <img
                src={configCentro[centro].logo}
                alt="Logo"
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const next = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (next) next.style.display = 'block';
                }}
              />
              <Building2 size={32} className="text-slate-300 hidden" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight">{configCentro[centro].nombre}</h1>
              <p className="text-sm text-slate-500 font-medium tracking-wide uppercase mt-1">Ecocardiografía Avanzada</p>
            </div>
          </div>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => irA('referencias')}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
            >
              <BookOpen size={16} /> Valores Referencias
            </button>
            <select value={centro} onChange={(e) => setCentro(e.target.value as CentroId)} className="w-full md:w-auto p-2.5 border-2 border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-blue-500">
              <option value="HHHA">Hospital Dr. Hernán Henríquez Aravena</option>
              <option value="REDSALUD">Clínica Mayor - Redsalud</option>
            </select>
          </div>
        </div>

        {/* Sesión y estudio en la nube */}
        <div className="bg-white px-4 py-3 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {cargandoSesion ? (
            <p className="text-sm text-slate-400">Verificando sesión…</p>
          ) : !usuario ? (
            <>
              <p className="text-sm text-slate-600">
                Inicie sesión con su cuenta de Google para guardar el estudio y continuarlo en otro equipo.
                {errorSesion && <span className="block text-red-600 mt-1">{errorSesion}</span>}
              </p>
              <button onClick={iniciarSesion} className="flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-blue-400 text-slate-700 text-sm font-medium py-2 px-4 rounded-lg shrink-0">
                <LogIn size={16} /> Iniciar sesión con Google
              </button>
            </>
          ) : (
            <>
              <div className="text-sm min-w-0">
                <div className="text-slate-500 truncate">{usuario.email}</div>
                <div className="flex items-center gap-1.5 font-medium">
                  {guardado.estado === 'error' ? (
                    <span className="flex items-center gap-1 text-red-600"><CloudOff size={15} /> {guardado.mensaje}</span>
                  ) : guardado.estado === 'guardando' ? (
                    <span className="text-slate-500">Guardando…</span>
                  ) : estudioId ? (
                    <span className="flex items-center gap-1 text-emerald-700">
                      <CloudCheck size={15} />
                      {estadoEstudio === 'terminado' ? 'Estudio terminado' : 'Estudio en curso'} · guardado
                      {guardado.hora && ` ${guardado.hora.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`}
                    </span>
                  ) : (
                    <span className="text-slate-500">Se guardará automáticamente al ingresar datos.</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:flex gap-2 shrink-0">
                <button onClick={() => irA('estudios')} className="flex items-center justify-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 rounded-md">
                  <FolderOpen size={14} /> Mis estudios
                </button>
                <button onClick={nuevoEstudio} className="flex items-center justify-center gap-1.5 text-xs border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 px-3 rounded-md">
                  <FilePlus size={14} /> Nuevo estudio
                </button>
                {estudioId && (
                  estadoEstudio === 'terminado' ? (
                    <button onClick={() => setEstadoEstudio('en_curso')} className="flex items-center justify-center gap-1.5 text-xs border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 px-3 rounded-md">
                      <RotateCcw size={14} /> Reabrir
                    </button>
                  ) : (
                    <button onClick={() => setEstadoEstudio('terminado')} className="flex items-center justify-center gap-1.5 text-xs border border-emerald-300 hover:bg-emerald-50 text-emerald-700 font-medium py-2 px-3 rounded-md">
                      <CheckCircle2 size={14} /> Marcar terminado
                    </button>
                  )
                )}
                <button onClick={salir} className="flex items-center justify-center gap-1.5 text-xs border border-slate-300 hover:bg-slate-50 text-slate-500 font-medium py-2 px-3 rounded-md">
                  <LogOut size={14} /> Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            
            {/* Paciente */}
            <Card>
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2"><User size={16} className="text-blue-500" /><h2 className="font-semibold text-sm">Ficha del Paciente</h2></div>
              <div className="p-4 grid grid-cols-2 md:grid-cols-12 gap-3">
                <div className="col-span-2 md:col-span-5"><InputGroup label="Nombre" type="text" value={patient.nombre} onChange={e => updatePatient('nombre', e.target.value)} /></div>
                <div className="col-span-1 md:col-span-3"><InputGroup label="RUT" type="text" placeholder="12.345.678-9" value={patient.rut} onChange={e => updatePatient('rut', e.target.value)} /></div>
                <div className="col-span-1 md:col-span-4"><InputGroup label="Fecha del Estudio" type="date" value={patient.fechaEstudio} onChange={e => updatePatient('fechaEstudio', e.target.value)} /></div>
                <div className="col-span-1 md:col-span-3"><label className="block text-[11px] font-semibold text-slate-500 mb-1 uppercase">Sexo</label><select value={patient.sexo} onChange={e => updatePatient('sexo', e.target.value)} className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none bg-white"><option value="MASCULINO">Masc</option><option value="FEMENINO">Fem</option></select></div>
                <div className="col-span-1 md:col-span-3"><InputGroup label="Edad" unit="años" value={patient.edad} onChange={e => updatePatient('edad', e.target.value)} /></div>
                <div className="col-span-1 md:col-span-3"><InputGroup label="Peso" unit="kg" value={patient.peso} onChange={e => updatePatient('peso', e.target.value)} /></div>
                <div className="col-span-1 md:col-span-3"><InputGroup label="Talla" unit="cm" value={patient.talla} onChange={e => updatePatient('talla', e.target.value)} /></div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CAVIDADES */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-2">Cavidades</h3>
                
                <Card>
                  <Accordion title="Ventrículo Izquierdo" isOpen={openSections.vi} onToggle={() => toggleSection('vi')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="DTDVI" unit="mm" value={measures.dtdvi} onChange={e => updateMeasure('dtdvi', e.target.value)} />
                      <InputGroup label="DTSVI" unit="mm" value={measures.dtsvi} onChange={e => updateMeasure('dtsvi', e.target.value)} />
                      <InputGroup label="SIV (Grosor)" unit="mm" value={measures.siv} onChange={e => updateMeasure('siv', e.target.value)} />
                      <InputGroup label="PP (Grosor)" unit="mm" value={measures.pp} onChange={e => updateMeasure('pp', e.target.value)} />
                      <div className="col-span-2 border-t border-slate-100 pt-2 mt-1"></div>
                      <InputGroup label="Vol. Fin Diástole (VFD)" unit="ml" value={measures.vfd} onChange={e => updateMeasure('vfd', e.target.value)} />
                      <InputGroup label="Vol. Fin Sístole (VFS)" unit="ml" value={measures.vfs} onChange={e => updateMeasure('vfs', e.target.value)} />
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Motilidad segmentaria (17 segmentos)" isOpen={openSections.mot} onToggle={() => toggleSection('mot')}>
                    <p className="text-xs text-slate-500">Toque cada segmento para cambiar su estado: Normal → Hipocinesia → Acinesia → Discinesia → Normal.</p>
                    <BullsEye segmentos={motilidad.segmentos} onTocar={tocarSegmento} />
                    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      {ESTADOS_MOTILIDAD.map((nombre, i) => (
                        <span key={nombre} className="flex items-center gap-1">
                          <span className="inline-block w-3 h-3 rounded-sm border" style={{ background: COLORES_MOTILIDAD[i].fill, borderColor: COLORES_MOTILIDAD[i].stroke }} />
                          {nombre}
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">Índice de motilidad</div>
                        <div className="text-xl font-bold text-slate-800">{indiceMotilidad(motilidad.segmentos).toFixed(2).replace('.', ',')}</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">Segmentos alterados</div>
                        <div className="text-xl font-bold text-slate-800">{motilidad.segmentos.filter(x => x > 0).length} / 17</div>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input type="checkbox" checked={motilidad.evaluada} onChange={e => setMotilidad(prev => ({ ...prev, evaluada: e.target.checked }))} />
                      Incluir motilidad segmentaria en el informe
                    </label>
                    <button
                      type="button"
                      onClick={() => setMotilidad(motilidadInicial())}
                      className="w-full text-xs border border-slate-300 rounded-md py-2 text-slate-600 hover:bg-slate-50"
                    >
                      Reiniciar (todos normales, sin incluir)
                    </button>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Ventrículo Derecho" isOpen={openSections.vd} onToggle={() => toggleSection('vd')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Diám. Basal" unit="mm" value={measures.vdBasal} onChange={e => updateMeasure('vdBasal', e.target.value)} />
                      <InputGroup label="CAF (Cambio Área Fracc.)" unit="%" value={measures.vdCaf} onChange={e => updateMeasure('vdCaf', e.target.value)} />
                      <InputGroup label="TAPSE" unit="mm" value={measures.tapse} onChange={e => updateMeasure('tapse', e.target.value)} />
                      <InputGroup label="Onda S' Tisular" unit="cm/s" value={measures.ondaSvd} onChange={e => updateMeasure('ondaSvd', e.target.value)} />
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Aurículas (AI y AD)" isOpen={openSections.ai} onToggle={() => toggleSection('ai')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Diámetro AI (AP)" unit="mm" value={measures.diametroAI} onChange={e => updateMeasure('diametroAI', e.target.value)} />
                      <InputGroup label="Volumen AI" unit="ml" value={measures.volAI} onChange={e => updateMeasure('volAI', e.target.value)} />
                      <div className="col-span-2"><InputGroup label="Área AD" unit="cm²" value={measures.areaAD} onChange={e => updateMeasure('areaAD', e.target.value)} /></div>
                    </div>
                  </Accordion>
                </Card>
              </div>

              {/* VÁLVULAS */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-2">Válvulas y Pericardio</h3>

                <Card>
                  <Accordion title="Válvula Aórtica" isOpen={openSections.ao} onToggle={() => toggleSection('ao')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Vmax Ao" unit="m/s" value={measures.aoVmax} onChange={e => updateMeasure('aoVmax', e.target.value)} />
                      <InputGroup label="Grad. Medio" unit="mmHg" value={measures.aoGradMed} onChange={e => updateMeasure('aoGradMed', e.target.value)} />
                      
                      {/* Checkbox EAo */}
                      <div className="col-span-2 mt-2 p-3 bg-orange-50/50 border border-orange-100 rounded-lg">
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                          <input type="checkbox" checked={measures.hasEAo} onChange={(e) => updateMeasure('hasEAo', e.target.checked)} className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4" />
                          <span className="text-sm font-semibold text-slate-700">Cuantificar Estenosis Aórtica</span>
                        </label>
                        {measures.hasEAo && (
                          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-orange-200/50">
                            <InputGroup label="Diámetro TSVI" unit="mm" value={measures.tsviDiam} onChange={e => updateMeasure('tsviDiam', e.target.value)} />
                            <InputGroup label="VTI TSVI" unit="cm" value={measures.tsviVti} onChange={e => updateMeasure('tsviVti', e.target.value)} />
                            <div className="col-span-2"><InputGroup label="VTI Aórtico (Válvula)" unit="cm" value={measures.aoVtiStenosis} onChange={e => updateMeasure('aoVtiStenosis', e.target.value)} /></div>
                          </div>
                        )}
                      </div>

                      {/* Checkbox IAo */}
                      <div className="col-span-2 mt-2 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                          <input type="checkbox" checked={measures.hasIAo} onChange={(e) => updateMeasure('hasIAo', e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4" />
                          <span className="text-sm font-semibold text-slate-700">Cuantificar Insuficiencia Aórtica</span>
                        </label>
                        {measures.hasIAo && (
                          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-blue-200/50">
                            <InputGroup label="Vena Contracta" unit="mm" value={measures.iaoVc} onChange={e => updateMeasure('iaoVc', e.target.value)} />
                            <InputGroup label="PHT" unit="ms" value={measures.iaoPht} onChange={e => updateMeasure('iaoPht', e.target.value)} />
                            <InputGroup label="Radio PISA" unit="cm" value={measures.iaoPisaR} onChange={e => updateMeasure('iaoPisaR', e.target.value)} />
                            <InputGroup label="Vel. Aliasing (Va)" unit="cm/s" value={measures.iaoVa} onChange={e => updateMeasure('iaoVa', e.target.value)} />
                            <InputGroup label="Vmax Regurg." unit="cm/s" value={measures.iaoVmaxReg} onChange={e => updateMeasure('iaoVmaxReg', e.target.value)} />
                            <InputGroup label="VTI Regurgitante" unit="cm" value={measures.iaoVti} onChange={e => updateMeasure('iaoVti', e.target.value)} />
                          </div>
                        )}
                      </div>
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Válvula Mitral" isOpen={openSections.mitral} onToggle={() => toggleSection('mitral')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Onda E" unit="cm/s" value={measures.mitralE} onChange={e => updateMeasure('mitralE', e.target.value)} />
                      <InputGroup label="Onda A" unit="cm/s" value={measures.mitralA} onChange={e => updateMeasure('mitralA', e.target.value)} />
                      <InputGroup label="e' Septal (Tisular)" unit="cm/s" value={measures.mitralEprimaSeptal} onChange={e => updateMeasure('mitralEprimaSeptal', e.target.value)} />
                      <InputGroup label="e' Lateral (Tisular)" unit="cm/s" value={measures.mitralEprimaLateral} onChange={e => updateMeasure('mitralEprimaLateral', e.target.value)} />
                      
                      {/* Checkbox EM */}
                      <div className="col-span-2 mt-2 p-3 bg-orange-50/50 border border-orange-100 rounded-lg">
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                          <input type="checkbox" checked={measures.hasEM} onChange={(e) => updateMeasure('hasEM', e.target.checked)} className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4" />
                          <span className="text-sm font-semibold text-slate-700">Cuantificar Estenosis Mitral</span>
                        </label>
                        {measures.hasEM && (
                          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-orange-200/50">
                            <InputGroup label="Área Planimetría" unit="cm²" value={measures.emAreaPlan} onChange={e => updateMeasure('emAreaPlan', e.target.value)} />
                            <InputGroup label="PHT" unit="ms" value={measures.emPht} onChange={e => updateMeasure('emPht', e.target.value)} />
                            <div className="col-span-2"><InputGroup label="Gradiente Medio" unit="mmHg" value={measures.emGradMed} onChange={e => updateMeasure('emGradMed', e.target.value)} /></div>
                          </div>
                        )}
                      </div>

                      {/* Checkbox IM */}
                      <div className="col-span-2 mt-2 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                          <input type="checkbox" checked={measures.hasIM} onChange={(e) => updateMeasure('hasIM', e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4" />
                          <span className="text-sm font-semibold text-slate-700">Cuantificar Insuficiencia Mitral</span>
                        </label>
                        {measures.hasIM && (
                          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-blue-200/50">
                            <InputGroup label="Vena Contracta" unit="mm" value={measures.imVc} onChange={e => updateMeasure('imVc', e.target.value)} />
                            <InputGroup label="Radio PISA" unit="cm" value={measures.imPisaR} onChange={e => updateMeasure('imPisaR', e.target.value)} />
                            <InputGroup label="Vel. Aliasing (Va)" unit="cm/s" value={measures.imVa} onChange={e => updateMeasure('imVa', e.target.value)} />
                            <InputGroup label="Vmax Regurg." unit="cm/s" value={measures.imVmaxReg} onChange={e => updateMeasure('imVmaxReg', e.target.value)} />
                            <InputGroup label="VTI Regurgitante" unit="cm" value={measures.imVti} onChange={e => updateMeasure('imVti', e.target.value)} />
                          </div>
                        )}
                      </div>
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Válvula Tricúspide" isOpen={openSections.tric} onToggle={() => toggleSection('tric')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Vmax RT" unit="m/s" value={measures.vmaxRT} onChange={e => updateMeasure('vmaxRT', e.target.value)} />
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1 uppercase">VCI y Colapso (Estima Presión AD)</label>
                        <select value={measures.padEst} onChange={e => updateMeasure('padEst', e.target.value)} className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none bg-white">
                          <option value="3">Normal (&lt;21mm, colapso &gt;50%) &rarr; 3 mmHg</option>
                          <option value="8">Intermedia (Anormalidades mixtas) &rarr; 8 mmHg</option>
                          <option value="15">Dilatada (&gt;21mm, colapso &lt;50%) &rarr; 15 mmHg</option>
                        </select>
                      </div>
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Válvula Pulmonar" isOpen={openSections.pulm} onToggle={() => toggleSection('pulm')}>
                    <div className="grid grid-cols-2 gap-3">
                      <InputGroup label="Vmax Pulmonar" unit="m/s" value={measures.pulmVmax} onChange={e => updateMeasure('pulmVmax', e.target.value)} />
                      <InputGroup label="Tiempo de Acel. (TAP)" unit="ms" value={measures.pulmTap} onChange={e => updateMeasure('pulmTap', e.target.value)} />
                    </div>
                  </Accordion>
                </Card>

                <Card>
                  <Accordion title="Pericardio" isOpen={openSections.peri} onToggle={() => toggleSection('peri')}>
                     <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1 uppercase">Derrame Pericárdico</label>
                          <select value={measures.derramePeri} onChange={e => updateMeasure('derramePeri', e.target.value)} className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none bg-white">
                            <option value="Ninguno">Ninguno</option>
                            <option value="Leve">Leve</option>
                            <option value="Moderado">Moderado</option>
                            <option value="Severo">Severo</option>
                          </select>
                        </div>
                     </div>
                  </Accordion>
                </Card>

              </div>
            </div>
          </div>

          {/* Reporte Vista Previa */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-6">
              <Card className="h-full border-slate-200">
                <div className="p-3 bg-slate-800 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2"><FileText size={16} /><h2 className="font-semibold text-sm">Vista Previa</h2></div>
                  <button onClick={copyToClipboard} className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 py-1.5 px-3 rounded-md transition-colors">
                    {copied ? <Check size={14} className="text-green-400" /> : <Clipboard size={14} />} {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                
                <div className="p-5 bg-white min-h-[500px]">
                  {(patient.nombre || patient.rut || patient.fechaEstudio) && (
                    <div className="mb-4 pb-4 border-b border-slate-100 text-xs text-slate-600 space-y-1">
                      {patient.fechaEstudio && (
                        <p className="text-slate-500">
                          Fecha del Estudio: <span className="font-semibold text-slate-700">{formatearFecha(patient.fechaEstudio)}</span>
                        </p>
                      )}
                      {(patient.nombre || patient.rut) && (
                        <p className="font-bold text-slate-800 uppercase">
                          {patient.nombre}
                          {patient.nombre && patient.rut ? ' | ' : ''}
                          {patient.rut && `RUT: ${patient.rut}`}
                        </p>
                      )}
                      <p>{patient.edad && <>Edad: {patient.edad} años | </>}Sexo: {patient.sexo} | BSA: <span className="font-bold text-blue-600">{patient.bsa} m²</span></p>
                    </div>
                  )}
                  <div className="space-y-4">
                    {medicionesLines.length > 0 && (
                      <div className="pb-4 border-b border-slate-100">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mediciones</h3>
                        <div className="space-y-1 text-[13px] text-slate-700 leading-relaxed">
                          {medicionesLines.map((line, index) => (
                            <p key={index} className={line.startsWith(' ') ? 'pl-3 text-slate-600' : 'mt-2 font-semibold text-slate-800'}>
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Conclusiones</h3>
                      <div className="space-y-3 text-[13px] text-slate-800 leading-relaxed font-medium">
                        {conclusionesLines.map((line, index) => (
                          <p key={index} className={line.startsWith(' ') ? 'pl-3 text-slate-600' : 'mt-3'}>
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
                            }
