import React from 'react';
import { Vote } from '../types';
import { Calendar, Users, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface VoteCardProps {
  vote: Vote;
  onClick: () => void;
}

const VoteCard: React.FC<VoteCardProps> = ({ vote, onClick }) => {
  const isAdopted = vote.sort_code === 'adopté';
  
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Calendar size={16} />
            <span>
              {format(new Date(vote.date_scrutin), 'dd MMMM yyyy', { locale: fr })}
            </span>
            <span className="text-gray-400">•</span>
            <span>Vote n°{vote.numero}</span>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-3">
            {vote.titre}
          </h3>
        </div>
        
        <div className="ml-4">
          {isAdopted ? (
            <CheckCircle className="text-green-500" size={24} />
          ) : (
            <XCircle className="text-red-500" size={24} />
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Users size={16} />
        <span>{vote.nombre_votants} votants</span>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {vote.nombre_pour || 0}
          </div>
          <div className="text-xs text-gray-600 uppercase mt-1">Pour</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {vote.nombre_contre || 0}
          </div>
          <div className="text-xs text-gray-600 uppercase mt-1">Contre</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600">
            {vote.nombre_abstentions || 0}
          </div>
          <div className="text-xs text-gray-600 uppercase mt-1">Abstentions</div>
        </div>
      </div>
    </div>
  );
};

export default VoteCard;
