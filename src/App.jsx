import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Beranda from './pages/Beranda';
import Pkd from './pages/Pkd';
import DetailDesa from './pages/DetailDesa';
import ProfilBahaya from './pages/ProfilBahaya';
import Peta from './pages/Peta';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Navbar />
        <main className="flex-1 w-full p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Beranda />} />
            <Route path="/pkd" element={<Pkd />} />
            <Route path="/pkd/:desa" element={<DetailDesa />} />
            <Route path="/bahaya" element={<ProfilBahaya />} />
            <Route path="/peta" element={<Peta />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
