
"use client";

import { CldUploadButton } from "next-cloudinary";
import { Poppins } from 'next/font/google';

const poppins = Poppins({
    weight: ['400', '600', '700'],
    subsets: ['latin'],
    display: 'swap',
});

export const DragDropUploader = ({ onSuccess }) => {
  return (
    <CldUploadButton
      uploadPreset="skin_analysis_preset" 
      onSuccess={onSuccess}
      options={{
        sources: ['local', 'camera', 'url'],
        multiple: false,
        maxFiles: 1,
        resourceType: 'image',
        clientAllowedFormats: ['jpg', 'png', 'jpeg', 'webp'],
        maxFileSize: 10000000, // 10MB
      }}
    >
      <div
        className={`py-16 text-2xl ${poppins.className} font-semibold text-amber-400 px-36 border-dashed border-amber-400 border-2 rounded-lg cursor-pointer hover:bg-amber-50 transition-colors duration-200`}
      >
        Upload Image for Analysis
      </div>
    </CldUploadButton>
  );
};