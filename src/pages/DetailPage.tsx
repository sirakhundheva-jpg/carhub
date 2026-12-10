import { useState } from "react";
import { Link, useParams } from "react-router";
import { useItem } from "../hooks/useItem";
import type { Model, VehicleType } from "../types/vehicle";

function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const makeId = Number(id);
  const { data, isPending, isError, error, refetch, isFetching } =
    useItem(makeId);
  const [modelSearch, setModelSearch] = useState<string>("");

  const filteredModels: Model[] = (data?.models ?? []).filter((model: Model) =>
    model.Model_Name.toLowerCase().includes(modelSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-base-200/50">
      <div className="container mx-auto px-4 py-8">
        {/* Top Navigation Bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="btn btn-ghost btn-sm bg-base-100 border border-base-300 shadow-xs"
          >
            ← Back to Manufacturers
          </Link>
          {isFetching && !isPending && (
            <span className="loading loading-spinner loading-sm text-primary"></span>
          )}
        </div>

        {isPending && (
          <div className="space-y-6">
            <div className="skeleton h-44 w-full rounded-2xl"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, index: number) => (
                <div key={index} className="skeleton h-24 w-full rounded-xl"></div>
              ))}
            </div>
          </div>
        )}

        {isError && (
          <div role="alert" className="alert alert-error shadow-lg my-6">
            <span>
              Failed to load manufacturer details:{" "}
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

        {!isPending && !isError && data && (
          <div className="space-y-8">
            {/* Brand Hero Card */}
            <div className="card bg-base-100 border border-base-300 shadow-md overflow-hidden">
              <div className="h-2 w-full bg-linear-to-r from-primary via-secondary to-accent"></div>
              <div className="card-body p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary text-primary-content font-black text-2xl md:text-3xl flex items-center justify-center shadow-md shrink-0">
                      {data.name.slice(0, 2)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="badge badge-primary font-mono">
                          Make ID: {data.id}
                        </span>
                        <span className="badge badge-ghost">
                          Official NHTSA Record
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold">
                        {data.name}
                      </h1>
                    </div>
                  </div>

                  {/* Stats Box */}
                  <div className="stats bg-base-200 border border-base-300 shadow-xs">
                    <div className="stat py-3 px-6">
                      <div className="stat-title text-xs font-semibold uppercase">
                        Available Models
                      </div>
                      <div className="stat-value text-primary text-3xl">
                        {data.models.length}
                      </div>
                      <div className="stat-desc">Registered models</div>
                    </div>
                  </div>
                </div>

                {/* Vehicle Types Tags */}
                {data.vehicleTypes.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-base-200">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/60 mb-3">
                      Registered Vehicle Categories
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {data.vehicleTypes.map((type: VehicleType) => (
                        <span
                          key={type.VehicleTypeId}
                          className="badge badge-outline badge-md py-3 px-3 font-medium"
                        >
                          🚗 {type.VehicleTypeName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Models Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-2xl font-bold">
                    Model Lineup ({filteredModels.length})
                  </h2>
                  <p className="text-sm text-base-content/60">
                    All vehicle models manufactured under {data.name}
                  </p>
                </div>

                {data.models.length > 0 && (
                  <input
                    type="text"
                    placeholder="Filter model name..."
                    className="input input-bordered input-sm sm:input-md w-full sm:w-64 bg-base-100"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                  />
                )}
              </div>

              {filteredModels.length === 0 ? (
                <div className="text-center py-12 bg-base-100 border border-base-300 rounded-2xl">
                  <p className="font-semibold text-base-content/70">
                    No matching vehicle models found.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredModels.map((model: Model, index: number) => (
                    <div
                      key={model.Model_ID}
                      className="card bg-base-100 border border-base-300 shadow-xs hover:shadow-md hover:border-primary/50 transition-all"
                    >
                      <div className="card-body p-4">
                        <div className="flex items-center justify-between text-xs text-base-content/50 mb-1">
                          <span className="font-mono font-semibold">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="badge badge-ghost badge-xs font-mono">
                            ID: {model.Model_ID}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-base-content">
                          {model.Model_Name}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DetailPage;