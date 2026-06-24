import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
import CalendarPage from './calendrier';

// Configure axios base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;

const CalendarSection = () => {
    const [loading, setLoading] = useState(true);
    const [emplacements, setEmplacements] = useState([]);


    useEffect(() => {
        const fetchEmplacements = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${API_BASE_URL}/api/emplacements`);
                setEmplacements(data);
            } catch (error) {
                console.error("Error fetching emplacements:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEmplacements();
    }, []);

    const [activeEmplacementId, setActiveEmplacementId] = useState(null);

    // Set default active tab when data loads
    useEffect(() => {
        if (emplacements.length > 0 && !activeEmplacementId) {
            // Try to find one with "padel" in the name, otherwise take the first one
            const defaultEmp = emplacements.find(e => e.nom && e.nom.toLowerCase().includes('padel')) || emplacements[0];
            setActiveEmplacementId(defaultEmp ? defaultEmp.id : null);
        }
    }, [emplacements, activeEmplacementId]);

    const selectedEmplacement = emplacements.find(e => e.id === activeEmplacementId);

    return (
        <section className="py-16 bg-gradient-to-b from-white to-gray-50" id="planning">
            <div className="container mx-auto px-2 max-w-[98%]">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h2 style={{ color: "#111" }} className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
                        Consultez nos disponibilités
                    </h2>
                </div>

                {/* Emplacements Tabs Control */}
                {emplacements.length > 0 && (
                    <div className="flex justify-center mb-10 overflow-x-auto">
                        <div className="flex border-b border-gray-200 w-full min-w-max md:w-auto">
                            {emplacements.map((emplacement) => (
                                <button
                                    key={emplacement.id}
                                    onClick={() => setActiveEmplacementId(emplacement.id)}
                                    className={`
                                        relative px-8 py-4 text-sm md:text-base font-medium transition-colors duration-200 focus:outline-none whitespace-nowrap -mb-px z-10
                                        ${activeEmplacementId === emplacement.id
                                            ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                                            : 'text-gray-500 border-b-2 border-transparent hover:text-gray-700 hover:border-gray-300'}
                                    `}
                                >
                                    {emplacement.nom}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="flex flex-col items-center justify-center h-[500px] gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-amber-500" />
                        <p className="text-gray-500 font-medium">Chargement des disponibilités...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center min-h-[500px] gap-4 bg-white">
                        {selectedEmplacement ? (
                            <div key={selectedEmplacement.id} className="w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 min-h-[600px] transition-all duration-500">
                                {/* Card Header */}
                                <div className="bg-gray-50/50 border-b border-gray-100 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex flex-col items-center">
                                            <h3 style={{ color: "#111" }} className="font-bold text-gray-900 text-lg">Calendrier - {selectedEmplacement.nom}</h3>
                                            <p className="text-sm text-gray-500 hidden md:block">
                                                {selectedEmplacement.nombre_terrains} terrain(s) disponible(s) • Séances de {selectedEmplacement.duree_seance} min
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-amber-600 font-bold text-xl">{parseFloat(selectedEmplacement.tarif_seance).toFixed(2)} DNT <span className="text-sm text-gray-500 font-normal">/ séance</span></p>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-0">
                                    <div className="flex flex-col items-center justify-center min-h-[500px] gap-4 bg-white">
                                        <CalendarPage
                                            id={selectedEmplacement.id}
                                            nombreTerrains={selectedEmplacement.nombre_terrains}
                                            duree_seance={selectedEmplacement.duree_seance}
                                            nombre_seances={selectedEmplacement.nombre_seances}
                                            date_ouverture={selectedEmplacement.date_ouverture}
                                            prix={selectedEmplacement.tarif_seance}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-10 text-gray-500">
                                Aucun emplacement sélectionné.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default CalendarSection;
