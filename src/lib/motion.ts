const query = typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : undefined;

/** Khách chọn giảm chuyển động trong máy. Đọc sống, gọi được ở mỗi khung hình: đổi cài đặt giữa chừng thì cảnh theo ngay. */
export const calm = () => !!query?.matches;

/**
 * Đồng hồ của những thứ cứ lay mãi (sương, đom đóm, lửa nến, hơi trà): khách giảm chuyển động thì đứng yên ở nhịp đầu.
 * Khẩu hình, nét mặt và tay chỉ bài không dùng đồng hồ này vì chúng nói cho khách biết điều gì đang diễn ra.
 */
export const ambientTime = (clock: { elapsedTime: number }) => (calm() ? 0 : clock.elapsedTime);
