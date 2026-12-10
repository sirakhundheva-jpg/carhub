import { Link, useParams } from "react-router";
import { useItem } from "../hooks/useItem";
import type { Model, VehicleType } from "../types/vehicle";

function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const makeId = Number(id);
  const { data, isPending, isError, error, refetch, isFetching } =
    useItem(makeId);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/" className="btn btn-ghost btn-sm">
          ← Back to Manufacturers
        </Link>
        {isFetching && !isPending && (
          <span className="loading loading-spinner loading-sm text-primary"></span>
        )}
      </div>

      {isPending && (
        <div className="space-y-6">
          <div className="skeleton h-12 w-1/3"></div>
          <div className="skeleton h-24 w-full"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, index: number) => (
              <div key={index} className="skeleton h-20 w-full"></div>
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
          <button onClick={() => refetch()} className="btn btn-sm btn-outline">
            Retry
          </button>
        </div>
      )}

      {!isPending && !isError && data && (
        <div className="space-y-8">
          <div className="card bg-base-100 border border-base-300 shadow-sm">
            <div className="card-body">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="badge badge-primary mb-2">
                    Make ID: {data.id}
                  </span>
                  <h1 className="text-3xl font-bold">{data.name}</h1>
                </div>
                <div className="stats shadow bg-base-200">
                  <div className="stat py-2 px-4">
                    <div className="stat-title text-xs">Total Models</div>
                    <div className="stat-value text-2xl">
                      {data.models.length}
                    </div>
                  </div>
                </div>
              </div>

              {data.vehicleTypes.length > 0 && (
                <div className="mt-4">
                  <h2 className="text-sm font-semibold text-base-content/70 mb-2">
                    Vehicle Types
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {data.vehicleTypes.map((type: VehicleType) => (
                      <span
                        key={type.VehicleTypeId}
                        className="badge badge-outline"
                      >
                        {type.VehicleTypeName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">
              Available Models ({data.models.length})
            </h2>

            {data.models.length === 0 ? (
              <div className="text-center py-8 bg-base-200 rounded-box">
                <p>No model data available for this manufacturer.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data.models.map((model: Model) => (
                  <div
                    key={model.Model_ID}
                    className="card bg-base-100 border border-base-300 shadow-sm"
                  >
                    <div className="card-body p-4">
                      <h3 className="font-bold text-base">
                        {model.Model_Name}
                      </h3>
                      <p className="text-xs text-base-content/60">
                        Model ID: {model.Model_ID}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DetailPage;