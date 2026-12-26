/**
 * Consistent success envelope: { success, statusCode, message, data, meta? }
 */
class ApiResponse {
  constructor(statusCode, data, message = "Success", meta = undefined) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    if (meta) this.meta = meta;
  }

  send(res) {
    return res.status(this.statusCode).json(this);
  }
}

module.exports = ApiResponse;
