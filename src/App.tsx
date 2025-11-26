import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Types
interface User { id: number; name: string; email: string; phone: string; website: string; }

// API
const API = 'https://jsonplaceholder.typicode.com/users';

// Components
const Loader = () => (
  <div className="flex justify-center items-center h-48">
    <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
  </div>
);

const Home = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(API).then(res => setUsers(res.data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = (id: number) => {
    if(confirm("Delete this user?")) {
      axios.delete(`${API}/${id}`).then(() => {
        setUsers(users.filter(u => u.id !== id));
        toast.success("User deleted!");
      });
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">User List</h2>
        <Link to="/create" className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition">+ Add User</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(u => (
          <div key={u.id} className="bg-white p-6 rounded-lg shadow-md border hover:shadow-xl transition">
            <h3 className="text-xl font-bold text-gray-800">{u.name}</h3>
            <p className="text-gray-600 mt-2">📧 {u.email}</p>
            <p className="text-gray-600">📞 {u.phone}</p>
            <div className="mt-5 flex gap-3">
              <Link to={`/edit/${u.id}`} className="flex-1 text-center bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">Edit</Link>
              <button onClick={() => handleDelete(u.id)} className="flex-1 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(isEdit) {
      setLoading(true);
      axios.get(`${API}/${id}`).then(res => setForm(res.data)).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const req = isEdit ? axios.put(`${API}/${id}`, form) : axios.post(API, form);
    req.then(() => { toast.success("Saved successfully!"); navigate('/'); }).finally(() => setLoading(false));
  };

  if(loading && isEdit) return <Loader />;

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-lg shadow-lg border">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">{isEdit ? 'Edit User' : 'Create New User'}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Name</label>
          <input className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Phone</label>
          <input className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required />
        </div>
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition font-semibold">
          {loading ? 'Processing...' : 'Submit'}
        </button>
      </form>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        <nav className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-50">
          <div className="container mx-auto font-bold text-xl tracking-wide">User Management Dashboard</div>
        </nav>
        <div className="container mx-auto mt-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<UserForm />} />
            <Route path="/edit/:id" element={<UserForm />} />
          </Routes>
        </div>
        <ToastContainer position="bottom-right" theme="colored" />
      </div>
    </BrowserRouter>
  );
}