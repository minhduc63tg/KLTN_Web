import { ApiError } from '@/lib/api/api-error';
export function receiptFileName(code: string): string {
  return `${code.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 100) || 'ContractHub'}-signed.pdf`;
}
export function readReceiptId(hash: string): string | null {
  const id = new URLSearchParams(hash.replace(/^#/, '')).get('delivery');
  return id &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)
    ? id
    : null;
}
export function receiptErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return 'OTP sai, hết hạn, đã dùng hoặc phiên nhận bản cuối đã hết hạn. Hãy yêu cầu OTP mới qua email người ký.';
    if (error.code === 'FINAL_ARTIFACT_ANCHOR_NOT_FOUND')
      return 'PDF cuối đã sẵn sàng nhưng chưa có ghi nhận blockchain đã xác nhận. Bạn vẫn có thể tải PDF; hãy thử xác minh lại sau.';
    if (error.code === 'FINAL_DOCUMENT_HASH_MISMATCH')
      return 'File trong kho không khớp hash PDF cuối. Hệ thống đã chặn tải xuống; hãy báo người tạo kiểm tra, không coi file là hợp lệ.';
    if (error.status === 429)
      return 'Bạn vừa yêu cầu mã hoặc đã vượt giới hạn. Chờ trước khi thử lại; tối đa 5 OTP cho email trong một giờ.';
    if (error.code === 'GUEST_DOCUMENT_EMAIL_UNAVAILABLE')
      return 'Chưa thể gửi OTP qua email. Hãy thử lại sau; không cần ký lại tài liệu.';
    if (error.code === 'BLOCKCHAIN_VERIFICATION_UNAVAILABLE')
      return 'Chưa thể đọc blockchain lúc này. Điều đó không có nghĩa PDF bị sửa; bạn vẫn có thể tải bản cuối.';
    if (error.code === 'GUEST_DOCUMENT_NOT_FOUND')
      return 'Không tìm thấy bản cuối thuộc quyền quản lý của bạn.';
    if (
      error.code === 'FINAL_ARTIFACT_FILE_TYPE_UNSUPPORTED' ||
      error.status === 415
    )
      return 'File bạn chọn không phải PDF, PNG hoặc JPEG hợp lệ nên không thể đối chiếu.';
    if (error.status === 413)
      return 'File bạn chọn quá lớn để đối chiếu. Hãy chọn file nhỏ hơn.';
    if (error.code === 'GUEST_DOCUMENT_DOWNLOAD_UNAVAILABLE')
      return 'Chưa thể tải bản cuối từ kho lưu trữ lúc này. Hãy thử lại sau; tài liệu không bị thay đổi.';
    if (error.status === 0) return error.message;
  }
  return 'Chưa thể thực hiện thao tác. Vui lòng thử lại sau.';
}

/** Errors for the contract owner queueing a guest pickup email (not for the guest's OTP flow). */
export function ownerDeliveryErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại rồi thử gửi lại.';
    if (error.code === 'FINAL_DOCUMENT_NOT_READY')
      return 'PDF ký cuối chưa sẵn sàng. Hãy chờ hệ thống tạo xong (hoặc tạo lại nếu bị lỗi) rồi thử gửi.';
    if (error.code === 'GUEST_DOCUMENT_STATE_CHANGED')
      return 'Trạng thái tài liệu vừa thay đổi. Hãy tải lại trang rồi thử lại.';
    if (error.status === 429)
      return 'Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.';
    if (error.status === 0) return error.message;
  }
  return 'Chưa thể xếp hàng gửi email. Vui lòng thử lại sau.';
}
