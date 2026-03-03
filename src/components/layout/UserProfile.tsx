'use client';

import { useState, useRef, useEffect } from 'react';
import { User, signOut } from 'firebase/auth';
import { sedasaAuth } from '@/lib/firebase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface UserProfileProps {
  user: User;
}

export function UserProfile({ user }: UserProfileProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Get first letter of display name or email
  const getInitial = () => {
    if (user.displayName) {
      return user.displayName.charAt(0).toUpperCase();
    }
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Get user display name
  const getUserName = () => {
    return user.displayName || user.email?.split('@')[0] || 'User';
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut(sedasaAuth);
      setIsOpen(false);
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
        title={getUserName()}
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={getUserName()}
            className="w-10 h-10 rounded-full border-2 border-[#FDC500]"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[#FDC500] flex items-center justify-center font-bold text-[#00509D]">
            {getInitial()}
          </div>
        )}
        <span className="hidden md:block text-white font-medium text-sm">{getUserName()}</span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 border border-gray-200">
          {/* User Info */}
          <div className="px-4 py-3 border-b border-gray-200">
            <p className="text-sm font-semibold text-[#1F2937]">{getUserName()}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-100 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/accounts"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-100 transition-colors"
            >
              Pengaturan Akun
            </Link>
          </div>

          {/* Logout */}
          <div className="border-t border-gray-200 py-2">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
