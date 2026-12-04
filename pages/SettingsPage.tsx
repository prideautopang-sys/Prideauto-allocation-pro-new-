import React, { useState, useEffect } from 'react';
import {
  UserGroupIcon,
  UserIcon,
  DocumentDownloadIcon,
  CogIcon,
  SparklesIcon,
  CheckCircleIcon,
  CollectionIcon,
} from '../components/icons';
import LoadingAnimation, {
  LOADING_ANIMATIONS,
  LoadingAnimationType,
} from '../components/LoadingAnimation';
import { UI_THEMES, UiThemeType } from '../lib/uiTheme';

interface SettingsPageProps {
  onNavigate: (view: 'users' | 'salespersons' | 'export') => void;
  token: string;
  loadingAnimation: LoadingAnimationType;
  onLoadingAnimationChange: (animation: LoadingAnimationType) => void;
  uiTheme: UiThemeType;
  onUiThemeChange: (theme: UiThemeType) => void;
}

type SettingsTab = 'general' | 'program';
type ProgramSubPage = 'loading-animation' | 'ui-theme';

const SettingsPage: React.FC<SettingsPageProps> = ({
  onNavigate,
  token,
  loadingAnimation,
  onLoadingAnimationChange,
  uiTheme,
  onUiThemeChange,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [activeProgramPage, setActiveProgramPage] = useState<ProgramSubPage>('loading-animation');

  // Loading Animation state
  const [selectedAnimation, setSelectedAnimation] = useState<LoadingAnimationType>(loadingAnimation);
  const [isSavingAnim, setIsSavingAnim] = useState(false);
  const [animSaveMessage, setAnimSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPreviewOverlayOpen, setIsPreviewOverlayOpen] = useState(false);

  // UI Theme state
  const [selectedUiTheme, setSelectedUiTheme] = useState<UiThemeType>(uiTheme);
  const [isSavingUi, setIsSavingUi] = useState(false);
  const [uiSaveMessage, setUiSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setSelectedAnimation(loadingAnimation);
  }, [loadingAnimation]);

  useEffect(() => {
    setSelectedUiTheme(uiTheme);
  }, [uiTheme]);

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
    setIsSavingAnim(true);
    setAnimSaveMessage(null);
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
      setAnimSaveMessage({
        type: 'success',
        text: `บันทึก Loading Animation "${selectedOption?.name || nextAnim}" เรียบร้อยแล้ว`,
      });
    } catch (error: any) {
      onLoadingAnimationChange(nextAnim);
      setAnimSaveMessage({
        type: 'error',
        text: `บันทึกเฉพาะเครื่องนี้ (${error.message})`,
      });
    } finally {
      setIsSavingAnim(false);
    }
  };

  const handleSaveUiTheme = async (nextTheme: UiThemeType = selectedUiTheme) => {
    setIsSavingUi(true);
    setUiSaveMessage(null);
    try {
      const response = await fetch('/api/assets/logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uiTheme: nextTheme }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'ไม่สามารถบันทึกการตั้งค่า UI ได้');
      }

      onUiThemeChange(nextTheme);
      const selectedOption = UI_THEMES.find((u) => u.id === nextTheme);
      setUiSaveMessage({
        type: 'success',
        text: `บันทึกและเปลี่ยนรูปแบบ UI เป็น "${selectedOption?.name || nextTheme}" เรียบร้อยแล้ว`,
      });
    } catch (error: any) {
      onUiThemeChange(nextTheme);
      setUiSaveMessage({
        type: 'error',
        text: `บันทึกเฉพาะเครื่องนี้ (${error.message})`,
      });
    } finally {
      setIsSavingUi(false);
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
  const hasUnsavedAnimChanges = selectedAnimation !== loadingAnimation;

  const selectedUiMeta = UI_THEMES.find((item) => item.id === selectedUiTheme);
  const hasUnsavedUiChanges = selectedUiTheme !== uiTheme;

  const renderUiMockupPreview = (themeId: UiThemeType, large = false) => {
    const isNeu = themeId === 'neumorphism';

    if (isNeu) {
      return (
        <div
          className={`neu-ignore rounded-2xl overflow-hidden border border-white/80 ${large ? 'p-5' : 'p-4'}`}
          style={{
            background: '#eaf1f8',
            boxShadow: '-6px -6px 14px rgba(255,255,255,0.92), 6px 6px 14px rgba(173,192,214,0.52)',
          }}
        >
          {/* Mini Neumorphic Icon Tile Grid (inspired by reference image) */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="neu-ignore aspect-square rounded-xl flex items-center justify-center"
                style={{
                  background: '#eff5fb',
                  boxShadow: '-4px -4px 10px rgba(255,255,255,0.95), 4px 4px 10px rgba(173,192,214,0.5)',
                  border: '1px solid rgba(255,255,255,0.75)',
                }}
              >
                <span
                  className="neu-ignore w-4 h-4 rounded-md inline-flex items-center justify-center"
                  style={{ color: '#5588e2' }}
                >
                  {idx === 0 && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                    </svg>
                  )}
                  {idx === 1 && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  )}
                  {idx === 2 && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  )}
                  {idx === 3 && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* Mini White/Soft Surface Card Footer like reference */}
          <div
            className="neu-ignore rounded-xl p-3 flex items-center justify-between gap-3"
            style={{
              background: '#f7faff',
              boxShadow: 'inset 2px 2px 5px rgba(173,192,214,0.22), inset -2px -2px 5px rgba(255,255,255,0.9)',
            }}
          >
            <div>
              <div className="neu-ignore text-xs font-bold" style={{ color: '#3b495c' }}>
                Car Allocation Pro
              </div>
              <div className="neu-ignore text-[11px] mt-0.5" style={{ color: '#798a9f' }}>
                Soft Neumorphism UI
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div
                className="neu-ignore px-2.5 py-1.5 rounded-lg flex items-center justify-center"
                style={{
                  background: '#eaf1f8',
                  boxShadow: 'inset 2px 2px 4px rgba(173,192,214,0.45), inset -2px -2px 4px rgba(255,255,255,0.88)',
                }}
              >
                <LoadingAnimation type={selectedAnimation} size="sm" uiTheme="neumorphism" />
              </div>
              <span
                className="neu-ignore px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white"
                style={{
                  background: 'linear-gradient(145deg, #6293ea, #4c7ed8)',
                  boxShadow: '3px 3px 8px rgba(85,136,226,0.32)',
                }}
              >
                ยืนยัน
              </span>
            </div>
          </div>
        </div>
      );
    }

    // UI Original Preview (protected with neu-ignore so it always shows Original style)
    return (
      <div
        className={`neu-ignore rounded-2xl overflow-hidden border ${large ? 'p-5' : 'p-4'}`}
        style={{
          background: '#f8fafc',
          borderColor: '#e2e8f0',
          boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
        }}
      >
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="neu-ignore aspect-square rounded-xl flex items-center justify-center border"
              style={{
                background: '#ffffff',
                borderColor: '#e2e8f0',
                boxShadow: '0 1px 3px rgba(15,23,42,0.05)',
              }}
            >
              <span className="neu-ignore w-4 h-4 inline-flex items-center justify-center" style={{ color: '#0284c7' }}>
                {idx === 0 && (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                  </svg>
                )}
                {idx === 1 && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                )}
                {idx === 2 && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                )}
                {idx === 3 && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
            </div>
          ))}
        </div>

        <div
          className="neu-ignore rounded-xl p-3 flex items-center justify-between gap-3 border"
          style={{
            background: '#ffffff',
            borderColor: '#e2e8f0',
          }}
        >
          <div>
            <div className="neu-ignore text-xs font-bold" style={{ color: '#0f172a' }}>
              Car Allocation Pro
            </div>
            <div className="neu-ignore text-[11px] mt-0.5" style={{ color: '#64748b' }}>
              Standard Clean UI
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div
              className="neu-ignore px-2.5 py-1.5 rounded-lg flex items-center justify-center border"
              style={{ background: '#f8fafc', borderColor: '#e2e8f0' }}
            >
              <LoadingAnimation type={selectedAnimation} size="sm" uiTheme="original" />
            </div>
            <span
              className="neu-ignore px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white"
              style={{ background: '#0284c7' }}
            >
              ยืนยัน
            </span>
          </div>
        </div>
      </div>
    );
  };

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
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-3 space-y-1.5">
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
              <button
                type="button"
                onClick={() => setActiveProgramPage('ui-theme')}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors ${
                  activeProgramPage === 'ui-theme'
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
              >
                <CollectionIcon className="h-5 w-5" />
                <span>ตั้งค่า UI</span>
              </button>
            </div>
          </div>

          {/* Program Settings Content */}
          <div className="lg:col-span-9 space-y-6">
            {activeProgramPage === 'loading-animation' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">ตั้งค่า Loading Animation</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      เลือกรูปแบบแอนิเมชันขณะโหลดข้อมูล (สีจะปรับให้เข้ากับ UI ที่ใช้งานอยู่อัตโนมัติ)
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
                      disabled={isSavingAnim}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors"
                    >
                      {isSavingAnim ? 'กำลังบันทึก...' : hasUnsavedAnimChanges ? 'บันทึกการตั้งค่า *' : 'บันทึกการตั้งค่า'}
                    </button>
                  </div>
                </div>

                {/* Live Preview Box */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-gray-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center">
                      <LoadingAnimation type={selectedAnimation} size="lg" uiTheme={uiTheme} />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        ตัวอย่างที่เลือกอยู่ ({uiTheme === 'neumorphism' ? 'สีโทน Neumorphism' : 'สีโทน UI Original'})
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
                    <LoadingAnimation type={selectedAnimation} size="md" uiTheme={uiTheme} />
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-3">
                      Loading data...
                    </span>
                  </div>
                </div>

                {animSaveMessage && (
                  <div
                    className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 ${
                      animSaveMessage.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircleIcon />
                    <span>{animSaveMessage.text}</span>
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
                            setAnimSaveMessage(null);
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
                            <LoadingAnimation type={option.id} size="md" uiTheme={uiTheme} />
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

            {activeProgramPage === 'ui-theme' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">ตั้งค่า UI</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      เลือกรูปแบบการแสดงผลของโปรแกรม (คงฟังก์ชันการทำงานเดิมทั้งหมด 100%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveUiTheme(selectedUiTheme)}
                    disabled={isSavingUi}
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors self-start sm:self-auto"
                  >
                    {isSavingUi ? 'กำลังบันทึก...' : hasUnsavedUiChanges ? 'บันทึกการตั้งค่า UI *' : 'บันทึกการตั้งค่า UI'}
                  </button>
                </div>

                {/* Selected UI Large Preview Banner */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-gray-700 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        ตัวอย่าง UI ที่เลือกอยู่
                      </span>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {selectedUiMeta?.name} — {selectedUiMeta?.subtitle}
                      </h4>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                        selectedUiTheme === uiTheme
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                      }`}
                    >
                      {selectedUiTheme === uiTheme ? 'กำลังใช้งานอยู่ในระบบ' : 'ยังไม่ได้บันทึก (กดบันทึกเพื่อใช้งาน)'}
                    </span>
                  </div>
                  {renderUiMockupPreview(selectedUiTheme, true)}
                </div>

                {uiSaveMessage && (
                  <div
                    className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 ${
                      uiSaveMessage.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircleIcon />
                    <span>{uiSaveMessage.text}</span>
                  </div>
                )}

                {/* UI Options Grid */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
                    เลือกรูปแบบ UI ({UI_THEMES.length} รูปแบบ)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {UI_THEMES.map((option) => {
                      const isSelected = selectedUiTheme === option.id;
                      const isCurrentlyActive = uiTheme === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setSelectedUiTheme(option.id);
                            setUiSaveMessage(null);
                          }}
                          className={`text-left rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between gap-4 ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-900/20 ring-2 ring-sky-200 dark:ring-sky-800 shadow-md'
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/70 hover:border-sky-300 dark:hover:border-sky-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3 w-full">
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className="inline-block w-3 h-3 rounded-full"
                                  style={{ backgroundColor: option.accentHex }}
                                />
                                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                                  {option.name}
                                </h4>
                              </div>
                              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">
                                {option.subtitle}
                              </p>
                            </div>
                            {isCurrentlyActive ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 shrink-0">
                                ใช้งานอยู่
                              </span>
                            ) : isSelected ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300 shrink-0">
                                เลือกอยู่
                              </span>
                            ) : null}
                          </div>

                          {renderUiMockupPreview(option.id, false)}

                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                            {option.description}
                          </p>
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
            <LoadingAnimation type={selectedAnimation} size="lg" uiTheme={uiTheme} />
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