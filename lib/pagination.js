/**
 * Pagination helper for MongoDB aggregation pipelines
 * Returns data in the same format expected by the frontend pagination UI
 *
 * @param {mongoose.Model} Model
 * @param {Array} basePipeline
 * @param {Object} options
 * @param {number} options.page
 * @param {number} options.limit
 * @param {Object} options.sort
 * @param {Object} options.projectStage
 * @returns {Promise<Object>}
 */
export async function paginateAggregation(
  Model,
  basePipeline = [],
  options = {}
) {
  const { page = 1, limit = 25, sort = null, projectStage = null } = options;

  const DEFAULT_LIMIT = 25;
  const MAX_LIMIT = 100;

  // Validate and normalize inputs
  const normalizedLimit = Math.min(
    Math.max(parseInt(limit, 10) || DEFAULT_LIMIT, 1),
    MAX_LIMIT
  );
  const normalizedPage = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (normalizedPage - 1) * normalizedLimit;

  const pipeline = [...basePipeline];

  if (sort && Object.keys(sort).length > 0) {
    pipeline.push({ $sort: sort });
  }

  const paginatedPipeline = [
    ...pipeline,
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: normalizedLimit },
          ...(projectStage ? [projectStage] : []),
        ],
        totalCount: [{ $count: 'count' }],
      },
    },
    {
      $project: {
        data: 1,
        totalItems: {
          $ifNull: [{ $arrayElemAt: ['$totalCount.count', 0] }, 0],
        },
      },
    },
  ];

  // Execute aggregation
  const [aggregatedResult] = await Model.aggregate(paginatedPipeline);

  const data = aggregatedResult?.data ?? [];
  const totalItems = aggregatedResult?.totalItems ?? 0;
  const totalPages =
    totalItems === 0 ? 1 : Math.ceil(totalItems / normalizedLimit);

  // Return in the EXACT same format the UI expects
  return {
    data,
    pagination: {
      page: normalizedPage,
      limit: normalizedLimit,
      totalItems,
      totalPages,
      hasNextPage: normalizedPage < totalPages,
      hasPrevPage: normalizedPage > 1,
    },
  };
}
