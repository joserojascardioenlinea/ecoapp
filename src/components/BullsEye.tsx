import { SEGMENTOS_VI, ESTADOS_MOTILIDAD } from '../utils/reporteEco';
import { COLORES_MOTILIDAD } from '../utils/coloresMotilidad';


const CX = 190;
const CY = 190;
// [radio interno, radio externo, ángulo inicial, n° segmentos, índice del primer segmento]
// Ángulos matemáticos (0° = derecha/lateral, 90° = arriba/anterior).
const ANILLOS: [number, number, number, number, number][] = [
  [118, 165, 60, 6, 0],  // basal: 1–6
  [74, 118, 60, 6, 6],   // medio: 7–12
  [34, 74, 45, 4, 12],   // apical: 13–16
];

const punto = (r: number, a: number): [number, number] => [
  CX + r * Math.cos((a * Math.PI) / 180),
  CY - r * Math.sin((a * Math.PI) / 180),
];

const sector = (r1: number, r2: number, a1: number, a2: number) => {
  const [x1, y1] = punto(r2, a1);
  const [x2, y2] = punto(r2, a2);
  const [x3, y3] = punto(r1, a2);
  const [x4, y4] = punto(r1, a1);
  return `M${x1},${y1} A${r2},${r2} 0 0 0 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 1 ${x4},${y4} Z`;
};

const SEGMENTOS = [
  ...ANILLOS.flatMap(([r1, r2, inicio, n, primero]) =>
    Array.from({ length: n }, (_, i) => {
      const a1 = inicio + (i * 360) / n;
      const a2 = a1 + 360 / n;
      const [tx, ty] = punto((r1 + r2) / 2, (a1 + a2) / 2);
      return { id: primero + i, d: sector(r1, r2, a1, a2), tx, ty };
    }),
  ),
  { id: 16, d: '', tx: CX, ty: CY },
];

interface Props {
  segmentos: number[];
  onTocar: (indice: number) => void;
}

export default function BullsEye({ segmentos, onTocar }: Props) {
  return (
    <svg
      viewBox="0 0 380 380"
      className="w-full max-w-[340px] mx-auto select-none"
      style={{ touchAction: 'manipulation' }}
      role="img"
      aria-label="Diagrama polar de 17 segmentos del ventrículo izquierdo"
    >
      {SEGMENTOS.map((s) => {
        const c = COLORES_MOTILIDAD[segmentos[s.id] ?? 0];
        const titulo = `${s.id + 1}. ${SEGMENTOS_VI[s.id]}: ${ESTADOS_MOTILIDAD[segmentos[s.id] ?? 0]}`;
        return (
          <g key={s.id} onClick={() => onTocar(s.id)} className="cursor-pointer">
            <title>{titulo}</title>
            {s.id === 16 ? (
              <circle cx={CX} cy={CY} r={34} fill={c.fill} stroke={c.stroke} strokeWidth={1.5} />
            ) : (
              <path d={s.d} fill={c.fill} stroke={c.stroke} strokeWidth={1.5} />
            )}
            <text
              x={s.tx}
              y={s.ty}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fill={c.text}
              style={{ pointerEvents: 'none' }}
            >
              {s.id + 1}
            </text>
          </g>
        );
      })}
      <g fontSize={12} fill="#64748b" textAnchor="middle" style={{ pointerEvents: 'none' }}>
        <text x={CX} y={12}>Anterior</text>
        <text x={CX} y={374}>Inferior</text>
        <text x={12} y={CY} transform={`rotate(-90 12 ${CY})`}>Septal</text>
        <text x={368} y={CY} transform={`rotate(90 368 ${CY})`}>Lateral</text>
      </g>
    </svg>
  );
}
