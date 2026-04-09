/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Policiais from './components/Policiais';
import ItensProdutividade from './components/ItensProdutividade';
import LancamentoRapido from './components/LancamentoRapido';
import Historico from './components/Historico';
import Ranking from './components/Ranking';
import Relatorios from './components/Relatorios';
import Backup from './components/Backup';
import { storage } from './lib/storage';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Initialize storage on first load
  useEffect(() => {
    storage.getItens(); // Triggers default items creation if empty
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            selectedMonth={selectedMonth} 
            selectedYear={selectedYear} 
            onMonthChange={setSelectedMonth}
            onYearChange={setSelectedYear}
          />
        );
      case 'policiais':
        return <Policiais />;
      case 'itens':
        return <ItensProdutividade />;
      case 'lancamento':
        return <LancamentoRapido />;
      case 'historico':
        return <Historico />;
      case 'ranking':
        return <Ranking />;
      case 'relatorios':
        return <Relatorios />;
      case 'backup':
        return <Backup />;
      default:
        return <Dashboard 
          selectedMonth={selectedMonth} 
          selectedYear={selectedYear} 
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
        />;
    }
  };

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      {renderView()}
    </Layout>
  );
}
