"use client";

import dynamic from "next/dynamic";

/**
 * Browser code for the heavy CMS sections, split per section.
 *
 * In Next 14 a `dynamic()` call inside a Server Component does not split client code: every
 * client component a page could reach ships with that page. Importing them through this client
 * module instead means a CMS page only downloads the sections it actually renders (e.g. /about
 * no longer loads the map, the package builder or framer-motion). They are still rendered on the
 * server, so the HTML and the look are unchanged.
 */
export const TravelAnimationBand = dynamic(() => import("@/components/ui/TravelAnimationBand"));
export const DestinationMap = dynamic(() => import("@/components/sections/DestinationMap"));
export const HowItWorks = dynamic(() => import("@/components/sections/HowItWorks"));
export const PackageBuilder = dynamic(() => import("@/components/sections/PackageBuilder"));
export const CatalogueBrowser = dynamic(() => import("./CatalogueBrowser"));
export const TiltCard = dynamic(() => import("@/components/motion/TiltCard"));
