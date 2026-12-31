"use client";
import { Button, Scene } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return <Scene flags size="picture" className="h-72 w-full rounded-[1.625rem]" standing={<><Art name="otter" className="w-[17%]" /><Art name="chick" className="w-[14%]" /><Art name="gecko" className="w-[17%]" /></>} />;
}

export function TopOfPage() {
  return (
    <div className="w-full overflow-hidden rounded-[1.625rem]">
      <Scene className="px-6 pt-10 pb-44 text-center">
        <h3 className="text-[2rem] leading-tight font-bold text-balance">Come over on Friday</h3>
        <Button className="mt-4">I will be there</Button>
      </Scene>
      <div className="surface-hills px-6 pb-8">
        <p className="surface-panel raised rounded-[1.625rem] p-5 text-lead">The page goes on here.</p>
      </div>
    </div>
  );
}

export function Pictures() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      <Scene size="picture" className="h-40 rounded-[1.125rem]" standing={<Art name="egg-whole" className="w-[26%]" />} />
      <Scene size="picture" className="h-40 rounded-[1.125rem]" standing={<Art name="cake" className="w-[34%]" />} />
      <Scene size="picture" flags className="h-40 rounded-[1.125rem]" standing={<><Art name="duck" className="w-[26%]" /><Art name="chick" className="w-[22%]" /></>} />
    </div>
  );
}

export function OneColor() {
  return <Scene flags="#f9b1bb" size="picture" className="h-56 w-full rounded-[1.625rem]" standing={<Art name="buffalo" className="w-[18%]" />} />;
}
