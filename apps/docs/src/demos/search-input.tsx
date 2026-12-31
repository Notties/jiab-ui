"use client";
import { List, ListRow, SearchInput } from "@jiab-ui/react";
import { CoffeeColorIcon, HeadphonesColorIcon, SuitcaseColorIcon, TvColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

const prizes = [
  { name: "Big TV", icon: <TvColorIcon /> },
  { name: "Trip for two", icon: <SuitcaseColorIcon /> },
  { name: "Headphones", icon: <HeadphonesColorIcon /> },
  { name: "กาแฟหนึ่งเดือน", icon: <CoffeeColorIcon /> },
];

export function Basic() {
  const [text, setText] = useState("");
  const found = prizes.filter((prize) => prize.name.toLowerCase().includes(text.trim().toLowerCase()));
  return (
    <>
      <SearchInput label="Search prizes" value={text} onValueChange={setText} found={`${found.length} found`} />
      <List>
        {found.map((prize) => <ListRow key={prize.name} art={prize.icon} title={prize.name} />)}
      </List>
    </>
  );
}
