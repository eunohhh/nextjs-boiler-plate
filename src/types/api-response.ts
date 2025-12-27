import { z } from "zod";

/**
 * 통일된 에러 응답 스키마
 *
 * 모든 API 에러 응답은 이 형식을 따라야 합니다.
 *
 * @example
 * ```json
 * {
 *   "success": false,
 *   "error": {
 *     "code": "VALIDATION_ERROR",
 *     "message": "Invalid request body",
 *     "timestamp": "2024-12-24T10:00:00.000Z",
 *     "path": "/api/create"
 *   }
 * }
 * ```
 */
export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
    timestamp: z.string(),
    path: z.string().optional(),
  }),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

/**
 * 성공 응답의 기본 형식
 *
 * 각 API별로 data 타입을 확장하여 사용
 */
export const ApiSuccessResponseSchema = z.object({
  success: z.literal(true),
  data: z.unknown().optional(),
  message: z.string().optional(),
});

export type ApiSuccessResponse<T = unknown> = {
  success: true;
  data?: T;
  message?: string;
};

/**
 * 통합 API 응답 타입
 */
export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;
