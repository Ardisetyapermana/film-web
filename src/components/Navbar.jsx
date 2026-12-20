/** @format */

import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const menu = [
  { to: '/', label: 'Dashboard' },
  { to: '/film', label: 'Films' },
  { to: '/diary', label: 'Diary' },
];

export default function Navbar({ dbTerhubung }) {
  const [buka, setBuka] = useState(false);

  const kelas = ({ isActive }) =>
    `block px-2.5 py-1.5 text-[13px] font-medium tracking-wide transition ${
      isActive
        ? 'text-[#f3f1ec] underline decoration-[#c8a26a] decoration-2 underline-offset-8'
        : 'text-[#8e98a4] hover:text-[#f3f1ec]'
    }`;

  return (
    <nav className='sticky top-0 z-40 border-b border-[#222932] bg-[#0f1215]/92 backdrop-blur-md'>
      <div className='mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5'>
        <Link to='/' className='flex items-center gap-3'>
          <span className='font-display text-2xl font-medium italic tracking-tight text-[#f3f1ec]'>
            CineList
          </span>
          <span
            title={
              dbTerhubung
                ? 'Terhubung ke PostgreSQL Backend'
                : 'Mode Lokal (Backend Offline)'
            }
            className='hidden items-center gap-1.5 rounded-full border border-[#262e36] bg-[#161b20] px-2.5 py-0.5 text-[11px] font-medium text-[#9ca6b2] sm:inline-flex'>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                dbTerhubung ? 'bg-[#6ec295]' : 'bg-[#d4a95a]'
              }`}
            />
            {dbTerhubung ? 'Live DB' : 'Lokal'}
          </span>
        </Link>

        <button
          type='button'
          className='rounded border border-[#2a323c] px-2.5 py-1 text-xs font-medium text-[#e8e4dc] hover:border-[#c8a26a] md:hidden'
          onClick={() => setBuka(!buka)}
          aria-label='Toggle menu'>
          {buka ? 'Tutup' : 'Menu'}
        </button>

        <ul className='hidden items-center gap-3 md:flex'>
          {menu.map((m) => (
            <li key={m.to}>
              <NavLink to={m.to} end={m.to === '/'} className={kelas}>
                {m.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {buka && (
        <div className='border-t border-[#222932] bg-[#14191e] px-4 pb-4 pt-3 md:hidden'>
          <ul className='space-y-1'>
            {menu.map((m) => (
              <li key={m.to}>
                <NavLink
                  to={m.to}
                  end={m.to === '/'}
                  className={({ isActive }) =>
                    `block rounded px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[#212830] text-[#f3f1ec]'
                        : 'text-[#9ca6b2] hover:bg-[#1a2027] hover:text-white'
                    }`
                  }
                  onClick={() => setBuka(false)}>
                  {m.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
