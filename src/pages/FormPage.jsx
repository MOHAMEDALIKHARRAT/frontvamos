import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";

const FormPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    source: "",
    actionId: "1",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    setFormData((prev) => ({ ...prev, actionId: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nom || !formData.prenom || !formData.email || !formData.telephone || !formData.actionId) {
      alert("Tous les champs sont requis.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/prospects`, formData);
      setMessage("Merci ! Votre demande a été envoyée.");
      setFormData({
        nom: "",
        prenom: "",
        email: "",
        telephone: "",
        source: "",
        actionId: "1",
      });
    } catch (error) {
      console.error("Erreur lors de l'envoi :", error);
      setMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1693280040346-270904060466?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
      }}
    >
      <Card className="w-full max-w-lg bg-transparent shadow-lg rounded-xl">
        <div className="bg-white/30 backdrop-blur-lg rounded-xl p-6">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-white">
              Rejoignez Vamos Sport
            </CardTitle>
            <p className="text-sm text-white">
              Remplissez le formulaire et nous vous contacterons !
            </p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {message && (
                <div className="border border-gray-300 bg-white/50 rounded-md p-3 text-center shadow-sm text-white">
                  <span className="font-medium">{message}</span>
                </div>
              )}

              <div>
                <Label className="text-sm text-white">Nom</Label>
                <Input
                  placeholder="Nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label className="text-sm text-white">Prénom</Label>
                <Input
                  placeholder="Prénom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label className="text-sm text-white">Email</Label>
                <Input
                  placeholder="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label className="text-sm text-white">Téléphone</Label>
                <Input
                  placeholder="Téléphone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label className="text-sm text-white">Source</Label>
                <Input
                  placeholder="Source (réseaux sociaux, ami...)"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                />
              </div>

              <div>
                <Label className="text-sm text-white">Action</Label>
                <Select onValueChange={handleSelectChange} value={formData.actionId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Nouveau</SelectItem>
                    <SelectItem value="2">Intéressé</SelectItem>
                    <SelectItem value="3">Contacté</SelectItem>
                    <SelectItem value="4">Inscrit</SelectItem>
                    <SelectItem value="5">Abonné</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between pt-4">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {loading ? "Envoi en cours..." : "Envoyer"}
                </Button>
              </div>

              <div className="pt-2 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate("/")}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Retour à l'accueil
                </Button>
              </div>
            </form>
          </CardContent>
        </div>
      </Card>
    </div>
  );
};

export default FormPage;