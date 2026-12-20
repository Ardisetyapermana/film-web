/** @format */

import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className='mx-auto max-w-lg py-16 text-center'>
      <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#c8a26a]'>
        404 — Halaman Tidak Ditemukan
      </p>
      <h1 className='font-display mt-2 text-4xl font-medium text-[#f3f1ec]'>
        Tautan tidak tersedia
      </h1>
      <p className='mt-2 text-sm text-[#8e98a4]'>
        Halaman yang kamu tuju tidak ada di arsip CineList.
      </p>
      <Link
        to='/'
        className='mt-6 inline-block rounded-md bg-[#ede8dc] px-5 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white'>
        Kembali ke Dashboard
      </Link>
    </section>
  );
}
