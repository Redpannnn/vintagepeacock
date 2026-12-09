import { Suspense } from "react";
import WeddingRoot from "@/components/wedding/WeddingRoot";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh w-full items-center justify-center bg-[#52697e]">
          <div className="w-full max-w-[480px] space-y-4 px-6">
            <Skeleton className="h-[70svh] w-full rounded-3xl bg-white/10" />
            <p className="text-center font-script text-2xl text-white/80">
              Maestro &amp; Farida
            </p>
          </div>
        </div>
      }
    >
      <WeddingRoot />
    </Suspense>
  );
}
