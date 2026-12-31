"use client";
import dynamic from "next/dynamic";
import { Loading } from "./loading";

/** The map needs a real screen, so the server sends only the waiting picture. */
export const PartyScreen = dynamic(() => import("./party").then((m) => m.Party), { ssr: false, loading: () => <Loading /> });
