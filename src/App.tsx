import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import VinylRecordForm from './components/VinylRecordForm';
import VinylRecordFilters from './components/VinylRecordFilters';
import VinylRecordTable from './components/VinylRecordTable';
import { dummyVinylRecords } from './data/dummyVinylRecords';
import type { CreateVinylRecordInput, VinylRecord } from './types/record';
import { useState } from 'react';

function App() {
  const [vinylRecordList, setVinylRecordList] =
    useState<VinylRecord[]>(dummyVinylRecords);

  const addVinylRecordList = (formData: CreateVinylRecordInput) => {
    const currentTime = new Date().toISOString();
    console.log(currentTime);
    const vinylRecord: VinylRecord = {
      ...formData,
      id: globalThis.crypto.randomUUID(),
      purchased: false,
      createdAt: currentTime,
      updatedAt: currentTime,
    };
    setVinylRecordList((prev) => [vinylRecord, ...prev]);
  };

  return (
    <div className="app">
      <Header />
      <main className="appMain">
        <VinylRecordForm addVinylRecordList={addVinylRecordList} />
        <VinylRecordFilters />
        <VinylRecordTable records={vinylRecordList} />
      </main>
      <Footer />
    </div>
  );
}

export default App;
