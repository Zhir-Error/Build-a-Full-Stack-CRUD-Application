import { ZodError } from "zod";

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "The requested API route does not exist."
    }
  });
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check the submitted information.",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    });
  }

  if (error.type === "entity.too.large" || error.status === 413) {
    return res.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "The request body exceeds the allowed size."
      }
    });
  }

  if (error.type === "entity.parse.failed" || error.status === 400) {
    return res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "The request body must contain valid JSON."
      }
    });
  }

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 0;

  if (statusCode >= 400 && statusCode < 500) {
    return res.status(statusCode).json({
      error: {
        code: error.code || "REQUEST_ERROR",
        message: error.message
      }
    });
  }

  if (["23514", "23502", "22007", "22008"].includes(error.code)) {
    return res.status(400).json({
      error: {
        code: "INVALID_DATA",
        message: "One or more task fields contain invalid values."
      }
    });
  }

  console.error("Unhandled API error:", error.message);

  return res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred."
    }
  });
}
