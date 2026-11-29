const messages: Record<string, string> = {
  BLOCKCHAIN_LOCAL_INSTANCE_UNAVAILABLE:
    'Chưa đọc được mã nhận diện lần chạy Hardhat. Hệ thống tạm dừng gửi để tránh dùng nhầm nonce.',
  BLOCKCHAIN_LOCAL_INSTANCE_CHANGED:
    'Hardhat đã đổi lần chạy trong lúc chuẩn bị/gửi. Giao dịch cũ không được phát lại trên node mới; tải lại hồ sơ để tạo yêu cầu mới.',
  ANCHOR_REORG_DETECTED:
    'Bằng chứng đã thay đổi hoặc mất độ sâu xác nhận. Hệ thống đang kiểm tra lại; chưa nên coi bản ghi đã ổn định.',
  ANCHOR_TRANSACTION_MISSING:
    'RPC chưa tìm thấy giao dịch. Hệ thống đang kiểm tra nhiều lần, chưa kết luận giao dịch thất bại.',
  ANCHOR_TRANSACTION_REPLACED:
    'Đã tìm thấy giao dịch khác dùng cùng nonce. Hệ thống đang kiểm tra nội dung trước khi chấp nhận.',
  ANCHOR_NONCE_CONSUMED_UNKNOWN:
    'Nonce đã được sử dụng nhưng chưa tìm được giao dịch thay thế trong phạm vi tra cứu. Cần kiểm tra ví và explorer, không gửi mới tùy ý.',
  ANCHOR_MANUAL_REVIEW_REQUIRED:
    'Cần người vận hành kiểm tra: đã hết lượt gửi lại hoặc bản ghi cũ không có giao dịch đã ký để phục hồi an toàn.',
  ANCHOR_BROADCAST_UNCERTAIN:
    'Chưa nhận được phản hồi gửi giao dịch. Hash đã được lưu; hệ thống sẽ kiểm tra trước khi gửi lại.',
  ANCHOR_REBROADCAST:
    'Đã gửi lại cùng giao dịch: không thay đổi hash, nonce hoặc phí gas.',
  ANCHOR_REBROADCAST_UNCERTAIN:
    'Chưa nhận được phản hồi gửi lại. Hệ thống tiếp tục theo dõi cùng hash.',
  ANCHOR_PENDING_TOO_LONG:
    'Giao dịch chờ lâu hoặc chưa đủ xác nhận. Kiểm tra tình trạng mạng, phí và các nonce trước đó.',
  ANCHOR_BATCH_BUSY:
    'Worker đang xử lý hoặc vừa kiểm tra bản ghi này. Hãy đợi ít nhất 10 giây rồi thử lại.',
  ANCHOR_CHECK_NOT_ALLOWED:
    'Bản ghi chưa thể kiểm tra thủ công, đã thất bại hoặc thuộc mạng khác. Hãy tải lại trạng thái.',
  ANCHOR_REBROADCAST_NOT_ALLOWED:
    'Chưa đủ điều kiện gửi lại an toàn hoặc đã hết lượt gửi lại. Hãy tải lại và kiểm tra bản ghi.',
  BLOCKCHAIN_WALLET_BUSY:
    'Một tiến trình khác đang chuẩn bị giao dịch cho cùng ví. Hãy thử lại sau.',
  BLOCKCHAIN_WALLET_HISTORY_CHANGED:
    'RPC không còn phản ánh lịch sử ví đã xác nhận. Kiểm tra sai mạng hoặc Hardhat node bị reset trước khi tiếp tục.',
  ANCHOR_PREPARATION_FAILED:
    'Chưa thể lưu giao dịch an toàn trước khi gửi. Kiểm tra kết nối database, RPC và số dư ví.',
};
export function getAnchorOperationsMessage(
  code: string | null | undefined,
): string {
  return code && messages[code]
    ? messages[code]
    : 'Có lỗi cần kiểm tra. Đối chiếu mã lỗi, trạng thái mạng và giao dịch trước khi thực hiện lại.';
}
