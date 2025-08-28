import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Building2, Users, CreditCard, Receipt, AlertCircle, CheckCircle, Clock, TrendingUp, ArrowUpRight } from 'lucide-react';
import { isBefore, parseISO } from 'date-fns';

const formatCurrency = (value) => {
  if (typeof value !== 'number') {
    return 'R$ 0,00';
  }
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const Dashboard = ({ bills }) => {
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totals = bills.reduce((acc, bill) => {
      const value = bill.installmentValue || 0;
      if (bill.status === 'pago') {
        acc.totalPaid += value;
      } else {
        acc.totalPending += value;
        acc.pendingExpenses += 1;
        try {
          const dueDate = new Date(bill.dueDate);
          if (isBefore(dueDate, today)) {
            acc.totalOverdue += value;
          }
        } catch (error) {
          //
        }
      }
      return acc;
    }, { totalPaid: 0, totalPending: 0, totalOverdue: 0, pendingExpenses: 0 });

    return {
      ...totals,
      companies: [...new Set(bills.map(bill => bill.company))].length,
      suppliers: [...new Set(bills.map(bill => bill.supplier))].length,
      bankAccounts: 0, // This will be implemented later
    };
  }, [bills]);

  const recentExpenses = bills.slice(0, 5);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pago':
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'a pagar':
        return <Clock className="w-4 h-4 text-amber-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pago: "bg-emerald-50 text-emerald-600 border-emerald-200",
      'a pagar': "bg-amber-50 text-amber-600 border-amber-200",
      overdue: "bg-red-50 text-red-600 border-red-200"
    };
    
    const labels = {
      pago: "Pago",
      'a pagar': "Pendente",
      overdue: "Vencido"
    };

    return (
      <Badge variant="outline" className={variants[status] || variants.overdue}>
        {labels[status] || labels.overdue}
      </Badge>
    );
  };

  return (
    <main className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-emerald-700 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Total Pago
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700 mb-1">
              {formatCurrency(stats.totalPaid)}
            </div>
            <p className="text-sm text-emerald-600">Valor total pago</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-700 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Total Pendente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-700 mb-1">
              {formatCurrency(stats.totalPending)}
            </div>
            <p className="text-sm text-amber-600">{stats.pendingExpenses} contas</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Total Atrasado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700 mb-1">
              {formatCurrency(stats.totalOverdue)}
            </div>
            <p className="text-sm text-red-600">Valor total vencido</p>
          </CardContent>
        </Card>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Empresas</CardTitle>
            <Building2 className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{stats.companies}</div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              Empresas cadastradas
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Fornecedores</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{stats.suppliers}</div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              Fornecedores ativos
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Contas Bancárias</CardTitle>
            <CreditCard className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{stats.bankAccounts}</div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              Contas cadastradas
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Contas Pendentes</CardTitle>
            <Receipt className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pendingExpenses}</div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Aguardando pagamento
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Expenses */}
      <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-blue-600" />
            Contas Recentes
          </CardTitle>
          <CardDescription>
            Últimas movimentações financeiras
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentExpenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-gradient-to-r from-white/50 to-white/30 hover:from-white/70 hover:to-white/50 transition-all duration-200">
                <div className="flex items-center space-x-4">
                  {getStatusIcon(expense.status)}
                  <div>
                    <p className="font-medium text-slate-800">{expense.supplier}</p>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <span>Vencimento: {expense.dueDate ? new Date(expense.dueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : 'N/A'}</span>
                      <span>•</span>
                      <span>{expense.company}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-slate-800">
                    {formatCurrency(expense.installmentValue)}
                  </p>
                  {getStatusBadge(expense.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default Dashboard;