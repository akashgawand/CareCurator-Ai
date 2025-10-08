"use client";

import Link from 'next/link';
import { Poppins } from 'next/font/google';
import { usePathname } from 'next/navigation';


const poppins = Poppins({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

const Navigation = () => {
  const pathname = usePathname();

  return (
    <>

        
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50  min-w-4xl flex justify-center">
        <ul className={
          `${poppins.className} flex items-center gap-8 px-8 py-3   
          backdrop-blur-md   rounded-full shadow`
        }>
          <li>
            <Link
              href="/"
              className={pathname === '/' ? 'border-b-2 border-orange-400 pb-1 font-semibold' : 'pb-1'}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="#howItWorks"
              className={pathname === '/howItWorks' ? 'border-b-2 border-orange-400 pb-1 font-semibold' : 'pb-1'}
            >
              How It Works
            </Link>
          </li>
          {/* <li>
            <Link
              href="/cart"
              className={pathname === '/cart' ? 'border-b-2 border-orange-400 pb-1 font-semibold' : 'pb-1'}
            >
              Cart
            </Link>
          </li> */}
        </ul>
      </nav>

      {/* Curate Button - fixed on right */}
      
    </>
  );
};

export default Navigation;
