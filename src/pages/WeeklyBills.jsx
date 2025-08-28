import React, { useState, useMemo } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/alert-dialog';
import { format, addDays, startOfWeek, endOfWeek, subDays, isBefore } from 'date-fns';
import { TrendingUp, Clock, AlertCircle } from 'lucide-react';
import useBillActions from '../hooks/useBillActions';

const formatCurrency = (value) => {
  if (typeof value !== 'number') {
    return 'R$ 0,00';
  }
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const getWeekDays = (date) => {
  const weekStartsOn = 2; // Tuesday
  const start = startOfWeek(date, { weekStartsOn });
  const end = endOfWeek(date, { weekStartsOn });
  return { start, end };
};

const WeeklyBills = ({ bills, setBills }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { editingBill, setEditingBill, isEditDialogOpen, setIsEditDialogOpen, handleEditBill, handleUpdateBill, handleDeleteBill, handleStatusChange } = useBillActions(bills, setBills);

  const { start, end } = useMemo(() => getWeekDays(currentDate), [currentDate]);

  const filteredBills = useMemo(() => {
    return bills.filter(bill => {
      try {
        const dueDate = new Date(bill.dueDate);
        return dueDate >= start && dueDate <= end;
      } catch (error) {
        return false;
      }
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [bills, start, end]);

  const weeklyStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return filteredBills.reduce((acc, bill) => {
      const value = bill.installmentValue || 0;
      if (bill.status === 'pago') {
        acc.paid += value;
      } else {
        acc.pending += value;
        try {
          const dueDate = new Date(bill.dueDate);
          if (isBefore(dueDate, today)) {
            acc.overdue += value;
          }
        } catch (error) {
          //
        }
      }
      return acc;
    }, { paid: 0, pending: 0, overdue: 0 });
  }, [filteredBills]);

  const goToPreviousWeek = () => {
    setCurrentDate(subDays(currentDate, 7));
  };

  const goToNextWeek = () => {
    setCurrentDate(addDays(currentDate, 7));
  };

  const handleTypeChange = (id, newType) => {
    const updatedBills = bills.map((bill) =>
      bill.id === id ? { ...bill, type: newType } : bill
    );
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
  };

  return (
    <main className="p-6 space-y-8 max-w-7xl mx-auto">
       {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-emerald-700 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Total Pago na Semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700 mb-1">
              {formatCurrency(weeklyStats.paid)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-amber-700 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Total Pendente na Semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-700 mb-1">
              {formatCurrency(weeklyStats.pending)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Total Atrasado na Semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700 mb-1">
              {formatCurrency(weeklyStats.overdue)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contas da Semana</CardTitle>
          <CardDescription>Visualização semanal das suas contas a pagar.</CardDescription>
          <div className="flex justify-between items-center mt-4">
            <Button onClick={goToPreviousWeek}>Semana Anterior</Button>
            <div>{`${format(start, 'dd-MM-yyyy')} - ${format(end, 'dd-MM-yyyy')}`}</div>
            <Button onClick={goToNextWeek}>Próxima Semana</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Nota Fiscal</TableHead>
                <TableHead>Parcelas</TableHead>
                <TableHead>Valor da Parcela</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBills.map((bill) => (
                <TableRow key={bill.id} className={bill.status === 'pago' ? 'text-gray-400 line-through' : ''}>
                  <TableCell>{bill.company}</TableCell>
                  <TableCell>{bill.category}</TableCell>
                  <TableCell>
                    <Select
                      value={bill.type}
                      onValueChange={(newType) => handleTypeChange(bill.id, newType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Parcelado">Parcelado</SelectItem>
                        <SelectItem value="Recorrente">Recorrente</SelectItem>
                        <SelectItem value="Avulsa">Avulsa</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{bill.supplier}</TableCell>
                  <TableCell>{bill.invoice}</TableCell>
                  <TableCell>
                    {bill.type === 'Parcelado'
                      ? `${bill.installmentNumber}/${bill.totalInstallments}`
                      : ''}
                  </TableCell>
                  <TableCell>{formatCurrency(bill.installmentValue)}</TableCell>
                  <TableCell>{bill.dueDate ? format(new Date(bill.dueDate), 'dd-MM-yyyy') : ''}</TableCell>
                  <TableCell>{bill.status}</TableCell>
                  <TableCell className="flex space-x-2">
                     {bill.status === 'a pagar' ? (
                      <Button
                        variant="default"
                        size="sm"
                        className="bg-emerald-500 hover:bg-emerald-600 text-white"
                        onClick={() => handleStatusChange(bill.id, 'pago')}
                      >
                        Pagar
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                        onClick={() => handleStatusChange(bill.id, 'a pagar')}
                      >
                        Reabrir
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-blue-500 border-blue-500 hover:bg-blue-50"
                      onClick={() => handleEditBill(bill)}
                    >
                      Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="bg-red-500 hover:bg-red-600 text-white"
                        >
                          Excluir
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente esta conta.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteBill(bill.id)}>
                            Continuar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
};

export default WeeklyBills;