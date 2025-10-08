import { Button } from "@/components/button";
import Hero from "@/components/hero";
import HowItWorks from "@/components/howItWorks";
import Main from "@/components/main";
import Navigation from "@/components/navigation";
import { Libre_Baskerville } from "next/font/google";
import Image from "next/image";


const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export default function Home() {
  return (
    <div>
      <div className="relative flex flex-col bg-white min-h-screen ">
        {/* Blobs are absolutely placed */}
        <div className="absolute  w-[90vw] h-[80vw] blur-[200px] pointer-events-none z-0">
          <div className="w-full h-full bg-gradient-to-tr from-orange-400 via-orange-300 to-orange-200 rounded-full  opacity-40" />
        </div>

        {/* <div className="absolute right-0 top-0  w-[80vw] h-[80vw] blur-[200px] pointer-events-none z-0">
          <div className="w-full h-full bg-gradient-to-tr from-yellow-400 via-yellow-100 to-orange-200 rounded-full opacity-40" />
        </div> */}
        <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-r from-orange-400 to-yellow-300 rounded-full blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-gradient-to-r from-yellow-400 to-orange-300 rounded-full blur-2xl opacity-15 animate-pulse delay-1000"></div>
        <div className="absolute top-10 right-16 w-28 h-28 bg-gradient-to-r from-orange-300 to-yellow-200 rounded-full blur-2xl opacity-20 animate-pulse delay-500"></div>
      </div>

        {/* Logo (absolute/fixed if you want) */}
        <div className="absolute -top-9 left-6 z-50 flex items-center">
          <Image
            src="/carecuratorone.png"
            alt="Care Curator Logo"
            width={150}
            height={150}
            priority
            className="rounded-full bg-transparent"
          />
        </div>

        {/* Navigation (presumably fixed at top) */}
        {/* <Navigation /> */}

        {/* Main Content starts just below nav */}
        <div className="relative w-full max-h-screen pt-28 z-10 flex flex-col items-center">
          {/* pt-28 pushes your content below nav, adjust the value as needed */}
          <Hero />
          
        </div>

        {/* Main Section */}
      </div>
      <div className="flex flex-col  min-h-screen bg-white">
        <Main/>
      </div>
      <div className="flex flex-col  min-h-screen bg-white">
        <HowItWorks/>
      </div>
    </div>
  );
}
