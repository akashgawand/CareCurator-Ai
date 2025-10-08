import { Sparkles } from 'lucide-react';
import Link from 'next/link';


export const Button = ({ buttonName, path }) => (

  path ? (

    <Link href={`/${path}`}>
      <button className="flex gap-2 bg-gradient-to-tr from-orange-400 to-yellow-200
   text-white hover:scale-105 active:scale-95 font-bold py-2 px-6
    rounded-3xl  shadow-xl transition-all delay-100
    hover:shadow-2xl ">
        {buttonName}  <Sparkles />
      </button>
    </Link>
  ) : (
    <button className="flex gap-2 bg-gradient-to-tr from-orange-400 to-yellow-200
   text-white hover:scale-105 active:scale-95 font-bold py-2 px-6
    rounded-3xl  shadow-xl transition-all delay-100
    hover:shadow-2xl ">
      {buttonName}  <Sparkles />
    </button>
  )

);
