'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header, Footer } from '@/components/layout';
import { Card, CardContent, Button } from '@/components/ui';
import { getActiveCampaigns, type TwibbonCampaign } from '@/services/twibbon-service';

export default function TwibbonListPage() {
  const [campaigns, setCampaigns] = useState<TwibbonCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCampaigns() {
      try {
        setIsLoading(true);
        const data = await getActiveCampaigns();
        setCampaigns(data);
      } catch (err) {
        console.error('Error fetching campaigns:', err);
        setError('Gagal memuat kampanye twibbon');
      } finally {
        setIsLoading(false);
      }
    }
    fetchCampaigns();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6]">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title */}
          <div className="text-center mb-12">
            <h1 className="text-3xl lg:text-4xl font-bold text-[#1F2937] mb-4">
              Twibbon Generator
            </h1>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Buat foto profil dengan frame kampanye resmi BBPJB. 
              Pilih kampanye di bawah untuk mulai membuat twibbon Anda.
            </p>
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
            <div className="text-center py-16">
              <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-gray-500">{error}</p>
            </div>
          )}

          {/* Campaigns Grid */}
          {!isLoading && !error && campaigns.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign) => (
                <Card key={campaign.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Frame Preview */}
                  <div className=" absolute w-full h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {campaign.frameData ? (
                      <img
                        src={campaign.frameData}
                        alt={campaign.title}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-28 h-28 rounded-full border-4 border-[#00509D]/30 flex items-center justify-center">
                        <svg className="w-14 h-14 text-[#00509D]/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <CardContent className="p-6">
                    <h3 className="font-bold text-lg text-[#1F2937] mb-2">{campaign.title}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{campaign.description}</p>
                    
                    <Link href={`/twibbon/${campaign.slug}`}>
                      <Button className="w-full">
                        Buat Twibbon
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && campaigns.length === 0 && (
            <div className="text-center py-16">
              <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-500 text-lg">Belum ada kampanye twibbon yang tersedia</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
