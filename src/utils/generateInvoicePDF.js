import jsPDF from "jspdf";
import "jspdf-autotable";

export const generateInvoicePDF = (invoice, abonnement, seance, reservation) => {
  if (!invoice) return;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(44, 62, 80); // #2C3E50
  doc.text("Club Vamos Sport", 15, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(52, 73, 94); // #34495E
  doc.text("Route de Teniour km 8, Sfax", 15, 30);
  doc.text("Tél: +216 98 510 150", 15, 35);
  doc.text("Email: contact@vamosSport.com", 15, 40);

  // Line Separator
  doc.setDrawColor(189, 195, 199); // #BDC3C7
  doc.line(15, 45, pageWidth - 15, 45);

  // Invoice Title Right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(44, 62, 80);
  const title = `Facture n° ${invoice.numero_facture}`;
  const titleWidth = doc.getTextWidth(title);
  doc.text(title, pageWidth - 15 - titleWidth, 20);

  // General Information Section
  doc.setFontSize(14);
  doc.text("Informations Générales", 15, 55);
  doc.line(15, 60, pageWidth - 15, 60);

  let adherentNom = "N/A";
  if (reservation) {
    adherentNom = reservation.adherent_nom || reservation.clientName || "N/A";
  } else if (abonnement && abonnement.adherent_names && abonnement.adherent_names.length > 0) {
    adherentNom = abonnement.adherent_names.join(', ');
  } else if (seance && seance.adherent_nom) {
    adherentNom = seance.adherent_nom;
  } else if (invoice.adherent_nom) {
     adherentNom = invoice.adherent_nom;
  }

  const infoData = [
    ["Numéro de Facture:", invoice.numero_facture || "N/A"],
    ["Adhérent:", adherentNom],
    ["Statut:", invoice.statut || "en attente"],
    ["Date de Création:", invoice.date_creation ? new Date(invoice.date_creation).toLocaleDateString("fr-FR") : "-"],
    ["Date d'Échéance:", invoice.date_echeance ? new Date(invoice.date_echeance).toLocaleDateString("fr-FR") : "-"],
    ["Mode de Paiement:", invoice.mode_paiement || "non défini"],
  ];

  doc.autoTable({
    startY: 65,
    body: infoData,
    theme: "plain",
    styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 }, 1: { cellWidth: "wrap" } },
    margin: { left: 15 }
  });

  let nextY = doc.lastAutoTable.finalY + 10;
  doc.line(15, nextY, pageWidth - 15, nextY);
  nextY += 10;

  // Montants Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Montants", 15, nextY);
  nextY += 5;

  const montantData = [
    ["Montant HT", `${Number(invoice.montant_ht).toFixed(2)} TND`],
    [`TVA (${invoice.taux_tva || 0}%)`, `${Number(invoice.montant_tva).toFixed(2)} TND`],
    ["Montant Total", `${Number(invoice.montant_total).toFixed(2)} TND`],
  ];

  doc.autoTable({
    startY: nextY,
    head: [["Description", "Montant"]],
    body: montantData,
    theme: "striped",
    headStyles: { fillColor: [51, 51, 51], textColor: [255, 255, 255], fontStyle: "bold" },
    styles: { fontSize: 10 },
    columnStyles: { 0: { halign: "left" }, 1: { halign: "right" } },
    margin: { left: 15, right: 15 }
  });

  nextY = doc.lastAutoTable.finalY + 10;

  // Description Section
  doc.setFontSize(14);
  doc.text("Description", 15, nextY);
  nextY += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  
  const descText = doc.splitTextToSize(invoice.description || "Aucune description", pageWidth - 30);
  doc.text(descText, 15, nextY + 5);
  nextY += 5 + (descText.length * 5) + 5;
  
  doc.setDrawColor(189, 195, 199);
  doc.line(15, nextY, pageWidth - 15, nextY);
  nextY += 10;

  // Reservation Associated
  if (reservation) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Réservation Associée", 15, nextY);
    nextY += 5;

    const resData = [[
      reservation.id || "-",
      reservation.clientName || "-",
      reservation.date && reservation.start_time && reservation.end_time
        ? `${new Date(reservation.date).toLocaleDateString("fr-FR")} ${reservation.start_time.slice(0, 5)} - ${reservation.end_time.slice(0, 5)}`
        : "-",
      reservation.prix ? `${Number(reservation.prix).toFixed(2)} TND` : "-",
      reservation.status || "-",
      "N/A",
      "N/A",
    ]];

    doc.autoTable({
      startY: nextY,
      head: [["ID Réservation", "Nom", "Dates et Heures", "Prix", "Statut", "Cours", "Coach"]],
      body: resData,
      theme: "striped",
      headStyles: { fillColor: [51, 51, 51], textColor: [255, 255, 255], fontStyle: "bold" },
      styles: { fontSize: 9 },
      margin: { left: 15, right: 15 }
    });
    nextY = doc.lastAutoTable.finalY + 10;
  }

  // Seance Associated
  if (seance) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Séance Associée", 15, nextY);
    nextY += 5;

    const seanceData = [[
      seance.nom || "-",
      seance.dateSeance ? new Date(seance.dateSeance).toLocaleDateString("fr-FR") : "-",
      seance.heureDebut && seance.heureFin ? `${seance.heureDebut.slice(0, 5)} - ${seance.heureFin.slice(0, 5)}` : "-",
      seance.cours_nom || "Aucun cours",
      seance.coach_nom || "-",
    ]];

    doc.autoTable({
      startY: nextY,
      head: [["Nom", "Date", "Heures", "Cours", "Coach"]],
      body: seanceData,
      theme: "striped",
      headStyles: { fillColor: [51, 51, 51], textColor: [255, 255, 255], fontStyle: "bold" },
      styles: { fontSize: 9 },
      margin: { left: 15, right: 15 }
    });
    nextY = doc.lastAutoTable.finalY + 10;
  }

  // Abonnement Associated
  if (abonnement) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Abonnement Associé", 15, nextY);
    nextY += 5;

    const abnData = [[
      abonnement.id || "-",
      abonnement.adherent_names?.join(", ") || "-",
      abonnement.cursus_nom?.join(", ") || "Aucun cours",
      abonnement.date_debut && abonnement.date_fin
        ? `${new Date(abonnement.date_debut).toLocaleDateString("fr-FR")} - ${new Date(abonnement.date_fin).toLocaleDateString("fr-FR")}`
        : "-",
      abonnement.pack?.nom || abonnement.packId || "-",
      abonnement.prix ? `${Number(abonnement.prix).toFixed(2)} TND` : "-",
    ]];

    doc.autoTable({
      startY: nextY,
      head: [["ID Abonnement", "Adhérents", "Cours", "Dates", "Pack", "Prix"]],
      body: abnData,
      theme: "striped",
      headStyles: { fillColor: [51, 51, 51], textColor: [255, 255, 255], fontStyle: "bold" },
      styles: { fontSize: 9 },
      margin: { left: 15, right: 15 }
    });
    nextY = doc.lastAutoTable.finalY + 10;
  }

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(127, 140, 141);
  doc.text("Merci de votre confiance !", pageWidth / 2, pageHeight - 20, { align: "center" });
  doc.text("Club Vamos Padel - Route de Teniour km 8, Sfax - Tél: +216 98 510 150 - Email: contact@vamospadel.com", pageWidth / 2, pageHeight - 15, { align: "center" });

  // Save the PDF
  doc.save(`facture_${invoice.numero_facture || invoice.id}.pdf`);
};
