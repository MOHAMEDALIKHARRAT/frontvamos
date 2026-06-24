const SubscriptionTypeTab = ({ type, activeType, onClick, label }) => {
  return (
    <button
      onClick={() => onClick(type)}
      className={`px-4 py-2 text-sm font-medium transition-colors ${
        activeType === type
          ? "border-b-2 border-primary text-primary"
          : "text-muted-foreground hover:text-primary"
      }`}
    >
      {label}
    </button>
  );
};

export default SubscriptionTypeTab;