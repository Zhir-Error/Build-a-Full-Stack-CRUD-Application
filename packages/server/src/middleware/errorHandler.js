import { ZodError } from "zod";

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "The requested API route does not exist."
    }
  });
}

export function errorHandler(error, req, res, next) {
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

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 0;

  if (statusCode >= 400 && statusCode < 500) {
    return res.status(statusCode).json({
      error: {
        code: error.code || "REQUEST_ERROR",
        message: error.message
      }
    });
  }

  if (error.code === "23514" || error.code === "22007" || error.code === "22008") {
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
