import React from "react";
import { Chip } from "@mui/material";

const paymentTypes = [
  { value: "espece", label: "Espèce", color: "success", icon: "💰" },
  { value: "cheque", label: "Chèque", color: "info", icon: "" },
  { value: "virement", label: "Virement", color: "primary", icon: "📊" },
  { value: "carte", label: "Carte", color: "secondary", icon: "💳" },
];

const PaymentChip = ({ type }) => {
  const paymentType = paymentTypes.find((t) => t.value === type) || paymentTypes[0];

  return (
    <Chip
      icon={<span>{paymentType.icon}</span>}
      label={paymentType.label}
      color={paymentType.color}
      size="small"
      variant="filled"
      sx={{ borderRadius: 1 }}
    />
  );
};

export default PaymentChip;