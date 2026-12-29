import { Mail, MapPin, Phone } from 'lucide-react';
import logoBpbd from '../assets/logo.png';

export default function Footer() {
  return (
    <footer className="bg-[#0F2A4A] text-white border-t-4 border-orange-500 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
        {/* Identitas & Kontak BPBD DIY */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <img
            src={logoBpbd}
            alt="Logo BPBD DIY"
            className="w-20 h-20 object-contain shrink-0"
          />
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold tracking-tight">BPBD DIY</h2>
            <p className="text-sm font-medium text-blue-100">
              Badan Penanggulangan Bencana Daerah Daerah Istimewa Yogyakarta
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-200">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Jl. Kenari No.14A, Semaki, Kec. Umbulharjo, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55166
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <a
                  href="tel:+62274555836"
                  className="inline-flex items-center gap-2 hover:text-orange-400 transition"
                >
                  <Phone className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <span>(0274) 555836</span>
                </a>
                <a
                  href="mailto:bpbd@jogjaprov.go.id"
                  className="inline-flex items-center gap-2 hover:text-orange-400 transition"
                >
                  <Mail className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <span>bpbd@jogjaprov.go.id</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Sumber Data */}
        <div className="md:text-right space-y-1 shrink-0">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Sumber Data
          </p>
          <p className="text-sm text-blue-100">Katalog Ketangguhan BNPB</p>
        </div>
      </div>
    </footer>
  );
}
