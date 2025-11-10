import React from 'react';
import { Amendement } from '../types/amendement';
import { FileText, User, Calendar, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface AmendementListProps {
  amendements: Amendement[];
}

const AmendementList: React.FC<AmendementListProps> = ({ amendements }) => {
  if (amendements.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-gray-500">
          <FileText className="mx-auto mb-2" size={48} />
          <p>Aucun amendement disponible pour ce vote</p>
        </div>
      </div>
    );
  }

  const getEtatIcon = (etatCode: string) => {
    if (etatCode.startsWith('ADOP')) return <CheckCircle className="text-green-600" size={20} />;
    if (etatCode.startsWith('REJ') || etatCode.startsWith('IRR')) return <XCircle className="text-red-600" size={20} />;
    return <AlertCircle className="text-yellow-600" size={20} />;
  };

  const getEtatColor = (etatCode: string) => {
    if (etatCode.startsWith('ADOP')) return 'bg-green-50 text-green-700 border-green-200';
    if (etatCode.startsWith('REJ') || etatCode.startsWith('IRR')) return 'bg-red-50 text-red-700 border-red-200';
    return 'bg-yellow-50 text-yellow-700 border-yellow-200';
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6 border-b border-gray-200 bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FileText size={24} />
          Amendements ({amendements.length})
        </h2>
      </div>

      <div className="divide-y divide-gray-200">
        {amendements.map((amendement) => (
          <div key={amendement.id} className="p-6 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Amendement {amendement.numero_long}
                    {amendement.numero_rect > 0 && (
                      <span className="text-sm text-gray-500 ml-2">(Rect. {amendement.numero_rect})</span>
                    )}
                  </h3>
                  {amendement.article_additionnel && (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                      Article additionnel
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <div className="flex items-center gap-1">
                    <User size={14} />
                    <span>
                      {amendement.prenom} {amendement.nom}
                      {amendement.groupe_sigle && (
                        <span className="ml-1 text-gray-500">({amendement.groupe_sigle})</span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>{format(new Date(amendement.date_depot), 'dd MMM yyyy', { locale: fr })}</span>
                  </div>
                  {amendement.cosignataires && amendement.cosignataires.length > 0 && (
                    <span className="text-gray-500">
                      + {amendement.cosignataires.length} cosignataire{amendement.cosignataires.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="text-sm text-gray-700 mb-3">
                  <span className="font-medium">Article:</span> {amendement.article_designation_courte}
                </div>

                {amendement.dispositif && (
                  <div className="bg-gray-50 p-3 rounded border border-gray-200 mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Dispositif:</p>
                    <p className="text-sm text-gray-600 line-clamp-3"
                       dangerouslySetInnerHTML={{ __html: amendement.dispositif }}
                    />
                  </div>
                )}

                {amendement.expose_sommaire && (
                  <div className="bg-blue-50 p-3 rounded border border-blue-200 mb-3">
                    <p className="text-sm font-medium text-blue-700 mb-1">Exposé sommaire:</p>
                    <p className="text-sm text-blue-600 line-clamp-2"
                       dangerouslySetInnerHTML={{ __html: amendement.expose_sommaire }}
                    />
                  </div>
                )}

                {amendement.cartouche_informatif && (
                  <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                    <p className="text-sm text-yellow-700"
                       dangerouslySetInnerHTML={{ __html: amendement.cartouche_informatif }}
                    />
                  </div>
                )}
              </div>

              <div className="ml-6">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${getEtatColor(amendement.etat_code)}`}>
                  {getEtatIcon(amendement.etat_code)}
                  <div>
                    <div className="font-semibold text-sm">{amendement.etat_libelle}</div>
                    {amendement.sous_etat_libelle && (
                      <div className="text-xs opacity-75">{amendement.sous_etat_libelle}</div>
                    )}
                  </div>
                </div>
                {amendement.sort_libelle && (
                  <div className="mt-2 text-xs text-gray-600 text-right">
                    Sort: {amendement.sort_libelle}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AmendementList;
