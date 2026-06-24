import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PackCard = ({ id, name, price, selected, onChange }) => {
  const handleClick = () => {
    if (!id) {
      console.error('PackCard: ID is undefined or invalid', { id, name, price });
      return;
    }
    onChange(id);
    
  };

  return (
    <Card
      className={`cursor-pointer transition-all ${
        selected ? 'border-primary bg-primary/10' : 'border-muted hover:bg-muted/50'
      }`}
      onClick={handleClick}
    >
      <CardHeader>
        <CardTitle className="text-lg">{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{Number(price).toFixed(2)}TND</p>
      </CardContent>
    </Card>
  );
};

export default PackCard;