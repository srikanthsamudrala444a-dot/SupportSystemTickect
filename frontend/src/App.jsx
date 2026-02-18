import React, { useState } from 'react';
import { TicketForm } from './TicketForm';
import { TicketList } from './TicketList';
import { StatsDashboard } from './StatsDashboard';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const handleTicketCreated = () => {
    setRefreshTrigger((prev) => prev + 1);
  };
  
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Support Ticket System</h1>
        <p className="subtitle">Manage and track support requests efficiently</p>
      </header>
      
      <main className="app-main">
        <div className="grid-2col">
          <TicketForm onTicketCreated={handleTicketCreated} />
          <StatsDashboard refreshTrigger={refreshTrigger} />
        </div>
        
        <TicketList refreshTrigger={refreshTrigger} />
      </main>
    </div>
  );
}

export default App;
