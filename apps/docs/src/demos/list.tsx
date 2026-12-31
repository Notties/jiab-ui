"use client";
import { Avatar, List, ListRow, Tag } from "@jiab-ui/react";
import { CampfireColorIcon, PopcornColorIcon, SpeakerColorIcon, SuitcaseColorIcon, TvColorIcon } from "@jiab-ui/react/icons";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <List>
      <ListRow art={<TvColorIcon />} title="Mali" text="Big TV" end={<Avatar color="#86c7ed"><Art name="elephant" /></Avatar>} />
      <ListRow art={<SuitcaseColorIcon />} title="You" text="Trip for two" yours end={<Avatar color="#f9bd85"><Art name="otter" /></Avatar>} />
      <ListRow art={<SpeakerColorIcon />} title="น้ำฝน" text="Speaker" end={<Avatar color="#bdb1ee"><Art name="duck" /></Avatar>} />
    </List>
  );
}

export function ToPress() {
  return (
    <List>
      <ListRow size="lg" art={<PopcornColorIcon />} title="Popcorn theatre" text="Everybody sits in a row and the stage opens." onClick={() => {}} />
      <ListRow size="lg" art={<CampfireColorIcon />} title="Campfire" text="A small circle, wishes and warm light." onClick={() => {}} />
    </List>
  );
}

export function WithTags() {
  return (
    <List>
      <ListRow art={<TvColorIcon />} title="Big TV" text="One left" end={<Tag variant="rare">Rare</Tag>} />
      <ListRow art={<SpeakerColorIcon />} title="Speaker" text="Six left" end={<Tag>×6</Tag>} />
    </List>
  );
}
