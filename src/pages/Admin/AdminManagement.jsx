import React, { useState, useEffect } from 'react';
import axios from '../../axiosConfig';
import { ShieldCheck, Plus, X, Loader2, Check, Eye, EyeOff, Mail, Building2 } from 'lucide-react';

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', phone: '', role: 'DepartmentAdmin', department: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [adminRes, deptRes] = await Promise.all([
        axios.get('/admin/admins'),
        axios.get('/departments')
      ]);

      if (adminRes.data.success) setAdmins(adminRes.data.data);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');

      const payload = { ...formData };
      if (payload.role === 'SuperAdmin') delete payload.department;

      const res = await axios.post('/admin/admins', payload);

      if (res.data.success) {
        setShowForm(false);
        setFormData({ firstName: '', lastName: '', email: '', password: '', phone: '', role: 'DepartmentAdmin', department: '' });
        fetchData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create admin');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading admins...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 max-w-6xl mx-auto">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={20} className="text-blue-600" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-bold text-slate-800">Admin Management</h1>
            <p className="text-slate-500 text-xs mt-0.5">Manage system administrators and their department access</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap flex-shrink-0 w-full sm:w-auto cursor-pointer"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Admin'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
          {error}
        </div>
      )}

      {/* ── Add Admin Form ── */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <h3 className="font-bold text-slate-700 border-b border-slate-100 pb-2.5">Add New Admin</h3>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">First Name *</label>
            <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="John" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Last Name *</label>
            <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Doe" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Email *</label>
            <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin@college.edu" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Password *</label>
            <div className="relative">
              <input required type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm pr-10 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" minLength="8" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Role *</label>
            <select required name="role" value={formData.role} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="DepartmentAdmin">Department Admin</option>
              <option value="SuperAdmin">Super Admin</option>
            </select>
          </div>
          {formData.role === 'DepartmentAdmin' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department *</label>
              <select required name="department" value={formData.department} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select Department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          )}
          <div className="md:col-span-2 flex justify-end mt-2">
            <button disabled={submitting} type="submit" className="w-full sm:w-auto justify-center bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-70 transition cursor-pointer">
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Create Admin
            </button>
          </div>
        </form>
      )}

      {/* ── Mobile Card View (all details visible cleanly, zero clipping) ── */}
      <div className="md:hidden space-y-3">
        {admins.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center text-slate-500 text-sm">
            No admins found.
          </div>
        ) : admins.map(admin => {
          const fullName = `${admin.firstName || ''} ${admin.lastName || ''}`.trim() || 'Admin';
          const initials = `${admin.firstName?.charAt(0) || ''}${admin.lastName?.charAt(0) || ''}`.toUpperCase() || 'A';
          return (
            <div key={admin._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm flex items-center justify-center flex-shrink-0 border border-blue-100">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 text-sm leading-tight truncate">{fullName}</h3>
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      admin.role === 'SuperAdmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {admin.role === 'SuperAdmin' ? 'Super Admin' : 'Dept Admin'}
                    </span>
                  </div>
                </div>
                {admin.isActive ? (
                  <span className="text-emerald-700 font-semibold text-xs bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex-shrink-0">
                    Active
                  </span>
                ) : (
                  <span className="text-red-600 font-semibold text-xs bg-red-50 border border-red-200 px-2.5 py-1 rounded-full flex-shrink-0">
                    Inactive
                  </span>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-start gap-2 text-slate-600">
                  <Mail size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />
                  <span className="break-all font-medium">{admin.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building2 size={14} className="text-slate-400 flex-shrink-0" />
                  <span>{admin.department ? admin.department.name : 'All Departments'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Desktop Table View ── */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Department</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map(admin => (
                <tr key={admin._id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-800">{admin.firstName} {admin.lastName}</td>
                  <td className="p-4 text-slate-500">{admin.email}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${admin.role === 'SuperAdmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {admin.role === 'SuperAdmin' ? 'Super Admin' : 'Dept Admin'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">{admin.department ? admin.department.name : 'All Departments'}</td>
                  <td className="p-4">
                    {admin.isActive ? <span className="text-emerald-600 font-medium text-xs bg-emerald-50 px-2 py-1 rounded">Active</span> : <span className="text-red-600 font-medium text-xs bg-red-50 px-2 py-1 rounded">Inactive</span>}
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No admins found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminManagement;
