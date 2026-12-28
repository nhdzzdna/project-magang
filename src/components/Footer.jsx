export default function Footer() {
  return (
    <footer className="bg-[#0F2A4A] text-white border-t-4 border-orange-500 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
        {/* Identitas BPBD DIY */}
        <div className="flex items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <svg
              className="w-8 h-8 text-orange-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
              <path d="M12 8v8" />
              <path d="M8.5 11.5h7" />
            </svg>
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold tracking-tight">BPBD DIY</h2>
            <p className="text-sm font-medium text-blue-100">
              Badan Penanggulangan Bencana Daerah Daerah Istimewa Yogyakarta
            </p>
            <p className="text-xs text-slate-300">
              Alamat kantor BPBD Daerah Istimewa Yogyakarta
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs text-slate-200">
              <span className="w-6 h-6 rounded-full bg-orange-500 text-white inline-flex items-center justify-center shrink-0">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.63 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.46-1.2a2 2 0 0 1 2.11-.45c.84.3 1.72.51 2.62.63A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <span>+62 000 0000 0000</span>
            </div>
          </div>
        </div>

        {/* Sumber Data */}
        <div className="md:text-right space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Sumber Data
          </p>
          <p className="text-sm text-blue-100">Katalog Ketangguhan BNPB</p>
        </div>
      </div>
    </footer>
  );
}
