export const CARRIERS = [
  'GHTK',
  'Viettel Post',
  'SPX Express',
  'Shipper nội bộ',
];

export const STORE_PRODUCTS = [
  {
    id: 'SP-001',
    name: 'Áo sơ mi linen trắng',
    category: 'Thời trang',
    price: 240000,
    stock: 35,
    unit: 'Cái',
  },
  {
    id: 'SP-002',
    name: 'Tai nghe Bluetooth M10',
    category: 'Phụ kiện điện tử',
    price: 650000,
    stock: 18,
    unit: 'Chiếc',
  },
  {
    id: 'SP-003',
    name: 'Bình giữ nhiệt 750ml',
    category: 'Gia dụng',
    price: 320000,
    stock: 42,
    unit: 'Bình',
  },
  {
    id: 'SP-004',
    name: 'Bàn phím cơ Keychron K2',
    category: 'Thiết bị văn phòng',
    price: 1850000,
    stock: 12,
    unit: 'Chiếc',
  },
  {
    id: 'SP-005',
    name: 'Túi xách da công sở',
    category: 'Phụ kiện thời trang',
    price: 920000,
    stock: 15,
    unit: 'Chiếc',
  },
  {
    id: 'SP-006',
    name: 'Giày chạy bộ size 42',
    category: 'Giày dép',
    price: 780000,
    stock: 20,
    unit: 'Đôi',
  },
  {
    id: 'SP-007',
    name: 'Áo khoác gió chống nước',
    category: 'Thời trang',
    price: 350000,
    stock: 28,
    unit: 'Cái',
  },
  {
    id: 'SP-008',
    name: 'Balo laptop chống sốc 15.6 inch',
    category: 'Phụ kiện văn phòng',
    price: 540000,
    stock: 24,
    unit: 'Chiếc',
  },
  {
    id: 'SP-009',
    name: 'Chuột không dây Logitech M331',
    category: 'Thiết bị văn phòng',
    price: 390000,
    stock: 30,
    unit: 'Con',
  },
  {
    id: 'SP-010',
    name: 'Sạc dự phòng 20000mAh',
    category: 'Phụ kiện điện tử',
    price: 490000,
    stock: 22,
    unit: 'Cục',
  },
];

export const ORDER_STATUS = {
  CREATED: 'Đã đặt đơn',
  PAYING: 'Đang xử lý thanh toán',
  PAID: 'Đã thanh toán',
  PAY_FAILED: 'Lỗi thanh toán',
  READY: 'Sẵn sàng điều phối',
  ASSIGNED: 'Đã phân công vận chuyển',
  DELIVERING: 'Đang giao',
  DELIVERED: 'Giao hàng thành công',
  FAILED: 'Giao không thành công',
  RETURNED: 'Đã trả về shop',
  ISSUE: 'Chờ xử lý sự cố',
};

export function formatMoney(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

export function nowTimeString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function getStatusBadgeClass(status) {
  if (
    status === ORDER_STATUS.DELIVERED ||
    status === 'Đã đối soát' ||
    status === 'Đã hoàn tiền' ||
    status === 'Đã giải quyết' ||
    status === 'Đã nhận lại hàng'
  ) {
    return 'badge badge-success';
  }
  if (
    status === ORDER_STATUS.FAILED ||
    status === ORDER_STATUS.PAY_FAILED ||
    status === ORDER_STATUS.ISSUE ||
    status === 'Chênh lệch' ||
    status === 'Từ chối'
  ) {
    return 'badge badge-danger';
  }
  if (
    status === ORDER_STATUS.DELIVERING ||
    status === ORDER_STATUS.ASSIGNED ||
    status === ORDER_STATUS.PAID ||
    status === 'Đang thu hồi' ||
    status === 'Đang xử lý'
  ) {
    return 'badge badge-info';
  }
  if (
    status === ORDER_STATUS.READY ||
    status === ORDER_STATUS.PAYING ||
    status === 'Chờ duyệt' ||
    status === 'Chờ hoàn tiền' ||
    status === 'Chưa đối soát'
  ) {
    return 'badge badge-warning';
  }
  return 'badge';
}

export function getInitialData() {
  return {
    products: STORE_PRODUCTS.map((p) => ({ ...p })),

    customers: [
      {
        maKhachHang: 'KH-001',
        hoTen: 'Nguyễn Minh Anh',
        soDienThoai: '0912345678',
        diaChi: 'Số 14 Ngõ 82 Chùa Láng, Đống Đa, Hà Nội',
      },
      {
        maKhachHang: 'KH-002',
        hoTen: 'Trần Quốc Bảo',
        soDienThoai: '0987654321',
        diaChi: '215 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      },
      {
        maKhachHang: 'KH-003',
        hoTen: 'Lê Thu Hà',
        soDienThoai: '0905112233',
        diaChi: '45 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
      },
      {
        maKhachHang: 'KH-004',
        hoTen: 'Phạm Hoàng Nam',
        soDienThoai: '0933445566',
        diaChi: '88 Cầu Giấy, Cầu Giấy, Hà Nội',
      },
      {
        maKhachHang: 'KH-005',
        hoTen: 'Vũ Thị Mai',
        soDienThoai: '0977889900',
        diaChi: '12 Trần Duy Hưng, Cầu Giấy, Hà Nội',
      },
      {
        maKhachHang: 'KH-006',
        hoTen: 'Đỗ Văn Kiên',
        soDienThoai: '0966123123',
        diaChi: '102 Giải Phóng, Hai Bà Trưng, Hà Nội',
      },
    ],

    orders: [
      {
        id: 'DH-2601',
        maKhachHang: 'KH-001',
        channel: 'Zalo',
        customerName: 'Nguyễn Minh Anh',
        phone: '0912345678',
        address: 'Số 14 Ngõ 82 Chùa Láng, Đống Đa, Hà Nội',
        items: 'Áo sơ mi linen trắng (x2)',
        amount: 480000,
        paymentMethod: 'COD',
        paymentStatus: 'Chưa thanh toán',
        status: ORDER_STATUS.CREATED,
        carrier: '',
        trackingCode: '',
        createdAt: '09:10 26/12/2026',
        history: [
          { time: '09:10 26/12/2026', text: 'Ghi nhận đơn hàng mới từ kênh Zalo' },
        ],
      },
      {
        id: 'DH-2602',
        maKhachHang: 'KH-002',
        channel: 'Facebook',
        customerName: 'Trần Quốc Bảo',
        phone: '0987654321',
        address: '215 Nguyễn Trãi, Thanh Xuân, Hà Nội',
        items: 'Tai nghe Bluetooth M10 (x1)',
        amount: 650000,
        paymentMethod: 'VNPay',
        paymentStatus: 'Đã thanh toán',
        status: ORDER_STATUS.READY,
        carrier: '',
        trackingCode: '',
        createdAt: '08:40 26/12/2026',
        history: [
          { time: '08:50 26/12/2026', text: 'Nhân viên xác nhận đơn - Sẵn sàng điều phối' },
          { time: '08:42 26/12/2026', text: 'Thanh toán VNPay thành công (650.000 đ)' },
          { time: '08:40 26/12/2026', text: 'Ghi nhận đơn hàng mới từ Facebook' },
        ],
      },
      {
        id: 'DH-2603',
        maKhachHang: 'KH-003',
        channel: 'Shopee',
        customerName: 'Lê Thu Hà',
        phone: '0905112233',
        address: '45 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        items: 'Bình giữ nhiệt 750ml (x1)',
        amount: 320000,
        paymentMethod: 'COD',
        paymentStatus: 'Chưa thanh toán',
        status: ORDER_STATUS.ASSIGNED,
        carrier: 'GHTK',
        trackingCode: 'GHTK-882910',
        createdAt: '08:05 26/12/2026',
        history: [
          { time: '08:30 26/12/2026', text: 'Đã phân công cho GHTK (Mã vận đơn: GHTK-882910)' },
          { time: '08:15 26/12/2026', text: 'Nhân viên xác nhận đơn COD' },
          { time: '08:05 26/12/2026', text: 'Ghi nhận đơn hàng mới từ Shopee' },
        ],
      },
      {
        id: 'DH-2604',
        maKhachHang: 'KH-004',
        channel: 'Zalo',
        customerName: 'Phạm Hoàng Nam',
        phone: '0933445566',
        address: '88 Cầu Giấy, Cầu Giấy, Hà Nội',
        items: 'Bàn phím cơ Keychron K2 (x1)',
        amount: 1850000,
        paymentMethod: 'Chuyển khoản',
        paymentStatus: 'Đã thanh toán',
        status: ORDER_STATUS.DELIVERING,
        carrier: 'Viettel Post',
        trackingCode: 'VTP-550129',
        createdAt: '14:20 25/12/2026',
        history: [
          { time: '07:45 26/12/2026', text: 'Bưu tá đang giao hàng tại khu vực Cầu Giấy' },
          { time: '20:10 25/12/2026', text: 'Đơn hàng đã đến bưu cục Cầu Giấy' },
          { time: '16:00 25/12/2026', text: 'Kho xác nhận bàn giao cho Viettel Post' },
          { time: '14:20 25/12/2026', text: 'Ghi nhận đơn hàng và thanh toán chuyển khoản' },
        ],
      },
      {
        id: 'DH-2605',
        maKhachHang: 'KH-005',
        channel: 'Facebook',
        customerName: 'Vũ Thị Mai',
        phone: '0977889900',
        address: '12 Trần Duy Hưng, Cầu Giấy, Hà Nội',
        items: 'Túi xách da công sở (x1)',
        amount: 920000,
        paymentMethod: 'COD',
        paymentStatus: 'Đã thanh toán',
        status: ORDER_STATUS.DELIVERED,
        carrier: 'SPX Express',
        trackingCode: 'SPX-334912',
        createdAt: '10:00 24/12/2026',
        history: [
          { time: '15:30 25/12/2026', text: 'Giao hàng thành công - Đã thu COD 920.000 đ' },
          { time: '08:20 25/12/2026', text: 'Shipper đang giao hàng' },
          { time: '13:00 24/12/2026', text: 'Kho bàn giao cho SPX Express' },
        ],
      },
      {
        id: 'DH-2606',
        maKhachHang: 'KH-006',
        channel: 'Shopee',
        customerName: 'Đỗ Văn Kiên',
        phone: '0966123123',
        address: '102 Giải Phóng, Hai Bà Trưng, Hà Nội',
        items: 'Giày chạy bộ size 42 (x1)',
        amount: 780000,
        paymentMethod: 'Momo',
        paymentStatus: 'Đã thanh toán',
        status: ORDER_STATUS.FAILED,
        carrier: 'GHTK',
        trackingCode: 'GHTK-771204',
        createdAt: '09:30 24/12/2026',
        history: [
          { time: '17:00 25/12/2026', text: 'Giao không thành công: Khách không nghe máy 3 lần' },
          { time: '09:00 25/12/2026', text: 'Shipper GHTK đang giao hàng' },
          { time: '11:30 24/12/2026', text: 'Kho bàn giao cho GHTK' },
        ],
      },
    ],

    returns: [
      {
        id: 'TH-01',
        orderId: 'DH-2606',
        customerName: 'Đỗ Văn Kiên',
        phone: '0966123123',
        reason: 'Giao không thành công 3 lần - cần thu hồi về shop',
        evidenceUrl: 'Hệ thống 3PL báo hoàn tự động',
        returnTrackingCode: '',
        carrier: 'GHTK',
        status: 'Chờ duyệt',
        createdAt: '17:15 25/12/2026',
      },
    ],

    payments: [
      {
        id: 'TT-101',
        orderId: 'DH-2602',
        method: 'VNPay',
        expectedAmount: 650000,
        receivedAmount: 650000,
        partner: 'Cổng VNPay',
        reconcileStatus: 'Đã đối soát',
        updatedAt: '08:45 26/12/2026',
      },
      {
        id: 'TT-102',
        orderId: 'DH-2604',
        method: 'Chuyển khoản',
        expectedAmount: 1850000,
        receivedAmount: 1850000,
        partner: 'Vietcombank',
        reconcileStatus: 'Chưa đối soát',
        updatedAt: '14:25 25/12/2026',
      },
      {
        id: 'TT-103',
        orderId: 'DH-2605',
        method: 'COD',
        expectedAmount: 920000,
        receivedAmount: 900000,
        partner: 'SPX Express',
        reconcileStatus: 'Chênh lệch',
        note: 'Thiếu 20.000 đ so với giá trị đơn',
        updatedAt: '18:00 25/12/2026',
      },
      {
        id: 'TT-104',
        orderId: 'DH-2606',
        method: 'Momo',
        expectedAmount: 780000,
        receivedAmount: 780000,
        partner: 'Ví Momo',
        reconcileStatus: 'Đã đối soát',
        updatedAt: '09:35 24/12/2026',
      },
    ],

    refunds: [
      {
        id: 'HT-01',
        orderId: 'DH-2606',
        source: 'ORD02 (Đơn hoàn)',
        customerName: 'Đỗ Văn Kiên',
        paidAmount: 780000,
        refundAmount: 780000,
        method: 'Ví Momo',
        status: 'Chờ hoàn tiền',
        createdAt: '17:20 25/12/2026',
      },
    ],

    complaints: [
      {
        id: 'KN-01',
        orderId: 'DH-2605',
        customerName: 'Vũ Thị Mai',
        phone: '0977889900',
        description: 'Quai túi bị xước nhẹ khi mở hộp, yêu cầu hỗ trợ kiểm tra.',
        evidence: 'video_mo_hop_2605.mp4',
        status: 'Đang xử lý',
        resolution: '',
        createdAt: '19:10 25/12/2026',
      },
    ],
  };
}
