'use client';

import Link from 'next/link';
import { Header, Footer } from '@/components/layout';
import { EventGrid } from '@/components/events';
import { Button } from '@/components/ui';
import type { Event } from '@/services/event-service';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { sedasaAuth } from '@/lib/firebase';

// Mock data for development - Replace with actual Firebase data
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Workshop Pengembangan Kurikulum 2024',
    description: 'Workshop nasional untuk pengembangan kurikulum pendidikan vokasi dengan melibatkan praktisi dan akademisi.',
    date: new Date('2026-03-15'),
    location: 'Aula BBPJB, Bandung',
    thumbnailUrl: '',
    isActive: true,
    createdBy: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'Seminar Digitalisasi Pendidikan',
    description: 'Seminar tentang transformasi digital dalam pendidikan vokasi di era industri 4.0.',
    date: new Date('2026-03-20'),
    location: 'Ruang Konferensi Utama',
    thumbnailUrl: '',
    isActive: true,
    createdBy: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    title: 'Pelatihan Kompetensi Instruktur',
    description: 'Program pelatihan intensif untuk meningkatkan kompetensi instruktur di bidang teknologi.',
    date: new Date('2026-04-01'),
    location: 'Lab Komputer BBPJB',
    thumbnailUrl: '',
    isActive: true,
    createdBy: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function HomePage() {
  // In production, fetch from Firebase:
  // const events = await getActiveEvents();
  const events = mockEvents;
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
    <div className="min-h-screen flex flex-col bg-[#F3F4F6]">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-[#00509D] to-[#003d7a] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center bg-white/10 rounded-full px-4 py-2 mb-6">
                <span className="text-[#FDC500] font-semibold mr-2">✨</span>
                <span className="text-sm">Platform Digital BBPJB</span>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                Selamat Datang di{' '}
                <span className="text-[#FDC500]">Sedasa-BBPJB</span>
              </h1>
              
              <p className="text-lg lg:text-xl text-white/80 mb-8 leading-relaxed">
                Platform terintegrasi untuk pengelolaan kegiatan, administrasi, dan layanan publik.
                Mewujudkan visi <strong>Tut Wuri Handayani</strong> dalam era digital.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href={user ? "/dashboard" : "/events"}>
                  <Button size="lg" variant="secondary">
                    {user ? "Halaman Admin" : "Lihat Event"}
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Button>
                </Link>
                {!user && (
                  <Link href="/twibbon">
                    <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#00509D]">
                      Buat Twibbon
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
          
          {/* Wave Divider */}
          <div className="relative h-16">
            <svg
              className="absolute bottom-0 w-full h-16 text-[#F3F4F6]"
              preserveAspectRatio="none"
              viewBox="0 0 1440 54"
              fill="currentColor"
            >
              <path d="M0 22L60 16.7C120 11 240 1.00001 360 0.700012C480 1.00001 600 11 720 16.7C840 22 960 22 1080 18.3C1200 15 1320 7.00001 1380 3.30001L1440 0V54H1380C1320 54 1200 54 1080 54C960 54 840 54 720 54C600 54 480 54 360 54C240 54 120 54 60 54H0V22Z" />
            </svg>
          </div>
        </section>

        {/* Quick Links Section */}
        <section className="py-12 -mt-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Twibbon Card */}
              <Link href="/twibbon" className="group">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-[#00509D] transition-all duration-200">
                  <div className="w-12 h-12 bg-[#00509D]/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#00509D] transition-colors">
                    <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-lg text-[#1F2937] mb-2">Twibbon Generator</h3>
                  <p className="text-gray-500 text-sm">Buat foto profil dengan frame kampanye resmi BBPJB.</p>
                </div>
              </Link>

              {/* Archives Card */}
              <Link href="/archives" className="group">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-[#00509D] transition-all duration-200">
                  <div className="w-12 h-12 bg-[#00509D]/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#00509D] transition-colors">
                    <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-lg text-[#1F2937] mb-2">Arsip Publik</h3>
                  <p className="text-gray-500 text-sm">Akses dokumen dan materi publikasi resmi.</p>
                </div>
              </Link>

              {/* Kelola Laporan */}
              <Link href="https://sikilat-bbpjb.vercel.app" className="group">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-[#00509D] transition-all duration-200">
                  <div className="w-12 h-12 bg-[#00509D]/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#00509D] transition-colors">
                    <svg className="w-6 h-6 text-[#00509D] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-lg text-[#1F2937] mb-2">Kelola Laporan</h3>
                  <p className="text-gray-500 text-sm">Lihat, Buat atau Kelola Laporan disini!</p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Events Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2937]">
                  Event & Kegiatan
                </h2>
                <p className="text-gray-500 mt-1">Agenda kegiatan terbaru dari BBPJB</p>
              </div>
              <Link href="/events">
                <Button variant="outline" size="sm">
                  Lihat Semua
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Button>
              </Link>
            </div>
            
            <EventGrid events={events} />
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2937]">
                BBPJB dalam Angka
              </h2>
              <p className="text-gray-500 mt-2">Pencapaian kami dalam pengembangan pendidikan vokasi</p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-[#00509D] mb-2">150+</div>
                <div className="text-gray-500">Program Pelatihan</div>
              </div>
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-[#00509D] mb-2">5000+</div>
                <div className="text-gray-500">Peserta Didik</div>
              </div>
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-[#00509D] mb-2">50+</div>
                <div className="text-gray-500">Instruktur Bersertifikat</div>
              </div>
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-[#00509D] mb-2">20+</div>
                <div className="text-gray-500">Tahun Pengalaman</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
