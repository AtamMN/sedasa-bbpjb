'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { createAccountWithAuth, subscribeToAllAccounts, updateAccount, softDeleteAccount, Account, getAccount } from '@/services/account-service';
import { sedasaAuth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function AccountsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    role: 'user' as 'user' | 'admin' | 'supervisor' | 'staff',
  });
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  // Delete confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAccountId, setDeletingAccountId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: 'user' | 'admin' | 'supervisor' | 'staff';
  }>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });

  // Check authorization and fetch accounts
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(sedasaAuth, async (user) => {
      if (!user) {
        router.push('/login');
        return;
      }

      try {
        const account = await getAccount(user.uid);
        if (!account || account.role !== 'admin') {
          setAuthError('Anda tidak memiliki akses ke halaman ini.');
          setIsAuthorized(false);
          setIsLoading(false);
          return;
        }

        setIsAuthorized(true);
        setIsLoading(false);
      } catch (error) {
        console.error('Error checking authorization:', error);
        setAuthError('Terjadi kesalahan saat memeriksa akses.');
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, [router]);

  // Subscribe to accounts only if authorized
  useEffect(() => {
    if (!isAuthorized) return;

    const unsubscribe = subscribeToAllAccounts((accounts) => {
      setAccounts(accounts);
    });

    return () => unsubscribe();
  }, [isAuthorized]);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name.trim()) {
      setError('Nama tidak boleh kosong');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email tidak boleh kosong');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok');
      return;
    }

    try {
      setIsSubmitting(true);
      const newAccount = await createAccountWithAuth(
        formData.email,
        formData.password,
        formData.name,
        formData.role
      );

      // Add to local state
      setAccounts([...accounts, newAccount]);
      setSuccess(`Akun ${formData.name} berhasil dibuat!`);

      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'user',
      });

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowAddModal(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat akun');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditModal = (account: Account) => {
    setEditingAccount(account);
    setEditFormData({
      name: account.name,
      email: account.email,
      role: account.role,
    });
    setEditError('');
    setEditSuccess('');
    setShowEditModal(true);
  };

  const handleEditAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    if (!editingAccount) return;

    // Validation
    if (!editFormData.name.trim()) {
      setEditError('Nama tidak boleh kosong');
      return;
    }

    if (!editFormData.email.trim()) {
      setEditError('Email tidak boleh kosong');
      return;
    }

    try {
      setIsEditSubmitting(true);
      await updateAccount(editingAccount.userId, {
        name: editFormData.name,
        email: editFormData.email,
        role: editFormData.role,
      });

      setEditSuccess(`Akun ${editFormData.name} berhasil diperbarui!`);

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowEditModal(false);
        setEditingAccount(null);
      }, 1500);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Gagal memperbarui akun');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleOpenDeleteModal = (accountId: string) => {
    setDeletingAccountId(accountId);
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const handleDeleteAccount = async () => {
    if (!deletingAccountId) return;

    try {
      setIsDeleting(true);
      setDeleteError('');
      await softDeleteAccount(deletingAccountId);
      setShowDeleteModal(false);
      setDeletingAccountId(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus akun');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || account.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const roleColorMap: Record<string, string> = {
    admin: 'bg-red-100 text-red-800',
    supervisor: 'bg-blue-100 text-blue-800',
    staff: 'bg-green-100 text-green-800',
    user: 'bg-gray-100 text-gray-800',
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Memuat...</p>
      </div>
    );
  }

  // Show unauthorized message
  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h1 className="text-2xl font-bold text-[#1F2937] mb-2">Akses Ditolak</h1>
              <p className="text-gray-600 mb-6">{authError}</p>
              <button
                onClick={() => router.back()}
                className="px-6 py-2 bg-[#00509D] text-white rounded-lg hover:bg-[#003d7a] transition-colors font-medium"
              >
                Kembali
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2937]">Kelola Akun</h1>
        <p className="text-gray-500 mt-2">Kelola akun pengguna dan role mereka</p>
      </div>

      {/* Add Account Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-[#00509D] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#003d7a] transition-colors flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Tambah Akun</span>
        </button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                Cari Pengguna
              </label>
              <input
                type="text"
                placeholder="Cari nama atau email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
              />
            </div>

            {/* Role Filter */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                Filter Role
              </label>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
              >
                <option value="all">Semua Role</option>
                <option value="admin">Admin</option>
                <option value="supervisor">Supervisor</option>
                <option value="staff">Staff</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Akun ({filteredAccounts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Memuat data...</p>
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Tidak ada akun ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Nama</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Dibuat</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAccounts.map((account) => (
                    <tr key={account.userId} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">{account.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{account.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            roleColorMap[account.role]
                          }`}
                        >
                          {account.role.charAt(0).toUpperCase() + account.role.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(account.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleOpenEditModal(account)}
                            className="px-3 py-1 text-[#00509D] hover:bg-[#00509D]/10 rounded-lg transition-colors font-medium text-xs"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleOpenDeleteModal(account.userId)}
                            className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium text-xs"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#00509D] mb-2">{accounts.length}</div>
              <div className="text-gray-500 text-sm">Total Akun</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 mb-2">
                {accounts.filter((a) => a.role === 'admin').length}
              </div>
              <div className="text-gray-500 text-sm">Admin</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {accounts.filter((a) => a.role === 'supervisor').length}
              </div>
              <div className="text-gray-500 text-sm">Supervisor</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {accounts.filter((a) => a.role === 'staff').length}
              </div>
              <div className="text-gray-500 text-sm">Staff</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Tambah Akun Baru</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Error Message */}
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm font-medium">{success}</p>
                </div>
              )}

              <form onSubmit={handleAddAccount} className="space-y-4">
                {/* Name Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Nama
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nama lengkap"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="nama@example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Confirm Password Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Konfirmasi Password
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Role Select */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value as 'user' | 'admin' | 'supervisor' | 'staff',
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  >
                    <option value="user">User</option>
                    <option value="staff">Staff</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 bg-[#00509D] text-white rounded-lg hover:bg-[#003d7a] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Membuat...' : 'Buat Akun'}
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Account Modal */}
      {showEditModal && editingAccount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Edit Akun</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Error Message */}
              {editError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm font-medium">{editError}</p>
                </div>
              )}

              {/* Success Message */}
              {editSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm font-medium">{editSuccess}</p>
                </div>
              )}

              <form onSubmit={handleEditAccount} className="space-y-4">
                {/* Name Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Nama
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    placeholder="Nama lengkap"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    placeholder="nama@example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  />
                </div>

                {/* Role Select */}
                <div>
                  <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                    Role
                  </label>
                  <select
                    value={editFormData.role}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        role: e.target.value as 'user' | 'admin' | 'supervisor' | 'staff',
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00509D] focus:border-transparent"
                  >
                    <option value="user">User</option>
                    <option value="staff">Staff</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    disabled={isEditSubmitting}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isEditSubmitting}
                    className="flex-1 px-4 py-2 bg-[#00509D] text-white rounded-lg hover:bg-[#003d7a] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isEditSubmitting ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Hapus Akun</CardTitle>
            </CardHeader>
            <CardContent>
              {deleteError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm font-medium">{deleteError}</p>
                </div>
              )}

              <p className="text-gray-600 mb-6">
                Apakah Anda yakin ingin menghapus akun ini? Akun yang dihapus tidak akan ditampilkan di daftar.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Batal
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDeleting ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
