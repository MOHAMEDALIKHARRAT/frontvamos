import { useState } from 'react';
import Cordonner from './Cordonner';
import AbonnementList from './AbonnementList';
import DetailsAbonnement from './DetailsAbonnement/DetailsAbonnement';
import HistoriquePaiment from './HistoriquePaiment';
import HistoriquePresence from './HistoriquePresence';
import ListeReservation from './ListeReservation';
import Commentaire from './Commentaire';
import Suivie from './Suivie';
import Performance from './Performance';
import './Profile.css';

const ProfileContainer = () => {
  const [activeTab, setActiveTab] = useState('seances_prevues');
  const [selectedAbonnement, setSelectedAbonnement] = useState(null);
  const isAuthenticated = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste' || localStorage.getItem('userRole') == 'client';

  const handleTabClick = (tab, abonnement = null) => {
    setActiveTab(tab);
    if (abonnement) {
      setSelectedAbonnement(abonnement);
    }
  };

  return (
    <div className="vente-container">
      <div className="profile-layout">
        {/* Colonne de gauche avec Cordonner toujours visible */}
        <div className="left-column">
          <Cordonner />
        </div>

        {/* Colonne de droite avec les onglets */}
        <div className="right-column">

          <div className="tabs">
            <button
              className={activeTab === 'seances_prevues' ? 'tab active' : 'tab'}
              onClick={() => handleTabClick('seances_prevues')}
            >
              Séances Prévues
            </button>
            <button
              className={activeTab === 'presence' ? 'tab active' : 'tab'}
              onClick={() => handleTabClick('presence')}
            >
              Historique de Présence
            </button>
            <button
              className={activeTab === 'Commentaire' ? 'tab active' : 'tab'}
              onClick={() => handleTabClick('Commentaire')}
            >
              Commentaire
            </button>
            <button
              className={activeTab === 'suivie' ? 'tab active' : 'tab'}
              onClick={() => handleTabClick('suivie')}
            >
              Suivie
            </button>
            <button
              className={activeTab === 'Performance' ? 'tab active' : 'tab'}
              onClick={() => handleTabClick('Performance')}
            >
              Performance
            </button>
            {isAuthenticated && (
              <button
                className={activeTab === 'abonnements' ? 'tab active' : 'tab'}
                onClick={() => handleTabClick('abonnements')}
              >
                Abonnements
              </button>
            )}
            {isAuthenticated && (
              <button
                className={activeTab === 'historique' ? 'tab active' : 'tab'}
                onClick={() => handleTabClick('historique')}
              >
                Historique de Paiement
              </button>
            )}

          </div>


          <div className="tab-content">
            {activeTab === 'seances_prevues' && <ListeReservation />}
            {activeTab === 'abonnements' && isAuthenticated && (
              <AbonnementList
                setActiveTab={handleTabClick}
                setSelectedAbonnement={setSelectedAbonnement}
              />
            )}
            {activeTab === 'historique' && isAuthenticated && <HistoriquePaiment />}
            {activeTab === 'presence' && <HistoriquePresence />}
            {activeTab === 'Commentaire' && <Commentaire />}
            {activeTab === 'suivie' && <Suivie />}
            {activeTab === 'Performance' && <Performance />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileContainer;