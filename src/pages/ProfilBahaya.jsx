import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadCsv } from '../utils/csvLoader';
import { downloadRowsAsCsv } from '../utils/wilayah';

const KELAS_LIST = ['TINGGI', 'SEDANG', 'RENDAH'];

const KELAS_LABEL = {
  TINGGI: 'Tinggi',
  SEDANG: 'Sedang',
  RENDAH: 'Rendah',
};

const BADGE_STYLE = {
  TINGGI: 'bg-red-100 text-red-800',
  SEDANG: 'bg-yellow-100 text-yellow-800',
  RENDAH: 'bg-green-100 text-green-800',
};

const BAR_COLOR = {
  TINGGI: 'bg-red-600',
  SEDANG: 'bg-yellow-500',
  RENDAH: 'bg-green-600',
};

const PAGE_SIZE = 10;

export default function ProfilBahaya() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('TINGGI');
  const [search, setSearch] = useState('');
  const [selectedAncaman, setSelectedAncaman] = useState('Semua');
  const [selectedKelas, setSelectedKelas] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadCsv('/data/Profil_Bahaya_DIY.csv')
      .then((rows) => {
        setData(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal baca CSV Profil Bahaya:', err);
        setError('Gagal memuat data profil bahaya.');
        setLoading(false);
      });
  }, []);

  const ancamanList = useMemo(() => {
    const unique = [...new Set(data.map((r) => r['Ancaman Bencana']).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b, 'id'));
  }, [data]);

  const totalDesaUnik = useMemo(() => {
    return new Set(
      data
        .map(
          (r) =>
            `${(r['Desa/Kalurahan'] || '').trim().toLowerCase()}|${(r['Kecamatan'] || '').trim().toLowerCase()}`
        )
        .filter((k) => k !== '|')
    ).size;
  }, [data]);

  const sebaranAncaman = useMemo(() => {
    const counts = {};
    ancamanList.forEach((anc) => {
      counts[anc] = 0;
    });
    data.forEach((row) => {
      if (row['Kelas'] === activeTab && row['Ancaman Bencana']) {
        counts[row['Ancaman Bencana']] = (counts[row['Ancaman Bencana']] || 0) + 1;
      }
    });
    return Object.entries(counts).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'id')
    );
  }, [data, ancamanList, activeTab]);

  const maxAncamanCount = useMemo(() => {
    return Math.max(1, ...sebaranAncaman.map(([, count]) => count));
  }, [sebaranAncaman]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((row) => {
      const matchSearch =
        !q ||
        (row['Desa/Kalurahan'] || '').toLowerCase().includes(q) ||
        (row['Kecamatan'] || '').toLowerCase().includes(q) ||
        (row['Ancaman Bencana'] || '').toLowerCase().includes(q);
      const matchAncaman =
        selectedAncaman === 'Semua' || row['Ancaman Bencana'] === selectedAncaman;
      const matchKelas = selectedKelas === 'Semua' || row['Kelas'] === selectedKelas;
      return matchSearch && matchAncaman && matchKelas;
    });
  }, [data, search, selectedAncaman, selectedKelas]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredData.slice(start, start + PAGE_SIZE);
  }, [filteredData, safePage]);

  const startIndex = filteredData.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredData.length);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const handleToggleBarAncaman = (ancaman) => {
    setSelectedAncaman((prev) => (prev === ancaman ? 'Semua' : ancaman));
    setSelectedKelas(activeTab);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedAncaman('Semua');
    setSelectedKelas('Semua');
    setCurrentPage(1);
  };

  const handleDownloadCsv = () => {
    downloadRowsAsCsv(filteredData, 'Profil_Bahaya_DIY_filtered.csv');
  };

  if (loading) {
    return <p className="text-slate-500 py-8">Memuat data profil bahaya DIY...</p>;
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-red-700">
        {error}
      </div>
    );
  }

  const hasActiveFilter =
    search.trim() !== '' || selectedAncaman !== 'Semua' || selectedKelas !== 'Semua';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0F2A4A] to-blue-800 text-white rounded-xl p-6 shadow-sm">
        <p className="text-xs text-blue-200 mb-2">
          <Link to="/" className="hover:underline">Beranda</Link> / Profil Bahaya
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">Profil Bahaya</h2>
        <p className="text-sm text-blue-100 mt-1">
          Sebaran {ancamanList.length} jenis ancaman bencana pada {totalDesaUnik} desa/kalurahan
          ({data.length.toLocaleString('id-ID')} baris data) di Daerah Istimewa Yogyakarta.
        </p>
      </div>

      {/* Layout 2 Kolom dengan tinggi card sejajar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Kolom Kiri: Tabel Rincian */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
          <div className="text-center mb-5">
            <h3 className="text-lg font-bold text-[#0F2A4A]">
              Tabel Rincian - Profil Bahaya
            </h3>
            <p className="text-xs text-slate-500">Daerah Istimewa Yogyakarta</p>
          </div>

          {/* Filter & Unduh Sejajar Satu Baris */}
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 mb-3">
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                value={search}
                onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
                placeholder="Pencarian..."
                className="w-full h-10 pl-3 pr-9 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
              </svg>
            </div>

            <select
              value={selectedAncaman}
              onChange={(e) => handleFilterChange(setSelectedAncaman)(e.target.value)}
              aria-label="Filter jenis ancaman"
              className="h-10 md:w-44 shrink-0 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="Semua">Jenis ancaman</option>
              {ancamanList.map((anc) => (
                <option key={anc} value={anc}>
                  {anc}
                </option>
              ))}
            </select>

            <select
              value={selectedKelas}
              onChange={(e) => handleFilterChange(setSelectedKelas)(e.target.value)}
              aria-label="Filter klasifikasi bahaya"
              className="h-10 md:w-40 shrink-0 px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="Semua">Klasifikasi</option>
              {KELAS_LIST.map((kelas) => (
                <option key={kelas} value={kelas}>
                  {KELAS_LABEL[kelas]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredData.length === 0}
              className="h-10 shrink-0 px-4 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition cursor-pointer whitespace-nowrap"
            >
              Unduh CSV
            </button>
          </div>

          {/* Info Bar & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-3">
            <p>
              Menampilkan{' '}
              <span className="font-bold text-slate-700">
                {startIndex.toLocaleString('id-ID')}–{endIndex.toLocaleString('id-ID')}
              </span>{' '}
              dari{' '}
              <span className="font-bold text-slate-700">
                {filteredData.length.toLocaleString('id-ID')}
              </span>{' '}
              baris data
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-orange-600 hover:text-orange-700 font-bold cursor-pointer"
              >
                Reset filter
              </button>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="py-2.5 px-3 rounded-l-lg font-bold">Kecamatan</th>
                  <th className="py-2.5 px-3 font-bold">Desa</th>
                  <th className="py-2.5 px-3 font-bold">Jenis Ancaman</th>
                  <th className="py-2.5 px-3 rounded-r-lg font-bold">Klasifikasi Bahaya</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, idx) => {
                  const kelas = row['Kelas'];
                  return (
                    <tr
                      key={`${row['Desa/Kalurahan']}-${row['Kecamatan']}-${row['Ancaman Bencana']}-${idx}`}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-2.5 px-3 text-slate-700">{row['Kecamatan']}</td>
                      <td className="py-2.5 px-3 font-bold text-[#0F2A4A]">
                        {row['Desa/Kalurahan']}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{row['Ancaman Bencana']}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            BADGE_STYLE[kelas] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {KELAS_LABEL[kelas] || kelas}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {paginatedData.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-500">
                      Tidak ada data yang sesuai dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredData.length > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 mt-auto pt-4 border-t border-slate-100 text-xs">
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
        </section>

        {/* Kolom Kanan: Sebaran Per Jenis Ancaman */}
        <aside className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
          <h3 className="text-lg font-bold text-[#0F2A4A] text-center mb-4">
            Sebaran Per Jenis Ancaman
          </h3>

          {/* Pill Tab Tinggi / Sedang / Rendah */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {KELAS_LIST.map((kelas) => {
              const isActive = activeTab === kelas;
              return (
                <button
                  key={kelas}
                  type="button"
                  onClick={() => setActiveTab(kelas)}
                  className={`py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {KELAS_LABEL[kelas]}
                </button>
              );
            })}
          </div>

          <div className="flex-1 flex flex-col justify-between gap-2.5">
            {sebaranAncaman.map(([ancaman, count]) => {
              const pct = count === 0 ? 0 : Math.max(3, Math.round((count / maxAncamanCount) * 100));
              const isSelected = selectedAncaman === ancaman && selectedKelas === activeTab;
              return (
                <button
                  key={ancaman}
                  type="button"
                  onClick={() => handleToggleBarAncaman(ancaman)}
                  title={`Filter tabel: ${ancaman} (${KELAS_LABEL[activeTab]})`}
                  className={`w-full text-left px-2 py-1.5 -mx-2 rounded-lg transition cursor-pointer ${
                    isSelected ? 'bg-orange-50 ring-1 ring-orange-300' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-medium text-slate-700 leading-snug">{ancaman}</span>
                    <span className="font-bold text-[#0F2A4A] tabular-nums shrink-0">
                      {count}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-300 ${BAR_COLOR[activeTab]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-100">
            Klik salah satu jenis ancaman di atas untuk memfilter tabel di samping.
          </p>
        </aside>
      </div>
    </div>
  );
}
