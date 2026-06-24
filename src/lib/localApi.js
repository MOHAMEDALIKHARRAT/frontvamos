const STORAGE_KEY = "localProspects";

const getStoredProspects = () => {
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to read local prospects:", error);
    return [];
  }
};

const setStoredProspects = (prospects) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prospects));
  } catch (error) {
    console.error("Failed to save local prospects:", error);
  }
};

const createProspect = async (prospect) => {
  const prospects = getStoredProspects();
  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const record = {
    id,
    nom: prospect.nom || "",
    prenom: prospect.prenom || "",
    email: prospect.email || "",
    telephone: prospect.telephone || "",
    source: prospect.source || "",
    actionId: prospect.actionId ? parseInt(prospect.actionId, 10) : 1,
    interet: prospect.interet || "",
  };
  prospects.push(record);
  setStoredProspects(prospects);
  return record;
};

const getProspectsWithActions = async () => {
  return getStoredProspects();
};

const deleteProspect = async (id) => {
  const prospects = getStoredProspects();
  const normalizedId = String(id);
  const filtered = prospects.filter((prospect) => String(prospect.id) !== normalizedId);
  setStoredProspects(filtered);
  return filtered;
};

const updateProspectAction = async (id, actionId) => {
  const prospects = getStoredProspects();
  const normalizedId = String(id);
  const updated = prospects.map((prospect) =>
    String(prospect.id) === normalizedId
      ? { ...prospect, actionId: parseInt(actionId, 10) }
      : prospect
  );
  setStoredProspects(updated);
  return updated.find((prospect) => String(prospect.id) === normalizedId);
};

export default {
  createProspect,
  getProspectsWithActions,
  deleteProspect,
  updateProspectAction,
};
