import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#1F2937] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-[#FDC500] rounded-lg flex items-center justify-center">
                <span className="text-[#00509D] font-bold text-lg">S</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Sedasa-BBPJB</h2>
                <p className="text-sm text-gray-400">Tut Wuri Handayani</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm max-w-md">
              Platform digital terintegrasi untuk pengelolaan kegiatan, administrasi, 
              dan layanan publik BBPJB. Mewujudkan pendidikan yang modern dan transparan.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4 text-[#FDC500]">Tautan Cepat</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/events" className="text-gray-400 hover:text-white transition-colors">
                  Event & Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/twibbon" className="text-gray-400 hover:text-white transition-colors">
                  Twibbon Generator
                </Link>
              </li>
              <li>
                <Link href="/archives" className="text-gray-400 hover:text-white transition-colors">
                  Arsip Publik
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4 text-[#FDC500]">Kontak</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Jawa Barat, Indonesia</span>
              </li>
              <li className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>info@sedasa-bbpjb.go.id</span>
              </li>
              <li className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>(022) 1234567</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Sedasa-BBPJB. Hak Cipta Dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
