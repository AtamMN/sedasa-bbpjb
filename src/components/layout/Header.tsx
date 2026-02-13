import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-[#00509D] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#FDC500] rounded-lg flex items-center justify-center">
              <span className="text-[#00509D] font-bold text-lg">S</span>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Sedasa-BBPJB</h1>
              <p className="text-xs text-white/70">Tut Wuri Handayani</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-white/90 hover:text-white transition-colors font-medium"
            >
              Beranda
            </Link>
            <Link
              href="/events"
              className="text-white/90 hover:text-white transition-colors font-medium"
            >
              Event
            </Link>
            <Link
              href="/twibbon"
              className="text-white/90 hover:text-white transition-colors font-medium"
            >
              Twibbon
            </Link>
            <Link
              href="/archives"
              className="text-white/90 hover:text-white transition-colors font-medium"
            >
              Arsip
            </Link>
          </nav>

          {/* CTA Button */}
          <div className="flex items-center space-x-4">
            <Link
              href="/dashboard"
              className="bg-[#FDC500] text-[#1F2937] px-4 py-2 rounded-lg font-semibold hover:bg-[#e6b200] transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
