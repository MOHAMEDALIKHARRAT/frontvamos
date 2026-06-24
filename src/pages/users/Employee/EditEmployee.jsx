import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormControl, Select, MenuItem } from "@mui/material";

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role: "employee",
    hire_date: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`/api/employees/${id}`);
        if (response.ok) {
          const data = await response.json();
          // Filtrer status si présent
          const { status, ...filteredData } = data;
          setFormData(filteredData);
        } else {
          setMessage("Impossible de charger les données.");
        }
      } catch (error) {
        console.error("Erreur:", error);
        setMessage("Erreur lors du chargement de l'employé.");
      }
    };

    fetchEmployee();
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
    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        navigate("/utilisateurs/employees");
      } else {
        setMessage("Erreur lors de la mise à jour.");
      }
    } catch (error) {
      console.error("Erreur:", error);
      setMessage("Erreur serveur.");
    }
  };

  const handleCancel = () => {
    navigate("/utilisateurs/employees");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Modifier l'Employé</CardTitle>
      </CardHeader>
      <CardContent>
        {message && <div className="text-red-500 text-center mb-4">{message}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Prénom"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
          />
          <Input
            placeholder="Nom"
            name="last_name"
            value={formData.last_name}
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
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />

          <div className="space-y-2">
            <label className="font-medium">Rôle</label>
            <FormControl fullWidth>
              <Select
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="coach">Coach</MenuItem>
                <MenuItem value="receptionist">Receptionist</MenuItem>
              </Select>
            </FormControl>
          </div>

          <Input
            type="date"
            name="hire_date"
            value={formData.hire_date}
            onChange={handleChange}
          />

          <div className="flex justify-between">
            <Button type="submit">Mettre à jour</Button>
            <Button type="button" onClick={handleCancel} variant="outline">
              Annuler
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default EditEmployee;