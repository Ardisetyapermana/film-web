/** @format */

import { useId, useState } from 'react';
import { loginAkun } from '../services/aiApi';

const inputCls =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

export default function AiAuthBar({
  token,
  onSetToken,
  buttonLabel = 'Login untuk Fitur AI',
}) {
  const uid = useId();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAkun(username, password);
      onSetToken(res.accessToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (token) return null;

  return (
    <form
      onSubmit={handleLogin}
      className='mb-4 flex flex-wrap items-end gap-2.5 rounded-md border border-[#222932] bg-[#101418] p-3.5'>
      <div className='min-w-[140px] flex-1'>
        <label
          htmlFor={`${uid}-user`}
          className='mb-1 block text-xs text-[#8b95a1]'>
          Username
        </label>
        <input
          id={`${uid}-user`}
          type='text'
          autoComplete='username'
          placeholder='Username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className='min-w-[140px] flex-1'>
        <label
          htmlFor={`${uid}-pass`}
          className='mb-1 block text-xs text-[#8b95a1]'>
          Password
        </label>
        <input
          id={`${uid}-pass`}
          type='password'
          autoComplete='current-password'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputCls}
        />
      </div>
      <button
        type='submit'
        disabled={loading}
        className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white disabled:opacity-50'>
        {loading ? 'Masuk...' : buttonLabel}
      </button>
      {error && (
        <p role='alert' className='w-full text-xs text-[#e08b8b]'>
          {error}
        </p>
      )}
    </form>
  );
}
