/**
 * Valores de referencia ecocardiográficos (adultos) — v2.0, 8-dic-2026.
 * Generado desde la planilla "Ecocardiografia_Valores_Referencia_v2.xlsx".
 * sexo: "H" = hombre, "M" = mujer, "A" = ambos sexos.
 */

export type SexoRef = 'H' | 'M' | 'A';

export interface FilaReferencia {
  parametro: string;
  sexo: SexoRef;
  unidad: string;
  normal: string;
  leve: string;
  moderado: string;
  severo: string;
  fuente: string;
  nota: string;
}

export interface SeccionReferencia {
  titulo: string;
  filas: FilaReferencia[];
}

export interface Referencia {
  id: string;
  referencia: string;
  uso: string;
}

export const VERSION_REFERENCIAS = 'v2.0 · 8-dic-2026';

export const SECCIONES_REFERENCIA: SeccionReferencia[] = [
  {
    "titulo": "1. VENTRÍCULO IZQUIERDO",
    "filas": [
      {
        "parametro": "DTDVI (diámetro telediastólico)",
        "sexo": "H",
        "unidad": "mm",
        "normal": "42,0–58,4",
        "leve": "58,5–63,0",
        "moderado": "63,1–68,0",
        "severo": ">68,0",
        "fuente": "[1]",
        "nota": "Modo M / 2D en PLAX."
      },
      {
        "parametro": "DTDVI (diámetro telediastólico)",
        "sexo": "M",
        "unidad": "mm",
        "normal": "37,8–52,2",
        "leve": "52,3–56,2",
        "moderado": "56,3–61,1",
        "severo": ">61,1",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "DTSVI (diámetro telesistólico)",
        "sexo": "H",
        "unidad": "mm",
        "normal": "25,0–39,8",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[1]",
        "nota": "Solo rango normal en la guía."
      },
      {
        "parametro": "DTSVI (diámetro telesistólico)",
        "sexo": "M",
        "unidad": "mm",
        "normal": "21,6–34,8",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "SIV y PP (grosor parietal)",
        "sexo": "H",
        "unidad": "mm",
        "normal": "6–10",
        "leve": "11–13",
        "moderado": "14–16",
        "severo": "≥17",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "SIV y PP (grosor parietal)",
        "sexo": "M",
        "unidad": "mm",
        "normal": "6–9",
        "leve": "10–12",
        "moderado": "13–15",
        "severo": "≥16",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Volumen telediastólico indexado (VFD/SC)",
        "sexo": "H",
        "unidad": "ml/m²",
        "normal": "34–74",
        "leve": "75–89",
        "moderado": "90–100",
        "severo": ">100",
        "fuente": "[1]",
        "nota": "Simpson biplano."
      },
      {
        "parametro": "Volumen telediastólico indexado (VFD/SC)",
        "sexo": "M",
        "unidad": "ml/m²",
        "normal": "29–61",
        "leve": "62–70",
        "moderado": "71–80",
        "severo": ">80",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Volumen telesistólico indexado (VFS/SC)",
        "sexo": "H",
        "unidad": "ml/m²",
        "normal": "11–31",
        "leve": "32–38",
        "moderado": "39–45",
        "severo": ">45",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Volumen telesistólico indexado (VFS/SC)",
        "sexo": "M",
        "unidad": "ml/m²",
        "normal": "8–24",
        "leve": "25–32",
        "moderado": "33–40",
        "severo": ">40",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "FEVI (Simpson biplano)",
        "sexo": "H",
        "unidad": "%",
        "normal": "52–72",
        "leve": "41–51",
        "moderado": "30–40",
        "severo": "<30",
        "fuente": "[1]",
        "nota": "Grados = disfunción leve / moderada / severa."
      },
      {
        "parametro": "FEVI (Simpson biplano)",
        "sexo": "M",
        "unidad": "%",
        "normal": "54–74",
        "leve": "41–53",
        "moderado": "30–40",
        "severo": "<30",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Masa VI indexada (fórmula lineal, Devereux)",
        "sexo": "H",
        "unidad": "g/m²",
        "normal": "49–115",
        "leve": "116–131",
        "moderado": "132–148",
        "severo": ">148",
        "fuente": "[1]",
        "nota": "Es la fórmula que usa la app."
      },
      {
        "parametro": "Masa VI indexada (fórmula lineal, Devereux)",
        "sexo": "M",
        "unidad": "g/m²",
        "normal": "43–95",
        "leve": "96–108",
        "moderado": "109–121",
        "severo": ">121",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Masa VI indexada (método 2D)",
        "sexo": "H",
        "unidad": "g/m²",
        "normal": "50–102",
        "leve": "103–116",
        "moderado": "117–130",
        "severo": ">130",
        "fuente": "[1]",
        "nota": "Área-longitud / elipsoide truncado."
      },
      {
        "parametro": "Masa VI indexada (método 2D)",
        "sexo": "M",
        "unidad": "g/m²",
        "normal": "44–88",
        "leve": "89–100",
        "moderado": "101–112",
        "severo": ">112",
        "fuente": "[1]",
        "nota": ""
      },
      {
        "parametro": "Grosor parietal relativo (RWT = 2×PP/DTDVI)",
        "sexo": "A",
        "unidad": "—",
        "normal": "≤0,42",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[1]",
        "nota": "Geometría: masa normal + RWT >0,42 = remodelado concéntrico; masa ↑ + RWT >0,42 = HVI concéntrica; masa ↑ + RWT ≤0,42 = HVI excéntrica."
      }
    ]
  },
  {
    "titulo": "2. AURÍCULA IZQUIERDA",
    "filas": [
      {
        "parametro": "Volumen AI indexado (biplano)",
        "sexo": "A",
        "unidad": "ml/m²",
        "normal": "≤34",
        "leve": "35–41",
        "moderado": "42–48",
        "severo": ">48",
        "fuente": "[1]",
        "nota": "Parámetro recomendado para clasificar el tamaño de la AI."
      },
      {
        "parametro": "Diámetro AI anteroposterior",
        "sexo": "H",
        "unidad": "mm",
        "normal": "30–40",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[1]",
        "nota": "Solo referencial: no se recomienda para graduar la dilatación."
      },
      {
        "parametro": "Diámetro AI anteroposterior",
        "sexo": "M",
        "unidad": "mm",
        "normal": "27–38",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[1]",
        "nota": ""
      }
    ]
  },
  {
    "titulo": "3. CORAZÓN DERECHO (AURÍCULA DERECHA, VENTRÍCULO DERECHO, ARTERIA PULMONAR)",
    "filas": [
      {
        "parametro": "Área AD (fin de sístole)",
        "sexo": "A",
        "unidad": "cm²",
        "normal": "<19",
        "leve": "19–22",
        "moderado": ">22–24",
        "severo": ">24",
        "fuente": "[2]",
        "nota": "A4C, fin de sístole."
      },
      {
        "parametro": "Volumen AD indexado (discos, MOD)",
        "sexo": "A",
        "unidad": "ml/m²",
        "normal": "<30",
        "leve": "30–36",
        "moderado": ">36–41",
        "severo": ">41",
        "fuente": "[2]",
        "nota": "Por área-longitud: <33 / 33–38 / 39–44 / >44."
      },
      {
        "parametro": "Diámetro basal VD (RVD1)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<41",
        "leve": "41–44",
        "moderado": ">44–49",
        "severo": ">49",
        "fuente": "[2]",
        "nota": "A4C enfocado en VD, telediástole."
      },
      {
        "parametro": "Diámetro medio VD (RVD2)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<35",
        "leve": "35–38",
        "moderado": ">38–42",
        "severo": ">42",
        "fuente": "[2]",
        "nota": ""
      },
      {
        "parametro": "Diámetro longitudinal VD (RVD3)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<82",
        "leve": "82–89",
        "moderado": ">89–96",
        "severo": ">96",
        "fuente": "[2]",
        "nota": ""
      },
      {
        "parametro": "Grosor pared libre VD",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<5",
        "leve": "5–7",
        "moderado": ">7–9",
        "severo": ">9",
        "fuente": "[2]",
        "nota": "Subcostal, telediástole."
      },
      {
        "parametro": "TSVD proximal (PLAX)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<33",
        "leve": "33–35",
        "moderado": ">35–39",
        "severo": ">39",
        "fuente": "[2]",
        "nota": "Telediástole."
      },
      {
        "parametro": "TSVD proximal (PSAX)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<34",
        "leve": "34–38",
        "moderado": ">38–41",
        "severo": ">41",
        "fuente": "[2]",
        "nota": ""
      },
      {
        "parametro": "TSVD distal (PSAX)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<29",
        "leve": "29–30",
        "moderado": ">30–33",
        "severo": ">33",
        "fuente": "[2]",
        "nota": ""
      },
      {
        "parametro": "Diámetro arteria pulmonar",
        "sexo": "A",
        "unidad": "mm",
        "normal": "<25",
        "leve": "25–30",
        "moderado": ">30–35",
        "severo": ">35",
        "fuente": "[2]",
        "nota": ""
      },
      {
        "parametro": "TAPSE",
        "sexo": "A",
        "unidad": "mm",
        "normal": "≥17",
        "leve": "13–16",
        "moderado": ">10–12",
        "severo": "≤10",
        "fuente": "[1][2]",
        "nota": "Grados = disfunción sistólica longitudinal del VD."
      },
      {
        "parametro": "Onda S' tisular tricuspídea",
        "sexo": "A",
        "unidad": "cm/s",
        "normal": "≥9,5",
        "leve": "7,2–9,4",
        "moderado": ">5,0–7,1",
        "severo": "≤5,0",
        "fuente": "[1][2]",
        "nota": ""
      },
      {
        "parametro": "CAF / FAC del VD",
        "sexo": "A",
        "unidad": "%",
        "normal": "≥35",
        "leve": "30–34",
        "moderado": ">22–29",
        "severo": "≤22",
        "fuente": "[1][2]",
        "nota": ""
      },
      {
        "parametro": "E/A tricuspídeo",
        "sexo": "A",
        "unidad": "—",
        "normal": "0,8–<2,0",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[2]",
        "nota": "<0,8: alteración de relajación; >2,0: patrón restrictivo."
      },
      {
        "parametro": "TD onda E tricuspídea",
        "sexo": "A",
        "unidad": "ms",
        "normal": "120–230",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[2]",
        "nota": ""
      }
    ]
  },
  {
    "titulo": "4. HEMODINAMIA DERECHA E HIPERTENSIÓN PULMONAR",
    "filas": [
      {
        "parametro": "Presión AD estimada por VCI",
        "sexo": "A",
        "unidad": "mmHg",
        "normal": "3 (0–5)\nVCI ≤21 mm y colapso >50%",
        "leve": "8 (5–10)\nCasos intermedios",
        "moderado": "—",
        "severo": "15 (10–20)\nVCI >21 mm y colapso <50%",
        "fuente": "[2]",
        "nota": "Columnas: normal / intermedia / elevada."
      },
      {
        "parametro": "Velocidad máxima de IT (Vmax IT)",
        "sexo": "A",
        "unidad": "m/s",
        "normal": "≤2,8\n(probabilidad baja)",
        "leve": "2,9–3,4\n(probabilidad intermedia)",
        "moderado": "—",
        "severo": ">3,4\n(probabilidad alta)",
        "fuente": "[4]",
        "nota": "Clasifica probabilidad de HP, no severidad. Integrar con otros signos ecocardiográficos."
      },
      {
        "parametro": "PSAP estimada (4·Vmax IT² + PAD)",
        "sexo": "A",
        "unidad": "mmHg",
        "normal": "<35",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[3][4]",
        "nota": "≥35 mmHg = elevada. Las guías actuales no gradúan la HP por PSAP."
      },
      {
        "parametro": "Tiempo de aceleración pulmonar (TAP)",
        "sexo": "A",
        "unidad": "ms",
        "normal": "≥105",
        "leve": "80–104",
        "moderado": "61–79",
        "severo": "≤60",
        "fuente": "[2][4]",
        "nota": "<105 ms sugiere HP."
      },
      {
        "parametro": "VTI del TSVD",
        "sexo": "A",
        "unidad": "cm",
        "normal": ">18",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[2]",
        "nota": ""
      }
    ]
  },
  {
    "titulo": "5. FUNCIÓN DIASTÓLICA DEL VI (ritmo sinusal)",
    "filas": [
      {
        "parametro": "e' septal",
        "sexo": "A",
        "unidad": "cm/s",
        "normal": ">6",
        "leve": "—",
        "moderado": "—",
        "severo": "≤6 (reducida)",
        "fuente": "[3]",
        "nota": "La guía 2025 entrega además cortes por edad."
      },
      {
        "parametro": "e' lateral",
        "sexo": "A",
        "unidad": "cm/s",
        "normal": ">7",
        "leve": "—",
        "moderado": "—",
        "severo": "≤7 (reducida)",
        "fuente": "[3]",
        "nota": ""
      },
      {
        "parametro": "e' promedio",
        "sexo": "A",
        "unidad": "cm/s",
        "normal": ">6,5",
        "leve": "—",
        "moderado": "—",
        "severo": "≤6,5 (reducida)",
        "fuente": "[3]",
        "nota": ""
      },
      {
        "parametro": "E/e' promedio",
        "sexo": "A",
        "unidad": "—",
        "normal": "≤14",
        "leve": "—",
        "moderado": "—",
        "severo": ">14 (elevada)",
        "fuente": "[3]",
        "nota": "Septal >15 o lateral >13 si solo se dispone de uno."
      },
      {
        "parametro": "E/A mitral",
        "sexo": "A",
        "unidad": "—",
        "normal": "0,8–<2",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[3]",
        "nota": "≤0,8 con PAI normal: grado 1 · PAI ↑ y E/A <2: grado 2 · E/A ≥2: grado 3."
      },
      {
        "parametro": "Strain de reservorio AI (LARS)",
        "sexo": "A",
        "unidad": "%",
        "normal": ">18",
        "leve": "—",
        "moderado": "—",
        "severo": "≤18 (anormal)",
        "fuente": "[3]",
        "nota": "Marcador de presión de llenado elevada."
      },
      {
        "parametro": "Marcadores de PAI elevada",
        "sexo": "A",
        "unidad": "—",
        "normal": "—",
        "leve": "—",
        "moderado": "—",
        "severo": "—",
        "fuente": "[3]",
        "nota": "E/e' >14, Vmax IT ≥2,8 m/s o PSAP ≥35 mmHg, volumen AI >34 ml/m², LARS ≤18%."
      }
    ]
  },
  {
    "titulo": "6. VÁLVULA AÓRTICA",
    "filas": [
      {
        "parametro": "Estenosis aórtica – Vmax",
        "sexo": "A",
        "unidad": "m/s",
        "normal": "≤2,5 (esclerosis)",
        "leve": "2,6–2,9",
        "moderado": "3,0–3,9",
        "severo": "≥4,0",
        "fuente": "[5]",
        "nota": ""
      },
      {
        "parametro": "Estenosis aórtica – Gradiente medio",
        "sexo": "A",
        "unidad": "mmHg",
        "normal": "—",
        "leve": "<20",
        "moderado": "20–39",
        "severo": "≥40",
        "fuente": "[5]",
        "nota": ""
      },
      {
        "parametro": "Estenosis aórtica – Área valvular (AVA)",
        "sexo": "A",
        "unidad": "cm²",
        "normal": "—",
        "leve": ">1,5",
        "moderado": "1,0–1,5",
        "severo": "<1,0",
        "fuente": "[5]",
        "nota": "Ecuación de continuidad."
      },
      {
        "parametro": "Estenosis aórtica – AVA indexada",
        "sexo": "A",
        "unidad": "cm²/m²",
        "normal": "—",
        "leve": ">0,85",
        "moderado": "0,60–0,85",
        "severo": "<0,60",
        "fuente": "[5]",
        "nota": ""
      },
      {
        "parametro": "Estenosis aórtica – Índice adimensional (VTI TSVI/VTI Ao)",
        "sexo": "A",
        "unidad": "—",
        "normal": "—",
        "leve": ">0,50",
        "moderado": "0,25–0,50",
        "severo": "<0,25",
        "fuente": "[5]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia aórtica – Vena contracta",
        "sexo": "A",
        "unidad": "mm",
        "normal": "—",
        "leve": "<3",
        "moderado": "3–6",
        "severo": ">6",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia aórtica – PHT",
        "sexo": "A",
        "unidad": "ms",
        "normal": "—",
        "leve": ">500",
        "moderado": "200–500",
        "severo": "<200",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia aórtica – ORE (PISA)",
        "sexo": "A",
        "unidad": "cm²",
        "normal": "—",
        "leve": "<0,10",
        "moderado": "0,10–0,29",
        "severo": "≥0,30",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia aórtica – Volumen regurgitante",
        "sexo": "A",
        "unidad": "ml",
        "normal": "—",
        "leve": "<30",
        "moderado": "30–59",
        "severo": "≥60",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia aórtica – Fracción regurgitante",
        "sexo": "A",
        "unidad": "%",
        "normal": "—",
        "leve": "<30",
        "moderado": "30–49",
        "severo": "≥50",
        "fuente": "[6]",
        "nota": ""
      }
    ]
  },
  {
    "titulo": "7. VÁLVULA MITRAL",
    "filas": [
      {
        "parametro": "Insuficiencia mitral – Vena contracta",
        "sexo": "A",
        "unidad": "mm",
        "normal": "—",
        "leve": "<3",
        "moderado": "3–6,9",
        "severo": "≥7",
        "fuente": "[6]",
        "nota": "IM primaria."
      },
      {
        "parametro": "Insuficiencia mitral – ORE (PISA)",
        "sexo": "A",
        "unidad": "cm²",
        "normal": "—",
        "leve": "<0,20",
        "moderado": "0,20–0,39",
        "severo": "≥0,40",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia mitral – Volumen regurgitante",
        "sexo": "A",
        "unidad": "ml",
        "normal": "—",
        "leve": "<30",
        "moderado": "30–59",
        "severo": "≥60",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia mitral – Fracción regurgitante",
        "sexo": "A",
        "unidad": "%",
        "normal": "—",
        "leve": "<30",
        "moderado": "30–49",
        "severo": "≥50",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Insuficiencia mitral – Cociente VTI mitral/VTI TSVI",
        "sexo": "A",
        "unidad": "—",
        "normal": "—",
        "leve": "<1",
        "moderado": "—",
        "severo": ">1,4",
        "fuente": "[6]",
        "nota": ""
      },
      {
        "parametro": "Estenosis mitral – Área valvular",
        "sexo": "A",
        "unidad": "cm²",
        "normal": ">4,0",
        "leve": ">1,5",
        "moderado": "1,0–1,5",
        "severo": "<1,0",
        "fuente": "[7][8]",
        "nota": "Planimetría o 220/PHT. La guía ACC/AHA 2020 considera severa un área ≤1,5 cm²."
      },
      {
        "parametro": "Estenosis mitral – Gradiente medio",
        "sexo": "A",
        "unidad": "mmHg",
        "normal": "—",
        "leve": "<5",
        "moderado": "5–10",
        "severo": ">10",
        "fuente": "[7]",
        "nota": "Depende de la frecuencia cardíaca."
      }
    ]
  },
  {
    "titulo": "8. VÁLVULA PULMONAR",
    "filas": [
      {
        "parametro": "Estenosis pulmonar – Vmax",
        "sexo": "A",
        "unidad": "m/s",
        "normal": "—",
        "leve": "<3",
        "moderado": "3–4",
        "severo": ">4",
        "fuente": "[7]",
        "nota": ""
      },
      {
        "parametro": "Estenosis pulmonar – Gradiente máximo",
        "sexo": "A",
        "unidad": "mmHg",
        "normal": "—",
        "leve": "<36",
        "moderado": "36–64",
        "severo": ">64",
        "fuente": "[7]",
        "nota": ""
      }
    ]
  },
  {
    "titulo": "9. PERICARDIO",
    "filas": [
      {
        "parametro": "Derrame pericárdico (espacio libre en diástole)",
        "sexo": "A",
        "unidad": "mm",
        "normal": "Sin derrame",
        "leve": "<10 (leve)",
        "moderado": "10–20 (moderado)",
        "severo": ">20 (severo)",
        "fuente": "[9]",
        "nota": ""
      }
    ]
  }
];

export const BIBLIOGRAFIA: Referencia[] = [
  {
    "id": "[1]",
    "referencia": "Lang RM, Badano LP, Mor-Avi V, et al. Recommendations for cardiac chamber quantification by echocardiography in adults: an update from the American Society of Echocardiography and the European Association of Cardiovascular Imaging. J Am Soc Echocardiogr. 2015;28(1):1-39.e14.",
    "uso": "VI, AI, VD (función)"
  },
  {
    "id": "[2]",
    "referencia": "Mukherjee M, Rudski LG, Addetia K, et al. Guidelines for the echocardiographic assessment of the right heart in adults and special considerations in pulmonary hypertension: recommendations from the American Society of Echocardiography. J Am Soc Echocardiogr. 2025;38(3). Reemplaza la guía ASE 2010 de corazón derecho.",
    "uso": "AD, VD, TSVD, arteria pulmonar"
  },
  {
    "id": "[3]",
    "referencia": "Nagueh SF, Sanborn DY, Oh JK, et al. Recommendations for the evaluation of left ventricular diastolic function by echocardiography and for heart failure with preserved ejection fraction diagnosis: an update from the American Society of Echocardiography. J Am Soc Echocardiogr. 2025. Reemplaza las guías de 2009 y 2016.",
    "uso": "Función diastólica"
  },
  {
    "id": "[4]",
    "referencia": "Humbert M, Kovacs G, Hoeper MM, et al. 2022 ESC/ERS Guidelines for the diagnosis and treatment of pulmonary hypertension. Eur Heart J. 2022;43(38):3618-3731.",
    "uso": "Probabilidad de hipertensión pulmonar"
  },
  {
    "id": "[5]",
    "referencia": "Baumgartner H, Hung J, Bermejo J, et al. Recommendations on the echocardiographic assessment of aortic valve stenosis: a focused update from the EACVI and the ASE. J Am Soc Echocardiogr. 2017;30(4):372-392.",
    "uso": "Estenosis aórtica"
  },
  {
    "id": "[6]",
    "referencia": "Zoghbi WA, Adams D, Bonow RO, et al. Recommendations for noninvasive evaluation of native valvular regurgitation: a report from the ASE developed with the Society for Cardiovascular Magnetic Resonance. J Am Soc Echocardiogr. 2017;30(4):303-371.",
    "uso": "Insuficiencias aórtica y mitral"
  },
  {
    "id": "[7]",
    "referencia": "Baumgartner H, Hung J, Bermejo J, et al. Echocardiographic assessment of valve stenosis: EAE/ASE recommendations for clinical practice. J Am Soc Echocardiogr. 2009;22(1):1-23.",
    "uso": "Estenosis mitral y pulmonar"
  },
  {
    "id": "[8]",
    "referencia": "Otto CM, Nishimura RA, Bonow RO, et al. 2020 ACC/AHA Guideline for the management of patients with valvular heart disease. Circulation. 2021;143(5):e72-e227.",
    "uso": "Estenosis mitral (criterio clínico de severidad)"
  },
  {
    "id": "[9]",
    "referencia": "Adler Y, Charron P, Imazio M, et al. 2015 ESC Guidelines for the diagnosis and management of pericardial diseases. Eur Heart J. 2015;36(42):2921-2964.",
    "uso": "Derrame pericárdico"
  }
];
