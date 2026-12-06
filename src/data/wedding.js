import originalCopy from './original-copy.json';

// Start here when updating the invitation. Asset paths live in asset-manifest.json.
export const wedding = {
  groom: 'Phạm Quốc Huy',
  groomShort: 'Quốc Huy',
  bride: 'Đinh Thị Ánh',
  brideShort: 'Đinh Ánh',
  date: '2026-12-20',
  time: '17:00',
  timezoneOffset: '+07:00',
  lunarDate: '12-11-2026',
  venue: 'Nhà hàng Thúy Nga Plaza',
  address: '463 Đội Cấn, Ngọc Hà, Hà Nội',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nh%C3%A0%20h%C3%A0ng%20Th%C3%BAy%20Nga%20Plaza%2C%20463%20%C4%90%E1%BB%99i%20C%E1%BA%A5n%2C%20Ng%E1%BB%8Dc%20H%C3%A0%2C%20H%C3%A0%20N%E1%BB%99i',
  // The bride's family celebration takes place the afternoon before the wedding.
  brideLocation: {
    date: '2026-12-19',
    time: '16:00',
    venue: 'Tại tư gia',
    address: 'Khu Văn Phú 4, thôn Sai Nga, xã Cẩm Khê, tỉnh Phú Thọ',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Khu Văn Phú 4, thôn Sai Nga, xã Cẩm Khê, tỉnh Phú Thọ'),
  },
  // Deploy apps-script/Code.gs, then paste its /exec URL here. See RSVP-SETUP.md.
  rsvpScriptUrl: 'https://script.google.com/macros/s/AKfycbwsCdBGVOiGlVqeUKuQSJsH1SWOITmB2bFqCaQHi9pxjDpqi5fmwga34iW8WmtHxad5/exec',
  // Optional external-form fallback. Leave empty to keep the designed form.
  rsvpUrl: '',
  music: 'weddingBackgroundMusic',
  waxSeal: 'huyAnhWaxSeal',
  photos: {
    'photo-one': 'weddingPhoto1',
    'photo-two': 'weddingPhoto3',
    'photo-three': 'weddingPhoto2',
  },
  dresscodeBody: originalCopy.dresscodeBody,
};

const weekdays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
function formatDate(date) {
  const [year, month, day] = date.split('-');
  return {
    weekday: weekdays[new Date(`${date}T12:00:00Z`).getUTCDay()],
    dashed: `${day}-${month}-${year}`,
    dotted: `${day}.${month}.${year}`,
  };
}
export const dateText = formatDate(wedding.date);
export const brideDateText = wedding.brideLocation?.date ? formatDate(wedding.brideLocation.date) : null;

export const copy = {
  coverNames: `${wedding.groomShort} & ${wedding.brideShort}`,
  coverIntro: `MỘT LÁ THƯ NHỎ TỪ HUY & ÁNH`,
  coverDate: `${dateText.weekday} - ${dateText.dashed}`,
  invitationIntro: 'MỜI BẠN CHỨNG KIẾN NGÀY CHUNG ĐÔI CỦA',
  invitationNames: `${wedding.groomShort} & \n${wedding.brideShort}`,
  mobileInvitationNames: `${wedding.groomShort}\n&\n${wedding.brideShort}`,
  invitationDate: `${dateText.weekday.toLocaleUpperCase('vi-VN')} · ${dateText.dashed}`,
  eventEyebrow: 'TRÂN TRỌNG KÍNH MỜI',
  eventHeading: 'Ngày cưới của chúng mình',
  ceremonyDescriptionTitle: 'HÔN LỄ CỦA CHÚNG MÌNH',
  ceremonyDescription: `Hôn lễ sẽ được tổ chức tại ${wedding.venue}. Hẹn gặp bạn lúc ${wedding.time}, ${dateText.weekday}, ngày ${dateText.dashed} tại ${wedding.address}.`,
  storyTitle: 'Love Story',
  dresscodeTitle: 'DRESSCODE',
  dresscodeBody: wedding.dresscodeBody,
  countdownNote: 'THIỆP CƯỚI SẼ SỚM ĐƯỢC GỬI ĐẾN BẠN\nHẸN BẠN TRONG NGÀY VUI CỦA CHÚNG MÌNH NHÉ',
  rsvpHeading: `Hẹn gặp bạn ngày ${dateText.dotted}`,
  rsvpIntroduction: 'Bạn xác nhận tham dự giúp chúng mình nhé, để chúng mình có thể chuẩn bị và đón tiếp bạn thật chu đáo! 🤍',
  previewNotice: 'BẢN XEM TRƯỚC · PHẢN HỒI CHƯA ĐƯỢC GỬI HOẶC LƯU',
};

export function safeHttps(value) {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
}

export function photoForNode(node) {
  if (node.photoAsset) return node.photoAsset;
  if (!node.photo) return node.asset;
  const photo = Object.keys(wedding.photos).find((name) => node.id?.startsWith(`${name}-`));
  return photo ? wedding.photos[photo] : node.asset;
}
