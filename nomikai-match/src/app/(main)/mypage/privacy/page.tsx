'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Shield, Eye, MapPin, UserX, Trash2, ChevronRight } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Button, Modal } from '@/components/ui';

export default function PrivacySettingsPage() {
  const t = useTranslations('settings');
  const [showProfilePublic, setShowProfilePublic] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const settings = [
    {
      icon: Eye,
      title: t('showProfile'),
      description: 'Allow others to find and view your profile',
      enabled: showProfilePublic,
      onToggle: () => setShowProfilePublic(!showProfilePublic),
    },
    {
      icon: MapPin,
      title: t('showLocation'),
      description: 'Show your location to help find nearby matches',
      enabled: showLocation,
      onToggle: () => setShowLocation(!showLocation),
    },
  ];

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('privacy')} showBack />

      <div className="px-5 pb-8 space-y-6">
        {/* Header */}
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-100">{t('privacySettings')}</h2>
          <p className="text-sm text-gray-500 mt-1">Control your privacy preferences</p>
        </div>

        {/* Privacy Toggles */}
        <Card variant="glass" padding="none" className="divide-y divide-white/5">
          {settings.map((setting) => (
            <div key={setting.title} className="flex items-center gap-4 p-4">
              <div className="p-2.5 rounded-xl bg-white/5">
                <setting.icon className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-200">{setting.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{setting.description}</p>
              </div>
              <button
                onClick={setting.onToggle}
                className={`
                  relative w-12 h-7 rounded-full transition-all duration-300
                  ${setting.enabled 
                    ? 'bg-emerald-500 shadow-lg shadow-emerald-500/30' 
                    : 'bg-white/10'
                  }
                `}
              >
                <span className={`
                  absolute top-1 w-5 h-5 rounded-full bg-white shadow-lg
                  transition-all duration-300
                  ${setting.enabled ? 'left-6' : 'left-1'}
                `} />
              </button>
            </div>
          ))}
        </Card>

        {/* Blocked Users */}
        <Card variant="glass" onClick={() => {}} className="flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10">
            <UserX className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-200">{t('blockedUsers')}</p>
            <p className="text-xs text-gray-500">Manage blocked users</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </Card>

        {/* Danger Zone */}
        <div className="pt-4">
          <h3 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3 px-1">
            Danger Zone
          </h3>
          <Card variant="glass" className="border-red-500/20">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-red-500/10">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-200">{t('deleteAccount')}</p>
                <p className="text-xs text-gray-500">Permanently delete your account and data</p>
              </div>
            </div>
            <Button
              variant="danger"
              onClick={() => setShowDeleteModal(true)}
              className="w-full mt-4"
            >
              {t('deleteAccount')}
            </Button>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Account"
      >
        <div className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8 text-red-400" />
            </div>
            <p className="text-gray-300">
              Are you sure you want to delete your account? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {}}
              className="flex-1"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
