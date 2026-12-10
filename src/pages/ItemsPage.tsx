import { useState } from "react";
import { Link } from "react-router";
import { useItems } from "../hooks/useItems";
import type { Make } from "../types/vehicle";

const POPULAR_BRANDS: string[] = [
  "ALL",
  "TOYOTA",
  "HONDA",
  "BMW",
  "MERCEDES-BENZ",
  "TESLA",
  "FORD",
  "NISSAN",
  "MAZDA",
  "AUDI",
  "PORSCHE",
  "FERRARI",
  "LAMBORGHINI",
];

const CAR_TYPES: string[] = [
  "ALL",
  "Electric / EV",
  "Supercar / Sport",
  "Luxury",
  "Muscle / American",
  "Asian Auto",
  "Classic / Heritage",
  "Standard Sedan",
];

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

function getCarType(make: Make): string {
  const name = make.MakeName.toUpperCase();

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

function getCarImage(make: Make): string {
  const carType = getCarType(make);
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
  return CAR_IMAGES[make.MakeId % CAR_IMAGES.length];
}

function ItemsPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useItems();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const filteredMakes: Make[] = (data ?? []).filter((make: Make) => {
    const matchesSearch = make.MakeName.toLowerCase().includes(
      searchTerm.toLowerCase()
    );
    const matchesBrand =
      selectedBrand === "ALL" ||
      make.MakeName.toUpperCase() === selectedBrand;
    const matchesType =
      selectedType === "ALL" || getCarType(make) === selectedType;

    return matchesSearch && matchesBrand && matchesType;
  });

  return (
    <div className="min-h-screen bg-base-200/50">
      {/* Hero Banner */}
      <div className="bg-linear-to-r from-primary/10 via-base-100 to-secondary/10 border-b border-base-300">
        <div className="container mx-auto px-4 py-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              <div className="badge badge-primary badge-outline font-semibold mb-3">
                NHTSA Vehicle Directory
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                Explore Car Manufacturers
              </h1>
              <p className="text-base-content/70 mt-2 max-w-xl">
                Discover global car brands, filter by vehicle type, and inspect
                official NHTSA manufacturer models.
              </p>
            </div>

            {/* Search Box */}
            <div className="w-full lg:w-96">
              <label className="input input-bordered flex items-center gap-2 shadow-sm bg-base-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="w-4 h-4 opacity-60"
                >
                  <path
                    fillRule="evenodd"
                    d="M9.965 11.026a5 5 0 1 1 1.06-1.06l2.755 2.754a.75.75 0 1 1-1.06 1.06l-2.755-2.754ZM10.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"
                    clipRule="evenodd"
                  />
                </svg>
                <input
                  type="text"
                  className="grow"
                  placeholder="Search brand (e.g. Toyota, BMW, Tesla)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="btn btn-ghost btn-xs btn-circle"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </label>
            </div>
          </div>

          {/* Filter 1: Popular Car Brands */}
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60 mb-2">
              Filter by Brand:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_BRANDS.map((brand: string) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setSelectedBrand(brand)}
                  className={`btn btn-xs sm:btn-sm rounded-full ${
                    selectedBrand === brand
                      ? "btn-primary shadow-xs"
                      : "btn-ghost bg-base-100 border border-base-300 hover:border-primary/50"
                  }`}
                >
                  {brand === "ALL" ? "All Brands" : brand}
                </button>
              ))}
            </div>
          </div>

          {/* Filter 2: Car Types */}
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60 mb-2">
              Filter by Car Type:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CAR_TYPES.map((type: string) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`btn btn-xs sm:btn-sm rounded-full ${
                    selectedType === type
                      ? "btn-secondary shadow-xs"
                      : "btn-ghost bg-base-100 border border-base-300 hover:border-secondary/50"
                  }`}
                >
                  {type === "ALL" ? "All Types" : type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {isPending && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index: number) => (
              <div
                key={index}
                className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden"
              >
                <div className="skeleton h-40 w-full rounded-none"></div>
                <div className="p-5 space-y-3">
                  <div className="skeleton h-5 w-3/4"></div>
                  <div className="skeleton h-4 w-1/2"></div>
                  <div className="skeleton h-9 w-full mt-2"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div role="alert" className="alert alert-error shadow-lg my-6">
            <span>
              Failed to load vehicle brands:{" "}
              {error instanceof Error ? error.message : "Unknown error"}
            </span>
            <button
              onClick={() => refetch()}
              className="btn btn-sm btn-outline"
            >
              Retry
            </button>
          </div>
        )}

        {!isPending && !isError && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-base-content/70">
                <span>
                  Showing{" "}
                  <strong className="text-base-content">
                    {filteredMakes.length}
                  </strong>{" "}
                  of {data?.length ?? 0} manufacturers
                </span>
                {isFetching && (
                  <span className="loading loading-spinner loading-xs text-primary"></span>
                )}
              </div>

              {(searchTerm ||
                selectedBrand !== "ALL" ||
                selectedType !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedBrand("ALL");
                    setSelectedType("ALL");
                  }}
                  className="btn btn-ghost btn-xs text-primary"
                >
                  Reset All Filters
                </button>
              )}
            </div>

            {filteredMakes.length === 0 ? (
              <div className="text-center py-16 bg-base-100 border border-base-300 rounded-2xl shadow-sm">
                <div className="text-4xl mb-3">🚘</div>
                <p className="text-lg font-bold">No manufacturers found</p>
                <p className="text-sm text-base-content/60 mt-1">
                  Try resetting your brand or car type filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredMakes.map((make: Make) => {
                  const carType = getCarType(make);
                  return (
                    <div
                      key={`${make.MakeId}-${make.VehicleTypeId}`}
                      className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden group"
                    >
                      {/* Car Image Header */}
                      <figure className="relative h-40 w-full bg-base-300 overflow-hidden">
                        <img
                          src={getCarImage(make)}
                          alt={make.MakeName}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent"></div>
                        <span className="badge badge-neutral badge-sm font-mono absolute top-3 right-3 shadow-xs">
                          #{make.MakeId}
                        </span>
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-primary text-primary-content font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                            {make.MakeName.slice(0, 2)}
                          </div>
                          <h2
                            className="font-bold text-base text-white leading-tight line-clamp-1 drop-shadow-xs"
                            title={make.MakeName}
                          >
                            {make.MakeName}
                          </h2>
                        </div>
                      </figure>

                      <div className="card-body p-4">
                        {/* Car Type Badge (Replaced Passenger Car) */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-base-content/60">
                            Car Type
                          </span>
                          <span className="badge badge-secondary badge-soft badge-sm font-medium">
                            {carType}
                          </span>
                        </div>

                        <div className="card-actions mt-4 pt-3 border-t border-base-200">
                          <Link
                            to={`/makes/${make.MakeId}`}
                            className="btn btn-primary btn-sm w-full group-hover:brightness-110"
                          >
                            Explore Models →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ItemsPage;