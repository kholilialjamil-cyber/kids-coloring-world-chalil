import type { ColoringPage } from "../types/coloring";

const VEHICLE_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  // Sheet 1
  { id: "car", title: "Tracing Mobil (Car)", difficulty: "mudah" },
  { id: "truck", title: "Tracing Truk (Truck)", difficulty: "mudah" },
  { id: "bus", title: "Tracing Bus", difficulty: "mudah" },
  { id: "motorcycle", title: "Tracing Sepeda Motor (Motorcycle)", difficulty: "sedang" },
  { id: "bicycle", title: "Tracing Sepeda (Bicycle)", difficulty: "sedang" },
  { id: "firetruck", title: "Tracing Truk Pemadam (Fire Truck)", difficulty: "sedang" },
  { id: "ambulance", title: "Tracing Ambulans (Ambulance)", difficulty: "mudah" },
  { id: "policecar", title: "Tracing Mobil Polisi (Police Car)", difficulty: "sedang" },
  { id: "airplane", title: "Tracing Pesawat (Airplane)", difficulty: "sedang" },
  { id: "ship", title: "Tracing Kapal Laut (Ship)", difficulty: "sedang" },
  // Sheet 2 (unique vehicles)
  { id: "submarine", title: "Tracing Kapal Selam (Submarine)", difficulty: "sedang" },
  { id: "helicopter", title: "Tracing Helikopter (Helicopter)", difficulty: "sedang" },
  { id: "train", title: "Tracing Kereta Api (Train)", difficulty: "sedang" },
  { id: "tractor", title: "Tracing Traktor (Tractor)", difficulty: "sedang" },
  { id: "rocket", title: "Tracing Roket (Rocket)", difficulty: "mudah" },
  // Sheet 3 (unique vehicles)
  { id: "dumptruck", title: "Tracing Truk Jungkit (Dump Truck)", difficulty: "sedang" },
  { id: "mixertruck", title: "Tracing Truk Molen (Mixer Truck)", difficulty: "sulit" },
  { id: "bulldozer", title: "Tracing Buldoser (Bulldozer)", difficulty: "sulit" },
  { id: "excavator", title: "Tracing Ekskavator (Excavator)", difficulty: "sulit" },
  { id: "boat", title: "Tracing Perahu (Boat)", difficulty: "mudah" },
  { id: "sailboat", title: "Tracing Perahu Layar (Sailboat)", difficulty: "mudah" },
];

export const PAGES_VEHICLE_TRACING: ColoringPage[] = VEHICLE_LIST.map((v) => ({
  id: `vehicle-${v.id}`,
  title: v.title,
  category: "kendaraan",
  difficulty: v.difficulty,
  viewBox: "0 0 600 880",
  regions: [],
  isTracing: true,
  series: "tracing-kendaraan",
  imageUrl: `/assets/vehicles/vehicle_${v.id}.png`,
  canvasWidth: 600,
  canvasHeight: 880,
}));
