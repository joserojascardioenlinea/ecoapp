import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { DIAS_EN_CURSO, DIAS_TERMINADO } from '../config/accesos';
import type { Motilidad, Paciente, Valores } from './reporteEco';

export type EstadoEstudio = 'en_curso' | 'terminado';

export interface DatosEstudio {
  centro: string;
  patient: Paciente;
  measures: Valores;
  motilidad: Motilidad;
}

export interface ResumenEstudio {
  id: string;
  estado: EstadoEstudio;
  nombre: string;
  rut: string;
  fechaEstudio: string;
  centro: string;
  actualizado: Date | null;
  expira: Date | null;
}

const COLECCION = 'estudios';
const DIA_MS = 24 * 60 * 60 * 1000;
const expiraEn = (dias: number) => Timestamp.fromMillis(Date.now() + dias * DIA_MS);

export const nuevoIdEstudio = () => doc(collection(db, COLECCION)).id;

/** Crea o actualiza el estudio (guardado automático). */
export async function guardarEstudio(id: string, uid: string, email: string, datos: DatosEstudio, estado: EstadoEstudio) {
  await setDoc(doc(db, COLECCION, id), {
    owner: uid,
    ownerEmail: email,
    estado,
    ...datos,
    actualizado: serverTimestamp(),
    // Campo para la política TTL de Firestore y para la limpieza desde la app.
    expiraEn: expiraEn(estado === 'terminado' ? DIAS_TERMINADO : DIAS_EN_CURSO),
  });
}

export async function abrirEstudio(id: string): Promise<{ datos: DatosEstudio; estado: EstadoEstudio } | null> {
  const snap = await getDoc(doc(db, COLECCION, id));
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    estado: d.estado as EstadoEstudio,
    datos: { centro: d.centro, patient: d.patient, measures: d.measures, motilidad: d.motilidad },
  };
}

export const eliminarEstudio = (id: string) => deleteDoc(doc(db, COLECCION, id));

/** Lista los estudios del usuario y borra los vencidos. */
export async function listarEstudios(uid: string): Promise<ResumenEstudio[]> {
  const snap = await getDocs(query(collection(db, COLECCION), where('owner', '==', uid)));
  const ahora = Date.now();
  const lista: ResumenEstudio[] = [];
  const vencidos: Promise<void>[] = [];
  snap.forEach((s) => {
    const d = s.data();
    const expira = d.expiraEn instanceof Timestamp ? d.expiraEn.toDate() : null;
    if (expira && expira.getTime() < ahora) {
      vencidos.push(deleteDoc(s.ref));
      return;
    }
    lista.push({
      id: s.id,
      estado: d.estado,
      nombre: d.patient?.nombre ?? '',
      rut: d.patient?.rut ?? '',
      fechaEstudio: d.patient?.fechaEstudio ?? '',
      centro: d.centro ?? '',
      actualizado: d.actualizado instanceof Timestamp ? d.actualizado.toDate() : null,
      expira,
    });
  });
  await Promise.allSettled(vencidos);
  return lista.sort((a, b) => (b.actualizado?.getTime() ?? 0) - (a.actualizado?.getTime() ?? 0));
}
