import Header from './components/Header';
import Footer from './components/Footer';
import VinylRecordForm from './components/VinylRecordForm';
import VinylRecordFilters from './components/VinylRecordFilters';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <main className="appMain">
        <VinylRecordForm />
        <VinylRecordFilters />
      </main>
      <Footer />
    </div>
  );
}

export default App;
