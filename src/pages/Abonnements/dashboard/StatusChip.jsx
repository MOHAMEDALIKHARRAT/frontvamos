import React from "react";
import { Chip } from "@mui/material";

const StatusChip = ({ isExpired }) => {
  return (
    <Chip
      label={isExpired ? "Expiré" : "Actif"}
      color={isExpired ? "error" : "success"}
      size="small"
      variant="outlined"
      sx={{ borderRadius: 1 }}
    />
  );
};

export default StatusChip;