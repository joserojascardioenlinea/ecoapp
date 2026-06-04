import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, User, Activity, Clipboard, FileText, Check, Building2 } from 'lucide-react';

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Accordion = ({ title, isOpen, onToggle, children }) => (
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

const InputGroup = ({ label, unit, value, onChange, type = "number", placeholder = "" }) => (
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
  const [centro, setCentro] = useState('HHHA');

  const [patient, setPatient] = useState({
    nombre: '', edad: '', sexo: 'MASCULINO', peso: '', talla: '', bsa: 0
  });

  const [measures, setMeasures] = useState({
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

  const [openSections, setOpenSections] = useState({
    vi: true, vd: false, ai: false, ad: false,
    ao: true, mitral: false, tric: false, pulm: false, peri: false
  });

  const [copied, setCopied] = useState(false);

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updatePatient = (field, value) => {
    setPatient(prev => {
      const updated = { ...prev, [field]: value };
      if (updated.peso && updated.talla) {
        updated.bsa = Math.sqrt((parseFloat(updated.peso) * parseFloat(updated.talla)) / 3600).toFixed(2);
      } else {
        updated.bsa = 0;
      }
      return updated;
    });
  };

  const updateMeasure = (field, value) => {
    setMeasures(prev => ({ ...prev, [field]: value }));
  };

  const configCentro = {
    HHHA: { nombre: 'Hospital Dr. Hernán Henríquez Aravena', logo: '/HHHA logo.jpg' },
    REDSALUD: { nombre: 'Clínica Mayor - Redsalud', logo: '/logo redsalud.png' }
  };

  const reportLines = useMemo(() => {
    let lines = [];
    const bsa = parseFloat(patient.bsa);
    const isMale = patient.sexo === 'MASCULINO';

    // === 1. VENTRÍCULO IZQUIERDO ===
    const dtdvi = parseFloat(measures.dtdvi);
    const dtsvi = parseFloat(measures.dtsvi);
    const siv = parseFloat(measures.siv);
    const pp = parseFloat(measures.pp);
    const vfd = parseFloat(measures.vfd);
    const vfs = parseFloat(measures.vfs);

    let viReport = "- Ventrículo Izquierdo: ";
    let hasViData = false;

    if (dtdvi) {
      hasViData = true;
      viReport += `Diámetros cavitarios ${dtdvi > (isMale ? 58 : 52) ? 'dilatados' : 'normales'}. `;
    }
    
    if (dtdvi && dtsvi) {
      const fa = ((dtdvi - dtsvi) / dtdvi) * 100;
      viReport += `Fracción de acortamiento: ${fa.toFixed(0)}%. `;
    }
    if (vfd && vfs) {
      hasViData = true;
      const fevi = ((vfd - vfs) / vfd) * 100;
      const feviNorm = isMale ? 52 : 54;
      if (fevi >= feviNorm) viReport += `Función sistólica global conservada (FEVI Simpson: ${fevi.toFixed(0)}%). `;
      else viReport += `Disfunción sistólica global (FEVI Simpson: ${fevi.toFixed(0)}%). `;
    }

    if (hasViData) lines.push(viReport);

    if (dtdvi && siv && pp) {
      const dtdvi_cm = dtdvi / 10; const siv_cm = siv / 10; const pp_cm = pp / 10;
      const mass = 0.8 * 1.04 * (Math.pow(siv_cm + dtdvi_cm + pp_cm, 3) - Math.pow(dtdvi_cm, 3)) + 0.6;
      const rwt = (2 * pp) / dtdvi;
      
      if (bsa > 0) {
        const massIndex = mass / bsa;
        const limitMass = isMale ? 115 : 95;
        let geometria = "Geometría ventricular normal.";
        if (massIndex <= limitMass && rwt > 0.42) geometria = "Remodelado concéntrico.";
        if (massIndex > limitMass && rwt > 0.42) geometria = "Hipertrofia concéntrica.";
        if (massIndex > limitMass && rwt <= 0.42) geometria = "Hipertrofia excéntrica.";
        
        lines.push(`  ${geometria} (Masa indexada: ${massIndex.toFixed(1)} g/m², RWT: ${rwt.toFixed(2)}).`);
      }
    }

    // === 2. VD ===
    const tapse = parseFloat(measures.tapse);
    const vdBasal = parseFloat(measures.vdBasal);
    const ondaSvd = parseFloat(measures.ondaSvd);
    const vdCaf = parseFloat(measures.vdCaf);
    
    if (tapse || vdBasal || ondaSvd || vdCaf) {
      let vdRep = "- Ventrículo Derecho: ";
      if (vdBasal) vdRep += `Diámetro basal ${vdBasal > 41 ? 'dilatado' : 'normal'} (${vdBasal} mm). `;
      if (vdCaf) vdRep += `CAF: ${vdCaf}% ${vdCaf < 35 ? '(Disfunción)' : '(Normal)'}. `;
      if (tapse) vdRep += `TAPSE: ${tapse} mm ${tapse < 17 ? '(Disfunción sistólica longitudinal)' : '(Función longitudinal conservada)'}. `;
      if (ondaSvd) vdRep += `Onda S' tisular: ${ondaSvd} cm/s.`;
      lines.push(vdRep);
    }

    // === 3. AI, 4. AD ===
    const diametroAI = parseFloat(measures.diametroAI);
    if (diametroAI) {
      const limiteAI = isMale ? 40 : 38;
      lines.push(`- Aurícula Izquierda: ${diametroAI > limiteAI ? 'Dilatada' : 'Tamaño normal'} (Diámetro AP: ${diametroAI} mm).`);
    }

    const areaAD = parseFloat(measures.areaAD);
    if (areaAD) lines.push(`- Aurícula Derecha: ${areaAD > 18 ? 'Dilatada' : 'Normal'} (Área: ${areaAD} cm²).`);

    // === 5. VÁLVULA AÓRTICA ===
    if (measures.aoVmax || measures.hasIAo || measures.hasEAo) {
      lines.push(`- Válvula Aórtica:`);
      if (measures.aoVmax) lines.push(`  Vmax: ${measures.aoVmax} m/s | Gradiente Medio: ${measures.aoGradMed || '--'} mmHg | AVA: ${measures.ava || '--'} cm².`);
      
      // Estenosis Aórtica
      if (measures.hasEAo) {
        let eaLines = "  Estenosis Aórtica Cuantificada: ";
        const tDiam = parseFloat(measures.tsviDiam);
        const tVti = parseFloat(measures.tsviVti);
        const aVti = parseFloat(measures.aoVtiStenosis);

        if (tDiam) {
          const tsviArea = 0.785 * Math.pow(tDiam / 10, 2);
          eaLines += `Área TSVI: ${tsviArea.toFixed(2)} cm². `;
          if (tVti && aVti) {
            const avaCont = (tsviArea * tVti) / aVti;
            eaLines += `AVA (Eq. Continuidad): ${avaCont.toFixed(2)} cm² `;
            if (avaCont <= 1.0) eaLines += "(Severa). ";
            else if (avaCont <= 1.5) eaLines += "(Moderada). ";
            else eaLines += "(Leve). ";
          }
        }
        lines.push(eaLines);
      }

      // Insuficiencia Aórtica
      if (measures.hasIAo) {
        let iaLines = "  Insuficiencia Aórtica Cuantificada: ";
        if (measures.iaoVc) iaLines += `VC: ${measures.iaoVc} mm. `;
        if (measures.iaoPht) iaLines += `PHT: ${measures.iaoPht} ms. `;
        
        const r = parseFloat(measures.iaoPisaR);
        const va = parseFloat(measures.iaoVa);
        const vmax = parseFloat(measures.iaoVmaxReg);
        const vti = parseFloat(measures.iaoVti);

        if (r && va && vmax) {
          const eroa = (2 * Math.PI * Math.pow(r, 2) * va) / vmax;
          iaLines += `ORE (PISA): ${eroa.toFixed(2)} cm². `;
          if (vti) {
            const volReg = eroa * vti;
            iaLines += `Vol. Regurgitante: ${volReg.toFixed(0)} ml. `;
          }
        }
        lines.push(iaLines);
      }
    }

    // === 6. VÁLVULA MITRAL ===
    if (measures.mitralE || measures.mitralA || measures.hasIM || measures.hasEM) {
      lines.push(`- Válvula Mitral:`);
      const e = parseFloat(measures.mitralE);
      const a = parseFloat(measures.mitralA);
      const eSeptal = parseFloat(measures.mitralEprimaSeptal);
      const eLateral = parseFloat(measures.mitralEprimaLateral);
      
      let diastoleRep = "";
      if (e && a) {
        const ea = e / a;
        diastoleRep += `  Relación E/A = ${ea.toFixed(1)}. `;
      }

      if (e && eSeptal && eLateral) {
        const ePrimaPromedio = (eSeptal + eLateral) / 2;
        const ee = e / ePrimaPromedio;
        diastoleRep += `Relación E/e' promedio = ${ee.toFixed(1)} ${ee > 14 ? '(Sugiere presiones de llenado del VI elevadas)' : ''}.`;
      } else if (e && eSeptal) {
        const eeSeptal = e / eSeptal;
        diastoleRep += `Relación E/e' septal = ${eeSeptal.toFixed(1)}.`;
      } else if (e && eLateral) {
         const eeLateral = e / eLateral;
         diastoleRep += `Relación E/e' lateral = ${eeLateral.toFixed(1)}.`;
      }

      if (diastoleRep) lines.push(diastoleRep);

      // Estenosis Mitral
      if (measures.hasEM) {
        let emLines = "  Estenosis Mitral Cuantificada: ";
        if (measures.emGradMed) emLines += `Gradiente Medio: ${measures.emGradMed} mmHg. `;
        if (measures.emAreaPlan) emLines += `Área (Planimetría): ${measures.emAreaPlan} cm². `;
        
        const pht = parseFloat(measures.emPht);
        if (pht) {
            const mva = 220 / pht;
            emLines += `Área (PHT): ${mva.toFixed(2)} cm² `;
            if (mva <= 1.5) emLines += "(Severa/Significativa). ";
            else emLines += "(Leve). ";
        }
        lines.push(emLines);
      }

      // Insuficiencia Mitral
      if (measures.hasIM) {
        let imLines = "  Insuficiencia Mitral Cuantificada: ";
        if (measures.imVc) imLines += `VC: ${measures.imVc} mm. `;
        
        const r = parseFloat(measures.imPisaR);
        const va = parseFloat(measures.imVa);
        const vmax = parseFloat(measures.imVmaxReg);
        const vti = parseFloat(measures.imVti);

        if (r && va && vmax) {
          const eroa = (2 * Math.PI * Math.pow(r, 2) * va) / vmax;
          imLines += `ORE (PISA): ${eroa.toFixed(2)} cm² `;
          if (eroa >= 0.40) imLines += "(Severa). ";
          else if (eroa >= 0.20) imLines += "(Moderada). ";
          else imLines += "(Leve). ";

          if (vti) {
            const volReg = eroa * vti;
            imLines += `Vol. Regurgitante: ${volReg.toFixed(0)} ml. `;
          }
        }
        lines.push(imLines);
      }
    }

    // === 7. TRICÚSPIDE ===
    const vmaxRT = parseFloat(measures.vmaxRT);
    const padEst = parseFloat(measures.padEst);
    if (vmaxRT || measures.padEst !== '3') {
      let tricRep = `- Válvula Tricúspide: `;
      let gradiente = 0;
      if (vmaxRT) {
        gradiente = 4 * Math.pow(vmaxRT, 2);
        tricRep += `Vmax RT ${vmaxRT} m/s (Gradiente Sistólico VD-AD: ${gradiente.toFixed(0)} mmHg). `;
      }
      tricRep += `La evaluación de VCI estima una Presión AD de ${padEst} mmHg. `;
      if (vmaxRT) {
        const psap = gradiente + padEst;
        tricRep += `PSAP estimada: ${psap.toFixed(0)} mmHg.`;
      }
      lines.push(tricRep);
    }

    // === 8. PULMONAR ===
    const pulmVmax = parseFloat(measures.pulmVmax);
    const pulmTap = parseFloat(measures.pulmTap);
    if (pulmVmax || pulmTap) {
      let pulmRep = `- Válvula Pulmonar: `;
      if (pulmVmax) {
        const gradientePulm = 4 * Math.pow(pulmVmax, 2);
        pulmRep += `Vmax ${pulmVmax} m/s (Gradiente Sistólico Máximo: ${gradientePulm.toFixed(0)} mmHg). `;
      }
      if (pulmTap) {
        pulmRep += `Tiempo de aceleración (TAP): ${pulmTap} ms ${pulmTap < 100 ? '(Acortado, sugiere HTP)' : ''}.`;
      }
      lines.push(pulmRep);
    }

    // === 9. PERICARDIO ===
    if (measures.derramePeri !== 'Ninguno') {
      lines.push(`- Pericardio: Derrame pericárdico de cuantía ${measures.derramePeri.toLowerCase()}.`);
    } else {
      lines.push(`- Pericardio: Sin derrame pericárdico significativo.`);
    }

    if (lines.length === 1) lines = ["Ingrese datos para generar automáticamente las conclusiones del reporte."];
    return lines;
  }, [patient, measures]);

  const copyToClipboard = () => {
    const text = `${configCentro[centro].nombre.toUpperCase()}\nREPORTE ECOCARDIOGRÁFICO\n\n${patient.nombre ? `Paciente: ${patient.nombre}\nEdad: ${patient.edad} | Sexo: ${patient.sexo}\nBSA: ${patient.bsa} m2\n\n` : ''}${reportLines.join('\n')}`;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {}
    document.body.removeChild(textArea);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center p-2 shrink-0 overflow-hidden">
              <img src={configCentro[centro].logo} alt={`Logo`} className="max-h-full max-w-full object-contain" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
              <Building2 size={32} className="text-slate-300 hidden" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight">{configCentro[centro].nombre}</h1>
              <p className="text-sm text-slate-500 font-medium tracking-wide uppercase mt-1">Ecocardiografía Avanzada</p>
            </div>
          </div>
          <select value={centro} onChange={(e) => setCentro(e.target.value)} className="w-full md:w-auto p-2.5 border-2 border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-blue-500">
            <option value="HHHA">Hospital Dr. Hernán Henríquez Aravena</option>
            <option value="REDSALUD">Clínica Mayor - Redsalud</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            
            {/* Paciente */}
            <Card>
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2"><User size={16} className="text-blue-500" /><h2 className="font-semibold text-sm">Ficha del Paciente</h2></div>
              <div className="p-4 grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="col-span-2 md:col-span-2"><InputGroup label="Nombre" type="text" value={patient.nombre} onChange={e => updatePatient('nombre', e.target.value)} /></div>
                <div><label className="block text-[11px] font-semibold text-slate-500 mb-1 uppercase">Sexo</label><select value={patient.sexo} onChange={e => updatePatient('sexo', e.target.value)} className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none bg-white"><option value="MASCULINO">Masc</option><option value="FEMENINO">Fem</option></select></div>
                <InputGroup label="Peso" unit="kg" value={patient.peso} onChange={e => updatePatient('peso', e.target.value)} />
                <InputGroup label="Talla" unit="cm" value={patient.talla} onChange={e => updatePatient('talla', e.target.value)} />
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
                  {patient.nombre && (
                    <div className="mb-4 pb-4 border-b border-slate-100 text-xs text-slate-600">
                      <p className="font-bold text-slate-800 uppercase mb-1">{patient.nombre}</p>
                      <p>Edad: {patient.edad} | Sexo: {patient.sexo} | BSA: <span className="font-bold text-blue-600">{patient.bsa} m²</span></p>
                    </div>
                  )}
                  <div className="space-y-3 text-[13px] text-slate-800 leading-relaxed font-medium">
                    {reportLines.map((line, index) => (
                      <p key={index} className={line.startsWith(' ') ? 'pl-3 text-slate-600' : 'mt-4'}>{line}</p>
                    ))}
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