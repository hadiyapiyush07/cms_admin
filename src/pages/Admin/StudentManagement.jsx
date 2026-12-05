import { useState, lazy, Suspense } from 'react';
import StudentForm from '../../components/StudentForm';
import StudentList from '../../components/StudentList';
import { Plus, ArrowLeft, Users, UploadCloud } from 'lucide-react';

const StudentBulkUpload = lazy(() => import('../../components/StudentBulkUpload'));

const StudentManagement = () => {
  const [view, setView]             = useState('list'); // 'list', 'form', 'bulk'
  const [editStudent, setEditStudent] = useState(null);

  const handleAddClick   = () => { setEditStudent(null); setView('form'); };
  const handleBulkClick  = () => { setEditStudent(null); setView('bulk'); };
  const handleEditClick  = (student) => { setEditStudent(student); setView('form'); };
  const handleFormSuccess = () => { setView('list'); setEditStudent(null); };
  const handleCancel     = () => { setView('list'); setEditStudent(null); };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users size={20} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800">Student Management</h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {view === 'list' ? 'View and manage all students' : view === 'bulk' ? 'Bulk upload students' : editStudent ? 'Edit student details' : 'Add a new student'}
            </p>
          </div>
        </div>

        {view === 'list' ? (
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              onClick={handleBulkClick}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 active:scale-95 px-4 py-2.5 rounded-xl text-sm font-semibold transition border border-blue-200 whitespace-nowrap"
            >
              <UploadCloud size={16} /> Bulk Upload
            </button>
            <button
              onClick={handleAddClick}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition whitespace-nowrap cursor-pointer"
            >
              <Plus size={16} /> Add New
            </button>
          </div>
        ) : (
          <button
            onClick={handleCancel}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-500 hover:bg-slate-600 active:scale-95 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition whitespace-nowrap"
          >
            <ArrowLeft size={16} /> Back to List
          </button>
        )}
      </div>

      {/* ── Content ── */}
      <div>
        {view === 'list' && <StudentList onEdit={handleEditClick} />}
        {view === 'form' && (
          <StudentForm
            initialData={editStudent}
            mode={editStudent ? 'edit' : 'add'}
            onSuccess={handleFormSuccess}
          />
        )}
        {view === 'bulk' && (
          <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading bulk upload tool...</div>}>
            <StudentBulkUpload onSuccess={handleFormSuccess} />
          </Suspense>
        )}
      </div>
    </div>
  );
};

export default StudentManagement;
