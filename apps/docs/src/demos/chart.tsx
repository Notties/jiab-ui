"use client";
import { BarChart, LineChart, PieChart } from "@jiab-ui/react";

export function Bars() {
  return (
    <BarChart
      title="Gifts wrapped this week"
      labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      series={[{ name: "Gifts", values: [4, 7, 5, 9, 14, 18, 11] }]}
    />
  );
}

export function SideBySide() {
  return (
    <BarChart
      title="Who feeds the fish?"
      text="Times in each season"
      labels={["Spring", "Summer", "Fall", "Winter"]}
      series={[
        { name: "Mali", values: [32, 45, 28, 20] },
        { name: "Ton", values: [24, 38, 41, 33] },
      ]}
    />
  );
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function Lines() {
  return (
    <LineChart
      title="Visitors on the island"
      text="By the thousand, last year"
      labels={months}
      series={[
        { name: "Beach", values: [32, 36, 44, 58, 40, 28, 25, 24, 20, 27, 38, 52] },
        { name: "Forest", values: [14, 15, 19, 22, 26, 31, 34, 33, 28, 22, 18, 16] },
        { name: "Night market", values: [6, 8, 9, 14, 12, 10, null, null, 11, 13, 17, 24] },
      ]}
      format={(n) => `${n}k`}
    />
  );
}

export function OneLine() {
  return <LineChart title="Coins saved" labels={months} series={[{ name: "Coins", values: [120, 180, 160, 260, 310, 290, 420, 480, 460, 610, 740, 820] }]} />;
}

export function Pie() {
  return (
    <PieChart
      title="What should we eat?"
      totalLabel="votes"
      parts={[
        { name: "Mango sticky rice", value: 18 },
        { name: "Papaya salad", value: 12 },
        { name: "Boat noodles", value: 9 },
        { name: "Coconut ice cream", value: 6 },
      ]}
    />
  );
}

export function InThai() {
  return (
    <BarChart
      title="เงินที่ใช้ไปกับของขวัญ"
      text="ครึ่งปีแรก"
      labels={["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย."]}
      series={[{ name: "บาท", values: [1200, 2400, 800, 3100, 1500, 950] }]}
      tableLabel="ดูเป็นตาราง"
    />
  );
}
