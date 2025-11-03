export function successResponse<T>(data: T, message = 'success') {
  return {
    success: true,
    message,
    data
  };
}
