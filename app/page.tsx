import { Chart } from "@/components/chart";
import { Story } from "@/components/story";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <div className="relative max-w-3xl mx-5 md:mx-auto py-8 md:py-16 flex flex-col gap-4">
        <Story />
      </div>
      <div className="fixed inset-0 -z-10">
        <Chart />
      </div>
    </div>
  );
}
