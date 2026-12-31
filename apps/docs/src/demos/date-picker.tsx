"use client";
import { DatePicker, formatDate } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [day, setDay] = useState<string | null>(null);
  return (
    <DatePicker
      label="When is the party?"
      min="today"
      value={day}
      onValueChange={setDay}
      hint="Past days are off."
      success={day && formatDate(day, "en-US", { dateStyle: "full" })}
    />
  );
}

export function InPopup() {
  return (
    <>
      <DatePicker popup label="Day of the party" min="today" />
      <DatePicker popup labelInside label="Send the invitations on" min="today" />
    </>
  );
}

export function InThai() {
  return <DatePicker label="วันจัดงาน" locale="th-TH" weekStartsOn={0} labels={{ previous: "เดือนก่อน", next: "เดือนถัดไป", today: "วันนี้" }} />;
}
