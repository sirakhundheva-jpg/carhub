import { useState } from "react";
import { Link } from "react-router";
import { useItems } from "../hooks/useItems";
import type { Make } from "../types/vehicle";

function ItemsPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useItems();
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredMakes: Make[] = (data ?? []).filter((make: Make) =>
    make.MakeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Vehicle Manufacturers</h1>
          <p className="text-base-content/70 mt-1">
            Browse car brands and explore available vehicle models
          </p>
        </div>

        <input
          type="text"
          placeholder="Search car brand..."
          className="input input-bordered w-full md:w-72"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isPending && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index: number) => (
            <div key={index} className="card bg-base-200 shadow-md p-6">
              <div className="skeleton h-6 w-3/4 mb-3"></div>
              <div className="skeleton h-4 w-1/2 mb-6"></div>
              <div className="skeleton h-10 w-full"></div>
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
          <button onClick={() => refetch()} className="btn btn-sm btn-outline">
            Retry
          </button>
        </div>
      )}

      {!isPending && !isError && (
        <>
          <div className="mb-4 text-sm text-base-content/70 flex items-center gap-2">
            <span>Showing {filteredMakes.length} manufacturers</span>
            {isFetching && (
              <span className="loading loading-spinner loading-xs"></span>
            )}
          </div>

          {filteredMakes.length === 0 ? (
            <div className="text-center py-12 bg-base-200 rounded-box">
              <p className="text-lg font-medium">No manufacturers found</p>
              <p className="text-sm text-base-content/60 mt-1">
                Try searching with another keyword
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredMakes.map((make: Make) => (
                <div
                  key={`${make.MakeId}-${make.VehicleTypeId}`}
                  className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="card-body">
                    <div className="flex justify-between items-start gap-2">
                      <h2 className="card-title text-lg">{make.MakeName}</h2>
                      <span className="badge badge-ghost badge-sm">
                        ID: {make.MakeId}
                      </span>
                    </div>

                    <p className="text-sm text-base-content/70 mt-1">
                      Type: {make.VehicleTypeName}
                    </p>

                    <div className="card-actions justify-end mt-4">
                      <Link
                        to={`/makes/${make.MakeId}`}
                        className="btn btn-primary btn-sm w-full"
                      >
                        View Details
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
  );
}

export default ItemsPage;