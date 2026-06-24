import React from "react";

const AdherentCalander = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#ffffff',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Header with Close Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px' }}>
        <button 
          onClick={onClose} 
          style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '1.5rem', 
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            backgroundColor: '#f3f4f6'
          }}
        >
          ✕
        </button>
      </div>

      {/* Empty Body */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        {/* Le contenu vide viendra ici */}
      </div>
    </div>
  );
};

export default AdherentCalander;
