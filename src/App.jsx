import React, { useState } from 'react';
import { getInitialData, ORDER_STATUS, nowTimeString } from './data/initialData';
import OrdersPage from './pages/OrdersPage';
import DispatchPage from './pages/DispatchPage';
import TrackingPage from './pages/TrackingPage';
import ReturnsPage from './pages/ReturnsPage';
import PaymentsPage from './pages/PaymentsPage';
import RefundsPage from './pages/RefundsPage';
import ComplaintsPage from './pages/ComplaintsPage';

const NAV_ITEMS = [
  { id: 'orders', label: 'Đơn giao hàng', code: 'ORD01' },
  { id: 'dispatch', label: 'Điều phối & Bàn giao', code: 'DSP01' },
  { id: 'tracking', label: 'Theo dõi giao hàng', code: 'TRK01' },
  { id: 'returns', label: 'Xử lý trả hàng', code: 'ORD02' },
  { id: 'payments', label: 'Thanh toán & Đối soát', code: 'PAY01' },
  { id: 'refunds', label: 'Hoàn tiền', code: 'PAY02' },
  { id: 'complaints', label: 'Khiếu nại', code: 'CMP01' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('orders');
  const [data, setData] = useState(() => getInitialData());
  const [flash, setFlash] = useState('');

  function showFlash(msg) {
    setFlash(msg);
  }

  // ORD01: Create or save customer profile
  function handleCreateCustomer(customerForm) {
    const profile = {
      maKhachHang: customerForm.maKhachHang.trim(),
      hoTen: customerForm.hoTen.trim(),
      soDienThoai: customerForm.soDienThoai.trim(),
      diaChi: customerForm.diaChi.trim(),
    };
    setData((prev) => {
      const exists = prev.customers.some(
        (c) => c.maKhachHang === profile.maKhachHang
      );
      const customers = exists
        ? prev.customers.map((c) =>
            c.maKhachHang === profile.maKhachHang ? profile : c
          )
        : [profile, ...prev.customers];
      return { ...prev, customers };
    });
    showFlash(`Đã tạo hồ sơ khách hàng ${profile.maKhachHang} - ${profile.hoTen}.`);
    return profile;
  }

  // ORD01: Create order
  function handleCreateOrder(form) {
    const nextNum = 2601 + data.orders.length;
    const orderItems = Array.isArray(form.orderItems) ? form.orderItems : [];
    const itemsSummary =
      form.items?.trim() ||
      orderItems.map((it) => `${it.name} (x${it.quantity})`).join(', ');
    const totalAmount =
      typeof form.amount === 'number' && form.amount > 0
        ? form.amount
        : orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

    const newOrder = {
      id: `DH-${nextNum}`,
      maKhachHang: form.maKhachHang || '',
      channel: form.channel || 'Zalo',
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      items: itemsSummary,
      orderItems,
      amount: totalAmount,
      paymentMethod: form.paymentMethod || 'COD',
      paymentStatus: 'Chưa thanh toán',
      status: ORDER_STATUS.CREATED,
      carrier: '',
      trackingCode: '',
      createdAt: nowTimeString(),
      history: [
        {
          time: nowTimeString(),
          text: `Ghi nhận đơn hàng mới${form.maKhachHang ? ` (KH: ${form.maKhachHang})` : ''} từ kênh ${form.channel || 'Zalo'}`,
        },
      ],
    };

    setData((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      products: prev.products.map((prod) => {
        const picked = orderItems.find((it) => it.productId === prod.id);
        if (!picked) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - picked.quantity),
        };
      }),
    }));
    showFlash(`Đã tạo đơn hàng ${newOrder.id}.`);
    return newOrder;
  }

  // ORD01: Confirm order -> Ready for dispatch
  function handleConfirmOrder(orderId) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: ORDER_STATUS.READY,
              history: [
                { time: nowTimeString(), text: 'Nhân viên xác nhận đơn - Sẵn sàng điều phối' },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đơn ${orderId} đã chuyển sang "Sẵn sàng điều phối" (xem tại mục DSP01).`);
  }

  // ORD01 + PAY01: Online payment simulation
  function handleProcessOnlinePayment(orderId, isSuccess) {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order) return;

    setData((prev) => {
      const updatedOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        if (isSuccess) {
          return {
            ...o,
            paymentStatus: 'Đã thanh toán',
            status: ORDER_STATUS.PAID,
            history: [
              { time: nowTimeString(), text: `Thanh toán ${o.paymentMethod} thành công` },
              ...o.history,
            ],
          };
        }
        return {
          ...o,
          status: ORDER_STATUS.PAY_FAILED,
          history: [
            { time: nowTimeString(), text: `Giao dịch ${o.paymentMethod} thất bại / Timeout` },
            ...o.history,
          ],
        };
      });

      const updatedPayments = isSuccess
        ? [
            {
              id: `TT-${101 + prev.payments.length}`,
              orderId: order.id,
              method: order.paymentMethod,
              expectedAmount: order.amount,
              receivedAmount: order.amount,
              partner: `Cổng ${order.paymentMethod}`,
              reconcileStatus: 'Chưa đối soát',
              updatedAt: nowTimeString(),
            },
            ...prev.payments,
          ]
        : prev.payments;

      return { ...prev, orders: updatedOrders, payments: updatedPayments };
    });

    showFlash(
      isSuccess
        ? `Đơn ${orderId} đã thanh toán thành công và ghi nhận vào PAY01.`
        : `Đơn ${orderId} gặp lỗi thanh toán (Ngoại lệ 3.1).`
    );
  }

  // ORD01: Mark delivery success / failed
  function handleMarkDeliveryResult(orderId, isSuccess, failReason = 'ĐVVC báo giao không thành công') {
    const order = data.orders.find((o) => o.id === orderId);
    if (!order) return;

    setData((prev) => {
      const updatedOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        if (isSuccess) {
          return {
            ...o,
            status: ORDER_STATUS.DELIVERED,
            paymentStatus: 'Đã thanh toán',
            history: [
              {
                time: nowTimeString(),
                text:
                  o.paymentMethod === 'COD'
                    ? 'Giao hàng thành công - ĐVVC đã thu tiền COD'
                    : 'Giao hàng thành công',
              },
              ...o.history,
            ],
          };
        }
        return {
          ...o,
          status: ORDER_STATUS.FAILED,
          history: [
            { time: nowTimeString(), text: failReason },
            ...o.history,
          ],
        };
      });

      let updatedPayments = prev.payments;
      if (isSuccess && order.paymentMethod === 'COD') {
        updatedPayments = [
          {
            id: `TT-${101 + prev.payments.length}`,
            orderId: order.id,
            method: 'COD',
            expectedAmount: order.amount,
            receivedAmount: order.amount,
            partner: order.carrier || 'ĐVVC',
            reconcileStatus: 'Chưa đối soát',
            updatedAt: nowTimeString(),
          },
          ...prev.payments,
        ];
      }

      let updatedReturns = prev.returns;
      if (!isSuccess) {
        updatedReturns = [
          {
            id: `TH-0${prev.returns.length + 1}`,
            orderId: order.id,
            customerName: order.customerName,
            phone: order.phone,
            reason: `${failReason} - chuyển hoàn về shop`,
            evidenceUrl: 'Tự động từ 3PL',
            returnTrackingCode: '',
            carrier: order.carrier || 'GHTK',
            status: 'Chờ duyệt',
            createdAt: nowTimeString(),
          },
          ...prev.returns,
        ];
      }

      return {
        ...prev,
        orders: updatedOrders,
        payments: updatedPayments,
        returns: updatedReturns,
      };
    });

    showFlash(
      isSuccess
        ? `Đơn ${orderId} đã giao thành công.`
        : `Đơn ${orderId}: ${failReason} — đã tạo yêu cầu trả hàng tại mục ORD02.`
    );
  }

  // DSP01: Assign carrier
  function handleAssignCarrier(orderId, carrier) {
    const prefix = carrier === 'GHTK' ? 'GHTK' : carrier === 'Viettel Post' ? 'VTP' : carrier === 'SPX Express' ? 'SPX' : 'NB';
    const trackingCode = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              carrier,
              trackingCode,
              status: ORDER_STATUS.ASSIGNED,
              history: [
                { time: nowTimeString(), text: `Đã phân công cho ${carrier} (Mã vận đơn: ${trackingCode})` },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã phân công đơn ${orderId} cho ${carrier} (${trackingCode}).`);
  }

  // DSP01: Confirm handover
  function handleConfirmHandover(orderId) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: ORDER_STATUS.DELIVERING,
              history: [
                { time: nowTimeString(), text: `Kho xác nhận bàn giao cho ${o.carrier} - Đang giao` },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã xác nhận bàn giao đơn ${orderId}. Trạng thái chuyển sang "Đang giao".`);
  }

  // DSP01 Exception 5.1: Cancel assignment
  function handleCancelAssignment(orderId) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              carrier: '',
              trackingCode: '',
              status: ORDER_STATUS.READY,
              history: [
                { time: nowTimeString(), text: 'Hủy phân công vận chuyển - quay lại chờ điều phối' },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã đưa đơn ${orderId} quay lại danh sách chờ điều phối.`);
  }

  // DSP01 Exception 6.1: Handover issue
  function handleReportHandoverIssue(orderId) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: ORDER_STATUS.ISSUE,
              history: [
                { time: nowTimeString(), text: 'Kho từ chối bàn giao: hàng thiếu/hư hỏng (Ngoại lệ 6.1)' },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã ghi nhận sự cố bàn giao cho đơn ${orderId}.`);
  }

  // TRK01: Simulate 3PL tracking sync
  function handleSimulate3PLUpdate(orderId) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              history: [
                {
                  time: nowTimeString(),
                  text: `Đồng bộ 3PL (${o.carrier || 'Hệ thống'}): Đơn hàng đang được luân chuyển tại kho trung chuyển`,
                },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã đồng bộ cập nhật trạng thái mới nhất cho đơn ${orderId}.`);
  }

  // ORD02: Create return request
  function handleCreateReturn(form) {
    const newReturn = {
      id: `TH-0${data.returns.length + 1}`,
      ...form,
      returnTrackingCode: '',
      status: 'Chờ duyệt',
      createdAt: nowTimeString(),
    };
    setData((prev) => ({ ...prev, returns: [newReturn, ...prev.returns] }));
    showFlash(`Đã tạo yêu cầu trả hàng ${newReturn.id} cho đơn ${newReturn.orderId}.`);
  }

  // ORD02: Approve return -> create return ticket
  function handleApproveReturn(returnId) {
    const code = `RTN-${Math.floor(100000 + Math.random() * 900000)}`;
    setData((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === returnId
          ? { ...r, status: 'Đang thu hồi', returnTrackingCode: code }
          : r
      ),
    }));
    showFlash(`Đã duyệt yêu cầu ${returnId} và tạo vận đơn thu hồi ${code}.`);
  }

  // ORD02: Reject return
  function handleRejectReturn(returnId) {
    setData((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === returnId ? { ...r, status: 'Từ chối' } : r
      ),
    }));
    showFlash(`Đã từ chối yêu cầu trả hàng ${returnId} và gửi thông báo tới SĐT khách.`);
  }

  // ORD02 -> PAY02: Confirm returned goods received at shop
  function handleConfirmReturnReceived(returnId) {
    const ret = data.returns.find((r) => r.id === returnId);
    if (!ret) return;
    const order = data.orders.find((o) => o.id === ret.orderId);
    const alreadyHasRefund = data.refunds.some(
      (rf) => rf.orderId === ret.orderId && rf.status !== 'Từ chối'
    );
    const shouldCreateRefund =
      order && order.paymentStatus === 'Đã thanh toán' && !alreadyHasRefund;

    setData((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === returnId ? { ...r, status: 'Đã nhận lại hàng' } : r
      ),
      orders: prev.orders.map((o) =>
        o.id === ret.orderId
          ? {
              ...o,
              status: ORDER_STATUS.RETURNED,
              history: [
                { time: nowTimeString(), text: 'Shop đã nhận lại hàng hoàn (ORD02)' },
                ...o.history,
              ],
            }
          : o
      ),
      refunds: shouldCreateRefund
        ? [
            {
              id: `HT-0${prev.refunds.length + 1}`,
              orderId: order.id,
              source: 'ORD02 (Đơn hoàn)',
              customerName: order.customerName,
              paidAmount: order.amount,
              refundAmount: order.amount,
              method: order.paymentMethod === 'COD' ? 'Chuyển khoản ngân hàng' : order.paymentMethod,
              status: 'Chờ hoàn tiền',
              createdAt: nowTimeString(),
            },
            ...prev.refunds,
          ]
        : prev.refunds,
    }));

    showFlash(
      shouldCreateRefund
        ? `Đã xác nhận hàng về shop cho đơn ${ret.orderId} và kích hoạt yêu cầu hoàn tiền (PAY02).`
        : `Đã xác nhận hàng về shop cho đơn ${ret.orderId}.`
    );
  }

  // PAY01: Auto reconcile
  function handleAutoReconcile() {
    setData((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => {
        if (p.reconcileStatus === 'Đã đối soát') return p;
        const matched = p.expectedAmount === p.receivedAmount;
        return {
          ...p,
          reconcileStatus: matched ? 'Đã đối soát' : 'Chênh lệch',
          note: matched ? '' : 'Phát hiện chênh lệch - cần kế toán kiểm tra',
          updatedAt: nowTimeString(),
        };
      }),
    }));
    showFlash('Đã chạy đối soát tự động bảng kê thanh toán.');
  }

  // PAY01: Manual reconcile
  function handleManualReconcile(paymentId) {
    setData((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              receivedAmount: p.expectedAmount,
              reconcileStatus: 'Đã đối soát',
              note: 'Kế toán đã kiểm tra và xác nhận',
              updatedAt: nowTimeString(),
            }
          : p
      ),
    }));
    showFlash(`Đã xác nhận đối soát cho giao dịch ${paymentId}.`);
  }

  // PAY02: Create manual refund
  function handleCreateManualRefund(order, method) {
    const newRefund = {
      id: `HT-0${data.refunds.length + 1}`,
      orderId: order.id,
      source: 'Tạo thủ công (Kế toán)',
      customerName: order.customerName,
      paidAmount: order.amount,
      refundAmount: order.amount,
      method,
      status: 'Chờ hoàn tiền',
      createdAt: nowTimeString(),
    };
    setData((prev) => ({ ...prev, refunds: [newRefund, ...prev.refunds] }));
    showFlash(`Đã tạo yêu cầu hoàn tiền ${newRefund.id} cho đơn ${order.id}.`);
  }

  // PAY02: Process refund
  function handleProcessRefund(refundId) {
    const rf = data.refunds.find((r) => r.id === refundId);
    if (!rf) return;
    setData((prev) => ({
      ...prev,
      refunds: prev.refunds.map((r) =>
        r.id === refundId ? { ...r, status: 'Đã hoàn tiền' } : r
      ),
      orders: prev.orders.map((o) =>
        o.id === rf.orderId
          ? {
              ...o,
              paymentStatus: 'Đã hoàn tiền',
              history: [
                { time: nowTimeString(), text: `Đã hoàn tiền qua ${rf.method}` },
                ...o.history,
              ],
            }
          : o
      ),
    }));
    showFlash(`Đã hoàn tiền thành công cho yêu cầu ${refundId} (Đơn ${rf.orderId}).`);
  }

  // PAY02: Reject refund
  function handleRejectRefund(refundId) {
    setData((prev) => ({
      ...prev,
      refunds: prev.refunds.map((r) =>
        r.id === refundId ? { ...r, status: 'Từ chối' } : r
      ),
    }));
    showFlash(`Đã từ chối yêu cầu hoàn tiền ${refundId}.`);
  }

  // CMP01: Create complaint
  function handleCreateComplaint(form) {
    const newComplaint = {
      id: `KN-0${data.complaints.length + 1}`,
      ...form,
      status: 'Đang xử lý',
      resolution: '',
      createdAt: nowTimeString(),
    };
    setData((prev) => ({ ...prev, complaints: [newComplaint, ...prev.complaints] }));
    showFlash(`Đã tiếp nhận khiếu nại ${newComplaint.id}.`);
  }

  // CMP01: Resolve complaint (optionally trigger PAY02 refund)
  function handleResolveComplaint(complaintId, action) {
    const comp = data.complaints.find((c) => c.id === complaintId);
    if (!comp) return;
    const order = data.orders.find((o) => o.id === comp.orderId);
    const alreadyHasRefund = data.refunds.some(
      (rf) => rf.orderId === comp.orderId && rf.status !== 'Từ chối'
    );

    let nextStatus = 'Đã giải quyết';
    let resolutionText = 'CSKH đã hỗ trợ giải quyết xong';
    let createRefund = false;

    if (action === 'rejected') {
      nextStatus = 'Từ chối';
      resolutionText = 'Không đủ điều kiện khiếu nại';
    } else if (action === 'refund') {
      nextStatus = 'Đã giải quyết';
      resolutionText = 'Đã duyệt bồi thường — chuyển sang Hoàn tiền (PAY02)';
      createRefund = Boolean(order && !alreadyHasRefund);
    }

    setData((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId
          ? { ...c, status: nextStatus, resolution: resolutionText }
          : c
      ),
      refunds: createRefund
        ? [
            {
              id: `HT-0${prev.refunds.length + 1}`,
              orderId: order.id,
              source: `CMP01 (${comp.id})`,
              customerName: order.customerName,
              paidAmount: order.amount,
              refundAmount: order.amount,
              method: 'Chuyển khoản ngân hàng',
              status: 'Chờ hoàn tiền',
              createdAt: nowTimeString(),
            },
            ...prev.refunds,
          ]
        : prev.refunds,
    }));

    showFlash(
      action === 'refund'
        ? `Đã duyệt bồi thường cho ${complaintId} và tạo lệnh hoàn tiền tại PAY02.`
        : `Đã cập nhật trạng thái khiếu nại ${complaintId}.`
    );
  }

  function handleResetDemo() {
    setData(getInitialData());
    showFlash('Đã khôi phục dữ liệu mẫu ban đầu.');
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 className="brand-title">Logistra</h2>
          <p className="brand-sub">Demo Quản lý giao hàng</p>
        </div>

        <ul className="nav-list">
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className="nav-item">
              <button
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setFlash('');
                }}
              >
                <span>{item.label}</span>
                <span className="nav-code">{item.code}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="sidebar-footer">
          <button
            className="btn btn-sm"
            style={{ width: '100%' }}
            onClick={handleResetDemo}
          >
            Đặt lại dữ liệu mẫu
          </button>
        </div>
      </aside>

      <main className="main">
        {flash && (
          <div className="notice notice-success">
            <span>{flash}</span>
            <button className="btn btn-sm" onClick={() => setFlash('')}>
              Đóng
            </button>
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersPage
            orders={data.orders}
            customers={data.customers}
            products={data.products}
            onCreateCustomer={handleCreateCustomer}
            onCreateOrder={handleCreateOrder}
            onConfirmOrder={handleConfirmOrder}
            onProcessOnlinePayment={handleProcessOnlinePayment}
            onMarkDeliveryResult={handleMarkDeliveryResult}
          />
        )}

        {activeTab === 'dispatch' && (
          <DispatchPage
            orders={data.orders}
            onAssignCarrier={handleAssignCarrier}
            onConfirmHandover={handleConfirmHandover}
            onCancelAssignment={handleCancelAssignment}
            onReportHandoverIssue={handleReportHandoverIssue}
          />
        )}

        {activeTab === 'tracking' && (
          <TrackingPage
            orders={data.orders}
            onSimulate3PLUpdate={handleSimulate3PLUpdate}
          />
        )}

        {activeTab === 'returns' && (
          <ReturnsPage
            orders={data.orders}
            returns={data.returns}
            onCreateReturn={handleCreateReturn}
            onApproveReturn={handleApproveReturn}
            onRejectReturn={handleRejectReturn}
            onConfirmReturnReceived={handleConfirmReturnReceived}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsPage
            payments={data.payments}
            onAutoReconcile={handleAutoReconcile}
            onManualReconcile={handleManualReconcile}
          />
        )}

        {activeTab === 'refunds' && (
          <RefundsPage
            orders={data.orders}
            refunds={data.refunds}
            onCreateManualRefund={handleCreateManualRefund}
            onProcessRefund={handleProcessRefund}
            onRejectRefund={handleRejectRefund}
          />
        )}

        {activeTab === 'complaints' && (
          <ComplaintsPage
            orders={data.orders}
            complaints={data.complaints}
            onCreateComplaint={handleCreateComplaint}
            onResolveComplaint={handleResolveComplaint}
          />
        )}
      </main>
    </div>
  );
}
