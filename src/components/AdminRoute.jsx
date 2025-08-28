import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const AdminRoute = ({ setBills, setCompanies, setSuppliers }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Carregando...</div>; // Ou um componente de spinner
  }

  // Redireciona para o login se não estiver logado, ou para a home se não for admin
  if (!user) {
    return <Navigate to="/login" />;
  }

  return user.role === 'admin' ? <Outlet context={{ setBills, setCompanies, setSuppliers }} /> : <Navigate to="/" />;
};

export default AdminRoute;
