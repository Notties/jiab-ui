"use client";
import { SortList } from "@jiab-ui/react";
import { BicycleColorIcon, CoffeeMachineColorIcon, SuitcaseColorIcon, TvColorIcon } from "@jiab-ui/react/icons";

const prizes = [
  { id: "mug", title: "Coffee machine", text: "3 of them", art: <CoffeeMachineColorIcon /> },
  { id: "bike", title: "Bicycle", text: "1 of them", art: <BicycleColorIcon /> },
  { id: "tv", title: "Big TV", text: "1 of them", art: <TvColorIcon /> },
  { id: "trip", title: "Trip for two", text: "The last one", art: <SuitcaseColorIcon /> },
];

export function Basic() {
  return <SortList label="Order of the prizes" defaultItems={prizes} numbered hint="Drag a row by its dots, or press the arrow keys on them." />;
}
