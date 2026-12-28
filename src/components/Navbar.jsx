import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
      <h1 className="font-bold text-lg">Portal Data BPBD DIY</h1>
      <div className="flex gap-4 text-sm">
        <Link to="/" className="hover:text-amber-400">Beranda</Link>
        <Link to="/pkd" className="hover:text-amber-400">PKD</Link>
        <Link to="/bahaya" className="hover:text-amber-400">Profil Bahaya</Link>
        <Link to="/peta" className="hover:text-amber-400">Peta</Link>
        <Link to="/unduhan" className="hover:text-amber-400">Unduhan</Link>
      </div>
    </nav>
  );
}
