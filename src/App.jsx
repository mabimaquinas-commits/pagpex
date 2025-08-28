import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './hooks/useAuth';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import MainLayout from './components/MainLayout';
import Dashboard from './pages/Dashboard';
import Bills from './pages/Bills';
import Companies from './pages/Companies';
import Suppliers from './pages/Suppliers';
import BankAccounts from './pages/BankAccounts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import WeeklyBills from './pages/WeeklyBills';

function App() {
  const [bills, setBills] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    const storedBills = localStorage.getItem('bills');
    if (storedBills) {
      setBills(JSON.parse(storedBills));
    }
    const storedCompanies = localStorage.getItem('companies');
    if (storedCompanies) {
      setCompanies(JSON.parse(storedCompanies));
    }
    const storedSuppliers = localStorage.getItem('suppliers');
    if (storedSuppliers) {
      setSuppliers(JSON.parse(storedSuppliers));
    }
  }, []);

  const handleImport = (data) => {
    const importedBills = data.slice(1).map((row, index) => {
      const totalInstallments = parseInt(row[4], 10) || 1;
      const category = row[1] || 'Não especificada'; // Column B is now Category
      let billType; // This is now deduced

      if (totalInstallments > 1) {
        billType = 'Parcelado';
      } else {
        // Here you could add logic to detect Recorrente, e.g. based on keywords in category
        // For now, defaulting to Avulsa if not an installment.
        billType = 'Avulsa';
      }

      return {
        id: Date.now() + index,
        company: row[0],
        category: category,
        type: billType,
        supplier: row[2],
        invoice: row[3],
        totalInstallments: totalInstallments,
        installmentNumber: row[5] || 1,
        installmentValue: row[6],
        dueDate: row[8],
        status: 'a pagar',
      };
    });

    const updatedBills = [...bills, ...importedBills];
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));

    // Handle companies import (case-insensitive)
    const importedCompanyNames = [...new Set(importedBills.map(bill => bill.company).filter(Boolean))];
    let currentCompanies = [...companies];
    importedCompanyNames.forEach(importedName => {
      const exists = currentCompanies.some(c => c.name.toLowerCase() === importedName.toLowerCase());
      if (!exists) {
        currentCompanies.push({ id: 0, name: importedName }); // id will be re-indexed
      }
    });
    const updatedCompanies = currentCompanies.map((c, index) => ({ id: index + 1, name: c.name }));
    setCompanies(updatedCompanies);
    localStorage.setItem('companies', JSON.stringify(updatedCompanies));

    // Handle suppliers import (case-insensitive)
    const importedSupplierNames = [...new Set(importedBills.map(bill => bill.supplier).filter(Boolean))];
    let currentSuppliers = [...suppliers];
    importedSupplierNames.forEach(importedName => {
      const exists = currentSuppliers.some(s => s.name.toLowerCase() === importedName.toLowerCase());
      if (!exists) {
        currentSuppliers.push({ id: 0, name: importedName }); // id will be re-indexed
      }
    });
    const updatedSuppliers = currentSuppliers.map((s, index) => ({ id: index + 1, name: s.name }));
    setSuppliers(updatedSuppliers);
    localStorage.setItem('suppliers', JSON.stringify(updatedSuppliers));
  };

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Dashboard bills={bills} />} />
              <Route path="bills" element={<Bills bills={bills} setBills={setBills} handleImport={handleImport} companies={companies} />} />
              <Route path="companies" element={<Companies companies={companies} setCompanies={setCompanies} />} />
              <Route path="suppliers" element={<Suppliers suppliers={suppliers} setSuppliers={setSuppliers} />} />
              <Route path="bank-accounts" element={<BankAccounts />} />
              <Route path="reports" element={<Reports bills={bills} />} />
              <Route path="weekly-bills" element={<WeeklyBills bills={bills} setBills={setBills} />} />
              <Route path="settings" element={<AdminRoute setBills={setBills} setCompanies={setCompanies} setSuppliers={setSuppliers} />}>
                <Route index element={<Settings />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
