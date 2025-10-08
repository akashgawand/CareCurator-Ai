import { Libre_Baskerville, Poppins } from "next/font/google";
import Image from "next/image";
import { Button } from "./button";

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

const steps = [
  {
    number: "1",
    title: "Answer a Few Questions",
    desc: "Tell us about your skin type, problems, and your goals—AI takes it from there.",
    icon: "/step-1-icon.png" // Replace with your own icons/assets if you have them
  },
  {
    number: "2",
    title: "Instant AI Analysis",
    desc: "We analyze your answers to create a personalized skincare routine, no guesswork.",
    icon: "/step-2-icon.png"
  },
  {
    number: "3",
    title: "Curated Routine Delivered",
    desc: "Your tailored plan arrives instantly with product picks and daily steps—see real results.",
    icon: "/step-3-icon.png"
  },
  
];

const HowItWorks = () => (
  <section id="howItWorks" className="relative z-10 py-24 min-h-screen bg-white flex flex-col items-center">

    <div className="absolute -top-20 right-0 w-[50vw] h-[35vw] bg-gradient-to-tr from-yellow-200 via-orange-200 to-orange-100 blur-[120px] opacity-30 pointer-events-none -z-10" />

    <h2 className={`text-4xl font-bold mb-8 text-center text-[#4c4c4c] drop-shadow-md ${libreBaskerville.className}`}>
      How It Works
    </h2>

    <div className="flex flex-wrap justify-center gap-12 max-w-5xl w-full px-4">
      {steps.map((step, idx) => (
        <div
          key={step.number}
          className="flex flex-col items-center bg-white/80 border border-orange-100 rounded-3xl shadow-lg transition-shadow hover:shadow-2xl px-8 py-10 w-72 min-h-[320px]"
        >
        
          <div className="mb-6 flex items-center justify-center rounded-full bg-gradient-to-tr from-orange-300 via-orange-200 to-yellow-200 w-14 h-14 drop-shadow-[0_1px_6px_rgba(255,179,68,0.15)]">
            
              <span className="text-3xl font-bold text-orange-400">{step.number}</span>
           
          </div>
       
          <h3 className={`text-xl font-semibold text-[#fc9204] mb-2 text-center ${libreBaskerville.className}`}>
            {step.title}
          </h3>
       
          <p className={`text-base text-center text-[#4c4c4c] ${poppins.className}`}>
            {step.desc}
          </p>
        </div>
      ))}
    </div>

    <div className="mt-14">
      <Button buttonName="Get Started" />
    </div>

  </section>
);

export default HowItWorks;
