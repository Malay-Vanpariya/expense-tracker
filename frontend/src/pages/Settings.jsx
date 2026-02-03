import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';
import { toast } from 'react-toastify';

const currencies = ['USD','EUR','GBP','INR'];

export default function Settings() {
  const { user, refreshMe, setUser } = useAuth();
  const navigate = useNavigate();
  const [currency, setCurrency] = useState(user?.currency || 'USD');

  useEffect(() => { setCurrency(user?.currency || 'USD'); }, [user]);

  async function save() {
    const { data } = await api.put('/auth/settings', { currency });
    setUser(data);
    toast.success('Settings saved');
  }

  return (
    <div className="space-y-6">
      <div className="card p-4 max-w-sm">
        <h2 className="font-semibold mb-3">Currency Preference</h2>
        <select className="select w-full" value={currency} onChange={e => setCurrency(e.target.value)}>
          {currencies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="mt-3 btn btn-primary" onClick={save}>Save</button>
      </div>

      <div className="card p-4 max-w-sm">
        <h2 className="font-semibold mb-3">Security</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Change your password with OTP verification via email
        </p>
        <button 
          className="btn btn-secondary w-full"
          onClick={() => navigate('/change-password')}
        >
          Change Password
        </button>
      </div>
    </div>
  );
}