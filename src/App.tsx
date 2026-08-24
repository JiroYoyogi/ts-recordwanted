import Header from './components/Header';
import Footer from './components/Footer';
import VinylRecordForm from './components/VinylRecordForm';
import VinylRecordFilters from './components/VinylRecordFilters';
import VinylRecordTable from './components/VinylRecordTable';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <main className="appMain">
        <VinylRecordForm />
        <VinylRecordFilters />
        <VinylRecordTable />
      </main>
      <Footer />
    </div>
  );
}

export default App;
