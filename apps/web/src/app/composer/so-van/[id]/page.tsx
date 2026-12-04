import React from 'react';
import { notFound } from 'next/navigation';
import { SoVanDetail } from '@/components/composer/SoVanDetail';
import { SO_VAN_ITEMS } from '@/lib/data/so-van-data';

export function generateStaticParams() {
  return SO_VAN_ITEMS.map((item) => ({ id: item.id }));
}

export default async function SoVanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = SO_VAN_ITEMS.find((i) => i.id === id);

  if (!item) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10 print:max-w-none print:p-0">
      <SoVanDetail item={item} />
    </div>
  );
}
