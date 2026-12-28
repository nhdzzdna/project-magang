export const KOTA_YOGYAKARTA_KECAMATAN = new Set([
  'danurejan',
  'gedongtengen',
  'gondokusuman',
  'gondomanan',
  'jetis',
  'kotagede',
  'kraton',
  'mantrijeron',
  'mergangsan',
  'ngampilan',
  'pakualaman',
  'tegalrejo',
  'umbulharjo',
  'wirobrajan',
]);

// Pemetaan nama pada file GeoJSON (diy_kabupaten.geojson) ke nama di dataset CSV
export const GEOJSON_NAME_TO_REGION = {
  'Kabupaten Gunung Kidul': 'Gunungkidul',
  'Kabupaten Sleman': 'Sleman',
  'Kabupaten Bantul': 'Bantul',
  'Kabupaten Kulon Progo': 'Kulon Progo',
  'Kota Yogyakarta': 'Kota Yogyakarta',
};

// Titik penempatan label di dalam batas asli tiap Kabupaten / Kota DIY
export const DIY_REGIONS = [
  { name: 'Sleman', shortName: 'Sleman', labelPos: [-7.705, 110.375] },
  { name: 'Kota Yogyakarta', shortName: 'Kota Yk', labelPos: [-7.803, 110.375] },
  { name: 'Bantul', shortName: 'Bantul', labelPos: [-7.925, 110.345] },
  { name: 'Kulon Progo', shortName: 'Kulon Progo', labelPos: [-7.812, 110.145] },
  { name: 'Gunungkidul', shortName: 'Gunungkidul', labelPos: [-7.985, 110.595] },
];

export function buildDesaKabupatenLookup(pkdRows) {
  const lookup = new Map();
  pkdRows.forEach((row) => {
    const desa = String(row['Desa'] || '').trim().toLowerCase();
    const kec = String(row['Kecamatan'] || '').trim().toLowerCase();
    const kab = String(row['Kab/Kota'] || '').trim();
    if (desa && kec && kab) {
      lookup.set(`${desa}|${kec}`, kab);
    }
  });
  return lookup;
}

export function resolveKabupaten(desaRaw, kecRaw, lookup) {
  const desa = String(desaRaw || '').trim().toLowerCase();
  const kec = String(kecRaw || '').trim().toLowerCase();

  // Cocokkan Desa|Kecamatan dulu agar Kec. Jetis (Bantul) tidak tertukar dgn Kec. Jetis (Kota Yogyakarta)
  const exact = lookup.get(`${desa}|${kec}`);
  if (exact) return exact;

  // Kelurahan Wates di Kulon Progo tidak tercatat pada PKD_DIY_2025.csv
  if (kec === 'wates') return 'Kulon Progo';

  if (KOTA_YOGYAKARTA_KECAMATAN.has(kec)) return 'Kota Yogyakarta';

  return 'Tidak Diketahui';
}

export function downloadRowsAsCsv(rows, filename) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
