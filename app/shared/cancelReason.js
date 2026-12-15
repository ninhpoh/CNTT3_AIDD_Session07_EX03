export const MIN_CANCEL_REASON_LENGTH = 5;
export const MAX_CANCEL_REASON_LENGTH = 200;

/**
 * Validates a booking cancellation reason against the business rules:
 * non-empty after trimming, 5 to 200 real characters.
 */
export function validateCancelReason(reason) {
  const trimmed = typeof reason === 'string' ? reason.trim() : '';
  if (trimmed.length === 0) {
    return {valid: false, error: 'Vui lòng nhập lý do hủy lịch hợp lệ.'};
  }
  if (trimmed.length < MIN_CANCEL_REASON_LENGTH) {
    return {valid: false, error: 'Lý do hủy phải có ít nhất 5 ký tự.'};
  }
  if (trimmed.length > MAX_CANCEL_REASON_LENGTH) {
    return {valid: false, error: 'Lý do hủy không được vượt quá 200 ký tự.'};
  }
  return {valid: true, reason: trimmed, error: ''};
}
