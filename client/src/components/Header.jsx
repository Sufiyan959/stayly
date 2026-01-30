// components/Header.jsx
import React from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getImageUrl } from '../config';

function Header() {
  const { currentUser } = useSelector((state) => state.user);


  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold tracking-wide text-white">
            Stayly
          </span>
          <span className="hidden sm:inline text-xs text-slate-300 tracking-widest">
            REAL ESTATE
          </span>
        </Link>

        {/* SEARCH */}
        <form className="hidden md:flex items-center gap-3 bg-slate-700/60 px-5 py-2 rounded-full border border-slate-600 focus-within:ring-2 focus-within:ring-slate-400 transition">
          <FaSearch className="text-slate-300 text-sm" />
          <input
            type="text"
            placeholder="Search homes, cities..."
            className="bg-transparent focus:outline-none text-sm w-56 text-slate-100 placeholder-slate-400"
          />
        </form>

        {/* NAVIGATION */}
        <ul className="flex items-center gap-6">

          <Link to="/">
            <li className="hidden sm:inline text-sm font-medium text-slate-300 hover:text-white transition">
              Home
            </li>
          </Link>

          <Link to="/about">
            <li className="hidden sm:inline text-sm font-medium text-slate-300 hover:text-white transition">
              About
            </li>
          </Link>

          <Link to="/profile" className="flex items-center">
            {currentUser ? (
              <img
                className="h-10 w-10 rounded-full object-cover border-2 border-slate-500 hover:border-slate-300 transition"
                src={`${getImageUrl(currentUser.avatar)}?t=${Date.now()}`}
                alt="profile"
              />
            ) : (
              <li className="text-sm font-semibold text-slate-900 bg-slate-200 px-4 py-2 rounded-full hover:bg-white transition">
                Sign in
              </li>
            )}
          </Link>

        </ul>
      </div>
    </header>
  );
}

  // return (
  //   <header className='bg-red-400 shadow-md'>
  //     <div className='flex justify-between items-center max-w-6xl mx-auto p-3'>
  //       <Link to='/'>
  //         <h1 className='font-bold text-sm sm:text-xl flex flex-wrap'>
  //           <span className='text-slate-500'>Stayly</span>
  //         </h1>
  //       </Link>

  //       <form className='bg-slate-100 p-3 rounded-full flex items-center'>
  //         <input
  //           type='text'
  //           placeholder='Search'
  //           className='bg-transparent focus:outline-none w-24 sm:w-64'
  //         />
  //         <FaSearch className='text-slate-600' />
  //       </form>

  //       <ul className='flex gap-4'>
  //         <Link to='/'>
  //           <li className='hidden sm:inline text-slate-700 hover:underline'>
  //             Home
  //           </li>
  //         </Link>
  //         <Link to='/about'>
  //           <li className='hidden sm:inline text-slate-700 hover:underline'>
  //             About
  //           </li>
  //         </Link>
  //         <Link to='/profile'>
  //           {currentUser ? (
  //             <img
  //               className='rounded-full h-7 w-7 object-cover'
  //               src={`${getImageUrl(currentUser.avatar)}?t=${Date.now()}`}
  //               alt='profile'
  //             />
  //           ) : (
  //             <li className='text-slate-700 hover:underline'>Sign in</li>
  //           )}
  //         </Link>
  //       </ul>
  //     </div>
  //   </header>
  // );
// }

export default Header;

