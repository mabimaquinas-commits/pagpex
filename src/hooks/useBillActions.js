import { useState } from 'react';
import { format, parseISO } from 'date-fns';

const useBillActions = (bills, setBills) => {
  const [editingBill, setEditingBill] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleEditBill = (bill) => {
    setEditingBill(bill);
    setIsEditDialogOpen(true);
  };

  const handleUpdateBill = () => {
    const updatedBills = bills.map((bill) =>
      bill.id === editingBill.id ? editingBill : bill
    );
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
    setIsEditDialogOpen(false);
    setEditingBill(null);
  };

  const handleDeleteBill = (id) => {
    const updatedBills = bills.filter((bill) => bill.id !== id);
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
  };

  const handleStatusChange = (id, newStatus) => {
    const updatedBills = bills.map((bill) =>
      bill.id === id ? { ...bill, status: newStatus } : bill
    );
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
  };

  return {
    editingBill,
    setEditingBill,
    isEditDialogOpen,
    setIsEditDialogOpen,
    handleEditBill,
    handleUpdateBill,
    handleDeleteBill,
    handleStatusChange,
  };
};

export default useBillActions;
