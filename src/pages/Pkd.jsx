import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadCsv } from '../utils/csvLoader';

const KATEGORI_LIST = ['Tangguh Utama', 'Tangguh Madya', 'Tangguh Pratama'];

const BADGE_STYLE = {
  'Tangguh Utama': 'bg-green-100 text-green-800',
  'Tangguh Madya': 'bg-yellow-100 text-yellow-800',
  'Tangguh Pratama': 'bg-red-100 text-red-800',
};

const BAR_COLOR = {
  'Tangguh Utama': 'bg-green-600',
  'Tangguh Madya': 'bg-yellow-500',
  'Tangguh Pratama': 'bg-red-600',
};

const PAGE_SIZE = 10;

function parseIndeks(val) {
  if (!val) return 0;
  return parseFloat(String(val).replace(',', '.')) || 0;
}

export default function Pkd() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Tangguh Utama');
  const [search, setSearch] = useState('');
  const [selectedKab, setSelectedKab] = useState('Semua');
  const [selectedKat, setSelectedKat] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadCsv('/data/PKD_DIY_2025.csv')
      .then((rows) => {
        setData(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal baca CSV:', err);
        setLoading(false);
      });
  }, []);

  const kabupatenList = useMemo(() => {
    const unique = [...new Set(data.map((r) => r['Kab/Kota']).filter(Boolean))];
    return unique.sort();
  }, [data]);

  const kategoriCounts = useMemo(() => {
    const counts = { 'Tangguh Utama': 0, 'Tangguh Madya': 0, 'Tangguh Pratama': 0 };
    data.forEach((row) => {
      const kat = row['Tingkat Ketangguhan Desa'];
      if (counts[kat] !== undefined) counts[kat] += 1;
    });
    return counts;
  }, [data]);

  const sebaranKabupaten = useMemo(() => {
    const map = {};
    kabupatenList.forEach((kab) => {
      map[kab] = 0;
    });
    data.forEach((row) => {
      if (row['Tingkat Ketangguhan Desa'] === activeTab && row['Kab/Kota']) {
        map[row['Kab/Kota']] = (map[row['Kab/Kota']] || 0) + 1;
      }
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [data, kabupatenList, activeTab]);

  const maxKabCount = useMemo(() => {
    return Math.max(1, ...sebaranKabupaten.map(([, count]) => count));
  }, [sebaranKabupaten]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((row) => {
      const matchSearch =
        !q ||
        (row['Desa'] || '').toLowerCase().includes(q) ||
        (row['Kecamatan'] || '').toLowerCase().includes(q);
      const matchKab = selectedKab === 'Semua' || row['Kab/Kota'] === selectedKab;
      const matchKat =
        selectedKat === 'Semua' || row['Tingkat Ketangguhan Desa'] === selectedKat;
      return matchSearch && matchKab && matchKat;
    });
  }, [data, search, selectedKab, selectedKat]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredData.slice(start, start + PAGE_SIZE);
  }, [filteredData, safePage]);

  const startIndex = filteredData.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredData.length);

  const handleDownloadCsv = () => {
    if (filteredData.length === 0) return;
    const headers = Object.keys(filteredData[0]);
    const csvRows = [
      headers.join(','),
      ...filteredData.map((row) =>
        headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'PKD_DIY_2025_filtered.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <p className="text-slate-500 py-8">Memuat data PKD DIY...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0F2A4A] to-blue-800 text-white rounded-xl p-6 shadow-sm">
        <p className="text-xs text-blue-200 mb-2">
          <Link to="/" className="hover:underline">Beranda</Link> / Ketangguhan Desa
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">Penilaian Ketangguhan Desa</h2>
        <p className="text-sm text-blue-100 mt-1">
          Rekapitulasi indeks dan tingkat ketangguhan {data.length} kelurahan/desa di DIY tahun 2025.
        </p>
      </div>

      {/* 2 Kartu Ringkasan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tingkat Ketangguhan Desa */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#0F2A4A] mb-4">Tingkat Ketangguhan Desa</h3>
          <div className="space-y-4">
            {KATEGORI_LIST.map((kat) => {
              const count = kategoriCounts[kat];
              const pct = data.length ? Math.round((count / data.length) * 100) : 0;
              return (
                <div key={kat}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{kat}</span>
                    <span className="font-bold text-slate-800">{count} desa ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-3 rounded-full ${BAR_COLOR[kat]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-700">Keterangan:</p>
            <p>• Tangguh Utama: tingkat paling tinggi (skor &gt; 83,33).</p>
            <p>• Tangguh Madya: tingkat menengah (skor 58,33 – 83,33).</p>
            <p>• Tangguh Pratama: tingkat paling awal (skor &lt; 58,33).</p>
          </div>
        </div>

        {/* Sebaran Per Kabupaten */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#0F2A4A] mb-4">Sebaran Per Kabupaten / Kota</h3>

          <div className="flex gap-2 mb-5">
            {KATEGORI_LIST.map((kat) => {
              const shortLabel = kat.replace('Tangguh ', '');
              const isActive = activeTab === kat;
              return (
                <button
                  key={kat}
                  onClick={() => setActiveTab(kat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5">
            {sebaranKabupaten.map(([kab, count]) => {
              const pct = Math.round((count / maxKabCount) * 100);
              return (
                <div key={kab}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700">{kab}</span>
                    <span className="font-bold text-slate-800">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full bg-blue-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabel Rekapitulasi */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="text-center mb-5">
          <h3 className="text-lg font-bold text-[#0F2A4A]">
            Tabel Rekapitulasi - Penilaian Ketangguhan Desa
          </h3>
          <p className="text-xs text-slate-500">Daerah Istimewa Yogyakarta</p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari desa atau kecamatan..."
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <select
            value={selectedKab}
            onChange={(e) => {
              setSelectedKab(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Semua">Semua Kabupaten</option>
            {kabupatenList.map((kab) => (
              <option key={kab} value={kab}>{kab}</option>
            ))}
          </select>
          <select
            value={selectedKat}
            onChange={(e) => {
              setSelectedKat(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Semua">Semua Kategori</option>
            {KATEGORI_LIST.map((kat) => (
              <option key={kat} value={kat}>{kat}</option>
            ))}
          </select>
          <button
            onClick={handleDownloadCsv}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-lg transition cursor-pointer"
          >
            Unduh CSV
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Menampilkan{' '}
          <span className="font-bold text-slate-700">
            {startIndex.toLocaleString('id-ID')}–{endIndex.toLocaleString('id-ID')}
          </span>{' '}
          dari{' '}
          <span className="font-bold text-slate-700">
            {filteredData.length.toLocaleString('id-ID')}
          </span>{' '}
          desa
        </p>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">Kabupaten / Kota</th>
                <th className="py-2.5 px-3 font-bold">Kecamatan</th>
                <th className="py-2.5 px-3 font-bold">Desa</th>
                <th className="py-2.5 px-3 font-bold">Tahun</th>
                <th className="py-2.5 px-3 font-bold">Indeks</th>
                <th className="py-2.5 px-3 font-bold">Tingkat Ketangguhan</th>
                <th className="py-2.5 px-3 font-bold text-right">Detail</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, idx) => {
                const kat = row['Tingkat Ketangguhan Desa'];
                const indeks = parseIndeks(row['Indeks Desa Tangguh']).toFixed(2).replace('.', ',');
                return (
                  <tr
                    key={`${row['Desa']}-${idx}`}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="py-2.5 px-3 text-slate-700">{row['Kab/Kota']}</td>
                    <td className="py-2.5 px-3 text-slate-700">{row['Kecamatan']}</td>
                    <td className="py-2.5 px-3 font-bold text-[#0F2A4A]">{row['Desa']}</td>
                    <td className="py-2.5 px-3 text-slate-600">{row['Tahun']}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{indeks}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          BADGE_STYLE[kat] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {kat}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Link
                        to={`/pkd/${encodeURIComponent(row['Desa'])}`}
                        title={`Lihat detail ${row['Desa']}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-slate-100 hover:bg-orange-500 text-slate-600 hover:text-white transition font-bold"
                      >
                        →
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    Tidak ada data yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredData.length > PAGE_SIZE && (
          <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              ← Sebelumnya
            </button>
            <span className="text-slate-600">
              Halaman <span className="font-bold text-[#0F2A4A]">{safePage}</span> dari{' '}
              <span className="font-bold text-[#0F2A4A]">{totalPages}</span>
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Berikutnya →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
