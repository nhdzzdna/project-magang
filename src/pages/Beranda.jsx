import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Gauge,
  Layers,
  Map,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { loadCsv } from '../utils/csvLoader';

function parseIndeks(val) {
  if (!val) return 0;
  return parseFloat(String(val).replace(',', '.')) || 0;
}

const FITUR_CARDS = [
  {
    num: '01',
    tag: 'Data Utama',
    title: 'Ketangguhan Desa',
    desc: 'Indeks dan kategori Penilaian Ketangguhan Desa (Utama, Madya, Pratama) tiap kelurahan.',
    to: '/pkd',
    Icon: ShieldCheck,
  },
  {
    num: '02',
    tag: 'Kebencanaan',
    title: 'Profil Bahaya',
    desc: 'Jenis ancaman beserta klasifikasi tinggi, sedang, dan rendah per desa.',
    to: '/bahaya',
    Icon: AlertTriangle,
  },
  {
    num: '03',
    tag: 'Spasial',
    title: 'Peta',
    desc: 'Peta interaktif DIY. Sebaran ketangguhan dan ancaman di peta.',
    to: '/peta',
    Icon: Map,
  },
];

export default function Beranda() {
  const [pkdData, setPkdData] = useState([]);
  const [bahayaData, setBahayaData] = useState([]);

  useEffect(() => {
    Promise.all([
      loadCsv('/data/PKD_DIY_2025.csv'),
      loadCsv('/data/Profil_Bahaya_DIY.csv'),
    ])
      .then(([pkdRows, bahayaRows]) => {
        setPkdData(pkdRows);
        setBahayaData(bahayaRows);
      })
      .catch((err) => {
        console.error('Gagal memuat ringkasan data:', err);
      });
  }, []);

  const stats = useMemo(() => {
    const totalKelurahan = pkdData.length;
    const totalIndeks = pkdData.reduce(
      (sum, row) => sum + parseIndeks(row['Indeks Desa Tangguh']),
      0
    );
    const avgIndeks = totalKelurahan
      ? (totalIndeks / totalKelurahan).toFixed(2).replace('.', ',')
      : '0,00';

    const uniqueAncaman = new Set(
      bahayaData.map((r) => r['Ancaman Bencana']).filter(Boolean)
    ).size;

    const totalBahayaRows = bahayaData.length.toLocaleString('id-ID');

    return [
      { value: totalKelurahan, label: 'kelurahan sudah dinilai', Icon: Building2 },
      { value: avgIndeks, label: 'rata-rata indeks ketangguhan', Icon: Gauge },
      { value: uniqueAncaman, label: 'jenis ancaman bahaya', Icon: ShieldAlert },
      { value: totalBahayaRows, label: 'baris profil bahaya', Icon: Layers },
    ];
  }, [pkdData, bahayaData]);

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#0F2A4A] to-blue-800 text-white rounded-2xl p-8 md:p-12 shadow-sm">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">
            Data Ketangguhan Desa dan Ancaman Bahaya di DIY
          </h2>
          <p className="text-blue-100 text-sm md:text-base">
            Informasi tingkat ketangguhan desa dan jenis ancaman bencana di Daerah Istimewa Yogyakarta.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/pkd"
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-lg transition"
            >
              Lihat Ketangguhan Desa
            </Link>
            <Link
              to="/peta"
              className="px-5 py-2.5 border border-white/40 hover:bg-white/10 text-white text-sm font-bold rounded-lg transition"
            >
              Buka Peta Interaktif
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Kartu Fitur - Tag & Watermark */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FITUR_CARDS.map((card) => {
          const Icon = card.Icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="relative overflow-hidden bg-white rounded-lg border border-slate-200 border-l-4 border-l-orange-500 p-6 flex flex-col justify-between hover:border-orange-400 transition group"
            >
              <span className="absolute top-2 right-4 text-5xl font-extrabold text-slate-100 select-none pointer-events-none">
                {card.num}
              </span>
              <div className="relative z-10">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-2">
                  {card.tag}
                </span>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-5 h-5 text-[#0F2A4A] shrink-0" />
                  <h3 className="text-lg font-bold text-[#0F2A4A]">{card.title}</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
              <span className="relative z-10 mt-6 inline-flex items-center gap-1 text-sm font-bold text-orange-600 group-hover:translate-x-1 transition-transform">
                Buka Halaman →
              </span>
            </Link>
          );
        })}
      </section>

      {/* 4 Statistik */}
      <section className="bg-[#0F2A4A] text-white rounded-lg">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {stats.map((item) => {
            const Icon = item.Icon;
            return (
              <div key={item.label} className="p-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-blue-200">
                    {item.label}
                  </span>
                  <Icon className="w-4 h-4 text-orange-400 shrink-0" />
                </div>
                <p className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
