/**
 * Ánh sáng của căn phòng, tính theo chỗ trong khung 640×360 nhìn từ ghế khách. Tranh trong nhà vẽ sáng đều; hàm này nhân lên tranh để
 * góc phòng chìm vào tối, cửa sổ chỉ sáng quanh vầng trăng, và chỉ quanh nến với gương mặt Nguyệt là ấm. Dùng chung cho cảnh trong nhà
 * (RoomShade) và cú máy bước vào (DoorRoom), nên hai cảnh khớp nhau lúc đổi. Trả về màu tuyến tính để nhân.
 */
export const ROOM_LIGHT = /* glsl */ `
float blob(vec2 p, vec2 at, vec2 r) {
  vec2 d = (p - at) / r;
  return exp(-dot(d, d));
}
// ánh nến loang theo bậc phẳng như các quầng nến vẽ tay trên tường; ra xa thì mềm, để không hằn vòng lên trời đêm
float pool(vec2 p, vec2 at, float r) {
  float x = distance(p, at) / r;
  float v = 1.0 / (1.0 + x * x * sqrt(x));
  return mix(v, floor(v * 14.0 + 0.5) / 14.0, smoothstep(0.2, 0.45, v));
}
vec3 moonLight(vec2 p) {
  return vec3(0.13, 0.17, 0.36) + vec3(0.3, 0.38, 0.55) * blob(p, vec2(273.0, 66.0), vec2(62.0, 58.0));
}
vec3 roomLight(vec2 frame, float candle) {
  vec2 p = floor(frame) + 0.5;
  float edge = smoothstep(0.2, 1.05, length((p - vec2(330.0, 185.0)) / vec2(290.0, 190.0)));
  vec3 base = mix(vec3(0.2, 0.19, 0.31), vec3(0.028, 0.032, 0.085), edge);
  base = mix(base, moonLight(p), 1.0 - smoothstep(108.0, 116.0, distance(p, vec2(320.0, 93.0))));
  vec3 warm = vec3(1.0, 0.62, 0.35) * (pool(p, vec2(454.0, 204.0), 80.0) + 0.6 * pool(p, vec2(199.0, 207.0), 46.0));
  // nến hắt lên mặt và ngực áo nàng, lệch về phía hai chân nến
  vec3 keeper = vec3(0.82, 0.6, 0.42) * blob(p, vec2(328.0, 146.0), vec2(34.0, 44.0)) + vec3(0.34, 0.23, 0.16) * blob(p, vec2(338.0, 205.0), vec2(62.0, 42.0));
  return min(base + (warm + keeper) * candle, vec3(1.08));
}`;
