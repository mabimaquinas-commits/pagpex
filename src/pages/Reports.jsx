import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { parseISO, getMonth, getYear } from 'date-fns';

const Reports = ({ bills }) => {

  const monthlyData = useMemo(() => {
    const data = {};
    bills.forEach(bill => {
      if (bill.status === 'pago') {
        const month = getMonth(parseISO(bill.dueDate));
        const year = getYear(parseISO(bill.dueDate));
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        if (!data[key]) {
          data[key] = { name: key, pago: 0 };
        }
        data[key].pago += bill.installmentValue;
      }
    });
    return Object.values(data).sort((a, b) => a.name.localeCompare(b.name));
  }, [bills]);

  const categoryData = useMemo(() => {
    const data = {};
    bills.forEach(bill => {
      const category = bill.category || 'Indefinido';
      if (!data[category]) {
        data[category] = { name: category, value: 0 };
      }
      data[category].value += bill.installmentValue;
    });
    return Object.values(data);
  }, [bills]);

  const typeData = useMemo(() => {
    const data = {};
    bills.forEach(bill => {
      const type = bill.type || 'Indefinido';
      if (!data[type]) {
        data[type] = { name: type, value: 0 };
      }
      data[type].value += bill.installmentValue;
    });
    return Object.values(data);
  }, [bills]);

  const companyData = useMemo(() => {
    const data = {};
    bills.forEach(bill => {
      const company = bill.company || 'Indefinido';
      if (!data[company]) {
        data[company] = { name: company, value: 0 };
      }
      data[company].value += 1; // Counting number of bills
    });
    return Object.values(data);
  }, [bills]);


  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560'];

  return (
    <main className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Total Pago por Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} />
                <Legend />
                <Bar dataKey="pago" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Despesas por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Despesas por Tipo de Conta</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Percentual de Contas por Empresa</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={companyData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {companyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </main>
  );
};

export default Reports;