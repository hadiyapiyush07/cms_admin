import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminDashboardCharts from '../../components/AdminDashboardCharts';
import {
  Users, GraduationCap, Image, LogOut,
  KeyRound, Mail, Phone, Calendar, Clock,
  ShieldCheck, BadgeCheck, ArrowUpCircle, ArrowUpRight, Loader2,
  AlertTriangle, CheckCircle2, X
} from 'lucide-react';

// ── Helper Components (defined outside to avoid re-mount) ──────────────────

const InfoItem = ({ label, value, icon: Icon, breakAll = false }) => (
  <div className="flex items-start sm:items-center justify-between gap-4 py-3.5 border-b border-slate-100 last:border-0">
    <div className="flex items-center gap-2.5 text-slate-500 text-xs sm:text-sm font-medium flex-shrink-0 pt-0.5 sm:pt-0">
      {Icon && <Icon size={15} className="text-blue-600/75 flex-shrink-0" />}
      <span>{label}</span>
    </div>
    <span
      className={`font-semibold text-slate-800 text-xs sm:text-sm text-right flex-1 min-w-0 leading-relaxed ${
        breakAll ? 'break-all' : 'break-words'
      }`}
    >
      {value || 'N/A'}
    </span>
  </div>
);

const ActionCard = ({ title, description, icon: Icon, onClick, disabled = false, loading = false }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled || loading}
    className={`group relative overflow-hidden w-full text-left bg-white border border-slate-200/90 rounded-2xl shadow-sm
      hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 active:scale-[0.985]
      transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600
      ${disabled || loading ? 'opacity-70 cursor-not-allowed hover:translate-y-0' : ''}`}
  >
    {/* Top accent strip (tablet/desktop) & left accent strip (mobile) */}
    <span className="hidden sm:block absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-900 via-blue-600 to-cyan-500 opacity-85 group-hover:opacity-100 transition-opacity" />
    <span className="sm:hidden absolute top-0 bottom-0 left-0 w-[3px] bg-gradient-to-b from-blue-900 via-blue-600 to-cyan-500 opacity-85" />

    <div className="flex sm:flex-col items-center sm:items-stretch gap-3.5 sm:gap-0 p-4 pl-5 sm:p-5 md:p-6">
      <div className="flex items-center justify-between sm:mb-4 flex-shrink-0">
        <div
          className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-700
            flex items-center justify-center flex-shrink-0
            group-hover:bg-gradient-to-br group-hover:from-blue-900 group-hover:to-blue-600
            group-hover:text-white group-hover:border-transparent group-hover:shadow-md transition-all duration-200"
        >
          {loading ? (
            <Loader2 size={21} className="animate-spin" />
          ) : (
            Icon && <Icon size={21} strokeWidth={2} />
          )}
        </div>
        <ArrowUpRight
          size={18}
          className="hidden sm:block text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">
          {title}
        </h3>
        <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed mt-0.5">
          {description}
        </p>
      </div>

      <ArrowUpRight
        size={17}
        className="sm:hidden text-slate-400 group-hover:text-blue-600 flex-shrink-0 transition-colors"
      />
    </div>
  </button>
);

// ── Main Component ─────────────────────────────────────────────────────────

const getInitialAdminData = () => {
  try {
    const storedData = localStorage.getItem('adminData');
    return storedData ? JSON.parse(storedData) : null;
  } catch {
    return null;
  }
};

const AdminHome = () => {
  const [adminData, setAdminData] = useState(getInitialAdminData);
  const [loading, setLoading]     = useState(() => !getInitialAdminData());
  const [upgrading, setUpgrading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal]     = useState(false);
  const [upgradeConfirmText, setUpgradeConfirmText] = useState('');
  const [upgradeError, setUpgradeError]             = useState('');
  const [upgradeResult, setUpgradeResult]           = useState(null);
  const navigate = useNavigate();

  const loadAdminData = useCallback(async () => {
    try {
      const storedData = localStorage.getItem('adminData');
      if (storedData) {
        setAdminData(JSON.parse(storedData));
        setLoading(false);
      }

      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const response = await axios.get('https://cms-backend-wl7u.onrender.com/api/admin/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.data.success) {
            const freshData = response.data.data;
            setAdminData(freshData);
            localStorage.setItem('adminData', JSON.stringify(freshData));
          }
        } catch (error) {
          console.error('Failed to fetch fresh admin data', error);
          if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('adminData');
            navigate('/admin/signin');
          }
        }
      } else {
        navigate('/admin/signin');
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { loadAdminData(); }, [loadAdminData]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminData');
    navigate('/admin/signin');
  };

  const handleUpgrade = () => {
    setUpgradeConfirmText('');
    setUpgradeError('');
    setUpgradeResult(null);
    setShowUpgradeModal(true);
  };

  const confirmUpgradeSubmit = async (e) => {
    e.preventDefault();
    if (upgradeConfirmText.trim() !== 'CONFIRM') {
      setUpgradeError("Please type 'CONFIRM' in uppercase to proceed.");
      return;
    }

    setUpgradeError('');
    setUpgrading(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.post('https://cms-backend-wl7u.onrender.com/api/admin/semester/upgrade', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setUpgradeResult(response.data.data || { upgraded: 0, graduated: 0, errors: 0 });
      } else {
        setUpgradeError(response.data.message || 'Failed to upgrade semesters.');
      }
    } catch (error) {
      console.error('Upgrade error', error);
      setUpgradeError(error.response?.data?.message || 'Failed to upgrade semesters. Please try again.');
    } finally {
      setUpgrading(false);
    }
  };

  // ── Loading ──
  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading profile...</p>
      </div>
    </div>
  );

  // ── No data ──
  if (!adminData) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <p className="text-red-500 font-medium">Session expired. Please login again.</p>
      <button
        onClick={() => navigate('/admin/signin')}
        className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 transition text-sm font-semibold cursor-pointer"
      >
        Go to Login
      </button>
    </div>
  );

  const fullName  = `${adminData.firstName || ''} ${adminData.lastName || ''}`.trim() || 'Admin';
  const initials  = (adminData.firstName?.charAt(0) || '') + (adminData.lastName?.charAt(0) || '');
  const adminId   = adminData.id || adminData._id || adminData.adminId;
  const isSuper   = adminData.role === 'SuperAdmin';
  const roleLabel = isSuper ? 'Super Admin' : 'Dept Admin';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">

      {/* ── Top Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
            Welcome back, <span className="text-blue-700">{adminData.firstName || 'Admin'}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">{roleLabel} · Campus Flow</p>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => navigate('/admin/change-password')}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 shadow-sm px-4 py-2.5 rounded-xl text-sm font-semibold transition active:scale-95 flex-1 sm:flex-initial justify-center whitespace-nowrap cursor-pointer"
          >
            <KeyRound size={15} />
            <span className="hidden sm:inline">Change Password</span>
            <span className="sm:hidden">Password</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 shadow-sm px-4 py-2.5 rounded-xl text-sm font-semibold transition active:scale-95 flex-1 sm:flex-initial justify-center whitespace-nowrap cursor-pointer"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>

      {/* ── Profile Card ── */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-blue-950 text-white rounded-2xl shadow-xl overflow-hidden">
        {/* Top decorative strip */}
        <div className="h-1 bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500" />

        <div className="p-5 sm:p-6 md:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-18 h-18 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white text-blue-800 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl md:text-4xl font-bold shadow-lg">
                {initials || fullName.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-blue-900 flex items-center justify-center">
                <BadgeCheck size={12} className="text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 w-full">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold break-words">{fullName}</h2>
              <p className="text-blue-200/90 text-xs sm:text-sm mt-1 flex items-center gap-1.5 break-all">
                <Mail size={13} className="flex-shrink-0" />
                <span>{adminData.email}</span>
              </p>

              {/* Stats row (symmetrical 2x2 on mobile, 4-col on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mt-5">
                <div className="bg-white/10 border border-white/10 backdrop-blur rounded-xl px-3 py-2.5">
                  <p className="text-blue-200/80 text-[11px] uppercase tracking-wider font-semibold mb-0.5">Admin ID</p>
                  <p className="font-bold text-sm tracking-wide truncate">
                    {adminId ? adminId.toString().slice(-6).toUpperCase() : 'N/A'}
                  </p>
                </div>
                <div className="bg-white/10 border border-white/10 backdrop-blur rounded-xl px-3 py-2.5">
                  <p className="text-blue-200/80 text-[11px] uppercase tracking-wider font-semibold mb-0.5">Phone</p>
                  <p className="font-bold text-sm truncate">{adminData.phone || 'Not set'}</p>
                </div>
                <div className="bg-white/10 border border-white/10 backdrop-blur rounded-xl px-3 py-2.5">
                  <p className="text-blue-200/80 text-[11px] uppercase tracking-wider font-semibold mb-0.5">Role</p>
                  <p className="font-bold text-sm truncate">{roleLabel}</p>
                </div>
                <div className="bg-white/10 border border-white/10 backdrop-blur rounded-xl px-3 py-2.5">
                  <p className="text-blue-200/80 text-[11px] uppercase tracking-wider font-semibold mb-0.5">Status</p>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full inline-block ${
                        adminData.isActive ? 'bg-emerald-400' : 'bg-slate-400'
                      }`}
                    />
                    <p className="font-bold text-sm">{adminData.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Action Cards (Unified Campus Flow Theme) ── */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Quick Actions</h3>
        {isSuper ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <ActionCard
              title="Admin Management"
              description="Manage system administrators and department access"
              icon={ShieldCheck}
              onClick={() => navigate('/admin/adminmanagement')}
            />
            <ActionCard
              title="Handle Gallery"
              description="Upload and manage college event gallery photos"
              icon={Image}
              onClick={() => navigate('/admin/handlegallery')}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            <ActionCard
              title="Student Management"
              description="Add, edit, or remove student accounts"
              icon={Users}
              onClick={() => navigate('/admin/studentmanagement')}
            />
            <ActionCard
              title="Professor Management"
              description="Manage faculty and professor accounts"
              icon={GraduationCap}
              onClick={() => navigate('/admin/professormanagement')}
            />
            <ActionCard
              title={upgrading ? 'Upgrading Semesters...' : 'Upgrade Semesters'}
              description="Auto-promote all students to the next semester"
              icon={ArrowUpCircle}
              loading={upgrading}
              onClick={handleUpgrade}
            />
          </div>
        )}
      </div>

      {/* ── Analytics Dashboard ── */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 mt-2">Analytics Overview</h3>
        <AdminDashboardCharts />
      </div>

      {/* ── Admin Details ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-blue-800 to-cyan-500 flex-shrink-0" />
          <ShieldCheck size={17} className="text-blue-600 flex-shrink-0" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Admin Details</h3>
        </div>
        <div className="px-5 sm:px-6 py-1">
          <InfoItem icon={Users} label="Full Name" value={fullName} />
          <InfoItem icon={Mail} label="Email" value={adminData.email} breakAll />
          <InfoItem icon={Phone} label="Phone" value={adminData.phone || 'Not provided'} />
          <InfoItem
            icon={Clock}
            label="Last Login"
            value={
              adminData.lastLogin
                ? new Date(adminData.lastLogin).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Never'
            }
          />
          <InfoItem
            icon={Calendar}
            label="Account Created"
            value={
              adminData.createdAt
                ? new Date(adminData.createdAt).toLocaleDateString('en-IN', {
                    dateStyle: 'long',
                  })
                : 'N/A'
            }
          />
        </div>
      </div>

      {/* ── Upgrade Semesters Confirmation / Result Modal ── */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !upgrading && setShowUpgradeModal(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  upgradeResult ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {upgradeResult ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {upgradeResult ? 'Semester Upgrade Complete' : 'Upgrade All Semesters'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {upgradeResult ? 'Promotion summary' : 'Bulk administrative action'}
                  </p>
                </div>
              </div>
              {!upgrading && (
                <button
                  type="button"
                  onClick={() => {
                    setShowUpgradeModal(false);
                    if (upgradeResult) window.location.reload();
                  }}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            {upgradeResult ? (
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                    <p className="text-xl font-bold text-blue-700">{upgradeResult.upgraded ?? 0}</p>
                    <p className="text-[11px] font-semibold text-slate-600 mt-0.5">Upgraded</p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                    <p className="text-xl font-bold text-emerald-700">{upgradeResult.graduated ?? 0}</p>
                    <p className="text-[11px] font-semibold text-slate-600 mt-0.5">Graduated</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-xl font-bold text-slate-800">{upgradeResult.errors ?? 0}</p>
                    <p className="text-[11px] font-semibold text-slate-600 mt-0.5">Errors</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowUpgradeModal(false);
                    window.location.reload();
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
                >
                  Done & Refresh
                </button>
              </div>
            ) : (
              <form onSubmit={confirmUpgradeSubmit} className="p-5 space-y-4">
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs leading-relaxed">
                  <strong>Warning:</strong> This will promote ALL active students to their next semester and mark final-semester students as graduated. This action cannot be undone.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Type <span className="font-mono font-bold text-slate-900">CONFIRM</span> to proceed
                  </label>
                  <input
                    type="text"
                    value={upgradeConfirmText}
                    onChange={(e) => {
                      setUpgradeConfirmText(e.target.value);
                      setUpgradeError('');
                    }}
                    placeholder="CONFIRM"
                    autoFocus
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {upgradeError && (
                  <p className="text-xs font-medium text-red-600">{upgradeError}</p>
                )}

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={upgrading}
                    onClick={() => setShowUpgradeModal(false)}
                    className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={upgrading || upgradeConfirmText.trim() !== 'CONFIRM'}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {upgrading && <Loader2 size={15} className="animate-spin" />}
                    {upgrading ? 'Upgrading...' : 'Upgrade Now'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminHome;
