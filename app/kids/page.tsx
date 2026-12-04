import { Suspense } from "react";
import AppShell from "@/app/_components/AppShell";
import ChildrenDirectory from "./_components/ChildrenDirectory";
import AddChildButton from "./_components/AddChildButton";
import { getChildren } from "@/app/_data/children";

const FALLBACK_ROOMS = ["Soles"];

async function KidsContent() {
  const children = await getChildren();
  const rooms =
    children.length > 0
      ? Array.from(new Set(children.map((child) => child.room)))
      : FALLBACK_ROOMS;

  return (
    <>
      <div className="flex items-end justify-between gap-4 mb-[22px]">
        <div>
          <div className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C] mb-1">
            GESTIÓN
          </div>
          <h1 className="font-display font-semibold text-[30px] m-0 text-[#3F362E]">
            Niños
          </h1>
        </div>
        <AddChildButton rooms={rooms} />
      </div>

      <ChildrenDirectory items={children} />
    </>
  );
}

function KidsFallback() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mb-[22px] h-[46px] w-40 rounded-xl bg-[#EDE2D2]" />
      <div className="mb-[22px] h-[46px] rounded-[14px] bg-[#EDE2D2]" />
      <div className="grid grid-cols-2 gap-[14px]">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-[80px] rounded-[18px] bg-[#EDE2D2]" />
        ))}
      </div>
    </div>
  );
}

export default function KidsPage() {
  return (
    <AppShell active="kids">
      <div className="max-w-[880px] w-full mx-auto pt-[34px] px-10 pb-20">
        <Suspense fallback={<KidsFallback />}>
          <KidsContent />
        </Suspense>
      </div>
    </AppShell>
  );
}
