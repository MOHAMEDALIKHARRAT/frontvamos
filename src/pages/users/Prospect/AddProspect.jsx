import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { toast } from "sonner";

const AddProspect = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    source: "",
    statut: "nouveau",        // Valeur par défaut
    remarque: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nom || !formData.prenom || !formData.email || !formData.telephone) {
      toast.error("Les champs Nom, Prénom, Email et Téléphone sont obligatoires.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5000/api/prospects", formData);

      toast.success("Prospect ajouté avec succès !");

      // Redirection avec les nouvelles données
      navigate("/prospects", {
        state: {
          newProspect: {
            id: response.data.id.toString(),
            nom: formData.nom,
            prenom: formData.prenom,
            email: formData.email,
            telephone: formData.telephone,
            source: formData.source,
            statut: formData.statut,
          },
        },
      });
    } catch (error) {
      console.error("Erreur création prospect:", error);
      toast.error(error.response?.data?.error || "Erreur lors de l'ajout du prospect");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/prospects");
  };

  return (
    <Card className="max-w-xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Ajouter un Nouveau Prospect</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nom *</Label>
              <Input
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Prénom *</Label>
              <Input
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Email *</Label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Téléphone *</Label>
            <Input
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Source</Label>
            <Input
              name="source"
              value={formData.source}
              onChange={handleChange}
              placeholder="Facebook, Instagram, Site web..."
            />
          </div>

          <div className="space-y-2">
            <Label>Statut initial</Label>
            <select
              name="statut"
              value={formData.statut}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="nouveau">Nouveau</option>
              <option value="interesse">Intéressé</option>
              <option value="contacte">Contacté</option>
              <option value="inscrit">Inscrit</option>
              <option value="abonne">Abonné</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label>Remarque</Label>
            <textarea
              name="remarque"
              value={formData.remarque}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border rounded-md resize-y"
              placeholder="Ajouter une remarque..."
            />
          </div>

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Ajout en cours..." : "Créer le Prospect"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddProspect;