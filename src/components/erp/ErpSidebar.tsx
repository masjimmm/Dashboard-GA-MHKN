import {
  Activity,
  BadgeCheck,
  Biohazard,
  Building2,
  CalendarCheck2,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileCheck2,
  FileText,
  IdCard,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  ParkingSquare,
  Pencil,
  PenTool,
  Radio,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Shirt,
  Sparkles,
  UserCheck,
  UserCircle2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import type {
  DashboardAccessRules,
  ErpMenuId,
  ErpRoleCode,
  ErpUser,
  RolePermissionEntry,
} from '../../types/erp';
import {
  getDefaultDashboardAccessRules,
  hasGranularModulePermission,
  hasModulePermission,
  resolveDefaultDashboardMenu,
} from '../../utils/erpLogic';
import { AnimatedMayapadaLogo } from './AnimatedMayapadaLogo';

interface ErpSidebarProps {
  activeMenu: ErpMenuId;
  onSelectMenu: (menu: ErpMenuId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  user: ErpUser;
  userId?: string;
  roleCode: ErpRoleCode;
  permissions: RolePermissionEntry[];
  divisionScope?: string | null;
  subDivisionScope?: string | null;
  dashboardAccessRules?: DashboardAccessRules;
  onOpenPortalFmsga: () => void;
  onOpenPdfSettings: () => void;
  onOpenDatabaseSheets?: () => void;
  onUpdateOfficerName: (newName: string) => Promise<void> | void;
  onLogout: () => void;
}

interface SidebarNavItem {
  id: ErpMenuId;
  label: string;
  icon: ReactNode;
  matches: ErpMenuId[];
  onClickOverride?: () => void;
}

interface SidebarSection {
  title: string;
  items: SidebarNavItem[];
}

const HOSPITAL_ADDRESS =
  'Jl. H. R. Rasuna Said Kav. C-18, Karet Kuningan, Jakarta Selatan 12940';

export function ErpSidebar({
  activeMenu,
  onSelectMenu,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  user,
  userId = '',
  roleCode,
  permissions,
  divisionScope,
  dashboardAccessRules,
  onOpenPortalFmsga,
  onOpenPdfSettings,
  onOpenDatabaseSheets,
  onUpdateOfficerName,
  onLogout,
}: ErpSidebarProps) {
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setNameDraft(user.name);
  }, [user.name]);

  useEffect(() => {
    if (!accountModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [accountModalOpen]);

  const activeRules = dashboardAccessRules ?? getDefaultDashboardAccessRules();

  const normalizedScope = (divisionScope ?? user.divisionScope ?? '').toLowerCase();
  const isSecurityOnly =
    roleCode !== 'SUPER_ADMIN' &&
    (user.pinProfileKey === 'security' || normalizedScope === 'security');
  const isLinenOnly =
    roleCode !== 'SUPER_ADMIN' &&
    (user.pinProfileKey === 'linen' || normalizedScope.includes('linen'));
  const isCleaningOnly =
    roleCode !== 'SUPER_ADMIN' &&
    (user.pinProfileKey === 'cleaning' || normalizedScope.includes('cleaning'));

  const buildSections = (): SidebarSection[] => {
    // 1. Akun Security (PIN 1111) — STRICT ISOLATION & ZERO CCTV
    if (isSecurityOnly) {
      return [
        {
          title: 'Pelaporan & Checklist Security',
          items: [
            {
              id: 'div-security-patrol',
              label: 'Patroli Keamanan',
              icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
              matches: ['div-security-patrol'],
            },
            {
              id: 'div-security-visitor',
              label: 'Visitor & Akses Tamu',
              icon: <UserCheck className="w-4 h-4 shrink-0" />,
              matches: ['div-security-visitor'],
            },
            {
              id: 'div-security-pos',
              label: 'Monitoring Pos (Non-CCTV)',
              icon: <Radio className="w-4 h-4 shrink-0" />,
              matches: ['div-security-pos'],
            },
          ],
        },
        {
          title: 'Inspeksi & SLA Security',
          items: [
            {
              id: 'inspection-daily',
              label: 'Inspeksi (Daily / Weekly / Monthly)',
              icon: <CalendarCheck2 className="w-4 h-4 shrink-0" />,
              matches: ['inspection-daily', 'inspection-weekly', 'inspection-monthly'],
            },
            {
              id: 'sla',
              label: 'SLA Security → Periode',
              icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
              matches: ['sla'],
            },
          ],
        },
      ];
    }

    // 2. Akun Linen (PIN 2222) — STRICT ISOLATION
    if (isLinenOnly) {
      return [
        {
          title: 'Operasional Bagian Linen',
          items: [
            {
              id: 'div-linen-stock',
              label: 'Checklist & Pelaporan Linen',
              icon: <Shirt className="w-4 h-4 shrink-0" />,
              matches: ['div-linen-stock', 'div-linen-damage', 'div-linen-storage'],
            },
            {
              id: 'inspection-daily',
              label: 'Inspeksi Linen (D/W/M)',
              icon: <CalendarCheck2 className="w-4 h-4 shrink-0" />,
              matches: ['inspection-daily', 'inspection-weekly', 'inspection-monthly'],
            },
            {
              id: 'sla',
              label: 'SLA Linen → Periode',
              icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
              matches: ['sla'],
            },
          ],
        },
      ];
    }

    // 3. Akun Cleaning Service (PIN 3333) — STRICT ISOLATION
    if (isCleaningOnly) {
      return [
        {
          title: 'Operasional Cleaning Service',
          items: [
            {
              id: 'div-cleaning-sweeping',
              label: 'Checklist & Pelaporan CS',
              icon: <Sparkles className="w-4 h-4 shrink-0" />,
              matches: ['div-cleaning-sweeping'],
            },
            {
              id: 'inspection-daily',
              label: 'Inspeksi CS (D/W/M)',
              icon: <CalendarCheck2 className="w-4 h-4 shrink-0" />,
              matches: ['inspection-daily', 'inspection-weekly', 'inspection-monthly'],
            },
            {
              id: 'sla',
              label: 'SLA Cleaning → Periode',
              icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
              matches: ['sla'],
            },
          ],
        },
      ];
    }

    // 4. ADMIN GENERAL AFFAIR (PIN 6666) / Full Access Architecture (9 Bagian + 3 Pilar)
    const canView = (k: string, fb?: string) =>
      fb
        ? hasGranularModulePermission(roleCode, permissions, k, 'view', fb)
        : hasModulePermission(roleCode, permissions, k, 'view');

    const sections: SidebarSection[] = [
      {
        title: 'Pusat Kendali & 3 Pilar GA',
        items: [
          {
            id: 'dashboard',
            label: 'Dashboard Rekapitulasi',
            icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
            matches: [
              'dashboard',
              'dashboard-rapor-kendaraan',
              'dashboard-facility-tour',
              'dashboard-operational-checklist',
              'dashboard-work-program',
              'dashboard-risk-register',
              'dashboard-meeting-room',
              'dashboard-budget-monitoring',
              'dashboard-warning-list',
            ],
          },
          ...(canView('sla')
            ? [
                {
                  id: 'sla' as ErpMenuId,
                  label: 'SLA → Periode',
                  icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
                  matches: ['sla'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('inspections')
            ? [
                {
                  id: 'inspection-daily' as ErpMenuId,
                  label: 'Inspeksi (Daily / Weekly / Monthly)',
                  icon: <CalendarCheck2 className="w-4 h-4 shrink-0" />,
                  matches: ['inspection-daily', 'inspection-weekly', 'inspection-monthly'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('reports')
            ? [
                {
                  id: 'reports' as ErpMenuId,
                  label: 'Report Center',
                  icon: <FileText className="w-4 h-4 shrink-0" />,
                  matches: ['reports'] as ErpMenuId[],
                },
              ]
            : []),
        ],
      },
      {
        title: 'Kelompok Operasional (5 Bagian)',
        items: [
          ...(canView('security', 'division-ops')
            ? [
                {
                  id: 'div-security-patrol' as ErpMenuId,
                  label: 'Security',
                  icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
                  matches: ['div-security-patrol', 'div-security-visitor', 'div-security-pos'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('cleaning', 'division-ops')
            ? [
                {
                  id: 'div-cleaning-sweeping' as ErpMenuId,
                  label: 'Cleaning Service',
                  icon: <Sparkles className="w-4 h-4 shrink-0" />,
                  matches: ['div-cleaning-sweeping'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('linen', 'division-ops')
            ? [
                {
                  id: 'div-linen-stock' as ErpMenuId,
                  label: 'Linen & Laundry',
                  icon: <Shirt className="w-4 h-4 shrink-0" />,
                  matches: ['div-linen-stock', 'div-linen-damage', 'div-linen-storage'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('fleet', 'division-ops')
            ? [
                {
                  id: 'fleet' as ErpMenuId,
                  label: 'Driver & Transport',
                  icon: <Car className="w-4 h-4 shrink-0" />,
                  matches: ['fleet', 'fleet-usage', 'vehicle-maintenance', 'div-driver-ambulance'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('hygiene', 'division-ops')
            ? [
                {
                  id: 'div-hygiene-kendaraan' as ErpMenuId,
                  label: 'Hygiene',
                  icon: <Biohazard className="w-4 h-4 shrink-0" />,
                  matches: [
                    'div-hygiene-kendaraan',
                    'div-hygiene-periodik',
                    'div-hygiene-coating',
                    'div-hygiene-kulkas',
                    'div-hygiene-sputum',
                    'div-hygiene-dispenser',
                    'div-hygiene-logistik',
                    'div-hygiene-sabun',
                    'div-hygiene-tisu',
                    'div-hygiene-probin',
                    'div-hygiene-promat',
                    'div-hygiene-b3',
                    'div-hygiene-pest',
                    'div-hygiene-audit',
                  ] as ErpMenuId[],
                },
              ]
            : []),
        ],
      },
      {
        title: 'Kelompok Administrasi (4 Bagian)',
        items: [
          ...(canView('mortuary')
            ? [
                {
                  id: 'mortuary' as ErpMenuId,
                  label: 'Mortuary',
                  icon: <Activity className="w-4 h-4 shrink-0" />,
                  matches: ['mortuary', 'mortuary-history'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('assets')
            ? [
                {
                  id: 'assets' as ErpMenuId,
                  label: 'Aset Non Medis',
                  icon: <Package className="w-4 h-4 shrink-0" />,
                  matches: ['assets'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('vehicle-tax', 'perizinan')
            ? [
                {
                  id: 'vehicle-tax' as ErpMenuId,
                  label: 'Ijin / Perizinan',
                  icon: <FileCheck2 className="w-4 h-4 shrink-0" />,
                  matches: ['vehicle-tax', 'div-perizinan-track', 'div-perizinan-alarm', 'div-perizinan-sla'] as ErpMenuId[],
                },
              ]
            : []),
          ...(canView('budget')
            ? [
                {
                  id: 'div-budget-mon' as ErpMenuId,
                  label: 'Budget',
                  icon: <Wallet className="w-4 h-4 shrink-0" />,
                  matches: ['div-budget-mon', 'div-budget-rab', 'div-budget-verif'] as ErpMenuId[],
                },
              ]
            : []),
        ],
      },
      {
        title: 'Fasilitas & Sistem',
        items: [
          ...(canView('parking-cards')
            ? [
                {
                  id: 'parking-cards' as ErpMenuId,
                  label: 'Pengelolaan Parkir',
                  icon: <ParkingSquare className="w-4 h-4 shrink-0" />,
                  matches: [
                    'parking-cards',
                    'access-cards',
                    'parking-revenue',
                    'audit-parking',
                    'audit-registration',
                    'audit-cashier',
                  ] as ErpMenuId[],
                },
              ]
            : []),
          ...(roleCode === 'SUPER_ADMIN' || canView('users')
            ? [
                {
                  id: 'users' as ErpMenuId,
                  label: 'Pengaturan Sistem',
                  icon: <Settings className="w-4 h-4 shrink-0" />,
                  matches: ['users', 'database-worksheet', 'master-data', 'settings'] as ErpMenuId[],
                },
              ]
            : []),
        ],
      },
    ];

    return sections.filter((s) => s.items.length > 0);
  };

  const sections = buildSections();

  const handleSaveName = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    setSavingName(true);
    try {
      await onUpdateOfficerName(trimmed);
      setEditingName(false);
    } finally {
      setSavingName(false);
    }
  };

  const handleNavItem = (item: SidebarNavItem) => {
    if (item.onClickOverride) {
      item.onClickOverride();
      onCloseMobile();
      return;
    }
    if (item.id === 'dashboard') {
      onSelectMenu(resolveDefaultDashboardMenu(roleCode, userId, activeRules, permissions));
    } else {
      onSelectMenu(item.id);
    }
    onCloseMobile();
  };

  const navContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full liquid-glass rounded-[32px] text-slate-800 dark:text-slate-100 select-none overflow-hidden">
      {/* Top-Left Animated Mayapada Logo in Liquid Glass Container */}
      <div className="px-4 py-4 border-b border-white/55 dark:border-white/10 shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <AnimatedMayapadaLogo compact={isCollapsed} size="sm" />
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#0B2C5F] dark:text-white tracking-tight leading-tight truncate">
                  Mayapada Hospital
                </div>
                <div className="text-[11px] font-bold text-[#008C4B] dark:text-emerald-400 mt-0.5 leading-tight truncate">
                  GA Operations MHKN
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-full btn-liquid-glass text-slate-600 dark:text-slate-200 shrink-0 cursor-pointer"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full btn-liquid-glass text-slate-600 dark:text-slate-200 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isCollapsed && (
          <p className="mt-2.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
            {HOSPITAL_ADDRESS}
          </p>
        )}
      </div>

      {/* Role-Scoped Navigation */}
      <nav aria-label="Navigasi Utama GA" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500/90 dark:text-slate-400">
                {section.title}
              </div>
            )}
            {section.items.map((item) => {
              const active = item.matches.includes(activeMenu);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavItem(item)}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-[12.5px] font-semibold text-left transition-all cursor-pointer ${
                    active
                      ? 'glass-pill-active text-white font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  } ${isCollapsed ? 'justify-center px-2' : ''}`}
                >
                  {item.icon}
                  {!isCollapsed && <span className="leading-snug flex-1 truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        ))}

        {/* Quick Shortcut: Setting PDF & TTD */}
        <div className="pt-2 border-t border-white/50 dark:border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => {
              onOpenPdfSettings();
              onCloseMobile();
            }}
            title={isCollapsed ? 'Setting PDF & TTD' : undefined}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-[12.5px] font-bold text-[#0B2C5F] dark:text-sky-200 bg-white/45 dark:bg-white/10 hover:bg-white/75 dark:hover:bg-white/18 border border-white/70 dark:border-white/15 transition-all cursor-pointer ${
              isCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <PenTool className="w-4 h-4 shrink-0 text-[#0077B6] dark:text-sky-300" />
            {!isCollapsed && <span className="truncate">Setting PDF &amp; TTD</span>}
          </button>

          {roleCode === 'SUPER_ADMIN' && onOpenDatabaseSheets && (
            <button
              type="button"
              onClick={() => {
                onOpenDatabaseSheets();
                onCloseMobile();
              }}
              title={isCollapsed ? 'Database Sheets' : undefined}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-[12.5px] font-bold text-[#0B2C5F] dark:text-emerald-200 bg-gradient-to-r from-[#00A859]/15 via-white/55 to-[#0077B6]/15 dark:from-emerald-500/20 dark:to-sky-500/20 hover:from-[#00A859]/25 hover:to-[#0077B6]/25 border border-white/75 dark:border-emerald-400/25 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <Database className="w-4 h-4 shrink-0 text-[#00A859] dark:text-emerald-300" />
              {!isCollapsed && <span className="truncate">Database Sheets</span>}
            </button>
          )}

          {roleCode === 'SUPER_ADMIN' && (
            <button
              type="button"
              onClick={() => {
                onOpenPortalFmsga();
                onCloseMobile();
              }}
              title={isCollapsed ? 'Portal FMSGA Terpadu' : undefined}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white/55 dark:hover:bg-white/10 transition-colors cursor-pointer ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <ExternalLink className="w-4 h-4 shrink-0 text-[#00A859]" />
              {!isCollapsed && <span className="truncate">Portal FMSGA Terpadu</span>}
            </button>
          )}
        </div>
      </nav>

      {/* Bottom-Left Frosted Glass User Profile Card with Quick Inline Manual Name Edit */}
      <div className="p-3 border-t border-white/55 dark:border-white/10 shrink-0">
        {isCollapsed ? (
          <div className="rounded-[24px] p-1.5 glass-sunken flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              title={`${user.name} (${user.roleName})`}
              className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow-sm cursor-pointer"
            >
              <UserCircle2 className="w-6 h-6 text-[#0077B6]" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              className="w-9 h-8 rounded-full bg-rose-500/15 hover:bg-rose-500 text-rose-600 hover:text-white inline-flex items-center justify-center transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="rounded-[26px] p-3 bg-white/50 dark:bg-slate-900/55 border-[1.5px] border-white/75 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] space-y-2.5">
            {editingName ? (
              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pl-1">
                  Edit Nama Petugas Aktif
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') {
                      setNameDraft(user.name);
                      setEditingName(false);
                    }
                  }}
                  autoFocus
                  placeholder="Ketik nama petugas..."
                  className="liquid-input w-full px-3.5 py-2 rounded-full text-xs font-semibold text-slate-900 dark:text-white"
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(user.name);
                      setEditingName(false);
                    }}
                    className="px-3 py-1.5 rounded-full btn-liquid-glass text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={savingName}
                    onClick={handleSaveName}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full btn-fresh text-[11px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Simpan</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(true)}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0B2C5F] to-[#0077B6] text-white flex items-center justify-center shrink-0 shadow-md cursor-pointer"
                    title="Lihat detail akun"
                  >
                    <UserCircle2 className="w-6 h-6" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAccountModalOpen(true)}
                        className="text-xs font-extrabold text-[#0B2C5F] dark:text-white truncate hover:underline text-left cursor-pointer"
                      >
                        {user.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNameDraft(user.name);
                          setEditingName(true);
                        }}
                        title="Edit nama petugas secara manual"
                        aria-label="Edit nama petugas"
                        className="w-6 h-6 rounded-full bg-white/75 dark:bg-white/10 hover:bg-[#0077B6] hover:text-white text-[#0077B6] dark:text-sky-300 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-[10.5px] font-bold text-[#008C4B] dark:text-emerald-400 truncate mt-0.5">
                      {user.roleName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/50 dark:border-white/10">
                  <span className="px-2.5 py-1 rounded-full bg-[#0077B6]/10 dark:bg-sky-500/20 text-[10px] font-bold text-[#0B2C5F] dark:text-sky-200 truncate">
                    {user.divisionScope || 'GA Operations'}
                  </span>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500/12 hover:bg-rose-600 text-rose-600 hover:text-white text-[11px] font-bold transition-all shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Keluar</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 p-3 pr-0 ${
          collapsed ? 'w-[84px]' : 'w-[292px]'
        }`}
      >
        <div className="sticky top-3 h-[calc(100vh-24px)]">{navContent(collapsed)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex p-3">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-md"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[286px] h-full">{navContent(false)}</aside>
        </div>
      )}

      {/* Account Details Liquid Glass Modal */}
      {accountModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-md"
            onClick={() => setAccountModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md liquid-glass-strong rounded-[34px] overflow-hidden text-slate-900 dark:text-slate-100">
            <div className="relative px-6 pt-6 pb-5 bg-gradient-to-br from-[#0B2C5F] via-[#0077B6] to-[#00A859] text-white">
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="absolute right-4 top-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 inline-flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3.5 pr-10">
                <div className="w-14 h-14 rounded-full bg-white/95 flex items-center justify-center shrink-0 shadow-lg">
                  <UserCircle2 className="w-9 h-9 text-[#0077B6]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-white/80">Profil Petugas Aktif</p>
                  <h2 className="text-lg font-extrabold text-white truncate">{user.name}</h2>
                  <p className="text-xs text-sky-100/90 truncate">{user.roleName}</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-5 divide-y divide-slate-200/60 dark:divide-slate-700/60">
              <div className="pb-3.5 flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#0077B6] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Cakupan Bagian</div>
                  <div className="text-xs font-bold text-[#0B2C5F] dark:text-white mt-0.5">
                    {user.divisionScope || 'Semua Bagian'}
                  </div>
                </div>
              </div>
              <div className="py-3.5 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Status Sesi</div>
                  <div className="text-xs font-bold text-[#008C4B] dark:text-emerald-400 inline-flex items-center gap-1.5 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Aktif · PIN Terverifikasi</span>
                  </div>
                </div>
              </div>
              <div className="py-3.5 flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0077B6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Email Sistem</div>
                  <div className="text-xs font-semibold mt-0.5 break-all">{user.email || '-'}</div>
                </div>
              </div>
              <div className="pt-3.5 flex items-start gap-3">
                <IdCard className="w-4 h-4 text-[#0B2C5F] dark:text-sky-300 shrink-0 mt-0.5" />
                <div className="flex-1 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">ID Pegawai</div>
                    <div className="text-xs font-mono font-bold mt-0.5">{user.employeeId || '-'}</div>
                  </div>
                  <BadgeCheck className="w-4 h-4 text-[#00A859]" />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-white/40 dark:bg-slate-900/50 border-t border-white/50 dark:border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false);
                  setEditingName(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-liquid-glass text-xs font-bold text-[#0B2C5F] dark:text-sky-200 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Nama</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false);
                  onLogout();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
