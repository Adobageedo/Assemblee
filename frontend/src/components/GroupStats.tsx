import React from 'react';
import { VoteGroupe } from '../types';

interface GroupStatsProps {
  groupes: VoteGroupe[];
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
  { id: 10, sigle: 'UDR', name: 'Union des Démocrates et Républicains', color: '#004080', organeRef: 'PO872880' },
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
    sigle: organeRef, 
    name: 'Inconnu', 
    color: '#CCCCCC', 
    organeRef 
  };
};
const getGroupeSigle = (organeRef?: string): string => {
  if (!organeRef) return 'No sigle';
  const groupe = getGroupe(organeRef);
  return groupe.sigle;
};

const GroupStats: React.FC<GroupStatsProps> = ({ groupes }) => {
  // Trier les groupes selon l'ordre politique (gauche à droite)
  const sortedGroupes = [...groupes].sort((a, b) => {
    const sigA = getGroupeSigle(a.groupe?.organe_ref);
    const sigB = getGroupeSigle(b.groupe?.organe_ref);
    const orderA = POLITICAL_GROUPS.findIndex(g => g.sigle === sigA);
    const orderB = POLITICAL_GROUPS.findIndex(g => g.sigle === sigB);
    return orderA - orderB;
  });

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Répartition par groupe politique
      </h2>
      
      <div className="space-y-4">
        {sortedGroupes.map((groupe, index) => {
          const groupinfo=getGroupe(groupe.groupe?.organe_ref);
          const nomGroupe = groupinfo.name ?? 'Inconnu';
          const sigle = groupinfo.sigle;
          const color = groupinfo.color;
          const total = groupe.nombre_pour + groupe.nombre_contre + groupe.nombre_abstentions + groupe.nombre_non_votants;

          return (
            <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded" 
                    style={{ backgroundColor: color }}
                  ></div>
                  <h3 className="font-semibold text-gray-900">
                    {sigle} - {nomGroupe}
                  </h3>
                  <span className="text-xs text-gray-500">
                    ({total} députés)
                  </span>
                </div>
                <span className="text-sm px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
                  {groupe.position_majoritaire}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600">Pour:</span>
                  <span className="font-semibold text-gray-900">{groupe.nombre_pour}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-gray-600">Contre:</span>
                  <span className="font-semibold text-gray-900">{groupe.nombre_contre}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                  <span className="text-gray-600">Abst.:</span>
                  <span className="font-semibold text-gray-900">{groupe.nombre_abstentions}</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                  <span className="text-gray-600">Non-vot.:</span>
                  <span className="font-semibold text-gray-900">{groupe.nombre_non_votants}</span>
                </div>
              </div>
            </div>
          );
        })}      
      </div>
    </div>
  );
};

export default GroupStats;