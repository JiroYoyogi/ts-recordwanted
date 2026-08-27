import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import VinylRecordForm from './components/VinylRecordForm';
import VinylRecordFilters from './components/VinylRecordFilters';
import VinylRecordTable from './components/VinylRecordTable';
import { dummyVinylRecords } from './data/dummyVinylRecords';
import type { CreateVinylRecordInput, VinylRecord } from './types/record';
import type { GenreFilter, PurchaseFilter } from './types/recordFilters';
import { useState } from 'react';
import { filterVinylRecords } from './utils/filterVinylRecords';

function App() {
  const [vinylRecordList, setVinylRecordList] =
    useState<VinylRecord[]>(dummyVinylRecords);

  const [genreFilter, setGenreFilter] = useState<GenreFilter>('ALL');
  const [purchaseFilter, setPurchaseFilter] =
    useState<PurchaseFilter>('UNPURCHASED');

  const addVinylRecordList = (formData: CreateVinylRecordInput) => {
    const currentTime = new Date().toISOString();
    const vinylRecord: VinylRecord = {
      ...formData,
      id: globalThis.crypto.randomUUID(),
      purchased: false,
      createdAt: currentTime,
      updatedAt: currentTime,
    };
    setVinylRecordList((prev) => [vinylRecord, ...prev]);
  };

  const filteredVinylRecords = filterVinylRecords(
    vinylRecordList,
    genreFilter,
    purchaseFilter,
  );

  return (
    <div className="app">
      <Header />
      <main className="appMain">
        <VinylRecordForm addVinylRecordList={addVinylRecordList} />
        <VinylRecordFilters
          genreFilter={genreFilter}
          purchaseFilter={purchaseFilter}
          onGenreFilterChange={setGenreFilter}
          onPurchaseFilterChange={setPurchaseFilter}
        />
        <VinylRecordTable records={filteredVinylRecords} />
      </main>
      <Footer />
    </div>
  );
}

export default App;
