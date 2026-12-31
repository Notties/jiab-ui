"use client";
import { Button, Skeleton, SkeletonGroup } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Shapes() {
  return (
    <SkeletonGroup label="Loading a friend" className="flex w-full items-center gap-4">
      <Skeleton shape="circle" />
      <span className="grid flex-1 gap-2.5">
        <Skeleton className="w-2/5" />
        <Skeleton className="w-4/5" />
      </span>
      <Skeleton shape="box" className="h-14 w-24" />
    </SkeletonGroup>
  );
}

export function Loading() {
  const [loading, setLoading] = useState(false);
  const load = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2500);
  };
  return (
    <>
      <div className="flex min-h-14 items-center gap-4">
        {loading ? (
          <SkeletonGroup label="Loading Mali" className="flex w-full items-center gap-4">
            <Skeleton shape="circle" />
            <Skeleton className="w-2/5" />
          </SkeletonGroup>
        ) : (
          <>
            <Art name="elephant" className="size-14 object-contain" />
            <span>Mali likes socks with fruit on them.</span>
          </>
        )}
      </div>
      <Button size="sm" variant="quiet" className="w-fit" disabled={loading} focusableWhenDisabled onClick={load}>Load again</Button>
    </>
  );
}
