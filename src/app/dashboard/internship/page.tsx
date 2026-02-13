'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { formatDateShort, formatTime } from '@/lib/utils';
import type { InternLog } from '@/services/internship-service';

// Mock data
const mockLogs: InternLog[] = [
  {
    id: '1',
    studentId: 'student-1',
    studentName: 'Ahmad Rizki Pratama',
    date: new Date('2026-02-12'),
    checkIn: new Date('2026-02-12T08:00:00'),
    checkOut: new Date('2026-02-12T16:00:00'),
    logContent: 'Mengerjakan desain UI untuk modul dashboard. Membuat komponen sidebar dan header.',
    activities: ['Desain UI', 'Coding React', 'Meeting dengan mentor'],
    status: 'approved',
    supervisorNotes: 'Bagus, lanjutkan!',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    studentId: 'student-2',
    studentName: 'Siti Nurhaliza',
    date: new Date('2026-02-12'),
    checkIn: new Date('2026-02-12T08:30:00'),
    logContent: 'Melakukan analisis data keuangan untuk laporan bulanan.',
    activities: ['Analisis Data', 'Membuat Report', 'Review dokumen'],
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    studentId: 'student-3',
    studentName: 'Budi Santoso',
    date: new Date('2026-02-11'),
    checkIn: new Date('2026-02-11T08:15:00'),
    checkOut: new Date('2026-02-11T16:30:00'),
    logContent: 'Membantu setup jaringan di ruang pelatihan baru.',
    activities: ['Setup Jaringan', 'Dokumentasi', 'Testing'],
    status: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    studentId: 'student-1',
    studentName: 'Ahmad Rizki Pratama',
    date: new Date('2026-02-11'),
    checkIn: new Date('2026-02-11T08:00:00'),
    checkOut: new Date('2026-02-11T16:00:00'),
    logContent: 'Integrasi API dengan frontend. Testing dan debugging.',
    activities: ['API Integration', 'Testing', 'Bug Fixing'],
    status: 'revision',
    supervisorNotes: 'Tolong tambahkan detail lebih lanjut tentang API yang digunakan.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const activeInterns = [
  { id: 'student-1', name: 'Ahmad Rizki Pratama', university: 'ITB', department: 'IT' },
  { id: 'student-2', name: 'Siti Nurhaliza', university: 'UGM', department: 'Keuangan' },
  { id: 'student-3', name: 'Budi Santoso', university: 'UI', department: 'Teknis' },
];

export default function InternshipPage() {
  const [logs] = useState<InternLog[]>(mockLogs);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'revision'>('all');
  const [view, setView] = useState<'logs' | 'interns'>('logs');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true;
    return log.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Internship Module</h1>
          <p className="text-gray-500">Kelola logbook dan kehadiran peserta magang</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex bg-white rounded-lg p-1 border border-gray-200">
            <button
              onClick={() => setView('logs')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'logs'
                  ? 'bg-[#00509D] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Logbook
            </button>
            <button
              onClick={() => setView('interns')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'interns'
                  ? 'bg-[#00509D] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Peserta
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Peserta Aktif</p>
                <p className="text-2xl font-bold text-[#1F2937] mt-1">{activeInterns.length}</p>
              </div>
              <div className="bg-[#00509D]/10 p-3 rounded-lg">
                <svg className="w-6 h-6 text-[#00509D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Hadir Hari Ini</p>
                <p className="text-2xl font-bold text-green-600 mt-1">2</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Logbook Pending</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {logs.filter((l) => l.status === 'pending').length}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Perlu Revisi</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {logs.filter((l) => l.status === 'revision').length}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {view === 'logs' ? (
        <>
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
              Semua
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'approved'
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              Disetujui
            </button>
            <button
              onClick={() => setFilter('revision')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'revision'
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              Revisi
            </button>
          </div>

          {/* Logs List */}
          <div className="space-y-4">
            {filteredLogs.map((log) => (
              <Card key={log.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 rounded-full bg-[#00509D]/10 flex items-center justify-center">
                        <span className="text-[#00509D] font-bold">
                          {log.studentName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-[#1F2937]">{log.studentName}</h3>
                          <Badge variant={
                            log.status === 'approved' ? 'success' :
                            log.status === 'pending' ? 'warning' : 'error'
                          }>
                            {log.status === 'approved' ? 'Disetujui' :
                             log.status === 'pending' ? 'Pending' : 'Revisi'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {formatDateShort(log.date)} • 
                          {log.checkIn && ` Check-in: ${formatTime(log.checkIn)}`}
                          {log.checkOut && ` - Check-out: ${formatTime(log.checkOut)}`}
                        </p>
                        <p className="text-gray-700 mt-3">{log.logContent}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {log.activities.map((activity, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                            >
                              {activity}
                            </span>
                          ))}
                        </div>
                        {log.supervisorNotes && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500">
                              <span className="font-medium">Catatan Supervisor:</span> {log.supervisorNotes}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    {log.status === 'pending' && (
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="outline">
                          Revisi
                        </Button>
                        <Button size="sm">
                          Setujui
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        /* Interns View */
        <Card>
          <CardHeader>
            <CardTitle>Daftar Peserta Magang</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Nama</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Universitas</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Departemen</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {activeInterns.map((intern) => (
                    <tr key={intern.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-[#00509D]/10 flex items-center justify-center">
                            <span className="text-[#00509D] font-semibold text-sm">
                              {intern.name.charAt(0)}
                            </span>
                          </div>
                          <span className="font-medium text-[#1F2937]">{intern.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{intern.university}</td>
                      <td className="py-4 px-4 text-gray-600">{intern.department}</td>
                      <td className="py-4 px-4">
                        <Badge variant="success">Aktif</Badge>
                      </td>
                      <td className="py-4 px-4">
                        <Button size="sm" variant="outline">
                          Lihat Detail
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
