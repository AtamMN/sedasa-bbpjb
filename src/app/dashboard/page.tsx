'use client';

import { useState, useEffect } from 'react';
import { sedasaAuth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

// Stats data
const stats = [
  {
    title: 'Total Events',
    value: '24',
    change: '+3 bulan ini',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    color: 'bg-blue-500',
  },
  {
    title: 'Twibbon Campaigns',
    value: '8',
    change: '2 aktif',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    color: 'bg-purple-500',
  },
  {
    title: 'Peserta Magang',
    value: '12',
    change: '3 baru minggu ini',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    color: 'bg-green-500',
  },
  {
    title: 'Pending Approval',
    value: '5',
    change: 'Perlu ditinjau',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'bg-yellow-500',
  },
];

// Recent activities
const recentActivities = [
  { id: 1, action: 'Event baru dibuat', item: 'Workshop Kurikulum 2024', time: '2 menit lalu', user: 'Admin' },
  { id: 2, action: 'Logbook disetujui', item: 'Ahmad Rizki - 10 Feb 2026', time: '15 menit lalu', user: 'Supervisor' },
  { id: 3, action: 'Twibbon campaign aktif', item: 'Hari Pendidikan Nasional', time: '1 jam lalu', user: 'Admin' },
  { id: 4, action: 'Laporan keuangan diupload', item: 'Januari 2026', time: '3 jam lalu', user: 'Finance' },
  { id: 5, action: 'Peserta magang baru', item: 'Siti Nurhaliza - ITB', time: '1 hari lalu', user: 'HR' },
];

// Upcoming events
const upcomingEvents = [
  { id: 1, title: 'Workshop Pengembangan Kurikulum', date: '15 Mar 2026', status: 'upcoming' },
  { id: 2, title: 'Seminar Digitalisasi Pendidikan', date: '20 Mar 2026', status: 'upcoming' },
  { id: 3, title: 'Pelatihan Kompetensi Instruktur', date: '01 Apr 2026', status: 'upcoming' },
];

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(sedasaAuth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Use displayName if available, otherwise extract name from email
        const name = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
        setUserName(name);
      } else {
        setUser(null);
        setUserName('');
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2937]">
          Halo, <span className="text-[#00509D]">{userName}!</span>
        </h1>
        <p className="text-gray-500 mt-2">Selamat datang kembali! Berikut ringkasan aktivitas terbaru.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-[#1F2937] mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg text-white`}>
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-[#00509D]/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#00509D] font-semibold text-sm">
                      {activity.user.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1F2937]">{activity.action}</p>
                    <p className="text-sm text-gray-500 truncate">{activity.item}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle>Event Mendatang</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-[#00509D] transition-colors"
                >
                  <h4 className="font-medium text-[#1F2937] text-sm">{event.title}</h4>
                  <div className="flex items-center mt-2 text-xs text-gray-500">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {event.date}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Aksi Cepat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a
              href="/dashboard/events/create"
              className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-[#00509D] hover:bg-[#00509D]/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#00509D]/10 flex items-center justify-center mb-3 group-hover:bg-[#00509D] transition-colors">
                <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#1F2937]">Buat Event</span>
            </a>
            
            <a
              href="/dashboard/twibbon/create"
              className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-[#00509D] hover:bg-[#00509D]/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#00509D]/10 flex items-center justify-center mb-3 group-hover:bg-[#00509D] transition-colors">
                <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#1F2937]">Buat Twibbon</span>
            </a>
            
            <a
              href="/dashboard/finance"
              className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-[#00509D] hover:bg-[#00509D]/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#00509D]/10 flex items-center justify-center mb-3 group-hover:bg-[#00509D] transition-colors">
                <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#1F2937]">Laporan Keuangan</span>
            </a>
            
            <a
              href="/dashboard/internship"
              className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-[#00509D] hover:bg-[#00509D]/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#00509D]/10 flex items-center justify-center mb-3 group-hover:bg-[#00509D] transition-colors">
                <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#1F2937]">Review Logbook</span>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
