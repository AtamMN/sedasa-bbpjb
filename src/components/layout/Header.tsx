'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { sedasaAuth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { UserProfile } from './UserProfile';

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(sedasaAuth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);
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

          {/* Login/User Profile */}
          <div className="flex items-center space-x-4">
            {!isLoading && (
              user ? (
                <UserProfile user={user} />
              ) : (
                <Link
                  href="/login"
                  className="text-white underline hover:text-[#FDC500] transition-colors font-medium"
                >
                  Login
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
