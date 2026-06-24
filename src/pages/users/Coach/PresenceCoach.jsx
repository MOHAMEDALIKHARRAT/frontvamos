import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PrintPresenceCoach from './PrintPresenceCoach';
import PaymentCoachModal from './PaymentCoachModal';

// Fonction pour convertir la date française en format Date
const parseFrenchDate = (dateStr) => {
  if (!dateStr) return null;

  try {
    const datePart = dateStr.split(' ')[1];
    if (!datePart) return null;

    const [day, month, year] = datePart.split('/').map(Number);
    return new Date(year, month - 1, day);
  } catch (error) {
    console.error('Erreur parsing date:', dateStr, error);
    return null;
  }
};

// Fonction pour calculer les heures à partir du créneau (ex: '09h00-10h30' => 1.5)
const parseCreneauHours = (creneau) => {
  if (!creneau) return 0;
  try {
    const parts = creneau.split('-');
    if (parts.length !== 2) return 0;
    const parseTime = (t) => {
      const [h, m] = t.replace('h', ':').split(':').map(Number);
      return h + (m || 0) / 60;
    };
    const start = parseTime(parts[0].trim());
    const end = parseTime(parts[1].trim());
    return Math.max(end - start, 0);
  } catch {
    return 0;
  }
};

export default function PresenceCoach() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    periodeDe: new Date().toISOString().split('T')[0],
    periodeJusqua: new Date().toISOString().split('T')[0],
    jour: '',
    mois: '',
    annee: new Date().getFullYear().toString()
  });
  const [filteredData, setFilteredData] = useState(null);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCoachForPayment, setSelectedCoachForPayment] = useState(null);
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    fetchPresenceData();
  }, []);

  const fetchPresenceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/presenceCoach/print`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.data.success) {
        // Trier les dates par ordre chronologique
        if (res.data.data && res.data.data.dates) {
          res.data.data.dates.sort((a, b) => {
            const dateA = parseFrenchDate(a);
            const dateB = parseFrenchDate(b);
            return dateA - dateB;
          });
        }

        setData(res.data);
        setFilteredData(res.data);
      } else {
        throw new Error('Erreur dans la réponse de l\'API');
      }
    } catch (err) {
      console.error('Erreur lors de la récupération des données:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  // Appliquer les filtres
  const applyFilters = () => {
    if (!data) return;

    let filteredRawData = [...data.rawData];
    let filteredDates = [...data.data.dates];
    let filteredPayments = Array.isArray(data.payments) ? [...data.payments] : [];

    // Filtre par période (de -> jusqu'à)
    if (filters.periodeDe && filters.periodeJusqua) {
      const startDate = new Date(filters.periodeDe);
      const endDate = new Date(filters.periodeJusqua);
      endDate.setHours(23, 59, 59, 999);

      filteredRawData = filteredRawData.filter(record => {
        const recordDate = parseFrenchDate(record.jour);
        return recordDate && recordDate >= startDate && recordDate <= endDate;
      });

      filteredDates = filteredDates.filter(date => {
        const dateObj = parseFrenchDate(date);
        return dateObj && dateObj >= startDate && dateObj <= endDate;
      });

      filteredPayments = filteredPayments.filter(payment => {
        const paymentDate = new Date(payment.date_paiement);
        return paymentDate >= startDate && paymentDate <= endDate;
      });
    }

    // Filtre par jour spécifique
    if (filters.jour) {
      const selectedDate = new Date(filters.jour);
      const selectedDateStr = selectedDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      filteredRawData = filteredRawData.filter(record =>
        record.jour.toLowerCase() === selectedDateStr.toLowerCase()
      );
      filteredDates = filteredDates.filter(date =>
        date.toLowerCase() === selectedDateStr.toLowerCase()
      );

      filteredPayments = filteredPayments.filter(payment => {
        const paymentDate = new Date(payment.date_paiement);
        const paymentDateStr = paymentDate.toLocaleDateString('fr-FR', {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
        return paymentDateStr.toLowerCase() === selectedDateStr.toLowerCase();
      });
    }

    // Filtre par mois
    if (filters.mois) {
      const selectedMonth = parseInt(filters.mois);

      filteredRawData = filteredRawData.filter(record => {
        const recordDate = parseFrenchDate(record.jour);
        return recordDate && recordDate.getMonth() + 1 === selectedMonth;
      });

      filteredDates = filteredDates.filter(date => {
        const dateObj = parseFrenchDate(date);
        return dateObj && dateObj.getMonth() + 1 === selectedMonth;
      });

      filteredPayments = filteredPayments.filter(payment => {
        const paymentDate = new Date(payment.date_paiement);
        return paymentDate.getMonth() + 1 === selectedMonth;
      });
    }

    // Filtre par année
    if (filters.annee) {
      const selectedYear = parseInt(filters.annee);

      filteredRawData = filteredRawData.filter(record => {
        const recordDate = parseFrenchDate(record.jour);
        return recordDate && recordDate.getFullYear() === selectedYear;
      });

      filteredDates = filteredDates.filter(date => {
        const dateObj = parseFrenchDate(date);
        return dateObj && dateObj.getFullYear() === selectedYear;
      });

      filteredPayments = filteredPayments.filter(payment => {
        const paymentDate = new Date(payment.date_paiement);
        return paymentDate.getFullYear() === selectedYear;
      });
    }

    setFilteredData({
      ...data,
      rawData: filteredRawData,
      payments: filteredPayments,
      data: {
        ...data.data,
        dates: filteredDates.sort((a, b) => {
          const dateA = parseFrenchDate(a);
          const dateB = parseFrenchDate(b);
          return dateA - dateB;
        })
      }
    });
  };

  // Appliquer les filtres par défaut au chargement des données
  useEffect(() => {
    if (data) {
      applyFilters();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const resetFilters = () => {
    setFilters({
      periodeDe: '',
      periodeJusqua: '',
      jour: '',
      mois: '',
      annee: new Date().getFullYear().toString()
    });
    setFilteredData(data);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Calculer les présences par coach, date et activité
  const calculatePresences = () => {
    if (!filteredData) return {};

    const result = {};

    // 1. Initialiser tous les coachs filtrés
    if (filteredData.data && filteredData.data.coaches) {
      filteredData.data.coaches.forEach(coach => {
        result[coach.id] = {
          id: coach.id,
          nom: coach.nom,
          prenom: coach.prenom,
          nomComplet: `${coach.prenom} ${coach.nom}`,
          presences: {},
          commissionRate: coach.commissionRate || 0,
          hourlyRate: coach.hourlyRate || 0,
          totalPaid: 0
        };
      });
    }

    // 2. Remplir les données de présence
    if (filteredData.rawData) {
      filteredData.rawData.forEach(record => {
        if (record.present === 1) {
          const coachId = record.coach_id;
          const date = record.jour;
          const activity = record.ecole_nom;

          // Sécurité si le coach n'était pas dans la liste initiale
          if (!result[coachId]) {
            result[coachId] = {
              id: coachId,
              nom: record.nom,
              prenom: record.prenom,
              nomComplet: `${record.prenom} ${record.nom}`,
              presences: {},
              commissionRate: record.commission_rate || 0,
              hourlyRate: record.hourly_rate || 0,
              totalPaid: 0
            };
          }

          if (!result[coachId].presences[date]) {
            result[coachId].presences[date] = {};
          }

          if (!result[coachId].presences[date][activity]) {
            result[coachId].presences[date][activity] = {
              sessions: 0,
              totalAdherents: 0,
              presentAdherents: 0,
              totalPrixSeance: 0,
              totalHours: 0
            };
          }

          result[coachId].presences[date][activity].sessions += 1;
          result[coachId].presences[date][activity].totalAdherents += (record.nombre_adherents || 0);
          result[coachId].presences[date][activity].presentAdherents += (record.nombre_adherents_presents || 0);
          result[coachId].presences[date][activity].totalPrixSeance += (parseFloat(record.total_prix_seance) || 0);
          result[coachId].presences[date][activity].totalHours += parseCreneauHours(record.creneau);
        }
      });
    }

    // 3. Ajouter les paiements
    if (filteredData.payments) {
      filteredData.payments.forEach(payment => {
        if (result[payment.coach_id]) {
          result[payment.coach_id].totalPaid = (result[payment.coach_id].totalPaid || 0) + (parseFloat(payment.montant) || 0);
        }
      });
    }

    return result;
  };

  // Obtenir toutes les activités uniques
  const getUniqueActivities = () => {
    if (!filteredData) return [];

    const activities = new Set();
    filteredData.rawData.forEach(record => {
      if (record.ecole_nom) {
        activities.add(record.ecole_nom);
      }
    });

    return Array.from(activities);
  };

  // Calculer les totaux par date et activité
  const calculateTotals = (presencesData) => {
    const totals = {};

    if (!filteredData) return totals;

    filteredData.data.dates.forEach(date => {
      totals[date] = {};
      getUniqueActivities().forEach(activity => {
        totals[date][activity] = {
          sessions: 0,
          totalAdherents: 0,
          presentAdherents: 0,
          totalPrixSeance: 0
        };
      });
    });

    Object.values(presencesData).forEach(coach => {
      Object.entries(coach.presences).forEach(([date, activities]) => {
        Object.entries(activities).forEach(([activity, data]) => {
          if (totals[date] && totals[date][activity]) {
            totals[date][activity].sessions += data.sessions;
            totals[date][activity].totalAdherents += data.totalAdherents;
            totals[date][activity].presentAdherents += data.presentAdherents;
            totals[date][activity].totalPrixSeance += (data.totalPrixSeance || 0);
          }
        });
      });
    });

    return totals;
  };



  // Ouvrir le dialogue d'impression
  const handleOpenPrint = () => {
    setShowPrintDialog(true);
  };

  // Fermer le dialogue d'impression
  const handleClosePrint = () => {
    setShowPrintDialog(false);
  };

  const handleOpenPaymentModal = (coachData, totalCommission) => {
    const resteAPayer = totalCommission - (coachData.totalPaid || 0);
    setSelectedCoachForPayment({
      ...coachData,
      id: coachData.id, // Ensure ID is passed correctly, coachData from presencesData might use different key or need mapping
      resteAPayer: resteAPayer
    });
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedCoachForPayment(null);
  };

  const handleSavePayment = () => {
    fetchPresenceData();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Chargement des données...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchPresenceData} className="retry-button">
          Réessayer
        </button>
      </div>
    );
  }

  if (!filteredData) {
    return (
      <div className="error-container">
        <div className="error-message">Aucune donnée disponible</div>
        <button onClick={fetchPresenceData} className="retry-button">
          Charger les données
        </button>
      </div>
    );
  }

  const presencesData = calculatePresences();
  const uniqueActivities = getUniqueActivities();
  const totals = calculateTotals(presencesData);

  // Calcul du grand total des commissions pour le footer
  const totalCommissionGlobal = Object.values(presencesData).reduce((sum, coachData) => {
    let coachTotalRevenue = 0;
    Object.values(coachData.presences).forEach(dateData => {
      Object.values(dateData).forEach(activityData => {
        coachTotalRevenue += activityData.totalPrixSeance;
      });
    });
    return sum + (coachTotalRevenue * (coachData.commissionRate / 100));
  }, 0);

  // Calcul du grand total horaire pour le footer
  const totalHoraireGlobal = Object.values(presencesData).reduce((sum, coachData) => {
    let coachTotalHours = 0;
    Object.values(coachData.presences).forEach(dateData => {
      Object.values(dateData).forEach(activityData => {
        coachTotalHours += (activityData.totalHours || 0);
      });
    });
    return sum + (coachTotalHours * (coachData.hourlyRate || 0));
  }, 0);

  return (
    <div className="presence-coach">
      <div className="header">
        <h2>Tableau de Présence des Coachs</h2>
        <div className="header-actions">
          <button onClick={handleOpenPrint} className="print-button">
            🖨️ Imprimer
          </button>
          <button onClick={fetchPresenceData} className="refresh-button">
            🔄 Actualiser
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="filters-section">
        <h3>🔍 Filtres</h3>

        <div className="filters-grid">
          {/* Filtre par période */}
          <div className="filter-group">
            <label>📅 Période:</label>
            <div className="date-range">
              <input
                type="date"
                value={filters.periodeDe}
                onChange={(e) => handleFilterChange('periodeDe', e.target.value)}
                placeholder="De"
              />
              <span>à</span>
              <input
                type="date"
                value={filters.periodeJusqua}
                onChange={(e) => handleFilterChange('periodeJusqua', e.target.value)}
                placeholder="Jusqu'à"
              />
            </div>
          </div>

          {/* Filtre par jour spécifique */}
          <div className="filter-group">
            <label>📆 Jour spécifique:</label>
            <input
              type="date"
              value={filters.jour}
              onChange={(e) => handleFilterChange('jour', e.target.value)}
            />
          </div>

          {/* Filtre par mois */}
          <div className="filter-group">
            <label>🗓️ Mois:</label>
            <select
              value={filters.mois}
              onChange={(e) => handleFilterChange('mois', e.target.value)}
            >
              <option value="">Tous les mois</option>
              <option value="1">Janvier</option>
              <option value="2">Février</option>
              <option value="3">Mars</option>
              <option value="4">Avril</option>
              <option value="5">Mai</option>
              <option value="6">Juin</option>
              <option value="7">Juillet</option>
              <option value="8">Août</option>
              <option value="9">Septembre</option>
              <option value="10">Octobre</option>
              <option value="11">Novembre</option>
              <option value="12">Décembre</option>
            </select>
          </div>

          {/* Filtre par année */}
          <div className="filter-group">
            <label>Année:</label>
            <select
              value={filters.annee}
              onChange={(e) => handleFilterChange('annee', e.target.value)}
            >
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>
        </div>

        <div className="filter-actions">
          <button onClick={applyFilters} className="apply-button">
            ✅ Appliquer les filtres
          </button>
          <button onClick={resetFilters} className="reset-button">
            🔄 Réinitialiser
          </button>
        </div>
      </div>

      {/* Tableau */}
      <div className="table-container">
        <table className="presence-table">
          <thead>
            <tr>
              <th rowSpan="2" className="coach-header">Coach</th>
              {filteredData.data.dates.map((date, index) => (
                <th key={index} colSpan={uniqueActivities.length} className="date-header">
                  {date}
                </th>
              ))}
              <th rowSpan="2" className="total-header">Total</th>
              <th rowSpan="2" className="total-header" style={{ minWidth: '150px' }}>Total Commission</th>
              <th rowSpan="2" className="total-header" style={{ minWidth: '150px' }}>Total Horaire</th>
              <th rowSpan="2" className="total-header" style={{ minWidth: '120px' }}>Total Versé</th>
              <th rowSpan="2" className="total-header" style={{ minWidth: '120px' }}>Reste à Payer</th>
              <th rowSpan="2" className="total-header">Action</th>
            </tr>
            <tr>
              {filteredData.data.dates.map((date, dateIndex) => (
                uniqueActivities.map((activity, activityIndex) => (
                  <th key={`${dateIndex}-${activityIndex}`} className="activity-header">
                    {activity}
                  </th>
                ))
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredData.data.coaches.map(coach => {
              const coachPresences = presencesData[coach.id];
              let coachTotalSessions = 0;
              let coachTotalPrice = 0;
              let coachTotalHours = 0;

              return (
                <tr key={coach.id} className="coach-row">
                  <td className="coach-name">
                    {coach.prenom} {coach.nom}
                  </td>

                  {filteredData.data.dates.map(date => (
                    uniqueActivities.map(activity => {
                      const data = coachPresences?.presences[date]?.[activity];
                      if (data) {
                        coachTotalSessions += data.sessions;
                        coachTotalPrice += data.totalPrixSeance;
                        coachTotalHours += (data.totalHours || 0);
                      }

                      return (
                        <td key={`${coach.id}-${date}-${activity}`} className="presence-count">
                          {data ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span>
                                {data.sessions} ({data.totalAdherents}/{data.presentAdherents})
                              </span>
                              <span style={{ fontSize: '0.85em', color: '#27ae60', fontWeight: 'bold' }}>
                                {(Math.trunc(data.totalPrixSeance * 1000) / 1000).toFixed(3)} DT
                              </span>
                            </div>
                          ) : '-'}
                        </td>
                      );
                    })
                  ))}

                  <td className="coach-total">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold' }}>{coachTotalSessions}</span>
                      {coachTotalPrice > 0 && (
                        <span style={{ fontSize: '0.85em', color: '#27ae60', fontWeight: 'bold' }}>
                          {(Math.trunc(coachTotalPrice * 1000) / 1000).toFixed(3)} DT
                        </span>
                      )}
                    </div>
                  </td>
                  {/* Total Commission */}
                  <td className="coach-total">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9em', color: '#e67e22', fontWeight: 'bold' }}>
                        {(Math.trunc(((coachTotalPrice * (coachPresences?.commissionRate || 0)) / 100) * 1000) / 1000).toFixed(3)} DT
                      </span>
                      <span style={{ fontSize: '0.7em', color: '#7f8c8d' }}>({coachPresences?.commissionRate || 0}%)</span>
                    </div>
                  </td>
                  {/* Total Horaire */}
                  <td className="coach-total">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9em', color: '#8e44ad', fontWeight: 'bold' }}>
                        {(Math.trunc((coachTotalHours * (coachPresences?.hourlyRate || 0)) * 1000) / 1000).toFixed(3)} DT
                      </span>
                      <span style={{ fontSize: '0.7em', color: '#7f8c8d' }}>
                        {(Math.trunc(coachTotalHours * 1000) / 1000).toFixed(3)}h × {coachPresences?.hourlyRate || 0} DT
                      </span>
                    </div>
                  </td>
                  {/* Total Versé */}
                  <td className="coach-total">
                    <span style={{ fontSize: '0.9em', color: '#3498db', fontWeight: 'bold' }}>
                      {(Math.trunc((coachPresences?.totalPaid || 0) * 1000) / 1000).toFixed(3)} DT
                    </span>
                  </td>
                  {/* Reste à Payer = Total Commission + Total Horaire - Total Versé */}
                  {(() => {
                    const totalCommission = (coachTotalPrice * (coachPresences?.commissionRate || 0)) / 100;
                    const totalHoraire = coachTotalHours * (coachPresences?.hourlyRate || 0);
                    const totalVerse = coachPresences?.totalPaid || 0;
                    const resteAPayer = totalCommission + totalHoraire - totalVerse;
                    return (
                      <td className="coach-total">
                        <span style={{ fontSize: '0.9em', color: resteAPayer > 0 ? '#e74c3c' : '#27ae60', fontWeight: 'bold' }}>
                          {(Math.trunc(resteAPayer * 1000) / 1000).toFixed(3)} DT
                        </span>
                      </td>
                    );
                  })()}
                  <td className="coach-total">
                    <button
                      className="payment-button"
                      onClick={() => {
                        const totalCommission = (coachTotalPrice * (coachPresences?.commissionRate || 0)) / 100;
                        const totalHoraire = coachTotalHours * (coachPresences?.hourlyRate || 0);
                        handleOpenPaymentModal(coachPresences, totalCommission + totalHoraire);
                      }}
                      style={{
                        backgroundColor: '#27ae60',
                        color: 'white',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8em'
                      }}
                    >
                      Payer
                    </button>
                  </td>
                </tr>
              );
            })}

            {/* Ligne des totaux */}
            <tr className="totals-row">
              <td className="totals-label">Total</td>
              {filteredData.data.dates.map(date => (
                uniqueActivities.map(activity => {
                  const data = totals[date]?.[activity];
                  return (
                    <td key={`total-${date}-${activity}`} className="activity-total">
                      {data && data.sessions > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span>
                            {data.sessions} ({data.totalAdherents}/{data.presentAdherents})
                          </span>
                          <span style={{ fontSize: '0.85em', color: '#aef7b2', fontWeight: 'bold' }}>
                            {(Math.trunc(data.totalPrixSeance * 1000) / 1000).toFixed(3)} DT
                          </span>
                        </div>
                      ) : 0}
                    </td>
                  );
                })
              ))}
              <td className="grand-total">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span>
                    {Object.values(totals).reduce((sum, dateTotals) =>
                      sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + activityTotal.sessions, 0), 0
                    )}
                  </span>
                  <span style={{ fontSize: '0.85em', color: '#aef7b2', fontWeight: 'bold' }}>
                    {(Math.trunc(Object.values(totals).reduce((sum, dateTotals) =>
                      sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + activityTotal.totalPrixSeance, 0), 0
                    ) * 1000) / 1000).toFixed(3)} DT
                  </span>
                </div>
              </td>
              <td className="grand-total">
                <span style={{ fontSize: '0.9em', color: '#ffecb3', fontWeight: 'bold' }}>
                  {(Math.trunc(totalCommissionGlobal * 1000) / 1000).toFixed(3)} DT
                </span>
              </td>
              <td className="grand-total">
                <span style={{ fontSize: '0.9em', color: '#ce93d8', fontWeight: 'bold' }}>
                  {(Math.trunc(totalHoraireGlobal * 1000) / 1000).toFixed(3)} DT
                </span>
              </td>
              <td className="grand-total">
                <span style={{ fontSize: '0.9em', color: '#3498db', fontWeight: 'bold' }}>
                  {(Math.trunc(Object.values(presencesData).reduce((sum, coach) => sum + (coach.totalPaid || 0), 0) * 1000) / 1000).toFixed(3)} DT
                </span>
              </td>
              <td className="grand-total">
                <span style={{ fontSize: '0.9em', color: '#e74c3c', fontWeight: 'bold' }}>
                  {
                    (Math.trunc((totalCommissionGlobal + totalHoraireGlobal - Object.values(presencesData).reduce((sum, coach) => sum + (coach.totalPaid || 0), 0)) * 1000) / 1000).toFixed(3)
                  } DT
                </span>
              </td>
              <td className="grand-total"></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Informations */}
      <div className="debug-info">
        <small>
          {filteredData.data.coaches.length} coachs, {filteredData.data.dates.length} dates, {uniqueActivities.length} activités
          {filteredData.data.dates.length === 0 && ' - Aucune donnée correspondante aux filtres'}
        </small>
      </div>

      {/* Dialogue d'impression */}
      {
        showPrintDialog && (
          <PrintPresenceCoach
            open={showPrintDialog}
            onClose={handleClosePrint}
            data={filteredData}
            presencesData={presencesData}
            uniqueActivities={uniqueActivities}
            totals={totals}
            totalCommissionGlobal={totalCommissionGlobal}
          />
        )
      }

      {/* Modal de paiement */}
      {showPaymentModal && (
        <PaymentCoachModal
          open={showPaymentModal}
          onClose={handleClosePaymentModal}
          coach={selectedCoachForPayment}
          onSave={handleSavePayment}
        />
      )}

      <style jsx>{`
        .presence-coach {
          padding: 20px;
          font-family: Arial, sans-serif;
          background-color: #f8f9fa;
          min-height: 100vh;  
        }
        
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }
        
        .header h2 {
          margin: 0;
          color: #2c3e50;
          font-size: 24px;
        }
        
        .header-actions {
          display: flex;
          gap: 10px;
        }
        
        .print-button, .refresh-button, .retry-button, .apply-button, .reset-button {
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        
        .print-button {
          background-color: #27ae60;
          color: white;
        }
        
        .print-button:hover {
          background-color: #219a52;
          transform: translateY(-2px);
        }
        
        .refresh-button, .apply-button {
          background-color: #3498db;
          color: white;
        }
        
        .refresh-button:hover, .apply-button:hover {
          background-color: #2980b9;
          transform: translateY(-2px);
        }
        
        .reset-button {
          background-color: #95a5a6;
          color: white;
          margin-left: 10px;
        }
        
        .reset-button:hover {
          background-color: #7f8c8d;
          transform: translateY(-2px);
        }
        
        .filters-section {
          background: white;
          padding: 25px;
          border-radius: 10px;
          margin-bottom: 25px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          border: 1px solid #e1e8ed;
        }
        
        .filters-section h3 {
          margin-top: 0;
          margin-bottom: 20px;
          color: #2c3e50;
          font-size: 18px;
          border-bottom: 2px solid #3498db;
          padding-bottom: 10px;
        }
        
        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }
        
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .filter-group label {
          font-weight: bold;
          color: #34495e;
          font-size: 14px;
        }
        
        .filter-group input, .filter-group select {
          padding: 10px;
          border: 2px solid #e1e8ed;
          border-radius: 6px;
          font-size: 14px;
          transition: border-color 0.3s ease;
        }
        
        .filter-group input:focus, .filter-group select:focus {
          outline: none;
          border-color: #3498db;
        }
        
        .date-range {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .date-range span {
          color: #7f8c8d;
          font-size: 14px;
          font-weight: bold;
        }
        
        .filter-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding-top: 15px;
          border-top: 1px solid #e1e8ed;
        }
        
        .table-container {
          border: 1px solid #ddd;
          border-radius: 8px;
          background-color: white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          width: 1550px ;  
          display: block;
          overflow-x: scroll !important;
        }
        
        .presence-table {
          // border-collapse: collapse;
          font-size: 12px;
        }
        
        .presence-table th,
        .presence-table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: center;
        }
        
        .coach-header,
        .total-header {
          background-color: #2c3e50;
          color: white;
          font-weight: bold;
          min-width: 120px;
        }
        
        .date-header {
          background-color: #34495e;
          color: white;
          font-weight: bold;
        }
        
        .activity-header {
          background-color: #7f8c8d;
          color: white;
          font-size: 11px;
          min-width: 80px;
        }
        
        .coach-name {
          font-weight: bold;
          background-color: #ecf0f1;
          text-align: left;
          white-space: nowrap;
        }
        
        .coach-row:nth-child(even) {
          background-color: #f8f9fa;
        }
        
        .coach-row:hover {
          background-color: #e9ecef;
        }
        
        .presence-count {
          background-color: white;
        }
        
        .coach-total {
          font-weight: bold;
          background-color: #d5dbdb;
        }
        
        .totals-row {
          background-color: #2c3e50;
          color: white;
          font-weight: bold;
        }
        
        .totals-label {
          text-align: left;
        }
        
        .activity-total {
          background-color: #34495e;
        }
        
        .grand-total {
          background-color: #16a085;
        }
        
        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
          text-align: center;
          background: white;
          border-radius: 10px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        
        .loading {
          font-size: 18px;
          color: #7f8c8d;
        }
        
        .error-message {
          font-size: 18px;
          color: #e74c3c;
          margin-bottom: 20px;
        }
        
        .debug-info {
          margin-top: 15px;
          text-align: center;
          color: #7f8c8d;
          padding: 10px;
          background: white;
          border-radius: 6px;
          border: 1px solid #e1e8ed;
        }
        
        @media (max-width: 768px) {
          .presence-coach {
            padding: 10px;
          }
          
          .filters-grid {
            grid-template-columns: 1fr;
          }
          
          .date-range {
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }
          
          .filter-actions {
            flex-direction: column;
          }
          
          .reset-button {
            margin-left: 0;
          }
          
          .header {
            flex-direction: column;
            align-items: stretch;
          }
          
          .header h2 {
            text-align: center;
          }
        }
      `}</style>
    </div >
  );
}