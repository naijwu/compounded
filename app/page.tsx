import Image from "next/image";
import { Story } from "@/components/story";
import { Chart } from "@/components/chart";

export default function Home() {
  return (
    <div className="max-w-3xl mx-5 py-10 md:mx-auto md:py-24 ">
      <div className="flex flex-col gap-4">
        <div className="select-none font-mono">w(t+x)</div>
        <Story />
      </div>
      <div className="flex flex-col gap-6 pt-6">
        <Chart />
      </div>
    </div>
  );
}
