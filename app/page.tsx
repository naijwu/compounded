import { Chart } from "@/components/chart";
import { Story } from "@/components/story";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <div className="relative max-w-xl mx-5 md:mx-auto py-8 md:py-16 z-10">
        <Story />
      </div>
      <div className="absolute top-0 left-0 inset-0 ">
        <Chart />
      </div>
    </div>
  );
}
