'use client';

import { useTranslations } from 'next-intl';
import { Shield, UserX, Flag } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Button } from '@/components/ui';

export default function PrivacySettingsPage() {
  const t = useTranslations('settings');

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('privacy')} showBack />

      <div className="px-4 py-4 space-y-4">
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-full bg-white/5">
              <Shield className="w-5 h-5 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-100">{t('privacy')}</h3>
              <p className="text-xs text-gray-500">Manage your privacy settings</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-300">Show profile to others</span>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded bg-white/5 border-white/10 text-emerald-500 focus:ring-emerald-400"
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-300">Show location</span>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded bg-white/5 border-white/10 text-emerald-500 focus:ring-emerald-400"
              />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-full bg-white/5">
              <UserX className="w-5 h-5 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-100">{t('block')}</h3>
              <p className="text-xs text-gray-500">Manage blocked users</p>
            </div>
          </div>
          <Button variant="secondary" className="w-full">
            View blocked users
          </Button>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-full bg-red-500/10">
              <Flag className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-100">{t('deleteAccount')}</h3>
              <p className="text-xs text-gray-500">Permanently delete your account</p>
            </div>
          </div>
          <Button variant="danger" className="w-full">
            {t('deleteAccount')}
          </Button>
        </Card>
      </div>
    </div>
  );
}
