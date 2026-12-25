import type { ColoringPage } from "../types/coloring";
import { PAGES_3D } from "./pages3D";
import { PAGES_FRUIT_TRACING } from "./pagesFruitTracing";
import { PAGES_PART_A } from "./pagesPartA";
import { PAGES_PART_B } from "./pagesPartB";
import { PAGES_TRACING } from "./pagesTracing";
import { PAGES_VEHICLE_TRACING } from "./pagesVehicleTracing";
import { PAGES_BUILDINGS } from "./pagesBuildings";
import { PAGES_CARTOONS } from "./pagesCartoons";
import { PAGES_DINOSAURS } from "./pagesDinosaurs";
import { PAGES_ISLAMIC } from "./pagesIslamic";
import { PAGES_OBJECTS } from "./pagesObjects";
import { PAGES_OCEAN } from "./pagesOcean";
import { PAGES_PROFESSIONS } from "./pagesProfessions";
import { PAGES_SCENERY } from "./pagesScenery";
import { PAGES_VEGETABLES } from "./pagesVegetables";

export const BUILTIN_COLORING_PAGES: ColoringPage[] = [
  ...PAGES_3D,
  ...PAGES_TRACING,
  ...PAGES_FRUIT_TRACING,
  ...PAGES_VEHICLE_TRACING,
  ...PAGES_VEGETABLES,
  ...PAGES_SCENERY,
  ...PAGES_BUILDINGS,
  ...PAGES_CARTOONS,
  ...PAGES_OCEAN,
  ...PAGES_PROFESSIONS,
  ...PAGES_OBJECTS,
  ...PAGES_ISLAMIC,
  ...PAGES_DINOSAURS,
  ...PAGES_PART_A,
  ...PAGES_PART_B,
];
