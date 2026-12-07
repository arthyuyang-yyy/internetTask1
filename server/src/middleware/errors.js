class HttpError extends Error {
  constructor(status, message, code = "REQUEST_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function notFound(req, res) {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: `找不到接口：${req.method} ${req.originalUrl}` },
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ error: { code: "INVALID_JSON", message: "请求内容不是有效的 JSON。" } });
  }
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "请求内容过大。" } });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
  }

  if (error?.code === "P2002") {
    return res.status(409).json({ error: { code: "DUPLICATE", message: "该数据已经存在。" } });
  }

  if (error?.code === "P2003" || error?.code === "P2014") {
    return res.status(409).json({
      error: { code: "RELATED_DATA", message: "这条数据仍有关联记录，不能删除。" },
    });
  }

  console.error("未处理的服务器错误：", error);
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "服务器暂时遇到问题，请稍后重试。" },
  });
}

module.exports = { HttpError, notFound, errorHandler };
