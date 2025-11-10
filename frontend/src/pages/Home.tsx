import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vote } from '../types';
import voteApi from '../services/api';
import VoteCard from '../components/VoteCard';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDates();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadVotesByDate(selectedDate);
    }
  }, [selectedDate]);

  const loadDates = async () => {
    try {
      setLoading(true);
      const availableDates = await voteApi.getAvailableDates();
      setDates(availableDates);
      if (availableDates.length > 0) {
        setSelectedDate(availableDates[0]);
      }
    } catch (err) {
      setError('Erreur lors du chargement des dates');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadVotesByDate = async (date: string) => {
    try {
      setLoading(true);
      const votesData = await voteApi.getVotesByDate(date);
      setVotes(votesData);
    } catch (err) {
      setError('Erreur lors du chargement des votes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVoteClick = (voteId: number) => {
    navigate(`/vote/${voteId}`);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Votes de l'Assemblée Nationale
          </h1>
          <p className="text-gray-600">
            Consultez les votes des parlementaires français
          </p>
        </div>

        {/* Date Selector */}
        {dates.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center gap-4">
              <Calendar className="text-gray-600" size={24} />
              <div className="flex-1">
                <label htmlFor="date-select" className="block text-sm font-medium text-gray-700 mb-2">
                  Sélectionner une date
                </label>
                <select
                  id="date-select"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="block w-full md:w-auto px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {dates.map((date) => (
                    <option key={date} value={date}>
                      {format(new Date(date), 'dd MMMM yyyy', { locale: fr })}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Votes List */}
        {!loading && votes.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {votes.length} vote{votes.length > 1 ? 's' : ''} le{' '}
              {format(new Date(selectedDate), 'dd MMMM yyyy', { locale: fr })}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {votes.map((vote) => (
                <VoteCard key={vote.id} vote={vote} onClick={() => handleVoteClick(vote.id)} />
              ))}
            </div>
          </div>
        )}

        {/* No Votes */}
        {!loading && votes.length === 0 && selectedDate && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg">
              Aucun vote trouvé pour cette date.
            </p>
          </div>
        )}

        {/* No Dates */}
        {!loading && dates.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg">
              Aucune donnée disponible. Veuillez lancer la récupération des données depuis le backend.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
