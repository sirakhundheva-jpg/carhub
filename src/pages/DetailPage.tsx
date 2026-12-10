import { useState } from "react";
import { Link, useParams } from "react-router";
import { useItem } from "../hooks/useItem";
import type { Model, VehicleType } from "../types/vehicle";

function getBrandBannerImage(name: string, id: number): string {
  const upper = name.toUpperCase();
  if (upper.includes("TESLA") || upper.includes("LUCID") || upper.includes("BYD") || upper.includes("POLESTAR")) {
    return "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80";
  }
  if (upper.includes("FERRARI") || upper.includes("LAMBORGHINI") || upper.includes("MCLAREN") || upper.includes("BUGATTI")) {
    return "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80";
  }
  if (upper.includes("PORSCHE") || upper.includes("ASTON MARTIN") || upper.includes("MASERATI")) {
    return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
  }
  const banners = [
    "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
  ];
  return banners[id % banners.length];
}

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
            <div className="skeleton h-64 w-full rounded-2xl"></div>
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
            {/* Brand Hero Card with Cover Image */}
            <div className="card bg-base-100 border border-base-300 shadow-md overflow-hidden">
              <figure className="relative h-48 md:h-56 w-full bg-base-300">
                <img
                  src={getBrandBannerImage(data.name, data.id)}
                  alt={data.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent"></div>
              </figure>

              <div className="card-body p-6 md:p-8 -mt-14 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="flex items-end gap-4">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-primary text-primary-content font-black text-2xl md:text-3xl flex items-center justify-center shadow-lg border-4 border-base-100 shrink-0">
                      {data.name.slice(0, 2)}
                    </div>
                    <div className="pb-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="badge badge-primary font-mono shadow-xs">
                          Make ID: {data.id}
                        </span>
                        <span className="badge badge-neutral badge-sm">
                          Official NHTSA Record
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-base-content">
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

                {/* Vehicle Types & Categories */}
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
                    <span className="badge badge-primary badge-soft badge-md py-3 px-3 font-medium">
                      🏷️ Global Automotive Manufacturer
                    </span>
                  </div>
                </div>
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