import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const Reservation = () => {
  // Set default selectedDate to today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [pendingDate, setPendingDate] = useState(null);
  const [isDateConfirmOpen, setIsDateConfirmOpen] = useState(false);
  const [emplacements, setEmplacements] = useState([]);
  const [coachs, setCoachs] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [seances, setSeances] = useState([]);
  const [terrainsAvailability, setTerrainsAvailability] = useState([]);
  const [coachesAvailability, setCoachesAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Define time slots with morning and afternoon/evening sections
  const morningSlots = [
    '08:00-09:00',
    '09:00-10:00',
    '10:00-11:00',
    '11:00-12:00',
  ];
  const afternoonSlots = [
    '12:00-13:00',
    '13:00-14:00',
    '14:00-15:00',
    '15:00-16:00',
    '16:00-17:00',
    '17:00-18:00',
    '18:00-19:00',
    '19:00-20:00',
    '20:00-21:00',
    '21:00-22:00',
  ];
  const [showAfternoon, setShowAfternoon] = useState({});

  const formatDateForApi = (date) => date.split('-').join('-');
  const formatDateForDisplay = (date) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(date));
  const formatTimeForApi = (time) => time.includes(':') && !time.endsWith(':00') ? `${time}:00` : time;

  const checkTimeSlotAvailability = async (entityId, date, timeSlot, isCoach = false) => {
    try {
      const [startTime, endTime] = timeSlot.split('-');
      if (startTime >= endTime) {
        throw new Error("L'heure de début doit être antérieure à l'heure de fin.");
      }

      const formattedDate = formatDateForApi(date);
      const formattedStartTime = formatTimeForApi(startTime);
      const formattedEndTime = formatTimeForApi(endTime);
      const endpoint = isCoach ? '/api/seances/check-coach' : '/api/seances/check-emplacement';
      const payload = isCoach
        ? { coachId: entityId, dateSeance: formattedDate, heureDebut: formattedStartTime, heureFin: formattedEndTime }
        : { emplacementId: entityId, dateSeance: formattedDate, heureDebut: formattedStartTime, heureFin: formattedEndTime };

        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Availability check failed:', errorData);
        throw new Error(errorData.message || `Erreur lors de la vérification de la disponibilité: ${response.statusText}`);
      }

      const result = await response.json();
      return result.message === 'Coach disponible' || result.message === 'Emplacement disponible';
    } catch (err) {
      console.error('Erreur lors de la vérification du créneau:', err);
      return false;
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const formattedDate = formatDateForApi(selectedDate);

      const apiCalls = [
        { url: `${import.meta.env.VITE_API_BASE_URL}/emplacements`, name: 'Emplacements' },
        { url: `${import.meta.env.VITE_API_BASE_URL}/coaches`, name: 'Coaches' },
        { url: `${import.meta.env.VITE_API_BASE_URL}/reservations?date=${formattedDate}`, name: 'Reservations' },
        { url: `${import.meta.env.VITE_API_BASE_URL}/seances?date=${formattedDate}`, name: 'Seances' },
        { url: `${import.meta.env.VITE_API_BASE_URL}/seances/check-all-terrains-availability?dateSeance=${formattedDate}`, name: 'Terrains Availability' },
        { url: `${import.meta.env.VITE_API_BASE_URL}/seances/check-all-coaches-availability?dateSeance=${formattedDate}`, name: 'Coaches Availability' },
      ];

      const responses = await Promise.all(
        apiCalls.map(({ url, name }) =>
          fetch(url)
            .then((res) => {
              return res;
            })
            .catch((err) => {
              console.error(`Error fetching ${name}: ${url}`, err);
              return { ok: false, status: 'Network Error', statusText: err.message || 'Network Error' };
            })
        )
      );

      const errors = [];
      responses.forEach((res, index) => {
        if (!res.ok) {
          errors.push(`${apiCalls[index].name} (Status: ${res.status}, ${res.statusText})`);
        }
      });

      if (errors.length > 0) {
        throw new Error(`Échec de la récupération : ${errors.join(', ')}`);
      }

      const [empData, coachData, resData, seanceData, terrainsData, coachesData] = await Promise.all(
        responses.map((res, index) =>
          res.json().catch((err) => {
            console.error(`Error parsing JSON for ${apiCalls[index].name}:`, err);
            return [];
          })
        )
      );


      setEmplacements(Array.isArray(empData) ? empData : []);
      setCoachs(Array.isArray(coachData) ? coachData : []);
      setReservations(Array.isArray(resData) ? resData : []);
      setSeances(Array.isArray(seanceData) ? seanceData : []);
      setTerrainsAvailability(Array.isArray(terrainsData) ? terrainsData : []);
      setCoachesAvailability(Array.isArray(coachesData) ? coachesData : []);
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(err.message || 'Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const getAvailability = (entityId, isCoach = false) => {
    const allSlots = [...morningSlots, ...afternoonSlots];
    const availability = allSlots.map(() => '✓');
    const availabilityData = isCoach ? coachesAvailability : terrainsAvailability;
    const entityKey = isCoach ? 'coachId' : 'terrainId';
    const entity = availabilityData.find((item) => item[entityKey] === entityId);

    if (entity) {
      entity.slots.forEach((slot) => {
        const slotRange = slot.slot;
        const index = allSlots.indexOf(slotRange);
        if (index !== -1) {
          availability[index] = slot.status === 'disponible' ? '✓' : '✗';
        }
      });
    }

    return availability;
  };

  const handleDateChange = (newDate) => {
    setPendingDate(newDate);
    setIsDateConfirmOpen(true);
  };

  const confirmDate = () => {
    if (pendingDate) {
      setSelectedDate(pendingDate);
    }
    setIsDateConfirmOpen(false);
    setPendingDate(null);
  };

  const cancelDateConfirm = () => {
    setIsDateConfirmOpen(false);
    setPendingDate(null);
  };

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  if (loading) return <div className="p-6 text-center text-gray-500">Chargement...</div>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen font-sans">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Disponibilités pour {formatDateForDisplay(selectedDate)}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Affichage des disponibilités de 8h00 à 22h00
        </p>
        <div className="mt-4">
          <label className="block text-sm text-gray-600 mb-1">Sélectionner une date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="p-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-600 rounded-md flex justify-between items-center">
          <span>Erreur : {error}</span>
          <Button onClick={() => setError(null)} className="bg-teal-500 hover:bg-teal-600 text-white">
            Fermer
          </Button>
        </div>
      )}

      <div className="space-y-8">
        {emplacements.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Emplacements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {emplacements.map((emp) => {
                const availability = getAvailability(emp.id, false);
                const show = showAfternoon[emp.id] || false;
                return (
                  <div key={emp.id} className="bg-white p-5 rounded-lg shadow-md">
                    <h3 className="text-md font-medium text-gray-800 mb-3">{emp.nom}</h3>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {morningSlots.map((slot, index) => (
                        <div
                          key={slot}
                          className={`p-3 text-sm rounded-md ${
                            availability[index] === '✓' ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {slot}
                          <br />
                          {availability[index] === '✓' ? 'Disponible' : 'Réservé'}
                        </div>
                      ))}
                      {morningSlots[morningSlots.length - 1] && (
                        <div className="col-span-4 mt-2">
                          <Button
                            onClick={() => setShowAfternoon((prev) => ({ ...prev, [emp.id]: !prev[emp.id] }))}
                            className={`w-full text-sm py-2 rounded-md text-white ${
                              showAfternoon[emp.id]
                                ? 'bg-teal-500 hover:bg-teal-600'
                                : 'bg-teal-400 hover:bg-teal-500'
                            }`}
                          >
                            {showAfternoon[emp.id] ? 'Masquer l’après-midi' : 'Voir disponibilité après-midi'}
                          </Button>
                        </div>
                      )}
                      {showAfternoon[emp.id] && (
                        <>
                          {afternoonSlots.map((slot, index) => {
                            const totalIndex = morningSlots.length + index;
                            return (
                              <div
                                key={slot}
                                className={`p-3 text-sm rounded-md ${
                                  availability[totalIndex] === '✓' ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-100 text-red-600'
                                }`}
                              >
                                {slot}
                                <br />
                                {availability[totalIndex] === '✓' ? 'Disponible' : 'Réservé'}
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>
                    {availability.every(slot => slot === '✗') && (
                      <div className="mt-3 text-sm text-red-600">Aucun créneau disponible</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {coachs.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Coachs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {coachs.map((coach) => {
                const availability = getAvailability(coach.id, true);
                const show = showAfternoon[coach.id] || false;
                return (
                  <div key={coach.id} className="bg-white p-5 rounded-lg shadow-md">
                    <h3 className="text-md font-medium text-gray-800 mb-3">{`${coach.prenom} ${coach.nom}`}</h3>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {morningSlots.map((slot, index) => (
                        <div
                          key={slot}
                          className={`p-3 text-sm rounded-md ${
                            availability[index] === '✓' ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {slot}
                          <br />
                          {availability[index] === '✓' ? 'Disponible' : 'Réservé'}
                        </div>
                      ))}
                      {morningSlots[morningSlots.length - 1] && (
                        <div className="col-span-4 mt-2">
                          <Button
                            onClick={() => setShowAfternoon((prev) => ({ ...prev, [coach.id]: !prev[coach.id] }))}
                            className={`w-full text-sm py-2 rounded-md text-white ${
                              showAfternoon[coach.id]
                                ? 'bg-teal-500 hover:bg-teal-600'
                                : 'bg-teal-400 hover:bg-teal-500'
                            }`}
                          >
                            {showAfternoon[coach.id] ? 'Masquer l’après-midi' : 'Voir disponibilité après-midi'}
                          </Button>
                        </div>
                      )}
                      {showAfternoon[coach.id] && (
                        <>
                          {afternoonSlots.map((slot, index) => {
                            const totalIndex = morningSlots.length + index;
                            return (
                              <div
                                key={slot}
                                className={`p-3 text-sm rounded-md ${
                                  availability[totalIndex] === '✓' ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-100 text-red-600'
                                }`}
                              >
                                {slot}
                                <br />
                                {availability[totalIndex] === '✓' ? 'Disponible' : 'Réservé'}
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>
                    {availability.every(slot => slot === '✗') && (
                      <div className="mt-3 text-sm text-red-600">Aucun créneau disponible</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(emplacements.length === 0 && coachs.length === 0 && !loading && !error) && (
          <div className="p-4 bg-yellow-100 text-yellow-700 rounded-md text-center">
            Aucun emplacement ni coach disponible pour cette date.
          </div>
        )}
      </div>

      <Dialog open={isDateConfirmOpen} onOpenChange={setIsDateConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la date</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Voulez-vous confirmer la date sélectionnée : <strong>{pendingDate ? formatDateForDisplay(pendingDate) : ''}</strong> ?</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelDateConfirm}>
              Annuler
            </Button>
            <Button variant="outline" onClick={confirmDate}>
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Reservation;