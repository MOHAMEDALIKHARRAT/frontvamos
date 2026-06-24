import { useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL;
const token = localStorage.getItem('authToken');

export function useBoxOperations(idEcole, setBoxes, formData, currentBox, modalType) {
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nom: formData.nom,
          description: formData.description,
          ecole_id: parseInt(idEcole),
          coachIds: formData.coaches,
          adherentIds: formData.adherents,
          emplacementIds: formData.emplacements
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création du groupe');
      }

      const newBox = await response.json();
      setBoxes(prevBoxes => [...prevBoxes, newBox]);
      return true;
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la création');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    

    try {
      const response = await fetch(`${API_BASE_URL}/api/groups/${currentBox.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nom: formData.nom,
          description: formData.description,
          coachIds: formData.coaches,
          adherentIds: formData.adherents,
          emplacementIds: formData.emplacements
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        location.reload();
        // throw new Error(errorData.message || 'Erreur lors de la modification du groupe');
      }
  
      const updatedBox = await response.json();
      setBoxes(prevBoxes => prevBoxes.map(box =>
        box.id === currentBox.id ? updatedBox : box
      ));
     
      return true;
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la modification');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (boxId) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/groups/${boxId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression du groupe');
      }

      setBoxes(prevBoxes => prevBoxes.filter(box => box.id !== boxId));
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la suppression');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleAddSubmit,
    handleEditSubmit,
    handleDelete,
    error,
    setError,
    isSubmitting
  };
}