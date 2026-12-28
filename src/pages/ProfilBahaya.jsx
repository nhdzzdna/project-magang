import { useEffect, useState } from 'react';
import { loadCsv } from '../utils/csvLoader';

export default function ProfilBahaya() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCsv('/data/Profil_Bahaya_DIY.csv')
      .then((rows) => {
        setData(rows);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal baca CSV:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Memuat data...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Profil Bahaya DIY</h2>
      <p className="mb-4">Total baris data terbaca: {data.length}</p>

      <pre className="bg-white p-4 rounded border text-xs overflow-auto">
        {JSON.stringify(data.slice(0, 5), null, 2)}
      </pre>
    </div>
  );
}
