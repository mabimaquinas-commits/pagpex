import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { Button } from './ui/button';
import { Toaster } from './ui/sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogDescription } from './ui/dialog';
import { Building2, Users, CreditCard, Receipt, Menu, X, BarChart, LogOut, Settings as SettingsIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '../hooks/useAuth';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [changelogContent, setChangelogContent] = useState('');
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    fetch('/CHANGELOG.md')
      .then(response => response.text())
      .then(text => setChangelogContent(text));
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const navigationItems = [
    { title: "Dashboard", icon: Receipt, path: "/" },
    { title: "Contas a Pagar", icon: Receipt, path: "/bills" },
    { title: "Contas da Semana", icon: Receipt, path: "/weekly-bills" },
    { title: "Empresas", icon: Building2, path: "/companies" },
    { title: "Fornecedores", icon: Users, path: "/suppliers" },
    { title: "Contas Bancárias", icon: CreditCard, path: "/bank-accounts" },
    { title: "Relatórios", icon: BarChart, path: "/reports" },
  ];

  if (user && user.role === 'admin') {
    navigationItems.push({ title: "Configurações", icon: SettingsIcon, path: "/settings" });
  }

  const currentTitle = navigationItems.find(item => location.pathname === item.path)?.title;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Toaster />
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-800 text-white transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl">SysPex</h1>
              <p className="text-xs text-slate-400">Gestão Financeira</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-grow">
          {navigationItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${ 
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-4">
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:bg-slate-700 hover:text-white" onClick={handleLogout}>
                <LogOut className="w-5 h-5 mr-3" />
                Sair
            </Button>
            <div className="text-center text-xs text-slate-400">
              <p>© 2024 SysPex Sistemas</p>
              <Dialog>
                <DialogTrigger asChild>
                  <p className="cursor-pointer hover:text-white">Versão 1.0.5</p>
                </DialogTrigger>
                <DialogContent className="sm:max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Histórico de Alterações</DialogTitle>
                    <DialogDescription>
                      Veja as mudanças e melhorias nesta versão do sistema.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="prose prose-sm max-h-[60vh] overflow-y-auto p-4 bg-slate-50 rounded-md">
                    <ReactMarkdown>{changelogContent}</ReactMarkdown>
                  </div>
                  <DialogClose asChild>
                     <Button type="button" variant="secondary">Fechar</Button>
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {currentTitle}
                </h2>
                {location.pathname === '/' && (
                  <p className="text-slate-600">Visão Geral</p>
                )}
              </div>
            </div>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default MainLayout;