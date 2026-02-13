'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { formatCurrency, formatDateShort } from '@/lib/utils';
import type { FinancialRecord } from '@/services/finance-service';

// Mock data
const mockRecords: FinancialRecord[] = [
  {
    id: '1',
    title: 'Dana BOS Januari 2026',
    description: 'Penerimaan dana BOS bulan Januari',
    amount: 150000000,
    type: 'income',
    category: 'Dana BOS',
    date: new Date('2026-01-15'),
    createdBy: 'admin',
    status: 'approved',
    approvedBy: 'kepala',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'Gaji Karyawan Januari 2026',
    description: 'Pembayaran gaji karyawan bulan Januari',
    amount: 75000000,
    type: 'expense',
    category: 'Gaji',
    date: new Date('2026-01-25'),
    createdBy: 'admin',
    status: 'approved',
    approvedBy: 'kepala',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    title: 'Pemeliharaan Gedung',
    description: 'Biaya perbaikan atap gedung utama',
    amount: 25000000,
    type: 'expense',
    category: 'Pemeliharaan',
    date: new Date('2026-02-01'),
    createdBy: 'admin',
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    title: 'Donasi Alumni',
    description: 'Donasi dari alumni angkatan 2010',
    amount: 10000000,
    type: 'income',
    category: 'Donasi',
    date: new Date('2026-02-05'),
    createdBy: 'admin',
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function FinancePage() {
  const [records] = useState<FinancialRecord[]>(mockRecords);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const filteredRecords = records.filter((record) => {
    if (filter === 'all') return true;
    return record.type === filter;
  });

  // Calculate summary
  const totalIncome = records
    .filter((r) => r.type === 'income' && r.status === 'approved')
    .reduce((sum, r) => sum + r.amount, 0);
  const totalExpense = records
    .filter((r) => r.type === 'expense' && r.status === 'approved')
    .reduce((sum, r) => sum + r.amount, 0);
  const balance = totalIncome - totalExpense;
  const pendingCount = records.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Finance & Reports</h1>
          <p className="text-gray-500">Kelola laporan keuangan BBPJB</p>
        </div>
        <Link href="/dashboard/finance/create">
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Tambah Transaksi
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pemasukan</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(totalIncome)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pengeluaran</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(totalExpense)}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Saldo</p>
                <p className={`text-2xl font-bold mt-1 ${balance >= 0 ? 'text-[#00509D]' : 'text-red-600'}`}>
                  {formatCurrency(balance)}
                </p>
              </div>
              <div className="bg-[#00509D]/10 p-3 rounded-lg">
                <svg className="w-6 h-6 text-[#00509D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Menunggu Approval</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingCount}</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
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
          Semua
        </button>
        <button
          onClick={() => setFilter('income')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'income'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Pemasukan
        </button>
        <button
          onClick={() => setFilter('expense')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'expense'
              ? 'bg-red-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Pengeluaran
        </button>
      </div>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Transaksi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Transaksi</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Kategori</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Tanggal</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600 text-sm">Jumlah</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 text-sm">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          record.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {record.type === 'income' ? (
                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-[#1F2937]">{record.title}</p>
                          <p className="text-sm text-gray-500 line-clamp-1">{record.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="info">{record.category}</Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {formatDateShort(record.date)}
                    </td>
                    <td className={`py-4 px-4 text-right font-semibold ${
                      record.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={
                        record.status === 'approved' ? 'success' :
                        record.status === 'pending' ? 'warning' : 'error'
                      }>
                        {record.status === 'approved' ? 'Disetujui' :
                         record.status === 'pending' ? 'Pending' : 'Ditolak'}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-gray-500 hover:text-[#00509D] hover:bg-[#00509D]/10 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {record.status === 'pending' && (
                          <>
                            <button className="p-2 text-green-500 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
