export interface SupabaseError {
  message: string;
  details?: string;
  hint?: string;
  code?: string;
}

export function handleSupabaseError(error: any): SupabaseError {
  // Handle different types of Supabase errors
  if (error?.code) {
    switch (error.code) {
      case "23505": // Unique violation
        return {
          message: "This item already exists",
          details: error.details,
          code: error.code,
        };
      case "23503": // Foreign key violation
        return {
          message: "Related data not found",
          details: error.details,
          code: error.code,
        };
      case "23514": // Check violation
        return {
          message: "Data validation failed",
          details: error.details,
          code: error.code,
        };
      case "42P01": // Undefined table
        return {
          message: "Database table not found",
          details: error.details,
          code: error.code,
        };
      case "42501": // Insufficient privilege
        return {
          message: "Access denied",
          details: error.details,
          code: error.code,
        };
      case "PGRST301": // JWT expired
        return {
          message: "Session expired, please login again",
          details: error.details,
          code: error.code,
        };
      case "PGRST302": // JWT invalid
        return {
          message: "Invalid session, please login again",
          details: error.details,
          code: error.code,
        };
      default:
        return {
          message: error.message || "An unexpected error occurred",
          details: error.details,
          code: error.code,
        };
    }
  }

  // Handle network or other errors
  if (error?.message) {
    if (error.message.includes("fetch")) {
      return {
        message: "Network error - please check your connection",
        details: error.message,
        code: "NETWORK_ERROR",
      };
    }
    if (error.message.includes("timeout")) {
      return {
        message: "Request timed out - please try again",
        details: error.message,
        code: "TIMEOUT_ERROR",
      };
    }
    return {
      message: error.message,
      details: error.details,
      code: "UNKNOWN_ERROR",
    };
  }

  // Fallback for unknown errors
  return {
    message: "An unexpected error occurred",
    details: "Please try again or contact support",
    code: "UNKNOWN_ERROR",
  };
}

export function getErrorMessage(error: any): string {
  const supabaseError = handleSupabaseError(error);
  return supabaseError.message;
}

export function getErrorDetails(error: any): string {
  const supabaseError = handleSupabaseError(error);
  return supabaseError.details || "";
}
