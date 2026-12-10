import { useState } from "react";
import { Link } from "react-router";
import { useItems } from "../hooks/useItems";
import type { Make } from "../types/vehicle";

const ALPHABETS: string[] = [
  "ALL",
  "A",
  "B",
  "C",
  "D",
  "F",
  "G",
  "H",
  "J",
  "K",
  "L",
  "M",
  "N",
  "P",
  "R",
  "S",
  "T",
  "V",
];

function ItemsPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useItems();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedLetter, setSelectedLetter] = useState<string>("ALL");

  const filteredMakes: Make[] = (data ?? []).filter((make: Make) => {
    const matchesSearch = make.MakeName.toLowerCase().includes(
      searchTerm.toLowerCase()
    );
    const matchesLetter =
      selectedLetter === "ALL" ||
      make.MakeName.toUpperCase().startsWith(selectedLetter);
    return matchesSearch && matchesLetter;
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
                Discover global passenger car brands, inspect official NHTSA
                manufacturer records, and browse available vehicle models.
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

          {/* Quick Alphabet Filter */}
          <div className="mt-6 flex flex-wrap gap-1.5">
            {ALPHABETS.map((letter: string) => (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`btn btn-xs sm:btn-sm ${
                  selectedLetter === letter
                    ? "btn-primary"
                    : "btn-ghost bg-base-100 border border-base-300"
                }`}
              >
                {letter}
              </button>
            ))}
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
                className="card bg-base-100 border border-base-300 shadow-sm p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="skeleton w-12 h-12 rounded-xl shrink-0"></div>
                  <div className="w-full space-y-2">
                    <div className="skeleton h-5 w-3/4"></div>
                    <div className="skeleton h-3 w-1/2"></div>
                  </div>
                </div>
                <div className="skeleton h-9 w-full mt-2"></div>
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

              {(searchTerm || selectedLetter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedLetter("ALL");
                  }}
                  className="btn btn-ghost btn-xs text-primary"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {filteredMakes.length === 0 ? (
              <div className="text-center py-16 bg-base-100 border border-base-300 rounded-2xl shadow-sm">
                <div className="text-4xl mb-3">🚘</div>
                <p className="text-lg font-bold">No manufacturers found</p>
                <p className="text-sm text-base-content/60 mt-1">
                  Try clearing your search or selecting another starting letter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredMakes.map((make: Make) => (
                  <div
                    key={`${make.MakeId}-${make.VehicleTypeId}`}
                    className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden group"
                  >
                    {/* Top Accent Bar */}
                    <div className="h-1.5 w-full bg-linear-to-r from-primary to-secondary"></div>

                    <div className="card-body p-5">
                      <div className="flex items-start gap-3.5">
                        {/* Brand Monogram Badge */}
                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary font-extrabold text-lg flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-content transition-colors">
                          {make.MakeName.slice(0, 2)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="badge badge-ghost badge-xs font-mono mb-1">
                            #{make.MakeId}
                          </span>
                          <h2
                            className="font-bold text-base leading-snug line-clamp-2"
                            title={make.MakeName}
                          >
                            {make.MakeName}
                          </h2>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-base-200 flex items-center justify-between text-xs text-base-content/70">
                        <span>Category</span>
                        <span className="badge badge-outline badge-sm">
                          {make.VehicleTypeName}
                        </span>
                      </div>

                      <div className="card-actions mt-4">
                        <Link
                          to={`/makes/${make.MakeId}`}
                          className="btn btn-primary btn-sm w-full group-hover:brightness-110"
                        >
                          Explore Models →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ItemsPage;