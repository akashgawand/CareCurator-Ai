import { Sparkle } from "lucide-react";
import Style from "./style.module.scss"
import { Libre_Baskerville, Poppins } from "next/font/google";
import Image from "next/image";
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
const Main = () => {
    const tags = [
        " Make Smarter Choices",
        " Pick with Purpose",
        "Glow Intelligently",
        "Discover Better Care",
        "Understand Your Skin.",
        " Get Smarter Skincare.",
        "Reveal Your Brilliance",
        "Empower Your Routine",
        "Innovate Your Beauty",
        "Invest in Your Glow",
        "Optimize for You",
        "Trust in Truthful Care",
    ]


    return (
        <div className="min-h-screen  ">


            <div className={`${Style.slider} ${libreBaskerville.className} z-50 mt-2 overflow-x-hidden`}>
                <div className={`${Style.list} flex-nowrap whitespace-nowrap`}>
                    {tags.map((val, i) => (
                        <span className={`${Style.banneritem} inline-flex items-center gap-4 whitespace-nowrap text-xl mx-4`} key={`a${i}`}>
                            {val}
                            <Sparkle className="inline-block mx-2" />
                        </span>
                    ))}
                    {/* Duplicate for seamless animation */}
                    {tags.map((val, i) => (
                        <span className={`${Style.banneritem} inline-flex items-center gap-4 whitespace-nowrap text-xl mx-4`} key={`b${i}`}>
                            {val}
                            <Sparkle className="inline-block mx-2" />
                        </span>
                    ))}
                </div>
            </div>

            <div className="relative z-0 h-screen">
                <div className="absolute bottom-0 right-0 h-[80vh] pointer-events-none
                w-[60vw] bg-gradient-to-tl from-pink-400 via-pink-300 to bg-pink-200 blur-2xl
                opacity-20 rounded-full"/>

                <div className="w-full flex text-[#4c4c4c] ">
                    <div className="  w-[50%] flex  flex-col items-start ">
                        <h2 className={`text-3xl ml-6 font-semibold mt-20 ${libreBaskerville.className}`}>
                            Your Skin Speaks. We Help You Listen.
                        </h2>
                        <div className={`ml-20 mt-6 font-semibold w-fit text-xl ${poppins.className}`}>

                            <p className="py-10   border-b border-amber-400 ">
                                Struggling with acne, oily skin, or flakiness?
                            </p>
                            <p className="py-10 border-t-3 border-amber-400">
                                Confused by endless product options that don’t work?
                            </p>
                            <p className="py-10 border-t-3 border-amber-400">
                                Spending too much on skincare with little results?
                            </p>
                            <p className="py-10 border-t-3 border-amber-400">
                                Want a daily plan that actually suits your skin and wallet?
                            </p>
                        </div>
                    </div>

                    <div className="relative w-[50%]">

                        <div className="relative shadow-2xl shadow-red-200  border-8 border-amber-50  w-96 h-96  top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <Image
                                src="/img4.png"
                                alt="Skin example"
                                fill
                                className="object-cover  "
                            />
                        </div>
                    </div>


                </div>



            </div>
        </div>


    )

}
export default Main;