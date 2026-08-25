import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import VinylRecordForm from './components/VinylRecordForm';
import VinylRecordFilters from './components/VinylRecordFilters';
import VinylRecordTable from './components/VinylRecordTable';
import { dummyVinylRecords } from './data/dummyVinylRecords';

function App() {
  return (
    <div className="app">
      <Header />
      <main className="appMain">
        <VinylRecordForm />
        <VinylRecordFilters />
        <VinylRecordTable records={dummyVinylRecords} />
      </main>
      <Footer />
    </div>
  );
}

export default App;
