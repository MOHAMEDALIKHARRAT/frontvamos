import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";

const AddEmployee = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [phone, setPhone] = useState("");
  const [hireDate, setHireDate] = useState("");
  const [status, setStatus] = useState("actif");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!firstName || !lastName || !email || !password || !phone || !hireDate) {
      alert("Tous les champs sont requis.");
      return;
    }

    const newEmployee = {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
      role,
      hire_date: hireDate,
      phone,
      status,
    };

    setLoading(true);

    try {
      await axios.post("/api/employees", newEmployee);
      setMessage("Employé ajouté avec succès !");
      navigate("/utilisateurs/employees");
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'employé :", error);
      setMessage("Erreur lors de l'ajout de l'employé.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/utilisateurs/employees");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ajouter un Employé</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {message && <div className="text-center text-green-500">{message}</div>}

          <Input
            placeholder="Prénom"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <Input
            placeholder="Nom"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <Input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            placeholder="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            placeholder="Téléphone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            placeholder="Date d'embauche"
            type="date"
            value={hireDate}
            onChange={(e) => setHireDate(e.target.value)}
          />

          <div className="space-y-2">
            <label className="font-medium">Rôle</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="employee">Employé</option>
              <option value="admin">Admin</option>
              <option value="staff">Coach</option>
              <option value="receptionist">Receptionist</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="font-medium">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="actif">Actif</option>
              <option value="congé">Congé</option>
              <option value="inactif">Inactif</option>
            </select>
          </div>

          <div className="flex justify-between">
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "Ajout en cours..." : "Ajouter l'employé"}
            </Button>
            <Button onClick={handleCancel} variant="outline" type="button">
              Annuler
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddEmployee;