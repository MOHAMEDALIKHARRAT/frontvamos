import { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export function useEcoleData(idEcole) {
  const [boxes, setBoxes] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [emplacements, setEmplacements] = useState([]);
  const [adherents, setAdherents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Lire le token à chaque appel pour avoir la dernière valeur
        const token = localStorage.getItem('authToken');

        if (!token) {
          throw new Error('Token non trouvé. Veuillez vous reconnecter.');
        }

        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        const [boxesRes, coachesRes, emplacementsRes, adherentsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/groups?include=coaches,emplacements,adherentsEcole`, {
            
            headers
          }),
          fetch(`${API_BASE_URL}/api/coaches`, {
            headers
          }),
          fetch(`${API_BASE_URL}/api/emplacements`, {
            headers
          }),
          fetch(`${API_BASE_URL}/api/adherents/Ecole`, {
            headers
          })
        ]);

        // Vérifier si l'erreur est due à un token expiré
        if (boxesRes.status === 401 || coachesRes.status === 401 ||
            emplacementsRes.status === 401 || adherentsRes.status === 401) {
          // Token expiré - rediriger vers la page de connexion
          localStorage.removeItem('authToken');
          throw new Error('Session expirée. Veuillez vous reconnecter.');
        }

        if (!boxesRes.ok || !coachesRes.ok || !emplacementsRes.ok || !adherentsRes.ok) {
          throw new Error('Erreur lors de la récupération des données');
        }

        const [boxesData, coachesData, emplacementsData, adherentsData] = await Promise.all([
          boxesRes.json(),
          coachesRes.json(),
          emplacementsRes.json(),
          adherentsRes.json()
        ]);

        const filteredBoxes = boxesData.filter(box => box.ecole_id == idEcole);
        setBoxes(filteredBoxes);
        setCoaches(coachesData);
        setEmplacements(emplacementsData);
        setAdherents(adherentsData);
        setError(null); // Réinitialiser l'erreur en cas de succès
      } catch (err) {
        setError(err.message);
        // Vous pourriez vouloir rediriger vers la page de login ici
        if (err.message.includes('Session expirée') || err.message.includes('Token non trouvé')) {
          window.location.href = '/login'; // Redirection vers la page de connexion
        }
      } finally {
        setLoading(false);
      }
    };

    if (idEcole) {
      fetchData();
    }
  }, [idEcole]);

  return { boxes, coaches, emplacements, adherents, loading, error, setBoxes };
}