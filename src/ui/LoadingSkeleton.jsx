"use client";

export default function LoadingSkeleton() {
  return (
    <div className="w-full h-96 flex items-center justify-center bg-inflix-light">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-3 border-transparent rounded-full animate-spin border-t-[#203DA2]" />
      </div>
    </div>
  );
}
