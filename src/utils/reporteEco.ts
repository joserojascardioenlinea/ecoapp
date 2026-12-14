/**
 * reporteEco.ts — Lógica corregida del informe ecocardiográfico
 *
 * Reemplaza el useMemo `h` de App.tsx y el texto que arma el botón "Copiar".
 *
 * Correcciones:
 *  1. El informe ahora incluye una sección MEDICIONES con todos los valores
 *     ingresados (antes solo salían las CONCLUSIONES).
 *  2. La Aurícula Izquierda se clasifica por VOLUMEN INDEXADO (ml/m², ASE/EACVI
 *     2015). El diámetro AP solo se usa si no hay volumen, y queda indicado.
 *  3. Extras: acepta coma decimal ("4,5"), elimina la línea "AVA: --"
 *     (no existía campo para AVA) y gradúa la Insuficiencia Aórtica.
 */

export interface Paciente {
  nombre: string;
  rut: string;
  fechaEstudio: string;
  edad: string;
  sexo: string; // "MASCULINO" | "FEMENINO"
  peso: string;
  talla: string;
  bsa: number;
}

export interface Valores {
  dtdvi: string; dtsvi: string; siv: string; pp: string; vfd: string; vfs: string;
  vdBasal: string; tapse: string; ondaSvd: string; vdCaf: string;
  diametroAI: string; volAI: string; areaAD: string;
  aoVmax: string; aoGradMed: string; ava?: string;
  hasIAo: boolean; iaoVc: string; iaoPht: string; iaoPisaR: string; iaoVa: string; iaoVmaxReg: string; iaoVti: string;
  hasEAo: boolean; tsviDiam: string; tsviVti: string; aoVtiStenosis: string;
  mitralE: string; mitralA: string; mitralEprimaSeptal: string; mitralEprimaLateral: string;
  hasIM: boolean; imVc: string; imPisaR: string; imVa: string; imVmaxReg: string; imVti: string;
  hasEM: boolean; emAreaPlan: string; emPht: string; emGradMed: string;
  vmaxRT: string; padEst: string; pulmVmax: string; pulmTap: string; derramePeri: string;
}

/** Convierte a número aceptando coma decimal. Devuelve NaN si vacío o <= 0. */
export const num = (v: unknown): number => {
  if (v === null || v === undefined) return NaN;
  const n = parseFloat(String(v).trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : NaN;
};
const ok = (n: number) => !Number.isNaN(n);
const f = (n: number, d = 0) => n.toFixed(d).replace(".", ",");

/* ------------------------------------------------------------------ */
/* 1) MEDICIONES: todos los valores ingresados                         */
/* ------------------------------------------------------------------ */
export function generarMediciones(p: Paciente, v: Valores): string[] {
  const out: string[] = [];
  const bsa = p.bsa > 0 ? p.bsa : NaN;

  const bloque = (titulo: string, items: [string, string, string, number?][]) => {
    const lineas = items
      .filter(([, val]) => ok(num(val)))
      .map(([lab, val, unit, idx]) =>
        `  ${lab}: ${f(num(val), String(val).includes(".") || String(val).includes(",") ? 1 : 0)} ${unit}` +
        (idx !== undefined && ok(idx) ? ` (${f(idx, 1)} ${unit}/m²)` : ""));
    if (lineas.length) out.push(`- ${titulo}:`, ...lineas);
  };

  bloque("Ventrículo Izquierdo", [
    ["DTDVI", v.dtdvi, "mm"], ["DTSVI", v.dtsvi, "mm"],
    ["SIV", v.siv, "mm"], ["PP", v.pp, "mm"],
    ["VFD", v.vfd, "ml", num(v.vfd) / bsa], ["VFS", v.vfs, "ml", num(v.vfs) / bsa],
  ]);
  bloque("Ventrículo Derecho", [
    ["Diámetro basal", v.vdBasal, "mm"], ["TAPSE", v.tapse, "mm"],
    ["Onda S' tisular", v.ondaSvd, "cm/s"], ["CAF", v.vdCaf, "%"],
  ]);
  bloque("Aurículas", [
    ["Diámetro AI (AP)", v.diametroAI, "mm"],
    ["Volumen AI", v.volAI, "ml", num(v.volAI) / bsa],
    ["Área AD", v.areaAD, "cm²"],
  ]);
  bloque("Válvula Aórtica", [
    ["Vmax", v.aoVmax, "m/s"], ["Gradiente medio", v.aoGradMed, "mmHg"],
    ["Diámetro TSVI", v.tsviDiam, "mm"], ["VTI TSVI", v.tsviVti, "cm"],
    ["VTI aórtico", v.aoVtiStenosis, "cm"],
  ]);
  bloque("Válvula Mitral", [
    ["Onda E", v.mitralE, "cm/s"], ["Onda A", v.mitralA, "cm/s"],
    ["e' septal", v.mitralEprimaSeptal, "cm/s"], ["e' lateral", v.mitralEprimaLateral, "cm/s"],
  ]);
  bloque("Válvula Tricúspide", [["Vmax RT", v.vmaxRT, "m/s"]]);
  bloque("Válvula Pulmonar", [["Vmax", v.pulmVmax, "m/s"], ["TAP", v.pulmTap, "ms"]]);
  return out;
}

/* ------------------------------------------------------------------ */
/* MOTILIDAD SEGMENTARIA (modelo de 17 segmentos AHA/ASE)              */
/* ------------------------------------------------------------------ */
export const SEGMENTOS_VI = [
  "Anterior basal", "Anteroseptal basal", "Inferoseptal basal", "Inferior basal", "Inferolateral basal", "Anterolateral basal",
  "Anterior medio", "Anteroseptal medio", "Inferoseptal medio", "Inferior medio", "Inferolateral medio", "Anterolateral medio",
  "Anterior apical", "Septal apical", "Inferior apical", "Lateral apical", "Ápex",
] as const;

/** 0 = Normal, 1 = Hipocinesia, 2 = Acinesia, 3 = Discinesia (puntaje ASE = estado + 1). */
export const ESTADOS_MOTILIDAD = ["Normal", "Hipocinesia", "Acinesia", "Discinesia"] as const;

export interface Motilidad {
  evaluada: boolean;   // si se incluye en el informe
  segmentos: number[]; // 17 valores, 0..3
}

export const motilidadInicial = (): Motilidad => ({ evaluada: false, segmentos: Array(17).fill(0) });

/** Índice de motilidad parietal (IMP / WMSI) = suma de puntajes / 17. */
export const indiceMotilidad = (seg: number[]): number =>
  seg.reduce((a, x) => a + x + 1, 0) / seg.length;

const unirLista = (xs: string[]) =>
  xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;

export function generarMotilidad(m?: Motilidad): string[] {
  if (!m || !m.evaluada) return [];
  const imp = indiceMotilidad(m.segmentos);
  const partes: string[] = [];
  for (let estado = 1; estado <= 3; estado++) {
    const nombres = SEGMENTOS_VI.filter((_, i) => m.segmentos[i] === estado).map((n) => n.toLowerCase());
    if (nombres.length)
      partes.push(`${ESTADOS_MOTILIDAD[estado]} ${nombres.length === 1 ? "del segmento" : "de los segmentos"} ${unirLista(nombres)}.`);
  }
  return partes.length
    ? [`- Motilidad segmentaria: ${partes.join(" ")} Índice de motilidad parietal: ${f(imp, 2)}.`]
    : [`- Motilidad segmentaria: Sin alteraciones de la motilidad segmentaria (índice de motilidad parietal: ${f(imp, 2)}).`];
}

/* ------------------------------------------------------------------ */
/* 2) CONCLUSIONES                                                    */
/* ------------------------------------------------------------------ */
export function generarConclusiones(p: Paciente, v: Valores, m?: Motilidad): string[] {
  const e: string[] = [];
  const bsa = p.bsa;
  const hombre = p.sexo === "MASCULINO";

  // ---- Ventrículo izquierdo
  const dd = num(v.dtdvi), ds = num(v.dtsvi), siv = num(v.siv), pp = num(v.pp);
  const vfd = num(v.vfd), vfs = num(v.vfs);
  let vi = "- Ventrículo Izquierdo: ", hayVI = false;
  if (ok(dd)) { hayVI = true; vi += `Diámetros cavitarios ${dd > (hombre ? 58 : 52) ? "dilatados" : "normales"}. `; }
  if (ok(dd) && ok(ds)) vi += `Fracción de acortamiento: ${f((dd - ds) / dd * 100)}%. `;
  if (ok(vfd) && ok(vfs)) {
    hayVI = true;
    const fe = (vfd - vfs) / vfd * 100;
    vi += fe >= (hombre ? 52 : 54)
      ? `Función sistólica global conservada (FEVI Simpson: ${f(fe)}%). `
      : `Disfunción sistólica global (FEVI Simpson: ${f(fe)}%). `;
  }
  if (hayVI) e.push(vi.trim());

  if (ok(dd) && ok(siv) && ok(pp) && bsa > 0) {
    const [d, s, w] = [dd / 10, siv / 10, pp / 10];
    const masa = 0.8 * 1.04 * ((s + d + w) ** 3 - d ** 3) + 0.6;
    const mi = masa / bsa, rwt = 2 * pp / dd, lim = hombre ? 115 : 95;
    let g = "Geometría ventricular normal.";
    if (mi <= lim && rwt > 0.42) g = "Remodelado concéntrico.";
    if (mi > lim && rwt > 0.42) g = "Hipertrofia concéntrica.";
    if (mi > lim && rwt <= 0.42) g = "Hipertrofia excéntrica.";
    e.push(`  ${g} (Masa indexada: ${f(mi, 1)} g/m², RWT: ${f(rwt, 2)}).`);
  }

  e.push(...generarMotilidad(m));

  // ---- Ventrículo derecho
  const tapse = num(v.tapse), vdB = num(v.vdBasal), sVd = num(v.ondaSvd), caf = num(v.vdCaf);
  if ([tapse, vdB, sVd, caf].some(ok)) {
    let t = "- Ventrículo Derecho: ";
    if (ok(vdB)) t += `Diámetro basal ${vdB > 41 ? "dilatado" : "normal"} (${f(vdB)} mm). `;
    if (ok(caf)) t += `CAF: ${f(caf)}% ${caf < 35 ? "(Disfunción)" : "(Normal)"}. `;
    if (ok(tapse)) t += `TAPSE: ${f(tapse)} mm ${tapse < 17 ? "(Disfunción sistólica longitudinal)" : "(Función longitudinal conservada)"}. `;
    if (ok(sVd)) t += `Onda S' tisular: ${f(sVd, 1)} cm/s ${sVd < 9.5 ? "(Disminuida)" : "(Normal)"}.`;
    e.push(t.trim());
  }

  // ---- Aurícula izquierda (CORREGIDO: prioriza volumen indexado)
  const volAI = num(v.volAI), dAI = num(v.diametroAI);
  if (ok(volAI) && bsa > 0) {
    const lavi = volAI / bsa;
    const grado = lavi <= 34 ? "Tamaño normal"
      : lavi <= 41 ? "Dilatación leve"
      : lavi <= 48 ? "Dilatación moderada" : "Dilatación severa";
    e.push(`- Aurícula Izquierda: ${grado} (Volumen indexado: ${f(lavi, 1)} ml/m²).`);
  } else if (ok(volAI)) {
    e.push(`- Aurícula Izquierda: Volumen ${f(volAI)} ml (no indexado: ingrese peso y talla para clasificar).`);
  } else if (ok(dAI)) {
    const lim = hombre ? 40 : 38;
    e.push(`- Aurícula Izquierda: ${dAI > lim ? "Dilatada" : "Tamaño normal"} según diámetro AP (${f(dAI)} mm); se recomienda volumen indexado.`);
  }

  // ---- Aurícula derecha
  const ad = num(v.areaAD);
  if (ok(ad)) e.push(`- Aurícula Derecha: ${ad > 18 ? "Dilatada" : "Normal"} (Área: ${f(ad, 1)} cm²).`);

  // ---- Válvula aórtica
  const aoV = num(v.aoVmax), aoG = num(v.aoGradMed);
  if (ok(aoV) || ok(aoG) || v.hasIAo || v.hasEAo) {
    e.push("- Válvula Aórtica:");
    const partes: string[] = [];
    if (ok(aoV)) partes.push(`Vmax: ${f(aoV, 1)} m/s`);
    if (ok(aoG)) partes.push(`Gradiente medio: ${f(aoG)} mmHg`);
    if (partes.length) e.push(`  ${partes.join(" | ")}.`);

    if (v.hasEAo) {
      let t = "  Estenosis Aórtica Cuantificada: ";
      const tsvi = num(v.tsviDiam), vtiT = num(v.tsviVti), vtiAo = num(v.aoVtiStenosis);
      if (ok(tsvi)) {
        const area = 0.785 * (tsvi / 10) ** 2;
        t += `Área TSVI: ${f(area, 2)} cm². `;
        if (ok(vtiT) && ok(vtiAo)) {
          const ava = area * vtiT / vtiAo;
          t += `AVA (Ec. Continuidad): ${f(ava, 2)} cm² ${ava <= 1 ? "(Severa)" : ava <= 1.5 ? "(Moderada)" : "(Leve)"}. `;
        }
      }
      e.push(t.trim());
    }
    if (v.hasIAo) {
      let t = "  Insuficiencia Aórtica Cuantificada: ";
      const vc = num(v.iaoVc), pht = num(v.iaoPht);
      if (ok(vc)) t += `VC: ${f(vc, 1)} mm. `;
      if (ok(pht)) t += `PHT: ${f(pht)} ms. `;
      const r = num(v.iaoPisaR), va = num(v.iaoVa), vmax = num(v.iaoVmaxReg), vti = num(v.iaoVti);
      if (ok(r) && ok(va) && ok(vmax)) {
        const ore = 2 * Math.PI * r ** 2 * va / vmax;
        t += `ORE (PISA): ${f(ore, 2)} cm² ${ore >= 0.3 ? "(Severa)" : ore >= 0.1 ? "(Moderada)" : "(Leve)"}. `;
        if (ok(vti)) t += `Vol. Regurgitante: ${f(ore * vti)} ml. `;
      }
      e.push(t.trim());
    }
  }

  // ---- Válvula mitral
  const E = num(v.mitralE), A = num(v.mitralA), es = num(v.mitralEprimaSeptal), el = num(v.mitralEprimaLateral);
  if (ok(E) || ok(A) || v.hasIM || v.hasEM) {
    e.push("- Válvula Mitral:");
    let o = "";
    if (ok(E) && ok(A)) o += `Relación E/A = ${f(E / A, 1)}. `;
    if (ok(E) && ok(es) && ok(el)) {
      const r = E / ((es + el) / 2);
      o += `Relación E/e' promedio = ${f(r, 1)}${r > 14 ? " (Sugiere presiones de llenado del VI elevadas)" : ""}.`;
    } else if (ok(E) && ok(es)) {
      const r = E / es;
      o += `Relación E/e' septal = ${f(r, 1)}${r > 15 ? " (Sugiere presiones de llenado elevadas)" : ""}.`;
    } else if (ok(E) && ok(el)) {
      const r = E / el;
      o += `Relación E/e' lateral = ${f(r, 1)}${r > 13 ? " (Sugiere presiones de llenado elevadas)" : ""}.`;
    }
    if (o) e.push(`  ${o.trim()}`);

    if (v.hasEM) {
      let t = "  Estenosis Mitral Cuantificada: ";
      const gm = num(v.emGradMed), ap = num(v.emAreaPlan), pht = num(v.emPht);
      if (ok(gm)) t += `Gradiente medio: ${f(gm, 1)} mmHg. `;
      if (ok(ap)) t += `Área (Planimetría): ${f(ap, 2)} cm². `;
      if (ok(pht)) {
        const a = 220 / pht;
        t += `Área (PHT): ${f(a, 2)} cm² ${a <= 1.5 ? "(Severa/Significativa)" : "(Leve)"}. `;
      }
      e.push(t.trim());
    }
    if (v.hasIM) {
      let t = "  Insuficiencia Mitral Cuantificada: ";
      const vc = num(v.imVc);
      if (ok(vc)) t += `VC: ${f(vc, 1)} mm. `;
      const r = num(v.imPisaR), va = num(v.imVa), vmax = num(v.imVmaxReg), vti = num(v.imVti);
      if (ok(r) && ok(va) && ok(vmax)) {
        const ore = 2 * Math.PI * r ** 2 * va / vmax;
        t += `ORE (PISA): ${f(ore, 2)} cm² ${ore >= 0.4 ? "(Severa)" : ore >= 0.2 ? "(Moderada)" : "(Leve)"}. `;
        if (ok(vti)) t += `Vol. Regurgitante: ${f(ore * vti)} ml. `;
      }
      e.push(t.trim());
    }
  }

  // ---- Tricúspide / PSAP
  const vrt = num(v.vmaxRT), pad = num(v.padEst);
  if (ok(vrt) || v.padEst !== "3") {
    let t = "- Válvula Tricúspide: ";
    let grad = 0;
    if (ok(vrt)) { grad = 4 * vrt ** 2; t += `Vmax RT ${f(vrt, 1)} m/s (Gradiente sistólico VD-AD: ${f(grad)} mmHg). `; }
    if (ok(pad)) t += `La evaluación de VCI estima una presión AD de ${f(pad)} mmHg. `;
    if (ok(vrt) && ok(pad)) t += `PSAP estimada: ${f(grad + pad)} mmHg.`;
    e.push(t.trim());
  }

  // ---- Pulmonar
  const pv = num(v.pulmVmax), tap = num(v.pulmTap);
  if (ok(pv) || ok(tap)) {
    let t = "- Válvula Pulmonar: ";
    if (ok(pv)) t += `Vmax ${f(pv, 1)} m/s (Gradiente sistólico máximo: ${f(4 * pv ** 2)} mmHg). `;
    if (ok(tap)) t += `Tiempo de aceleración (TAP): ${f(tap)} ms${tap < 100 ? " (Acortado, sugiere HTP)" : ""}.`;
    e.push(t.trim());
  }

  // ---- Pericardio
  const hayDatos = e.length > 0;
  e.push(v.derramePeri === "Ninguno"
    ? "- Pericardio: Sin derrame pericárdico significativo."
    : `- Pericardio: Derrame pericárdico de cuantía ${v.derramePeri.toLowerCase()}.`);

  if (!hayDatos && v.derramePeri === "Ninguno")
    return ["Ingrese datos para generar automáticamente las conclusiones del reporte."];
  return e;
}

/** Convierte fecha ISO (YYYY-MM-DD) a DD/MM/YYYY. */
export const formatearFecha = (fecha: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha.trim());
  return m ? `${m[3]}/${m[2]}/${m[1]}` : fecha;
};

/* ------------------------------------------------------------------ */
/* 3) TEXTO COMPLETO (botón "Copiar")                                  */
/* ------------------------------------------------------------------ */
export function generarInformeTexto(centro: string, p: Paciente, v: Valores, m?: Motilidad): string {
  const cab = [centro.toUpperCase(), "REPORTE ECOCARDIOGRÁFICO", ""];
  if (p.nombre || p.rut || p.fechaEstudio) {
    if (p.fechaEstudio) cab.push(`Fecha del Estudio: ${formatearFecha(p.fechaEstudio)}`);
    const ident: string[] = [];
    if (p.nombre) ident.push(`Paciente: ${p.nombre}`);
    if (p.rut) ident.push(`RUT: ${p.rut}`);
    if (ident.length) cab.push(ident.join(" | "));
    cab.push(`${p.edad ? `Edad: ${p.edad} años | ` : ""}Sexo: ${p.sexo}`);
    if (p.peso && p.talla) cab.push(`Peso: ${p.peso} kg | Talla: ${p.talla} cm | SC: ${p.bsa} m²`);
    cab.push("");
  }
  const med = generarMediciones(p, v);
  const con = generarConclusiones(p, v, m);
  return [
    ...cab,
    ...(med.length ? ["MEDICIONES", ...med, ""] : []),
    "CONCLUSIONES",
    ...con,
  ].join("\n");
    }
