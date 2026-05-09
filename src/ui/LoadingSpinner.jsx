"use client";

export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-inflix-light">
      <div className="text-center space-y-4">
        {/* Spinner */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full animate-spin border-4 border-black/10 border-t-[#203DA2] border-r-[#203DA2]" />
        </div>
        {/* Text */}
        <p className="text-xl font-semibold tracking-wide text-inflix-primary">
          {text}
        </p>
   
      </div>
    </div>
  );
}
