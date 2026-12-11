const CAR_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=600&q=80",
];

export function getCarType(makeName: string): string {
  const name = makeName.toUpperCase();

  if (
    name.includes("TESLA") ||
    name.includes("ELECTRIC") ||
    name.includes("EV") ||
    name.includes("LUCID") ||
    name.includes("BYD") ||
    name.includes("POLESTAR") ||
    name.includes("ZEEKR") ||
    name.includes("FISKER") ||
    name.includes("RIVIAN")
  ) {
    return "Electric / EV";
  }
  if (
    name.includes("FERRARI") ||
    name.includes("LAMBORGHINI") ||
    name.includes("PORSCHE") ||
    name.includes("MCLAREN") ||
    name.includes("BUGATTI") ||
    name.includes("ASTON MARTIN") ||
    name.includes("KOENIGSEGG") ||
    name.includes("PAGANI") ||
    name.includes("LOTUS") ||
    name.includes("ALFA ROMEO")
  ) {
    return "Supercar / Sport";
  }
  if (
    name.includes("MERCEDES") ||
    name.includes("BMW") ||
    name.includes("AUDI") ||
    name.includes("LEXUS") ||
    name.includes("ROLLS-ROYCE") ||
    name.includes("BENTLEY") ||
    name.includes("JAGUAR") ||
    name.includes("CADILLAC") ||
    name.includes("GENESIS") ||
    name.includes("INFINITI") ||
    name.includes("ACURA") ||
    name.includes("VOLVO")
  ) {
    return "Luxury";
  }
  if (
    name.includes("FORD") ||
    name.includes("CHEVROLET") ||
    name.includes("DODGE") ||
    name.includes("SHELBY") ||
    name.includes("CHRYSLER") ||
    name.includes("BUICK") ||
    name.includes("PONTIAC") ||
    name.includes("MUSTANG")
  ) {
    return "Muscle / American";
  }
  if (
    name.includes("1955") ||
    name.includes("VINTAGE") ||
    name.includes("CLASSIC") ||
    name.includes("HERITAGE") ||
    name.includes("DELOREAN") ||
    name.includes("DATSUN") ||
    name.includes("AUSTIN") ||
    name.includes("MG")
  ) {
    return "Classic / Heritage";
  }
  if (
    name.includes("TOYOTA") ||
    name.includes("HONDA") ||
    name.includes("NISSAN") ||
    name.includes("MAZDA") ||
    name.includes("SUBARU") ||
    name.includes("MITSUBISHI") ||
    name.includes("SUZUKI") ||
    name.includes("HYUNDAI") ||
    name.includes("KIA")
  ) {
    return "Asian Auto";
  }
  return "Standard Sedan";
}

export function getCarImage(makeName: string, makeId: number): string {
  const carType = getCarType(makeName);
  if (carType === "Electric / EV") {
    return "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80";
  }
  if (carType === "Supercar / Sport") {
    return "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80";
  }
  if (carType === "Luxury") {
    return "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80";
  }
  if (carType === "Muscle / American") {
    return "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=80";
  }
  return CAR_IMAGES[makeId % CAR_IMAGES.length];
}
