import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './Performance.css';
import { RadarChart } from '@mui/x-charts/RadarChart';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import PrintIcon from '@mui/icons-material/Print';

export default function Performance() {
  const token = localStorage.getItem('authToken');
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { id } = useParams();
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adherentInfo, setAdherentInfo] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    adherent_id: id,
    taille: '',
    poids_kg: '',
    imc_percent: '',
    graisse_percent: '',
    eau_percent: '',
    muscle_percent: '',
    os_percent: '',
    bwr_kcal: '',
    awr_kcal: '',
    fr_repos_bpm: '',
    ta_mmhg: '',
    spo2_percent: '',
    souplesse_reflexe: '',
    souplesse_acceleration_10m: '',
    souplesse_acceleration_20m: '',
    force_lancer_ballon_1_main: '',
    force_lancer_ballon_2_main: '',
    elasticite_cmj_sj: '',
    puissance_5_jump_test: '',
    agilite_t_test: '',
    aerobie_vo2max: '',
    date_mesure: new Date().toISOString().split('T')[0]
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // État pour la modale d'impression/PDF
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedPerformance, setSelectedPerformance] = useState(null);

  useEffect(() => {
    if (id) {
      fetchAdherentInfo();
      fetchPerformances();
    }
  }, [id]);

  const fetchAdherentInfo = async () => {
    try {
      const response = await axios.get(`/api/adherents/${id}`);
      setAdherentInfo(response.data.data);
    } catch (error) {
      console.error('Erreur chargement adhérent:', error);
    }
  };

  const fetchPerformances = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/performences/adherent/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });
      setPerformances(response.data.data || []);
    } catch (error) {
      console.error('Erreur chargement performances:', error);
      setPerformances([]);
    } finally {
      setLoading(false);
    }
  };

  // Pagination côté frontend
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPerformances = performances.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(performances.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/performences/${editingId}`, formData , {
            headers: {
            'Authorization': `Bearer ${token}`
          },
        });
      } else {
        await axios.post(`${API_BASE_URL}/performences`, formData , {
          headers: {
            'Authorization': `Bearer ${token}`
          },
        });
      }

      // Réinitialiser le formulaire
      setFormData({
        adherent_id: id,
        taille: '',
        poids_kg: '',
        imc_percent: '',
        graisse_percent: '',
        eau_percent: '',
        muscle_percent: '',
        os_percent: '',
        bwr_kcal: '',
        awr_kcal: '',
        fr_repos_bpm: '',
        ta_mmhg: '',
        spo2_percent: '',
        souplesse_reflexe: '',
        souplesse_acceleration_10m: '',
        souplesse_acceleration_20m: '',
        force_lancer_ballon_1_main: '',
        force_lancer_ballon_2_main: '',
        elasticite_cmj_sj: '',
        puissance_5_jump_test: '',
        agilite_t_test: '',
        aerobie_vo2max: '',
        date_mesure: new Date().toISOString().split('T')[0]
      });
      setEditingId(null);
      setShowForm(false);
      fetchPerformances();
    } catch (error) {
      console.error('Erreur sauvegarde performance:', error);
      alert('Erreur lors de la sauvegarde: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (performance) => {
    setFormData({
      adherent_id: id,
      taille: performance.taille,
      poids_kg: performance.poids_kg,
      imc_percent: performance.imc_percent,
      graisse_percent: performance.graisse_percent,
      eau_percent: performance.eau_percent,
      muscle_percent: performance.muscle_percent,
      os_percent: performance.os_percent,
      bwr_kcal: performance.bwr_kcal,
      awr_kcal: performance.awr_kcal,
      fr_repos_bpm: performance.fr_repos_bpm,
      ta_mmhg: performance.ta_mmhg,
      spo2_percent: performance.spo2_percent,
        souplesse_reflexe: performance.souplesse_reflexe,
        souplesse_acceleration_10m: performance.souplesse_acceleration_10m,
        souplesse_acceleration_20m: performance.souplesse_acceleration_20m,
        force_lancer_ballon_1_main: performance.force_lancer_ballon_1_main,
        force_lancer_ballon_2_main: performance.force_lancer_ballon_2_main,
        elasticite_cmj_sj: performance.elasticite_cmj_sj,
        puissance_5_jump_test: performance.puissance_5_jump_test,
        agilite_t_test: performance.agilite_t_test,
        aerobie_vo2max: performance.aerobie_vo2max,
      date_mesure: performance.date_mesure.split('T')[0]
    });
    setEditingId(performance.id);
    setShowForm(true);
  };

  const handleDelete = async (performanceId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette performance ?')) {
      try {
        await axios.delete(`${API_BASE_URL}/performences/${performanceId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
        });
        fetchPerformances();
      } catch (error) {
        console.error('Erreur suppression:', error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  const calculateIMC = () => {
    if (formData.taille && formData.poids_kg) {
      const tailleM = formData.taille / 100;
      const imc = formData.poids_kg / (tailleM * tailleM);
      setFormData({
        ...formData,
        imc_percent: imc.toFixed(2)
      });
    }
  };

  const prefillWithLastValues = () => {
    if (performances.length > 0) {
      const lastPerformance = performances[0];
      setFormData({
        ...formData,
        taille: lastPerformance.taille || '',
        poids_kg: lastPerformance.poids_kg || '',
        imc_percent: lastPerformance.imc_percent || '',
        graisse_percent: lastPerformance.graisse_percent || '',
        eau_percent: lastPerformance.eau_percent || '',
        muscle_percent: lastPerformance.muscle_percent || '',
        os_percent: lastPerformance.os_percent || '',
        bwr_kcal: lastPerformance.bwr_kcal || '',
        awr_kcal: lastPerformance.awr_kcal || '',
        fr_repos_bpm: lastPerformance.fr_repos_bpm || '',
        ta_mmhg: lastPerformance.ta_mmhg || '',
        spo2_percent: lastPerformance.spo2_percent || '',
        souplesse_reflexe: lastPerformance.souplesse_reflexe || '',
        souplesse_acceleration_10m: lastPerformance.souplesse_acceleration_10m || '',
        souplesse_acceleration_20m: lastPerformance.souplesse_acceleration_20m || '',
        force_lancer_ballon_1_main: lastPerformance.force_lancer_ballon_1_main || '',
        force_lancer_ballon_2_main: lastPerformance.force_lancer_ballon_2_main || '',
        elasticite_cmj_sj: lastPerformance.elasticite_cmj_sj || '',
        puissance_5_jump_test: lastPerformance.puissance_5_jump_test || '',
        agilite_t_test: lastPerformance.agilite_t_test || '',
        aerobie_vo2max: lastPerformance.aerobie_vo2max || ''
      });
    }
  };

  // ================== FONCTIONS D'IMPRESSION/PDF ==================
  const openPrintModal = (performance) => {
    setSelectedPerformance(performance);
    setPrintModalOpen(true);
  };

  const closePrintModal = () => {
    setPrintModalOpen(false);
    setSelectedPerformance(null);
  };

  const handlePrint = () => {
    if (!selectedPerformance) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');

    // Préparer les données pour le radar
    const radarData = prepareRadarData(selectedPerformance);

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Analyse Radar - ${adherentInfo?.prenom} ${adherentInfo?.nom}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Roboto', sans-serif;
              background: white;
              padding: 30px;
              color: #333;
            }
            
            .print-container {
              max-width: 800px;
              margin: 0 auto;
            }
            
            .header {
              text-align: center;
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 3px solid #1976d2;
            }
            
            .main-title {
              font-size: 28px;
              font-weight: 700;
              color: #1976d2;
              margin-bottom: 10px;
            }
            
            .client-info {
              font-size: 18px;
              color: #666;
              margin-bottom: 5px;
            }
            
            .date-info {
              font-size: 14px;
              color: #999;
            }
            
            .content-section {
              margin-bottom: 40px;
            }
            
            .section-title {
              font-size: 20px;
              font-weight: 600;
              color: #333;
              margin-bottom: 20px;
              padding-bottom: 10px;
              border-bottom: 2px solid #eee;
            }
            
            .radar-container {
              height: 400px;
              display: flex;
              justify-content: center;
              align-items: center;
              margin: 30px 0;
            }
            
            .radar-svg {
              width: 100%;
              height: 100%;
            }
            
            .data-table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            
            .data-table th {
              background: #1976d2;
              color: white;
              padding: 12px;
              text-align: left;
              font-weight: 500;
            }
            
            .data-table td {
              padding: 12px;
              border-bottom: 1px solid #eee;
            }
            
            .data-table tr:nth-child(even) {
              background: #f9f9f9;
            }
            
            .summary {
              background: #f5f5f5;
              padding: 20px;
              border-radius: 10px;
              margin-top: 30px;
            }
            
            .summary-item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              padding: 8px 0;
              border-bottom: 1px dashed #ddd;
            }
            
            .footer {
              margin-top: 50px;
              padding-top: 20px;
              border-top: 2px solid #ddd;
              text-align: center;
              color: #777;
              font-size: 12px;
            }
            
            @media print {
              @page {
                margin: 0 !important;
              }
              body {
                padding: 15px !important;
                margin: 10mm !important;
              }
              
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            <div class="header">
              <h1 class="main-title">ANALYSE DE COMPOSITION CORPORELLE</h1>
              <div class="client-info">${adherentInfo?.prenom} ${adherentInfo?.nom}</div>
              <div class="date-info">Date: ${new Date(selectedPerformance.date_mesure).toLocaleDateString('fr-FR')}</div>
            </div>
            
            <div class="content-section">
              <h2 class="section-title">Diagramme Radar</h2>
              <div class="radar-container">
                <!-- Le radar sera dessiné par le script -->
                <svg class="radar-svg" id="radar-svg"></svg>
              </div>
            </div>
            
            <div class="content-section">
              <h2 class="section-title">Données Détailées</h2>
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Paramètre</th>
                    <th>Valeur</th>
                    <th>Unité</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Poids</td>
                    <td>${selectedPerformance.poids_kg}</td>
                    <td>kg</td>
                  </tr>
                  <tr>
                    <td>Taille</td>
                    <td>${selectedPerformance.taille}</td>
                    <td>cm</td>
                  </tr>
                  <tr>
                    <td>IMC</td>
                    <td>${selectedPerformance.imc_percent}</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Graisse Corporelle</td>
                    <td>${selectedPerformance.graisse_percent}</td>
                    <td>%</td>
                  </tr>
                  <tr>
                    <td>Masse Musculaire</td>
                    <td>${selectedPerformance.muscle_percent}</td>
                    <td>%</td>
                  </tr>
                  <tr>
                    <td>Eau Corporelle</td>
                    <td>${selectedPerformance.eau_percent}</td>
                    <td>%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div class="summary">
              <h2 class="section-title">Résumé</h2>
              ${generateSummary(selectedPerformance)}
            </div>
            
            <div class="footer">
              <p>Tanita MC-780 - Système d'analyse de composition corporelle</p>
            </div>
          </div>
          
          <script>
            // Fonction pour dessiner le radar
            function drawRadar() {
              const svg = document.getElementById('radar-svg');
              const width = svg.clientWidth;
              const height = svg.clientHeight;
              const centerX = width / 2;
              const centerY = height / 2;
              const radius = Math.min(width, height) * 0.35;
              
              // Données du radar
              const metrics = ${JSON.stringify(radarData.metrics)};
              const data = ${JSON.stringify(radarData.data)};
              const maxValue = ${radarData.max};
              
              // Nettoyer le SVG
              svg.innerHTML = '';
              
              // Dessiner les cercles concentriques
              for (let i = 1; i <= 5; i++) {
                const circleRadius = (radius / 5) * i;
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', centerX);
                circle.setAttribute('cy', centerY);
                circle.setAttribute('r', circleRadius);
                circle.setAttribute('fill', 'none');
                circle.setAttribute('stroke', '#e0e0e0');
                circle.setAttribute('stroke-width', '1');
                svg.appendChild(circle);
              }
              
              // Dessiner les axes
              const angleStep = (2 * Math.PI) / metrics.length;
              
              for (let i = 0; i < metrics.length; i++) {
                const angle = i * angleStep - Math.PI / 2;
                const x = centerX + radius * Math.cos(angle);
                const y = centerY + radius * Math.sin(angle);
                
                // Ligne de l'axe
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', centerX);
                line.setAttribute('y1', centerY);
                line.setAttribute('x2', x);
                line.setAttribute('y2', y);
                line.setAttribute('stroke', '#bdbdbd');
                line.setAttribute('stroke-width', '1');
                svg.appendChild(line);
                
                // Label
                const labelX = centerX + (radius + 30) * Math.cos(angle);
                const labelY = centerY + (radius + 30) * Math.sin(angle);
                
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', labelX);
                text.setAttribute('y', labelY);
                text.setAttribute('text-anchor', 'middle');
                text.setAttribute('dominant-baseline', 'middle');
                text.setAttribute('font-size', '12');
                text.setAttribute('fill', '#333');
                text.textContent = metrics[i];
                svg.appendChild(text);
              }
              
              // Dessiner le polygone des données
              const points = [];
              
              for (let i = 0; i < data.length; i++) {
                const value = data[i];
                const normalizedValue = (value / maxValue) * radius;
                const angle = i * angleStep - Math.PI / 2;
                const x = centerX + normalizedValue * Math.cos(angle);
                const y = centerY + normalizedValue * Math.sin(angle);
                points.push(x + ',' + y);
              }
              
              const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
              polygon.setAttribute('points', points.join(' '));
              polygon.setAttribute('fill', 'rgba(25, 118, 210, 0.3)');
              polygon.setAttribute('stroke', '#1976d2');
              polygon.setAttribute('stroke-width', '2');
              svg.appendChild(polygon);
              
              // Ajouter les points
              for (let i = 0; i < data.length; i++) {
                const value = data[i];
                const normalizedValue = (value / maxValue) * radius;
                const angle = i * angleStep - Math.PI / 2;
                const x = centerX + normalizedValue * Math.cos(angle);
                const y = centerY + normalizedValue * Math.sin(angle);
                
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', x);
                circle.setAttribute('cy', y);
                circle.setAttribute('r', '4');
                circle.setAttribute('fill', '#1976d2');
                svg.appendChild(circle);
                
                // Valeur
                const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                valueText.setAttribute('x', x);
                valueText.setAttribute('y', y - 10);
                valueText.setAttribute('text-anchor', 'middle');
                valueText.setAttribute('font-size', '10');
                valueText.setAttribute('fill', '#1976d2');
                valueText.setAttribute('font-weight', 'bold');
                valueText.textContent = value;
                svg.appendChild(valueText);
              }
            }
            
            // Appeler drawRadar après le chargement
            window.onload = function() {
              drawRadar();
              // Auto-impression après un délai
              setTimeout(() => {
                window.print();
              }, 500);
            };
            
            // Fermer après impression
            window.onafterprint = function() {
              setTimeout(() => {
                window.close();
              }, 1000);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.title = " ";
    printWindow.document.close();
  };

  const handleGeneratePDF = async () => {
    if (!selectedPerformance) return;

    try {
      // Préparer les données pour le PDF
      const radarData = prepareRadarData(selectedPerformance);

      // Ici vous pouvez intégrer une bibliothèque PDF comme jsPDF
      // ou envoyer les données à un backend pour générer le PDF

      // Pour l'instant, nous allons afficher un message
      alert('Génération PDF - Cette fonctionnalité nécessite l\'intégration d\'une bibliothèque PDF (ex: jsPDF)');

      // Exemple avec jsPDF (à installer et importer)
      /*
      import jsPDF from 'jspdf';
      
      const doc = new jsPDF();
      doc.text('Analyse de Composition Corporelle', 20, 20);
      doc.text(\`Client: \${adherentInfo?.prenom} \${adherentInfo?.nom}\`, 20, 30);
      doc.text(\`Date: \${new Date(selectedPerformance.date_mesure).toLocaleDateString('fr-FR')}\`, 20, 40);
      // ... ajouter plus de contenu ...
      doc.save(\`analyse-\${adherentInfo?.prenom}-\${adherentInfo?.nom}.pdf\`);
      */

    } catch (error) {
      console.error('Erreur génération PDF:', error);
      alert('Erreur lors de la génération du PDF');
    }
  };

  // Fonction pour préparer les données du radar
  const prepareRadarData = (performance) => {
    // Utiliser les valeurs réelles ou des valeurs par défaut
    const poids = parseFloat(performance.poids_kg) || 65;
    const muscle = parseFloat(performance.muscle_percent) || 40;
    const graisse = parseFloat(performance.graisse_percent) || 16;
    const eau = parseFloat(performance.eau_percent) || 60;
    const os = parseFloat(performance.os_percent) || 3.5;
    const imc = parseFloat(performance.imc_percent) || 22;

    return {
      metrics: ['Masse Musculaire', 'Graisse Corporelle', 'Eau Corporelle', 'Masse Osseuse', 'IMC', 'Endurance'],
      data: [
        muscle * 2, // Normalisé sur 80
        graisse * 3, // Normalisé sur 48
        eau * 1.2, // Normalisé sur 72
        os * 15, // Normalisé sur 52.5
        imc * 4, // Normalisé sur 88
        70 // Endurance (valeur fictive)
      ],
      max: 120
    };
  };

  // Fonction pour générer le résumé HTML - CORRIGÉE
  const generateSummary = (performance) => {
    const imc = parseFloat(performance.imc_percent);
    let imcStatus = '';

    if (imc < 18.5) imcStatus = 'Insuffisance pondérale';
    else if (imc < 25) imcStatus = 'Poids normal';
    else if (imc < 30) imcStatus = 'Surpoids';
    else imcStatus = 'Obésité';

    return `
        <div class="summary-item">
          <span>État de l'IMC:</span>
          <span>${imcStatus}</span>
        </div>
        <div class="summary-item">
          <span>Évaluation générale:</span>
          <span>Condition physique satisfaisante</span>
        </div>
        <div class="summary-item">
          <span>Recommandations:</span>
          <span>Maintenir l'activité physique régulière</span>
        </div>
      `;
  };

  // ================== COMPOSANT RADAR CHART ==================
  const RadarChartComponent = ({ performance }) => {
    const radarData = prepareRadarData(performance);

    return (
      <Box sx={{ width: '100%', height: 300, mb: 3 }}>
        <RadarChart
          height={300}
          series={[
            {
              label: adherentInfo?.prenom || 'Client',
              data: radarData.data,
              color: '#1976d2'
            }
          ]}
          radar={{
            max: radarData.max,
            metrics: radarData.metrics,
          }}
          grid={{ horizontal: true }}
        />
      </Box>
    );
  };

  return (
    <div className="performance-container">
      {/* En-tête avec informations de l'adhérent */}
      {adherentInfo && (
        <div className="adherent-header">
          <h2>Performances de {adherentInfo.prenom} {adherentInfo.nom}</h2>
          <p>Email: {adherentInfo.email} | Téléphone: {adherentInfo.phone}</p>
        </div>
      )}

      {/* Bouton pour ajouter une nouvelle performance */}
      <div className="performance-actions">
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            if (!showForm) prefillWithLastValues();
          }}
        >
          {showForm ? 'Masquer le formulaire' : 'Nouvelle Performance'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={prefillWithLastValues}
          disabled={performances.length === 0}
        >
          Pré-remplir avec dernière mesure
        </button>
      </div>

      {/* FORMULAIRE COMPLET AVEC TOUS LES INPUTS */}
      {showForm && (
        <form className="performance-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Modifier Performance' : 'Nouvelle Performance'}</h3>

          <div className="form-section">
            <h4 className="form-section-title">Données corporelles</h4>

            <div className="form-row">
              <div className="form-group">
                <label>Date de mesure:</label>
                <input
                  type="date"
                  name="date_mesure"
                  value={formData.date_mesure}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Taille (cm):</label>
                <input
                  type="number"
                  step="0.1"
                  name="taille"
                  value={formData.taille}
                  onChange={handleInputChange}
                  onBlur={calculateIMC}
                  required
                />
              </div>

              <div className="form-group">
                <label>Poids (kg):</label>
                <input
                  type="number"
                  step="0.1"
                  name="poids_kg"
                  value={formData.poids_kg}
                  onChange={handleInputChange}
                  onBlur={calculateIMC}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>IMC (%):</label>
                <input
                  type="number"
                  step="0.01"
                  name="imc_percent"
                  value={formData.imc_percent}
                  onChange={handleInputChange}
                  readOnly
                  className="readonly-input"
                />
              </div>

              <div className="form-group">
                <label>Graisse (%):</label>
                <input
                  type="number"
                  step="0.1"
                  name="graisse_percent"
                  value={formData.graisse_percent}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Eau (%):</label>
                <input
                  type="number"
                  step="0.1"
                  name="eau_percent"
                  value={formData.eau_percent}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Muscle (%):</label>
                <input
                  type="number"
                  step="0.1"
                  name="muscle_percent"
                  value={formData.muscle_percent}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Os (%):</label>
                <input
                  type="number"
                  step="0.1"
                  name="os_percent"
                  value={formData.os_percent}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>BWR (kcal):</label>
                <input
                  type="number"
                  name="bwr_kcal"
                  value={formData.bwr_kcal}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>AWR (kcal):</label>
                <input
                  type="number"
                  name="awr_kcal"
                  value={formData.awr_kcal}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Fréquence Repos (bpm):</label>
                <input
                  type="number"
                  name="fr_repos_bpm"
                  value={formData.fr_repos_bpm}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>TA (mmHg):</label>
                <input
                  type="text"
                  name="ta_mmhg"
                  value={formData.ta_mmhg}
                  onChange={handleInputChange}
                  placeholder="120/80"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>SPO2 (%):</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  name="spo2_percent"
                  value={formData.spo2_percent}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4 className="form-section-title">Données physiques</h4>

            <div className="form-row">
              <div className="form-group">
                <label>Souplesse / Réflexe:</label>
                <input
                  type="number"
                  step="0.01"
                  name="souplesse_reflexe"
                  value={formData.souplesse_reflexe}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Souplesse Accélération 10m:</label>
                <input
                  type="number"
                  step="0.01"
                  name="souplesse_acceleration_10m"
                  value={formData.souplesse_acceleration_10m}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Souplesse Accélération 20m:</label>
                <input
                  type="number"
                  step="0.01"
                  name="souplesse_acceleration_20m"
                  value={formData.souplesse_acceleration_20m}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Force lancer ballon 1 main:</label>
                <input
                  type="number"
                  step="0.01"
                  name="force_lancer_ballon_1_main"
                  value={formData.force_lancer_ballon_1_main}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Force lancer ballon 2 mains:</label>
                <input
                  type="number"
                  step="0.01"
                  name="force_lancer_ballon_2_main"
                  value={formData.force_lancer_ballon_2_main}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Élasticité CMJ/SJ:</label>
                <input
                  type="number"
                  step="0.01"
                  name="elasticite_cmj_sj"
                  value={formData.elasticite_cmj_sj}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Puissance 5 jump test:</label>
                <input
                  type="number"
                  step="0.01"
                  name="puissance_5_jump_test"
                  value={formData.puissance_5_jump_test}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Agilité T-Test:</label>
                <input
                  type="number"
                  step="0.01"
                  name="agilite_t_test"
                  value={formData.agilite_t_test}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Aérobie VO2max:</label>
                <input
                  type="number"
                  step="0.01"
                  name="aerobie_vo2max"
                  value={formData.aerobie_vo2max}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success">
              {editingId ? 'Mettre à jour' : 'Enregistrer'}
            </button>
            <button
              type="button"
              className="btn btn-cancel"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                  adherent_id: id,
                  taille: '',
                  poids_kg: '',
                  imc_percent: '',
                  graisse_percent: '',
                  eau_percent: '',
                  muscle_percent: '',
                  os_percent: '',
                  bwr_kcal: '',
                  awr_kcal: '',
                  fr_repos_bpm: '',
                  ta_mmhg: '',
                  spo2_percent: '',
                  souplesse_reflexe: '',
                  souplesse_acceleration_10m: '',
                  souplesse_acceleration_20m: '',
                  force_lancer_ballon_1_main: '',
                  force_lancer_ballon_2_main: '',
                  elasticite_cmj_sj: '',
                  puissance_5_jump_test: '',
                  agilite_t_test: '',
                  aerobie_vo2max: '',
                  date_mesure: new Date().toISOString().split('T')[0]
                });
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Tableau des performances */}
      <div className="performance-table-container">
        {loading ? (
          <div className="loading">Chargement...</div>
        ) : performances.length === 0 ? (
          <div className="no-data">Aucune performance enregistrée</div>
        ) : (
          <>
            <div className="table-header">
              <h3>Historique des performances ({performances.length} mesures)</h3>
            </div>
            <table className="performance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Poids (kg)</th>
                  <th>Taille (cm)</th>
                  <th>IMC</th>
                  <th>Graisse %</th>
                  <th>Muscle %</th>
                  <th>Fréquence</th>
                  <th>TA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPerformances.map((performance) => (
                  <tr key={performance.id}>
                    <td>{new Date(performance.date_mesure).toLocaleDateString('fr-FR')}</td>
                    <td>{performance.poids_kg}</td>
                    <td>{performance.taille}</td>
                    <td>{performance.imc_percent}</td>
                    <td>{performance.graisse_percent}</td>
                    <td>{performance.muscle_percent}</td>
                    <td>{performance.fr_repos_bpm}</td>
                    <td>{performance.ta_mmhg}</td>
                    <td className="action-buttons">
                      <button
                        className="btn btn-edit"
                        onClick={() => handleEdit(performance)}
                        title="Modifier"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-print"
                        onClick={() => openPrintModal(performance)}
                        title="Imprimer/PDF"
                      >
                        🖨️
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => handleDelete(performance.id)}
                        title="Supprimer"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination côté frontend */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  ← Précédent
                </button>

                <div className="page-numbers">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page =>
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    )
                    .map((page, index, array) => (
                      <React.Fragment key={page}>
                        {index > 0 && array[index - 1] !== page - 1 && <span>...</span>}
                        <button
                          onClick={() => handlePageChange(page)}
                          className={currentPage === page ? 'active' : ''}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Suivant →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modale d'impression/PDF */}
      <Dialog
        open={printModalOpen}
        onClose={closePrintModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" component="div">
            Exporter l'analyse
          </Typography>
          <Typography variant="subtitle2" color="text.secondary">
            {selectedPerformance && new Date(selectedPerformance.date_mesure).toLocaleDateString('fr-FR')}
          </Typography>
        </DialogTitle>

        <DialogContent>
          {selectedPerformance && (
            <Box sx={{ mt: 2 }}>
              {/* Diagramme Radar en prévisualisation */}
              <Typography variant="h6" gutterBottom>
                Diagramme Radar
              </Typography>
              <RadarChartComponent performance={selectedPerformance} />

              {/* Résumé des données */}
              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Données de l'analyse
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Poids</Typography>
                  <Typography variant="body1">{selectedPerformance.poids_kg} kg</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Taille</Typography>
                  <Typography variant="body1">{selectedPerformance.taille} cm</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">IMC</Typography>
                  <Typography variant="body1">{selectedPerformance.imc_percent}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Graisse</Typography>
                  <Typography variant="body1">{selectedPerformance.graisse_percent}%</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Muscle</Typography>
                  <Typography variant="body1">{selectedPerformance.muscle_percent}%</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Eau</Typography>
                  <Typography variant="body1">{selectedPerformance.eau_percent}%</Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={closePrintModal} variant="outlined">
            Annuler
          </Button>
          <Button
            onClick={handleGeneratePDF}
            variant="contained"
            color="secondary"
            startIcon={<PictureAsPdfIcon />}
          >
            Générer PDF
          </Button>
          <Button
            onClick={handlePrint}
            variant="contained"
            color="primary"
            startIcon={<PrintIcon />}
          >
            Imprimer
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}