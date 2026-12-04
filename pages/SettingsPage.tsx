import React, { useState, useEffect } from 'react';
import { UserGroupIcon, UserIcon, DocumentDownloadIcon, CogIcon, SparklesIcon, CheckCircleIcon } from '../components/icons';
import LoadingAnimation, {
  LOADING_ANIMATIONS,
  LoadingAnimationType,
} from '../components/LoadingAnimation';

interface SettingsPageProps {
  onNavigate: (view: 'users' | 'salespersons' | 'export') => void;
  token: string;
  loadingAnimation: LoadingAnimationType;
  onLoadingAnimationChange: (animation: LoadingAnimationType) => void;
}

type SettingsTab = 'general' | 'program';
type ProgramSubPage = 'loading-animation';

const SettingsPage: React.FC<SettingsPageProps> = ({
  onNavigate,
  token,
  loadingAnimation,
  onLoadingAnimationChange,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [activeProgramPage, setActiveProgramPage] = useState<ProgramSubPage>('loading-animation');
  const [selectedAnimation, setSelectedAnimation] = useState<LoadingAnimationType>(loadingAnimation);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPreviewOverlayOpen, setIsPreviewOverlayOpen] = useState(false);

  useEffect(() => {
    setSelectedAnimation(loadingAnimation);
  }, [loadingAnimation]);

  const handleMigrate = async () => {
    if (!confirm('Are you sure you want to run the database migration?')) return;
    try {
      const response = await fetch('/api/debug/migrate', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      alert(JSON.stringify(data, null, 2));
    } catch (error: any) {
      alert(`Migration failed: ${error.message}`);
    }
  };

  const handleSaveLoadingAnimation = async (nextAnim: LoadingAnimationType = selectedAnimation) => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const response = await fetch('/api/assets/logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ loadingAnimation: nextAnim }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'ไม่สามารถบันทึกการตั้งค่าได้');
      }

      onLoadingAnimationChange(nextAnim);
      const selectedOption = LOADING_ANIMATIONS.find((a) => a.id === nextAnim);
      setSaveMessage({
        type: 'success',
        text: `บันทึก Loading Animation "${selectedOption?.name || nextAnim}" เรียบร้อยแล้ว`,
      });
    } catch (error: any) {
      // Still apply locally if server is unreachable, while informing user
      onLoadingAnimationChange(nextAnim);
      setSaveMessage({
        type: 'error',
        text: `บันทึกเฉพาะเครื่องนี้ (${error.message})`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestOverlay = () => {
    setIsPreviewOverlayOpen(true);
    setTimeout(() => {
      setIsPreviewOverlayOpen(false);
    }, 2000);
  };

  const settingsItems = [
    {
      title: 'Manage Salespersons',
      description: 'Add, edit, and manage salesperson statuses.',
      icon: <UserGroupIcon />,
      view: 'salespersons' as const,
    },
    {
      title: 'Manage Users',
      description: 'Manage user accounts and their roles.',
      icon: <UserIcon />,
      view: 'users' as const,
    },
    {
      title: 'Export Data',
      description: 'Export car data to XLSX files.',
      icon: <DocumentDownloadIcon />,
      view: 'export' as const,
    },
    {
      title: 'Migrate Database',
      description: 'Update database constraints to support Test Drive status.',
      icon: <div className="w-6 h-6 flex items-center justify-center font-bold">M</div>,
      onClick: handleMigrate,
    },
  ];

  const selectedMeta = LOADING_ANIMATIONS.find((item) => item.id === selectedAnimation);
  const hasUnsavedChanges = selectedAnimation !== loadingAnimation;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>

        {/* Settings Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'general'
                ? 'bg-white dark:bg-gray-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <UserGroupIcon />
            <span>จัดการระบบและข้อมูล</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('program')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'program'
                ? 'bg-white dark:bg-gray-700 text-sky-600 dark:text-sky-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <CogIcon />
            <span>ตั้งค่าโปรแกรม</span>
          </button>
        </div>
      </div>

      {activeTab === 'general' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {settingsItems.map((item: any) => (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick || (() => item.view && onNavigate(item.view))}
              className="group text-left p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200 flex items-start space-x-4"
            >
              <div className="flex-shrink-0 text-sky-500 bg-sky-100 dark:bg-sky-900/50 p-3 rounded-lg">
                {item.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Program Settings Sidebar Menu */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-3 space-y-1">
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                เมนูตั้งค่าโปรแกรม
              </div>
              <button
                type="button"
                onClick={() => setActiveProgramPage('loading-animation')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors ${
                  activeProgramPage === 'loading-animation'
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
              >
                <SparklesIcon />
                <span>ตั้งค่า Loading Animation</span>
              </button>
            </div>
          </div>

          {/* Loading Animation Settings Content */}
          <div className="lg:col-span-9 space-y-6">
            {activeProgramPage === 'loading-animation' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">ตั้งค่า Loading Animation</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      เลือกรูปแบบแอนิเมชันขณะโหลดข้อมูลของโปรแกรม (มีผลทั้งระบบ)
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleTestOverlay}
                      className="px-3.5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    >
                      ทดลองแสดงผลเต็มจอ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveLoadingAnimation(selectedAnimation)}
                      disabled={isSaving}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors"
                    >
                      {isSaving ? 'กำลังบันทึก...' : hasUnsavedChanges ? 'บันทึกการตั้งค่า *' : 'บันทึกการตั้งค่า'}
                    </button>
                  </div>
                </div>

                {/* Live Preview Box */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-gray-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center">
                      <LoadingAnimation type={selectedAnimation} size="lg" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        ตัวอย่างที่เลือกอยู่
                      </span>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {selectedMeta?.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {selectedAnimation === loadingAnimation
                          ? 'กำลังใช้งานรูปแบบนี้ในระบบ'
                          : 'กดปุ่ม "บันทึกการตั้งค่า" เพื่อยืนยันการใช้งาน'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center px-6 py-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 min-w-[180px]">
                    <LoadingAnimation type={selectedAnimation} size="md" />
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-3">
                      Loading data...
                    </span>
                  </div>
                </div>

                {saveMessage && (
                  <div
                    className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 ${
                      saveMessage.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircleIcon />
                    <span>{saveMessage.text}</span>
                  </div>
                )}

                {/* 15 Animation Options Grid */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
                    เลือกรูปแบบ Loading Animation ({LOADING_ANIMATIONS.length} รูปแบบ)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {LOADING_ANIMATIONS.map((option, index) => {
                      const isSelected = selectedAnimation === option.id;
                      const isCurrentlyActive = loadingAnimation === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setSelectedAnimation(option.id);
                            setSaveMessage(null);
                          }}
                          className={`relative group text-left rounded-xl p-4 border transition-all duration-200 flex flex-col items-center justify-between gap-3 ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-900/25 ring-2 ring-sky-200 dark:ring-sky-800 shadow-sm'
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/70 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between text-xs">
                            <span className="font-mono text-gray-400 dark:text-gray-500">
                              #{String(index + 1).padStart(2, '0')}
                            </span>
                            {isCurrentlyActive ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                ใช้งานอยู่
                              </span>
                            ) : isSelected ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">
                                เลือกอยู่
                              </span>
                            ) : null}
                          </div>

                          <div className="h-16 w-full flex items-center justify-center rounded-lg bg-slate-50/80 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-700/60">
                            <LoadingAnimation type={option.id} size="md" />
                          </div>

                          <div className="text-center w-full">
                            <div
                              className={`text-sm font-semibold ${
                                isSelected
                                  ? 'text-sky-700 dark:text-sky-300'
                                  : 'text-gray-800 dark:text-gray-200'
                              }`}
                            >
                              {option.name}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Loading Preview Overlay */}
      {isPreviewOverlayOpen && (
        <div
          onClick={() => setIsPreviewOverlayOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4 cursor-pointer"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl px-10 py-8 shadow-2xl border border-gray-100 dark:border-gray-700 flex flex-col items-center gap-4">
            <LoadingAnimation type={selectedAnimation} size="lg" />
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {selectedMeta?.name} — Loading data...
            </div>
            <div className="text-xs text-gray-400">คลิกที่ใดก็ได้เพื่อปิดตัวอย่าง</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;