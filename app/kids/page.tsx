import AppShell from "@/app/_components/AppShell";
import ChildrenDirectory from "./_components/ChildrenDirectory";
import AddChildButton from "./_components/AddChildButton";
import { children } from "@/app/_data/children";

export default function KidsPage() {
  const rooms = Array.from(new Set(children.map((child) => child.room)));

  return (
    <AppShell active="kids">
      <div className="max-w-[880px] w-full mx-auto pt-[34px] px-10 pb-20">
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
      </div>
    </AppShell>
  );
}
