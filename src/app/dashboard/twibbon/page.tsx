'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, Button, Badge } from '@/components/ui';
import { onAllCampaignsChange, deleteCampaign, toggleCampaignStatus, type TwibbonCampaign } from '@/services/twibbon-service';

export default function TwibbonManagementPage() {
  const [campaigns, setCampaigns] = useState<TwibbonCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTogglingId, setIsTogglingId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    
    // Set up real-time listener for all campaigns
    const unsubscribe = onAllCampaignsChange((data) => {
      setCampaigns(data);
      setIsLoading(false);
    });

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  const handleToggleStatus = async (campaignId: string, currentStatus: boolean) => {
    try {
      setIsTogglingId(campaignId);
      await toggleCampaignStatus(campaignId, !currentStatus);
      // Real-time listener will automatically update the UI
    } catch (err) {
      console.error('Error toggling status:', err);
      alert('Gagal mengubah status kampanye');
    } finally {
      setIsTogglingId(null);
    }
  };

  const handleDelete = async (campaignId: string) => {
    if (!confirm('Yakin ingin menghapus kampanye ini?')) return;
    
    try {
      await deleteCampaign(campaignId);
      // Real-time listener will automatically update the UI
    } catch (err) {
      console.error('Error deleting campaign:', err);
      alert('Gagal menghapus kampanye');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Twibbon Campaigns</h1>
          <p className="text-gray-500">Kelola kampanye twibbon BBPJB</p>
        </div>
        <Link href="/dashboard/twibbon/create">
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Buat Campaign
          </Button>
        </Link>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-16">
          <div className="inline-block w-8 h-8 border-4 border-[#00509D] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500">Memuat kampanye...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-red-500">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Campaigns Grid */}
      {!isLoading && !error && campaigns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="overflow-hidden">
              {/* Frame Preview */}
              <div className="relative w-full h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                {campaign.frameData ? (
                  <img
                    src={campaign.frameData}
                    alt={campaign.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full border-4 border-[#00509D]/30 flex items-center justify-center">
                    <svg className="w-16 h-16 text-[#00509D]/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={campaign.isActive ? 'success' : 'default'}>
                    {campaign.isActive ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
              </div>

              <CardContent className="pt-4">
                <h3 className="font-bold text-[#1F2937] mb-1">{campaign.title}</h3>
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{campaign.description}</p>
                
                <div className="flex items-center text-xs text-gray-400 mb-4">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="truncate">/twibbon/{campaign.slug}</span>
                </div>

                <div className="flex items-center space-x-2 mb-2">
                  <Link href={`/twibbon/${campaign.slug}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Preview
                    </Button>
                  </Link>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="flex-1"
                    disabled={isTogglingId === campaign.id}
                    onClick={() => handleToggleStatus(campaign.id, campaign.isActive)}
                  >
                    {isTogglingId === campaign.id ? '...' : campaign.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50"
                  onClick={() => handleDelete(campaign.id)}
                >
                  Hapus
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && !error && campaigns.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-gray-500 mb-4">Belum ada campaign twibbon</p>
            <Link href="/dashboard/twibbon/create">
              <Button>Buat Campaign Pertama</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
