import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Layers } from 'lucide-react';
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Pane,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { loadCsv } from '../utils/csvLoader';
import {
  buildDesaKabupatenLookup,
  DIY_REGIONS,
  GEOJSON_NAME_TO_REGION,
  resolveKabupaten,
} from '../utils/wilayah';

const BASEMAPS = {
  satellite: {
    label: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
  },
  osm: {
    label: 'Peta Jalan',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
};

const PKD_COLOR = {
  'Tangguh Utama': '#22C55E',
  'Tangguh Madya': '#EAB308',
  'Tangguh Pratama': '#EF4444',
};

const PKD_BADGE = {
  'Tangguh Utama': 'bg-green-100 text-green-800',
  'Tangguh Madya': 'bg-yellow-100 text-yellow-800',
  'Tangguh Pratama': 'bg-red-100 text-red-800',
};

const BAHAYA_COLOR = {
  TINGGI: '#EF4444',
  SEDANG: '#EAB308',
  RENDAH: '#22C55E',
};

const BAHAYA_BADGE = {
  TINGGI: 'bg-red-100 text-red-800',
  SEDANG: 'bg-yellow-100 text-yellow-800',
  RENDAH: 'bg-green-100 text-green-800',
};

const BAHAYA_LABEL = {
  TINGGI: 'Tinggi',
  SEDANG: 'Sedang',
  RENDAH: 'Rendah',
};

const PRIORITY_HAZARDS = ['Banjir Bandang', 'Tanah Longsor'];

function parseIndeks(val) {
  if (!val) return 0;
  return parseFloat(String(val).replace(',', '.')) || 0;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function FitGeoJsonBounds({ geoData }) {
  const map = useMap();
  useEffect(() => {
    if (!geoData) return;
    const layer = L.geoJSON(geoData);
    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [16, 16] });
    }
  }, [geoData, map]);
  return null;
}

export default function Peta() {
  const [pkdData, setPkdData] = useState([]);
  const [bahayaData, setBahayaData] = useState([]);
  const [geoData, setGeoData] = useState(null);
  const [desaCoords, setDesaCoords] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLayer, setSelectedLayer] = useState('pkd');
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [basemap, setBasemap] = useState('satellite');
  const [showBasemapMenu, setShowBasemapMenu] = useState(false);

  const geoJsonRef = useRef(null);
  const selectedRegionRef = useRef(null);

  useEffect(() => {
    selectedRegionRef.current = selectedRegion;
  }, [selectedRegion]);

  useEffect(() => {
    Promise.all([
      loadCsv('/data/PKD_DIY_2025.csv'),
      loadCsv('/data/Profil_Bahaya_DIY.csv'),
      fetch('/data/diy_kabupaten.geojson').then((res) => {
        if (!res.ok) throw new Error('Gagal memuat GeoJSON DIY');
        return res.json();
      }),
      fetch('/data/diy_desa_coords.json').then((res) => {
        if (!res.ok) throw new Error('Gagal memuat koordinat desa DIY');
        return res.json();
      }),
    ])
      .then(([pkdRows, bahayaRows, geoJson, coords]) => {
        setPkdData(pkdRows);
        setBahayaData(bahayaRows);
        setGeoData(geoJson);
        setDesaCoords(coords);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal memuat data peta:', err);
        setError('Gagal memuat data peta atau batas wilayah DIY.');
        setLoading(false);
      });
  }, []);

  const lookup = useMemo(() => buildDesaKabupatenLookup(pkdData), [pkdData]);

  const hazardTypes = useMemo(() => {
    const all = [...new Set(bahayaData.map((r) => r['Ancaman Bencana']).filter(Boolean))];
    const prioritized = PRIORITY_HAZARDS.filter((h) => all.includes(h));
    const others = all
      .filter((h) => !PRIORITY_HAZARDS.includes(h))
      .sort((a, b) => a.localeCompare(b, 'id'));
    return [...prioritized, ...others];
  }, [bahayaData]);

  const pkdByRegion = useMemo(() => {
    const stats = {};
    DIY_REGIONS.forEach(({ name }) => {
      stats[name] = {
        total: 0,
        indeksSum: 0,
        counts: {
          'Tangguh Utama': 0,
          'Tangguh Madya': 0,
          'Tangguh Pratama': 0,
        },
      };
    });
    pkdData.forEach((row) => {
      const kab = row['Kab/Kota'];
      if (!stats[kab]) return;
      const kat = row['Tingkat Ketangguhan Desa'];
      stats[kab].total += 1;
      stats[kab].indeksSum += parseIndeks(row['Indeks Desa Tangguh']);
      if (stats[kab].counts[kat] !== undefined) {
        stats[kab].counts[kat] += 1;
      }
    });
    return stats;
  }, [pkdData]);

  const bahayaByRegion = useMemo(() => {
    const stats = {};
    DIY_REGIONS.forEach(({ name }) => {
      stats[name] = {};
    });
    bahayaData.forEach((row) => {
      const kab = resolveKabupaten(row['Desa/Kalurahan'], row['Kecamatan'], lookup);
      const anc = row['Ancaman Bencana'];
      const kelas = row['Kelas'];
      if (!stats[kab] || !anc || !kelas) return;
      if (!stats[kab][anc]) {
        stats[kab][anc] = { total: 0, counts: { TINGGI: 0, SEDANG: 0, RENDAH: 0 } };
      }
      stats[kab][anc].total += 1;
      if (stats[kab][anc].counts[kelas] !== undefined) {
        stats[kab][anc].counts[kelas] += 1;
      }
    });
    return stats;
  }, [bahayaData, lookup]);

  // Titik desa/kalurahan untuk layer aktif
  const pointFeatures = useMemo(() => {
    if (selectedLayer === 'pkd') {
      return pkdData
        .map((row, idx) => {
          const desa = String(row['Desa'] || '').trim();
          const kec = String(row['Kecamatan'] || '').trim();
          const kab = String(row['Kab/Kota'] || '').trim();
          const coord = desaCoords[`${desa.toLowerCase()}|${kec.toLowerCase()}`];
          if (!coord) return null;
          const kategori = row['Tingkat Ketangguhan Desa'];
          return {
            id: `pkd-${desa}-${kec}-${idx}`,
            position: coord,
            desa,
            kec,
            kab,
            label: kategori,
            color: PKD_COLOR[kategori] || '#94A3B8',
            badgeClass: PKD_BADGE[kategori] || 'bg-slate-100 text-slate-700',
            indeks: parseIndeks(row['Indeks Desa Tangguh']).toFixed(2).replace('.', ','),
            tahun: row['Tahun'],
            isPkd: true,
          };
        })
        .filter(Boolean);
    }

    return bahayaData
      .filter((row) => row['Ancaman Bencana'] === selectedLayer)
      .map((row, idx) => {
        const desa = String(row['Desa/Kalurahan'] || '').trim();
        const kec = String(row['Kecamatan'] || '').trim();
        const kab = resolveKabupaten(desa, kec, lookup);
        const coord = desaCoords[`${desa.toLowerCase()}|${kec.toLowerCase()}`];
        if (!coord) return null;
        const kelas = row['Kelas'];
        return {
          id: `bahaya-${desa}-${kec}-${idx}`,
          position: coord,
          desa,
          kec,
          kab,
          ancaman: selectedLayer,
          label: BAHAYA_LABEL[kelas] || kelas,
          color: BAHAYA_COLOR[kelas] || '#94A3B8',
          badgeClass: BAHAYA_BADGE[kelas] || 'bg-slate-100 text-slate-700',
          isPkd: false,
        };
      })
      .filter(Boolean);
  }, [selectedLayer, pkdData, bahayaData, desaCoords, lookup]);

  const regionStatsMap = useMemo(() => {
    const map = {};
    DIY_REGIONS.forEach(({ name }) => {
      if (selectedLayer === 'pkd') {
        const info = pkdByRegion[name];
        map[name] = {
          name,
          total: info?.total || 0,
          hasData: (info?.total || 0) > 0,
          counts: info?.counts || {},
          avgIndeks:
            info && info.total > 0
              ? (info.indeksSum / info.total).toFixed(2).replace('.', ',')
              : null,
        };
      } else {
        const info = bahayaByRegion[name]?.[selectedLayer];
        map[name] = {
          name,
          total: info?.total || 0,
          hasData: (info?.total || 0) > 0,
          counts: info?.counts || { TINGGI: 0, SEDANG: 0, RENDAH: 0 },
          avgIndeks: null,
        };
      }
    });
    return map;
  }, [selectedLayer, pkdByRegion, bahayaByRegion]);

  const getBoundaryStyle = (feature, currentSelected = selectedRegion) => {
    const regionName = GEOJSON_NAME_TO_REGION[feature?.properties?.name];
    const isSelected = regionName === currentSelected;
    const isSat = basemap === 'satellite';

    if (isSelected) {
      return {
        color: '#FACC15',
        weight: 3.5,
        dashArray: null,
        fillColor: '#FACC15',
        fillOpacity: 0.08,
      };
    }

    return {
      color: isSat ? '#0F172A' : '#1E293B',
      weight: isSat ? 2 : 1.75,
      dashArray: '6 4',
      fillColor: '#FFFFFF',
      fillOpacity: 0.02,
    };
  };

  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle((feature) =>
        getBoundaryStyle(feature, selectedRegion)
      );
    }
  });

  const handleEachFeature = (feature, layer) => {
    const regionName = GEOJSON_NAME_TO_REGION[feature?.properties?.name];
    if (!regionName) return;
    const stats = regionStatsMap[regionName];

    const tip = stats?.hasData
      ? `<strong>${escapeHtml(regionName)}</strong><br/>${stats.total} desa/kalurahan`
      : `<strong>${escapeHtml(regionName)}</strong><br/>Belum ada data pada layer ini`;

    layer.bindTooltip(tip, {
      sticky: true,
      direction: 'auto',
      opacity: 0.95,
    });

    layer.on({
      click: () => setSelectedRegion(regionName),
      mouseover: (e) => {
        if (regionName !== selectedRegionRef.current) {
          e.target.setStyle({
            color: '#FACC15',
            weight: 2.5,
            dashArray: null,
            fillOpacity: 0.06,
          });
        }
      },
      mouseout: (e) => {
        e.target.setStyle(getBoundaryStyle(feature, selectedRegionRef.current));
      },
    });
  };

  const activeRegionData = selectedRegion ? regionStatsMap[selectedRegion] || null : null;
  const hasMissingRegion = Object.values(regionStatsMap).some((r) => !r.hasData);

  const legendItems = [
    ...(selectedLayer === 'pkd'
      ? [
          { label: 'Tangguh Utama', color: '#22C55E', dashed: false },
          { label: 'Tangguh Madya', color: '#EAB308', dashed: false },
          { label: 'Tangguh Pratama', color: '#EF4444', dashed: false },
        ]
      : [
          { label: 'Tinggi', color: '#EF4444', dashed: false },
          { label: 'Sedang', color: '#EAB308', dashed: false },
          { label: 'Rendah', color: '#22C55E', dashed: false },
        ]),
    ...(hasMissingRegion
      ? [{ label: 'Wilayah belum tercakup', color: '#64748B', dashed: true }]
      : []),
  ];

  const activeBasemap = BASEMAPS[basemap];

  if (loading) {
    return <p className="text-slate-500 py-8">Memuat peta profil bahaya dan ketangguhan...</p>;
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0F2A4A] to-blue-800 text-white rounded-xl p-6 shadow-sm">
        <p className="text-xs text-blue-200 mb-2">
          <Link to="/" className="hover:underline">Beranda</Link> / Peta
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">
          Peta Profil Bahaya dan Ketangguhan
        </h2>
        <p className="text-sm text-blue-100 mt-1">
          Sebaran {pointFeatures.length} titik desa/kalurahan di atas citra satelit &amp; batas administrasi Kabupaten/Kota DIY.
        </p>
      </div>

      {/* Layout 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Kolom Kiri: Peta Satelit + Batas Kab/Kota + Titik Desa */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="relative h-[500px] lg:h-[600px] w-full flex-1">
            {/* Tombol Switcher Basemap ala WebGIS */}
            <div className="absolute top-3 right-3 z-[500] flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={() => setShowBasemapMenu((v) => !v)}
                aria-label="Pilih basemap"
                title="Ganti basemap"
                className="w-10 h-10 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-md flex items-center justify-center text-[#0F2A4A] cursor-pointer transition"
              >
                <Layers className="w-5 h-5" />
              </button>
              {showBasemapMenu && (
                <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 flex flex-col gap-1 min-w-[130px]">
                  {Object.entries(BASEMAPS).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setBasemap(key);
                        setShowBasemapMenu(false);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold text-left transition cursor-pointer ${
                        basemap === key
                          ? 'bg-[#0F2A4A] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <MapContainer
              center={[-7.86, 110.40]}
              zoom={10}
              scrollWheelZoom
              className="h-full w-full z-0"
            >
              <TileLayer
                key={basemap}
                attribution={activeBasemap.attribution}
                url={activeBasemap.url}
              />
              <FitGeoJsonBounds geoData={geoData} />

              {/* Batas Kabupaten/Kota */}
              <Pane name="batas-kabupaten" style={{ zIndex: 410 }}>
                {geoData && (
                  <GeoJSON
                    ref={geoJsonRef}
                    key={`${selectedLayer}-${basemap}`}
                    data={geoData}
                    style={(f) => getBoundaryStyle(f, selectedRegion)}
                    onEachFeature={handleEachFeature}
                  />
                )}
              </Pane>

              {/* Titik-titik Desa/Kalurahan */}
              <Pane name="titik-desa" style={{ zIndex: 450 }}>
                {pointFeatures.map((pt) => {
                  const isDimmed = selectedRegion && pt.kab !== selectedRegion;
                  return (
                    <CircleMarker
                      key={`${selectedLayer}-${pt.id}`}
                      center={pt.position}
                      radius={isDimmed ? 4.5 : 5.5}
                      pathOptions={{
                        color: '#0F172A',
                        weight: 1,
                        fillColor: pt.color,
                        fillOpacity: isDimmed ? 0.35 : 0.95,
                        opacity: isDimmed ? 0.45 : 0.9,
                      }}
                      eventHandlers={{
                        click: () => setSelectedRegion(pt.kab),
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -6]} opacity={0.95}>
                        <div className="text-xs leading-tight">
                          <span className="font-bold text-[#0F2A4A]">{pt.desa}</span>
                          <span className="text-slate-600"> — {pt.label}</span>
                        </div>
                      </Tooltip>
                      <Popup>
                        <div className="min-w-[180px] space-y-1.5 text-xs">
                          <p className="text-sm font-bold text-[#0F2A4A] leading-snug border-b border-slate-200 pb-1">
                            {pt.desa}
                          </p>
                          <p className="text-slate-600">
                            Kec. {pt.kec}, {pt.kab}
                          </p>
                          {pt.isPkd ? (
                            <>
                              <p className="text-slate-700 pt-0.5">
                                Indeks Desa Tangguh:{' '}
                                <strong className="text-[#0F2A4A]">{pt.indeks}</strong>{' '}
                                <span className="text-slate-400">({pt.tahun})</span>
                              </p>
                              <div className="pt-1">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${pt.badgeClass}`}
                                >
                                  {pt.label}
                                </span>
                              </div>
                              <div className="pt-2">
                                <Link
                                  to={`/pkd/${encodeURIComponent(pt.desa)}`}
                                  className="text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline"
                                >
                                  Lihat Detail Desa →
                                </Link>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-slate-700 pt-0.5">
                                Ancaman: <strong className="text-[#0F2A4A]">{pt.ancaman}</strong>
                              </p>
                              <div className="pt-1">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${pt.badgeClass}`}
                                >
                                  Kelas {pt.label}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </Pane>
            </MapContainer>
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Klik titik desa untuk detail, atau klik batas wilayah untuk sorotan &amp; ringkasan.</span>
            <span>Koordinat desa &amp; batas wilayah: OpenStreetMap.</span>
          </div>
        </section>

        {/* Kolom Kanan: Layer Peta + Legenda + Info Wilayah */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          {/* Kartu Layer Peta & Legenda */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F2A4A] mb-3">Layer peta</h3>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedLayer('pkd')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm border transition cursor-pointer ${
                  selectedLayer === 'pkd'
                    ? 'bg-orange-50 border-orange-400 text-[#0F2A4A] font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedLayer === 'pkd' ? 'border-orange-500' : 'border-slate-400'
                  }`}
                >
                  {selectedLayer === 'pkd' && (
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                  )}
                </span>
                <span>Ketangguhan Desa (PKD)</span>
              </button>

              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-2 px-1">
                Ancaman Bencana ({hazardTypes.length})
              </p>

              <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
                {hazardTypes.map((hazard) => {
                  const isActive = selectedLayer === hazard;
                  return (
                    <button
                      key={hazard}
                      type="button"
                      onClick={() => setSelectedLayer(hazard)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm border transition cursor-pointer ${
                        isActive
                          ? 'bg-orange-50 border-orange-400 text-[#0F2A4A] font-bold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isActive ? 'border-orange-500' : 'border-slate-400'
                        }`}
                      >
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-orange-500" />
                        )}
                      </span>
                      <span className="text-left leading-snug">{hazard}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legenda */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs font-bold text-[#0F2A4A] mb-2.5">
                {selectedLayer === 'pkd'
                  ? 'Tingkat ketangguhan desa'
                  : `Kelas bahaya ${selectedLayer.toLowerCase()}`}
              </p>
              <div className="space-y-2 text-xs text-slate-700">
                {legendItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={
                        item.dashed
                          ? {
                              border: `2px dashed ${item.color}`,
                              backgroundColor: 'transparent',
                            }
                          : {
                              backgroundColor: item.color,
                              border: '1px solid #0F172A',
                            }
                      }
                    />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Kartu Info Wilayah */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex-1">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-lg font-bold text-[#0F2A4A]">
                {activeRegionData ? activeRegionData.name : 'Info wilayah'}
              </h3>
              <select
                value={selectedRegion || ''}
                onChange={(e) => setSelectedRegion(e.target.value || null)}
                aria-label="Pilih wilayah"
                className="px-2 py-1 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Semua wilayah</option>
                {DIY_REGIONS.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {!activeRegionData ? (
              <div className="space-y-2 text-sm text-slate-500">
                <p>
                  Menampilkan <strong className="text-[#0F2A4A]">{pointFeatures.length}</strong> titik desa/kalurahan di seluruh DIY.
                </p>
                <p className="text-xs">
                  Klik salah satu titik desa atau batas kabupaten/kota di peta untuk melihat ringkasannya.
                </p>
              </div>
            ) : !activeRegionData.hasData ? (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-3.5 text-xs text-slate-600">
                {selectedLayer === 'pkd'
                  ? `Belum ada data penilaian ketangguhan desa untuk ${activeRegionData.name} pada PKD_DIY_2025.csv.`
                  : `Tidak ada catatan ancaman ${selectedLayer} untuk ${activeRegionData.name} pada dataset Profil_Bahaya_DIY.csv.`}
              </div>
            ) : selectedLayer === 'pkd' ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
                  <span>{activeRegionData.total} kelurahan dinilai</span>
                  <span>
                    Rata-rata indeks:{' '}
                    <strong className="text-[#0F2A4A]">{activeRegionData.avgIndeks}</strong>
                  </span>
                </div>
                {['Tangguh Utama', 'Tangguh Madya', 'Tangguh Pratama'].map((kat) => {
                  const count = activeRegionData.counts[kat] || 0;
                  const pct = Math.round((count / activeRegionData.total) * 100);
                  return (
                    <div key={kat}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 font-medium">{kat}</span>
                        <span className="font-bold text-[#0F2A4A] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: PKD_COLOR[kat] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <p className="text-xs text-slate-500 pb-2 border-b border-slate-100">
                  Ancaman <strong className="text-[#0F2A4A]">{selectedLayer}</strong> pada{' '}
                  {activeRegionData.total} desa/kelurahan
                </p>
                {['TINGGI', 'SEDANG', 'RENDAH'].map((kelas) => {
                  const count = activeRegionData.counts[kelas] || 0;
                  const pct = Math.round((count / activeRegionData.total) * 100);
                  return (
                    <div key={kelas}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 font-medium">
                          {BAHAYA_LABEL[kelas]}
                        </span>
                        <span className="font-bold text-[#0F2A4A] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: BAHAYA_COLOR[kelas] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
