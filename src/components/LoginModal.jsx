/** @format */

import { useEffect, useId, useState } from 'react';
import { loginAkun } from '../services/aiApi';

const inputCls =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

export default function LoginModal({ pesan, onSuccess, onClose }) {
  const titleId = useId();
  const userId = useId();
  const passId = useId();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAkun(username, password);
      onSuccess(res.accessToken);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm'
      onClick={onClose}>
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='w-full max-w-md rounded-xl border border-[#2a333d] bg-[#161b20] p-6 text-[#e8e4dc] shadow-2xl'
        onClick={(e) => e.stopPropagation()}>
        <div className='mb-4 flex items-start justify-between gap-3'>
          <div>
            <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c8a26a]'>
              Autentikasi Sesi
            </p>
            <h2
              id={titleId}
              className='font-display mt-1 text-2xl font-medium text-[#f3f1ec]'>
              Masuk ke CineList
            </h2>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='rounded-md border border-[#2a333d] px-2.5 py-1 text-xs text-[#9ca6b2] hover:border-[#c8a26a] hover:text-white'>
            Tutup
          </button>
        </div>

        <p className='mb-4 text-xs leading-relaxed text-[#8e98a4]'>
          {pesan ||
            'Login diperlukan untuk menyimpan perubahan data katalog/diary serta menggunakan fitur AI.'}
        </p>

        <form onSubmit={handleSubmit} className='space-y-3.5'>
          <div>
            <label
              htmlFor={userId}
              className='mb-1 block text-xs text-[#9ca6b2]'>
              Username
            </label>
            <input
              id={userId}
              type='text'
              autoComplete='username'
              placeholder='Masukkan username'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label
              htmlFor={passId}
              className='mb-1 block text-xs text-[#9ca6b2]'>
              Password
            </label>
            <input
              id={passId}
              type='password'
              autoComplete='current-password'
              placeholder='Masukkan password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </div>

          {error && (
            <p
              role='alert'
              className='rounded border border-[#542a2a] bg-[#241414] px-3 py-2 text-xs text-[#f0a8a8]'>
              {error}
            </p>
          )}

          <div className='flex justify-end gap-2 pt-2'>
            <button
              type='button'
              onClick={onClose}
              className='rounded-md border border-[#2e3742] bg-[#1b2128] px-4 py-2 text-xs text-[#c5ccd4] hover:text-white'>
              Batal
            </button>
            <button
              type='submit'
              disabled={loading}
              className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] hover:bg-white disabled:opacity-50'>
              {loading ? 'Memeriksa...' : 'Masuk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
