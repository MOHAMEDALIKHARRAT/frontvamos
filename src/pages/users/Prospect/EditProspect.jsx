import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, Select, MenuItem } from '@mui/material';

const EditProspect = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    source: '',
    actionId: '',
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProspect = async () => {
      try {
        const response = await axios.get(`/api/prospects/${id}`);
        setFormData(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération du prospect :", error);
        setMessage("Erreur lors de la récupération des données du prospect.");
      } finally {
        setLoading(false);
      }
    };

    fetchProspect();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { nom, prenom, email, telephone, actionId } = formData;
    if (!nom || !prenom || !email || !telephone || !actionId) {
      setMessage("Tous les champs obligatoires doivent être remplis.");
      return;
    }

    try {
      // Envoi des données de mise à jour
      const response = await axios.put(`/api/prospects/${id}`, formData);
      if (response.status === 200) {
        setMessage("Prospect mis à jour avec succès !");
        navigate('/prospects');
      } else {
        setMessage("Une erreur est survenue lors de la mise à jour.");
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du prospect :", error);
      setMessage("Erreur lors de la mise à jour du prospect.");
    }
  };

  const handleCancel = () => {
    navigate('/prospects');
  };

  if (loading) {
    return (
      <div className="text-center mt-10 text-lg font-medium">
        Chargement des informations du prospect...
      </div>
    );
  }

  return (
    <Card className="max-w-xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Modifier un Prospect</CardTitle>
      </CardHeader>
      <CardContent>
        {message && <div className="text-center text-red-500">{message}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Nom"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
          />
          <Input
            placeholder="Prénom"
            name="prenom"
            value={formData.prenom}
            onChange={handleChange}
          />
          <Input
            placeholder="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          <Input
            placeholder="Téléphone"
            name="telephone"
            value={formData.telephone}
            onChange={handleChange}
          />
          <Input
            placeholder="Source"
            name="source"
            value={formData.source}
            onChange={handleChange}
          />

          <div className="space-y-2">
            <label className="font-medium">Action</label>
            <FormControl fullWidth>
              <Select
                name="actionId"
                value={formData.actionId}
                onChange={handleChange}
                required
              >
                <MenuItem value="">-- Sélectionner une action --</MenuItem>
                <MenuItem value="1">Nouveau</MenuItem>
                <MenuItem value="2">Contacté</MenuItem>
                <MenuItem value="3">Intéressé</MenuItem>
                <MenuItem value="4">Inscrit</MenuItem>
                <MenuItem value="5">Abandonné</MenuItem>
              </Select>
            </FormControl>
          </div>

          <div className="flex justify-between">
            <Button type="submit">Mettre à jour</Button>
            <Button type="button" onClick={handleCancel} variant="outlined">
              Annuler
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default EditProspect;
