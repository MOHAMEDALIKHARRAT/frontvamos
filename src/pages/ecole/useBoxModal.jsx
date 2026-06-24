import { useState } from 'react';

export const useBoxModal = () => {
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' or 'edit'
  const [currentBox, setCurrentBox] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    coaches: [],
    emplacements: [],
    adherents: []
  });

  const handleAddClick = () => {
    setModalType('add');
    setFormData({
      nom: '',
      description: '',
      coaches: [],
      emplacements: [],
      adherents: []
    });
    setOpenModal(true);
  };

  const handleEditClick = (box) => {
    setModalType('edit');
    setCurrentBox(box);
    setFormData({
      nom: box.nom,
      description: box.description || '',
      coaches: box.coaches?.map(c => c.id) || [],
      emplacements: box.emplacements?.map(e => e.id) || [],
      adherents: box.adherents?.map(a => a.id) || []
    });
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentBox(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMultiSelectChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return {
    openModal,
    modalType,
    currentBox,
    formData,
    setFormData,
    handleAddClick,
    handleEditClick,
    handleCloseModal,
    handleInputChange,
    handleMultiSelectChange
  };
};