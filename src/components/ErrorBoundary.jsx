/** @format */

import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan tidak terduga pada halaman.',
    };
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className='mx-auto max-w-lg rounded-xl border border-[#542a2a] bg-[#1b1416] p-8 text-center text-[#e8e4dc]'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e08b8b]'>
            Terjadi Kesalahan
          </p>
          <h1 className='font-display mt-2 text-2xl font-medium text-[#f3f1ec]'>
            Halaman tidak dapat dimuat
          </h1>
          <p className='mt-2 text-xs leading-relaxed text-[#b6bec8]'>
            {this.state.message}
          </p>
          <button
            type='button'
            onClick={this.handleReload}
            className='mt-5 rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] hover:bg-white'>
            Kembali ke Dashboard
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
