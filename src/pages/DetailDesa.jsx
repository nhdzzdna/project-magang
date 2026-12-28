import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { loadCsv } from '../utils/csvLoader';

const KOMPONEN_LIST = [
  { key: 'Komponen_1_Layanan_Dasar', label: 'Layanan Dasar' },
  { key: 'Komponen_2_Peraturan_Kebijakan', label: 'Peraturan & Kebijakan' },
  { key: 'Komponen_3_Pencegahan_Mitigasi', label: 'Pencegahan & Mitigasi' },
  { key: 'Komponen_4_Kesiapsiagaan_Darurat', label: 'Kesiapsiagaan Darurat' },
  { key: 'Komponen_5_Kesiapsiagaan_Pemulihan', label: 'Kesiapsiagaan Pemulihan' },
];

const BADGE_STYLE = {
  'Tangguh Utama': 'bg-green-100 text-green-800',
  'Tangguh Madya': 'bg-yellow-100 text-yellow-800',
  'Tangguh Pratama': 'bg-red-100 text-red-800',
};

function parseNum(val) {
  if (!val) return 0;
  return parseFloat(String(val).replace(',', '.')) || 0;
}

export default function DetailDesa() {
  const { desa } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCsv('/data/detail_diy_2025_GENAP_392.csv')
      .then((rows) => {
        setData(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal baca CSV detail:', err);
        setLoading(false);
      });
  }, []);

  const decodedDesa = decodeURIComponent(desa || '');

  const currentRow = useMemo(() => {
    return data.find(
      (r) => (r['Desa'] || '').toLowerCase() === decodedDesa.toLowerCase()
    );
  }, [data, decodedDesa]);

  const diyAverage = useMemo(() => {
    if (data.length === 0) return {};
    const sums = {};
    KOMPONEN_LIST.forEach(({ key }) => {
      sums[key] = 0;
    });
    data.forEach((row) => {
      KOMPONEN_LIST.forEach(({ key }) => {
        sums[key] += parseNum(row[key]);
      });
    });
    const avg = {};
    KOMPONEN_LIST.forEach(({ key }) => {
      avg[key] = sums[key] / data.length;
    });
    return avg;
  }, [data]);

  const chartData = useMemo(() => {
    if (!currentRow) return [];
    return KOMPONEN_LIST.map(({ key, label }) => ({
      komponen: label,
      desa: Number(parseNum(currentRow[key]).toFixed(2)),
      diy: Number((diyAverage[key] || 0).toFixed(2)),
    }));
  }, [currentRow, diyAverage]);

  const desaOptions = useMemo(() => {
    return [...data].sort((a, b) => (a['Desa'] || '').localeCompare(b['Desa'] || ''));
  }, [data]);

  if (loading) {
    return <p className="text-slate-500 py-8">Memuat detail desa...</p>;
  }

  if (!currentRow) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
        <p className="text-slate-700 font-bold">Data desa &ldquo;{decodedDesa}&rdquo; tidak ditemukan.</p>
        <Link
          to="/pkd"
          className="inline-block px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-bold hover:bg-orange-600"
        >
          ← Kembali ke Ketangguhan Desa
        </Link>
      </div>
    );
  }

  const kat = currentRow['Tingkat_Ketangguhan'];
  const indeks = parseNum(currentRow['Indeks_Desa_Tangguh']).toFixed(2).replace('.', ',');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0F2A4A] to-blue-800 text-white rounded-xl p-6 shadow-sm">
        <p className="text-xs text-blue-200 mb-2">
          <Link to="/" className="hover:underline">Beranda</Link> /{' '}
          <Link to="/pkd" className="hover:underline">Ketangguhan Desa</Link> / {currentRow['Desa']}
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">{currentRow['Desa']}</h2>
        <p className="text-sm text-blue-100 mt-1">
          Kecamatan {currentRow['Kecamatan']}, {currentRow['Kabupaten_Kota']}
        </p>
      </div>

      {/* Bar Kembali & Dropdown Pilih Desa */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/pkd"
          className="text-sm font-bold text-[#0F2A4A] hover:text-orange-500 transition"
        >
          ← Kembali
        </Link>
        <select
          value={currentRow['Desa']}
          onChange={(e) => navigate(`/pkd/${encodeURIComponent(e.target.value)}`)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          {desaOptions.map((r, idx) => (
            <option key={`${r['Desa']}-${idx}`} value={r['Desa']}>
              {r['Desa']} ({r['Kecamatan']})
            </option>
          ))}
        </select>
      </div>

      {/* Grid Konten */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom Kiri */}
        <div className="space-y-6">
          {/* Hasil Penilaian */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F2A4A] mb-4">Hasil penilaian</h3>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-4xl font-extrabold text-[#0F2A4A]">{indeks}</p>
                <p className="text-xs text-slate-500 mt-1">indeks desa tangguh</p>
              </div>
              <div>
                <span
                  className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold ${
                    BADGE_STYLE[kat] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {kat}
                </span>
                <p className="text-xs text-slate-500 mt-1">tingkat ketangguhan desa</p>
              </div>
            </div>
          </div>

          {/* Nilai per Komponen */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F2A4A] mb-4">Nilai per komponen</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="py-2 px-3 rounded-l-lg font-bold">Komponen</th>
                    <th className="py-2 px-3 font-bold text-right">Desa ini</th>
                    <th className="py-2 px-3 rounded-r-lg font-bold text-right">Rata-rata DIY</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((item) => {
                    const pct = Math.min(100, Math.round(item.desa * 100));
                    return (
                      <tr key={item.komponen} className="border-b border-slate-100">
                        <td className="py-3 px-3">
                          <p className="font-medium text-slate-700 mb-1">{item.komponen}</p>
                          <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                              className="bg-orange-500 h-2 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[#0F2A4A]">
                          {item.desa.toFixed(2).replace('.', ',')}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-500">
                          {item.diy.toFixed(2).replace('.', ',')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Radar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-[#0F2A4A] mb-4">
            Perbandingan dengan rata-rata DIY
          </h3>
          <div className="flex-1 min-h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData} outerRadius="72%">
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="komponen"
                  tick={{ fill: '#334155', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 1]}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                />
                <Radar
                  name={currentRow['Desa']}
                  dataKey="desa"
                  stroke="#f97316"
                  fill="#f97316"
                  fillOpacity={0.35}
                />
                <Radar
                  name="Rata-rata DIY"
                  dataKey="diy"
                  stroke="#1d4ed8"
                  fill="#1d4ed8"
                  fillOpacity={0.1}
                  strokeDasharray="4 4"
                />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
