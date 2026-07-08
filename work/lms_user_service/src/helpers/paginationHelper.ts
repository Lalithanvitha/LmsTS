const pagination = async (
  model: any,
  page: number | string,
  limit: number | string,
) => {
  const currentPage = parseInt(page as string) || 1;
  const perPage = parseInt(limit as string) || 15;
  const offset = (currentPage - 1) * perPage;
  const result = await model.limit(perPage).offset(offset);
  const total = await model.resultSize();
  return {
    data: result,
    message: "Results fetched successfully",
    error: false,
    per_page: perPage,
    page_number: currentPage,
    total_records: total,
  };
};

const paginationMongodb = async (
  data: any[],
  page: number | string,
  limit: number | string,
) => {
  const currentPage = parseInt(page as string) || 1;
  const perPage = parseInt(limit as string) || 15;

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = startIndex + perPage;

  const paginatedData = data.slice(startIndex, endIndex);

  return {
    data: paginatedData,
    message: "Results fetched successfully",
    error: false,
    per_page: perPage,
    page_number: currentPage,
    total_records: data.length,
    total_pages: Math.ceil(data.length / perPage),
  };
};
export { pagination, paginationMongodb };
