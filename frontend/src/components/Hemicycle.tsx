import React, { useMemo } from 'react';
import { VoteParlementaire } from '../types';

interface HemicycleProps {
  votes: VoteParlementaire[];
}

export interface PoliticalGroup {
  id: number;
  sigle: string;
  name: string;
  color: string;
  organeRef: string;
}

export const POLITICAL_GROUPS: PoliticalGroup[] = [
  { id: 1, sigle: 'LFI', name: 'La France Insoumise', color: '#CC2443', organeRef: 'PO845413' },
  { id: 2, sigle: 'GDR', name: 'Gauche Démocratique et Républicaine', color: '#DD0000', organeRef: 'PO845407' },
  { id: 3, sigle: 'SOC', name: 'Socialistes', color: '#FF8080', organeRef: 'PO845419' },
  { id: 4, sigle: 'ECO', name: 'Écologistes', color: '#00C000', organeRef: 'PO845425' },
  { id: 5, sigle: 'LIOT', name: 'Libertés et Territoires', color: '#A0522D', organeRef: 'PO845439' },
  { id: 6, sigle: 'RE', name: 'Renaissance', color: '#FFEB00', organeRef: 'PO845470' },
  { id: 7, sigle: 'DEM', name: 'Democrates', color: '#FF9900', organeRef: 'PO845454' },
  { id: 8, sigle: 'HOR', name: 'Horizons', color: '#00ADEF', organeRef: 'PO845485' },
  { id: 9, sigle: 'LR', name: 'Les Républicains', color: '#0066CC', organeRef: 'PO845514' },
  { id: 10, sigle: 'UDR', name: 'Union des Démocrates et Républicains', color: '#004080', organeRef: 'PO847173' },
  { id: 11, sigle: 'RN', name: 'Rassemblement National', color: '#000080', organeRef: 'PO845401' },
  { id: 12, sigle: 'NI', name: 'Non Inscrits', color: '#CCCCCC', organeRef: 'PO840056' }
];
// Get the PoliticalGroup object from organeRef
const getGroupe = (organeRef?: string): PoliticalGroup => {
  if (!organeRef) {
    return { 
      id: 0, 
      sigle: 'Need sigle', 
      name: 'Inconnu', 
      color: '#CCCCCC', 
      organeRef: '' 
    };
  }

  return POLITICAL_GROUPS.find(g => g.organeRef === organeRef) || { 
    id: 0, 
    sigle: 'No sigle', 
    name: 'Inconnu', 
    color: '#CCCCCC', 
    organeRef 
  };
};

const Hemicycle: React.FC<HemicycleProps> = ({ votes }) => {
  // Grouper les votes par groupe politique et trier selon l'ordre politique
  const groupedVotes = useMemo(() => {
    const groups: { [sigle: string]: VoteParlementaire[] } = {};
    votes.forEach(vote => {
      const group = getGroupe(vote.groupe_organe_ref);
      const sigle = group.sigle || 'NI';
      if (!groups[sigle]) groups[sigle] = [];
      groups[sigle].push(vote);
    });
    // Trier selon POLITICAL_GROUPS
    return Object.entries(groups).sort(([a], [b]) => {
      const orderA = POLITICAL_GROUPS.findIndex(g => g.sigle === a);
      const orderB = POLITICAL_GROUPS.findIndex(g => g.sigle === b);
      return orderA - orderB;
    });
  }, [votes]);

  const width = 800;
  const height = 500;
  const centerX = width / 2;
  const centerY = height - 50;
  const rows = 15; // number of rows in the hemicycle

  // Calculer position circulaire
  const calculateSeatPosition = (index: number, totalSeats: number) => {
    const rowSpacing = 20;
    const seatsPerRow = Math.ceil(totalSeats / rows);
    const row = Math.floor(index / seatsPerRow);
    const seatInRow = index % seatsPerRow;
    const radius = 120 + row * rowSpacing;

    const startAngle = -135;
    const endAngle = 135;
    const angleRange = endAngle - startAngle;
    const angle = startAngle + (angleRange * seatInRow) / seatsPerRow;
    const rad = (angle * Math.PI) / 180;

    const x = centerX + radius * Math.cos(rad);
    const y = centerY - radius * Math.sin(rad);

    return { x, y };
  };

  const getVoteColor = (choix: string) => {
    switch (choix) {
      case 'pour': return '#3b82f6';
      case 'contre': return '#ef4444';
      case 'abstention': return '#6b7280';
      case 'non_votant': return '#d1d5db';
      default: return '#9ca3af';
    }
  };

  return (
    <div className="w-full flex justify-center py-8">
      <svg width={width} height={height} className="bg-white rounded-lg shadow-lg">
        {/* Fond */}
        <rect width={width} height={height} fill="#f9fafb" />

        {/* Tribune */}
        <rect x={centerX - 60} y={centerY - 15} width={120} height={30} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={2} rx={5} />
        <text x={centerX} y={centerY + 5} textAnchor="middle" fontSize="12" fill="#374151">Tribune</text>

        {/* Sièges */}
        {votes.map((vote, idx) => {
          const { x, y } = calculateSeatPosition(idx, votes.length);
          const color = getVoteColor(vote.choix);
          const group = getGroupe(vote.groupe_organe_ref);

          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={6}
              fill={color}
              stroke={group.color}
              strokeWidth={1.5}
              className="cursor-pointer hover:opacity-80 transition-opacity"
            >
              <title>
                {vote.parlementaire.prenom} {vote.parlementaire.nom} ({group.sigle})
                {'\n'}
                {vote.choix.charAt(0).toUpperCase() + vote.choix.slice(1)}
                {vote.par_delegation ? ' (par délégation)' : ''}
              </title>
            </circle>
          );
        })}

        {/* Légende */}
        <g transform={`translate(${width - 180}, 30)`}>
          <text x={0} y={0} fontSize="14" fontWeight="bold" fill="#1f2937">Votes:</text>
          {['pour', 'contre', 'abstention', 'non_votant'].map((v, i) => (
            <g key={v} transform={`translate(0, ${20 + i * 20})`}>
              <circle cx={8} cy={8} r={6} fill={getVoteColor(v)} />
              <text x={20} y={12} fontSize="12" fill="#374151">{v.charAt(0).toUpperCase() + v.slice(1)}</text>
            </g>
          ))}
        </g>

        {/* Indicateur Gauche-Droite */}
        <g transform={`translate(50, ${height - 20})`}>
          <line x1={0} y1={0} x2={width - 100} y2={0} stroke="#9ca3af" strokeWidth={2} />
          <text x={0} y={-5} fontSize="12" fontWeight="bold" fill="#374151">GAUCHE</text>
          <text x={width - 100} y={-5} textAnchor="end" fontSize="12" fontWeight="bold" fill="#374151">DROITE</text>
        </g>
      </svg>
    </div>
  );
};

export default Hemicycle;