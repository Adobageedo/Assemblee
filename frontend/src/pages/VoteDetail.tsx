import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { VoteDetail as VoteDetailType } from '../types';
import { Amendement } from '../types/amendement';
import voteApi from '../services/api';
import amendementApi from '../services/amendementApi';
import Hemicycle from '../components/Hemicycle';
import GroupStats from '../components/GroupStats';
import AmendementList from '../components/AmendementList';
import { ArrowLeft, Calendar, Users, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const VoteDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vote, setVote] = useState<VoteDetailType | null>(null);
  const [amendements, setAmendements] = useState<Amendement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadVoteDetail(parseInt(id));
    }
  }, [id]);

  const loadVoteDetail = async (voteId: number) => {
    try {
      setLoading(true);
      const voteData = await voteApi.getVoteDetail(voteId);
      setVote(voteData);
      
      // Charger les amendements liés au vote
      const amendementsData = await amendementApi.getAmendementsByVote(voteId);
      setAmendements(amendementsData);
    } catch (err) {
      setError('Erreur lors du chargement des détails du vote');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !vote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <p className="text-red-800">{error || 'Vote non trouvé'}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  const isAdopted = vote.sort_code === 'adopté';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Retour aux votes</span>
        </button>

        {/* Vote Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                <Calendar size={16} />
                <span>
                  {format(new Date(vote.date_scrutin), 'dd MMMM yyyy', { locale: fr })}
                </span>
                <span className="text-gray-400">•</span>
                <span>Vote n°{vote.numero}</span>
                <span className="text-gray-400">•</span>
                <span>{vote.lieu_vote}</span>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {vote.titre}
              </h1>

              {vote.objet && (
                <p className="text-gray-700 mb-4">
                  {vote.objet}
                </p>
              )}
            </div>
            
            <div className="ml-6">
              {isAdopted ? (
                <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg">
                  <CheckCircle size={24} />
                  <span className="font-semibold">Adopté</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg">
                  <XCircle size={24} />
                  <span className="font-semibold">Rejeté</span>
                </div>
              )}
            </div>
          </div>

          {/* Vote Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-1">
                <Users size={16} />
                <span className="text-sm">Votants</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {vote.nombre_votants || 0}
              </div>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Pour</div>
              <div className="text-2xl font-bold text-blue-600">
                {vote.nombre_pour || 0}
              </div>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Contre</div>
              <div className="text-2xl font-bold text-red-600">
                {vote.nombre_contre || 0}
              </div>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Abstentions</div>
              <div className="text-2xl font-bold text-gray-600">
                {vote.nombre_abstentions || 0}
              </div>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Non-votants</div>
              <div className="text-2xl font-bold text-gray-400">
                {vote.non_votants || 0}
              </div>
            </div>
          </div>
        </div>

        {/* Amendements */}
        {amendements.length > 0 && (
          <div className="mb-8">
            <AmendementList amendements={amendements} />
          </div>
        )}

        {/* Hemicycle Visualization */}
        <div className="bg-white rounded-lg shadow-md mb-8 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">
              Visualisation de l'hémicycle
            </h2>
          </div>
          <Hemicycle votes={vote.votes_parlementaires} />
        </div>

        {/* Group Statistics */}
        {vote.groupes && vote.groupes.length > 0 && (
          <GroupStats groupes={vote.groupes} />
        )}
      </div>
    </div>
  );
};

export default VoteDetail;
