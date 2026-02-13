'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { formatDateShort } from '@/lib/utils';
import type { Event } from '@/services/event-service';

// Mock data
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Workshop Pengembangan Kurikulum 2024',
    description: 'Workshop nasional untuk pengembangan kurikulum pendidikan vokasi.',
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
    description: 'Seminar tentang transformasi digital dalam pendidikan vokasi.',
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
    description: 'Program pelatihan intensif untuk instruktur.',
    date: new Date('2026-04-01'),
    location: 'Lab Komputer BBPJB',
    thumbnailUrl: '',
    isActive: false,
    createdBy: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function EventsManagementPage() {
  const [events] = useState<Event[]>(mockEvents);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredEvents = events.filter((event) => {
    if (filter === 'all') return true;
    if (filter === 'active') return event.isActive;
    return !event.isActive;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Event Management</h1>
          <p className="text-gray-500">Kelola event dan kegiatan BBPJB</p>
        </div>
        <Link href="/dashboard/events/create">
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Buat Event Baru
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-[#00509D] text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Semua ({events.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'active'
              ? 'bg-[#00509D] text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Aktif ({events.filter((e) => e.isActive).length})
        </button>
        <button
          onClick={() => setFilter('inactive')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'inactive'
              ? 'bg-[#00509D] text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Nonaktif ({events.filter((e) => !e.isActive).length})
        </button>
      </div>

      {/* Events Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Event</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Event</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Tanggal</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Lokasi</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg bg-[#00509D]/10 flex items-center justify-center">
                          <svg className="w-6 h-6 text-[#00509D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-[#1F2937]">{event.title}</p>
                          <p className="text-sm text-gray-500 line-clamp-1">{event.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {formatDateShort(event.date)}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {event.location}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={event.isActive ? 'success' : 'default'}>
                        {event.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <Link href={`/dashboard/events/${event.id}/edit`}>
                          <button className="p-2 text-gray-500 hover:text-[#00509D] hover:bg-[#00509D]/10 rounded-lg transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </Link>
                        <button className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEvents.length === 0 && (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-500">Tidak ada event yang ditemukan</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
