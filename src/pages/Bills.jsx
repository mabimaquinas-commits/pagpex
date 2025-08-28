import React, { useState, useMemo } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose, DialogDescription } from '../components/ui/dialog';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '../components/ui/pagination';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/alert-dialog';
import * as XLSX from 'xlsx';
import { format, parseISO, addMonths } from 'date-fns';
import { ArrowUpDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import useBillActions from '../hooks/useBillActions';

const formatCurrency = (value) => {
  if (typeof value !== 'number') {
    return 'R$ 0,00';
  }
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const Bills = ({ bills, setBills, handleImport, companies }) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { editingBill, setEditingBill, isEditDialogOpen, setIsEditDialogOpen, handleEditBill, handleUpdateBill, handleDeleteBill, handleStatusChange } = useBillActions(bills, setBills);

  // State for the new bill form
  const [newBill, setNewBill] = useState({
    company: '',
    supplier: '',
    invoice: '',
    installmentValue: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    type: 'Avulsa',
    category: '',
    totalInstallments: 1,
  });

  const handleAddBill = (e) => {
    e.preventDefault();
    const { company, supplier, installmentValue, dueDate, type, totalInstallments } = newBill;

    if (supplier.trim() === '' || installmentValue === '' || company.trim() === '') return;

    let billsToAdd = [];
    const baseDate = parseISO(dueDate);

    if (type === 'Parcelado') {
      for (let i = 0; i < totalInstallments; i++) {
        billsToAdd.push({
          ...newBill,
          id: Date.now() + i,
          installmentValue: parseFloat(installmentValue),
          dueDate: format(addMonths(baseDate, i), 'yyyy-MM-dd'),
          installmentNumber: i + 1,
          totalInstallments: totalInstallments,
          status: 'a pagar',
        });
      }
    } else {
      billsToAdd.push({
        ...newBill,
        id: Date.now(),
        installmentValue: parseFloat(installmentValue),
        installmentNumber: 1,
        totalInstallments: 1,
        status: 'a pagar',
      });
    }

    const updatedBills = [...bills, ...billsToAdd];
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
    
    // Reset form and close dialog
    setNewBill({
      company: '',
      supplier: '',
      invoice: '',
      installmentValue: '',
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      type: 'Avulsa',
      category: '',
      totalInstallments: 1,
    });
    setIsAddDialogOpen(false);
  };

  const handleFileUpload = (e) => {
    setIsImporting(true);
    const file = e.target.files[0];
    if (!file) {
        setIsImporting(false);
        return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        handleImport(data);
        toast.success('Arquivo importado com sucesso!');
      } catch (error) {
        console.error("Erro ao processar o arquivo:", error);
        toast.error('Erro ao importar o arquivo. Verifique o formato.');
      }
      finally {
        setIsImporting(false);
        // Reset file input
        e.target.value = null;
      }
    };
    reader.onerror = () => {
        toast.error('Falha ao ler o arquivo.');
        setIsImporting(false);
    }
    reader.readAsBinaryString(file);
  };

  const handleTypeChange = (id, newType) => {
    const updatedBills = bills.map((bill) =>
      bill.id === id ? { ...bill, type: newType } : bill
    );
    setBills(updatedBills);
    localStorage.setItem('bills', JSON.stringify(updatedBills));
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('asc');
    }
  };

  const sortedAndFilteredBills = useMemo(() => {
    let currentBills = bills.filter(bill =>
      Object.values(bill).some(value =>
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

    if (sortBy) {
      currentBills = currentBills.sort((a, b) => {
        const aValue = a[sortBy];
        const bValue = b[sortBy];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        } else if (sortBy === 'dueDate') {
          const dateA = new Date(aValue);
          const dateB = new Date(bValue);
          return sortDirection === 'asc' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
        }
        return 0;
      });
    }
    return currentBills;
  }, [bills, searchTerm, sortBy, sortDirection]);

  const totalPages = Math.ceil(sortedAndFilteredBills.length / itemsPerPage);
  const paginatedBills = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedAndFilteredBills.slice(startIndex, endIndex);
  }, [sortedAndFilteredBills, currentPage, itemsPerPage]);

  return (
    <main className="p-6 space-y-8 max-w-7xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Contas a Pagar</CardTitle>
            <CardDescription>Gerencie suas contas a pagar</CardDescription>
          </div>
           <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>Adicionar Conta</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Adicionar Nova Conta</DialogTitle>
                <DialogDescription>
                  Preencha os dados para adicionar uma nova conta.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddBill}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="company" className="text-right">Empresa</Label>
                    <Select value={newBill.company} onValueChange={(value) => setNewBill({...newBill, company: value})}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione a empresa" />
                      </SelectTrigger>
                      <SelectContent>
                        {companies.map(company => (
                          <SelectItem key={company.id} value={company.name}>{company.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="supplier" className="text-right">Fornecedor</Label>
                    <Input id="supplier" value={newBill.supplier} onChange={(e) => setNewBill({...newBill, supplier: e.target.value})} className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="value" className="text-right">Valor</Label>
                    <Input id="value" type="number" value={newBill.installmentValue} onChange={(e) => setNewBill({...newBill, installmentValue: e.target.value})} className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="dueDate" className="text-right">Vencimento</Label>
                    <Input id="dueDate" type="date" value={newBill.dueDate} onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})} className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipo</Label>
                    <Select value={newBill.type} onValueChange={(value) => setNewBill({...newBill, type: value})}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Avulsa">Avulsa</SelectItem>
                        <SelectItem value="Parcelado">Parcelado</SelectItem>
                        <SelectItem value="Recorrente">Recorrente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newBill.type === 'Parcelado' && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="installments" className="text-right">Parcelas</Label>
                      <Input id="installments" type="number" value={newBill.totalInstallments} onChange={(e) => setNewBill({...newBill, totalInstallments: parseInt(e.target.value) || 1})} className="col-span-3" min="1" />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancelar</Button>
                  </DialogClose>
                  <Button type="submit">Salvar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative">
                <Button asChild variant="outline" disabled={isImporting}>
                    <Label htmlFor="file-upload" className={`flex items-center gap-2 ${isImporting ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                        {isImporting ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Importando...</>
                        ) : (
                            'Importar Planilha'
                        )}
                    </Label>
                </Button>
                <Input id="file-upload" type="file" onChange={handleFileUpload} className="sr-only" disabled={isImporting} accept=".xlsx, .xls" />
            </div>
            <Input
              placeholder="Pesquisar contas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead onClick={() => handleSort('company')} className="cursor-pointer">Empresa <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('category')} className="cursor-pointer">Categoria <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('type')} className="cursor-pointer">Tipo <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('supplier')} className="cursor-pointer">Fornecedor <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('invoice')} className="cursor-pointer">Nota Fiscal <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead>Parcelas</TableHead>
                <TableHead onClick={() => handleSort('installmentValue')} className="cursor-pointer">Valor da Parcela <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('dueDate')} className="cursor-pointer">Vencimento <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead onClick={() => handleSort('status')} className="cursor-pointer">Status <ArrowUpDown className="ml-2 h-4 w-4 inline" /></TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedBills.map((bill) => (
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
          <Pagination className="mt-4">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} />
              </PaginationItem>
              {[...Array(totalPages)].map((_, index) => (
                <PaginationItem key={index}>
                  <PaginationLink onClick={() => setCurrentPage(index + 1)} isActive={currentPage === index + 1}>
                    {index + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardContent>
      </Card>

      {editingBill && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Conta</DialogTitle>
              <DialogDescription>
                Edite os dados da conta selecionada.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label>Fornecedor</label>
                <Input
                  value={editingBill.supplier}
                  onChange={(e) =>
                    setEditingBill({ ...editingBill, supplier: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Valor da Parcela</label>
                <Input
                  type="number"
                  value={editingBill.installmentValue}
                  onChange={(e) =>
                    setEditingBill({
                      ...editingBill,
                      installmentValue: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label>Data de Vencimento</label>
                <Input
                  type="date"
                  value={editingBill.dueDate ? format(new Date(editingBill.dueDate), 'yyyy-MM-dd') : ''}
                  onChange={(e) =>
                    setEditingBill({ ...editingBill, dueDate: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleUpdateBill}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
};

export default Bills;
