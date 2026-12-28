import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Beranda from './pages/Beranda';
import Pkd from './pages/Pkd';
import DetailDesa from './pages/DetailDesa';
import ProfilBahaya from './pages/ProfilBahaya';
import Peta from './pages/Peta';
import Unduhan from './pages/Unduhan';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Beranda />} />
            <Route path="/pkd" element={<Pkd />} />
            <Route path="/pkd/:desa" element={<DetailDesa />} />
            <Route path="/bahaya" element={<ProfilBahaya />} />
            <Route path="/peta" element={<Peta />} />
            <Route path="/unduhan" element={<Unduhan />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
