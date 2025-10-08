import { Libre_Baskerville } from "next/font/google";
import { Poppins } from 'next/font/google';
import Link from "next/link";
import Image from "next/image";
import { Button } from "./button";



const poppins = Poppins({
    weight: ['400', '600', '700'],
    subsets: ['latin'],
    display: 'swap',
});

const libreBaskerville = Libre_Baskerville({
    weight: ["400", "700"],
    subsets: ["latin"],
    display: "swap",
});

const Hero = () => (
    <div className="w-full text-[#4c4c4c]  flex flex-col justify-center ">
        <h1 className={`text-5xl font-light leading-16 tracking-wider  text-center ${libreBaskerville.className}`}>
            Skincare Made for You. <br />   Powered by {" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-tr from-orange-400 via-orange-300 to-orange-200 drop-shadow-[0_1px_6px_rgba(255,179,68,0.6)]">
                AI.
            </span>
        </h1>
        <p className={`text-center ${poppins.className}`}>

            AI creates a skincare routine based on your concerns and goals <br /> no guessing, no overspending.
        </p>
        <div className="mt-6 mx-auto">
            <Link href={"/questions"} >
            <Button buttonName="Build My Routine " />
            </Link>

        </div>
        <div className="relative flex justify-center items-center h-80 drop-shadow-2xl">
           
            <div className="w-48 h-64 absolute left-[38%] -translate-x-[38%] top-10 rotate-[-10deg] shadow-lg border-4 border-white rounded-lg overflow-hidden">
                <Image
                    src="/im1.png"
                    alt="Skin example"
                    fill
                    className="w-48 h-64 object-cover drop-shadow-4xl"
                />
            </div>
           
            <div className="w-48 h-64 absolute left-1/2 -translate-x-1/2 z-10 shadow-xl border-4 border-white rounded-lg overflow-hidden">
                <Image
                    src="/img2.png"
                    alt="Skin example 2"
                    fill
                    className="w-56 h-72 object-cover"
                />
            </div>
         
            <div className="w-48 h-64 absolute right-[30%] -translate-x-[30%] top-10 rotate-[10deg] shadow-lg border-4 border-white rounded-lg overflow-hidden">
                <Image
                    src="/img3.png"
                    alt="Skin example 3"
                    fill
                    className="w-48 h-64 object-cover"
                />
            </div>
        </div>


    </div>
);

export default Hero;
