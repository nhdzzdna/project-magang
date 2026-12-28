import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadCsv } from '../utils/csvLoader';

function parseIndeks(val) {
  if (!val) return 0;
  return parseFloat(String(val).replace(',', '.')) || 0;
}

const FITUR_CARDS = [
  {
    title: 'Ketangguhan Desa',
    desc: 'Indeks dan kategori Penilaian Ketangguhan Desa (Utama, Madya, Pratama) tiap kelurahan.',
    to: '/pkd',
  },
  {
    title: 'Profil Bahaya',
    desc: 'Jenis ancaman beserta klasifikasi tinggi, sedang, dan rendah per desa.',
    to: '/bahaya',
  },
  {
    title: 'Peta',
    desc: 'Peta interaktif DIY. Sebaran ketangguhan dan ancaman di peta.',
    to: '/peta',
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
      { value: totalKelurahan, label: 'kelurahan sudah dinilai' },
      { value: avgIndeks, label: 'rata-rata indeks ketangguhan' },
      { value: uniqueAncaman, label: 'jenis ancaman bahaya' },
      { value: totalBahayaRows, label: 'baris profil bahaya' },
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

      {/* 3 Kartu Fitur */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FITUR_CARDS.map((card) => (
          <div
            key={card.to}
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-orange-300 transition"
          >
            <div>
              <h3 className="text-lg font-bold text-[#0F2A4A] mb-2">{card.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
            <Link
              to={card.to}
              className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-orange-500 hover:text-orange-600"
            >
              Buka Halaman →
            </Link>
          </div>
        ))}
      </section>

      {/* 4 Kartu Statistik */}
      <section className="bg-gradient-to-r from-[#0F2A4A] to-blue-900 text-white rounded-2xl p-8 shadow-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-3xl md:text-4xl font-extrabold text-orange-400">
                {item.value}
              </p>
              <p className="text-xs md:text-sm text-blue-100">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
