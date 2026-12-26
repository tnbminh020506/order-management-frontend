import React, { useState } from 'react';
import { ORDER_STATUS, formatMoney, getStatusBadgeClass } from '../data/initialData';

export default function OrdersPage({
  orders,
  onCreateOrder,
  onConfirmOrder,
  onProcessOnlinePayment,
  onMarkDeliveryResult,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    channel: 'Zalo',
    customerName: '',
    phone: '',
    address: '',
    items: '',
    amount: '',
    paymentMethod: 'COD',
  });

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.includes(q);
    const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchText && matchStatus;
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.customerName.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.items.trim() ||
      !form.amount ||
      Number(form.amount) <= 0
    ) {
      setError('Thiếu thông tin hoặc số tiền không hợp lệ. Vui lòng nhập đầy đủ (Ngoại lệ 2.1).');
      return;
    }
    onCreateOrder({
      ...form,
      amount: Number(form.amount),
    });
    setForm({
      channel: 'Zalo',
      customerName: '',
      phone: '',
      address: '',
      items: '',
      amount: '',
      paymentMethod: 'COD',
    });
    setError('');
    setShowForm(false);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý đơn giao hàng (ORD01)</h1>
          <p className="page-desc">
            Tiếp nhận, kiểm tra, xác nhận đơn hàng từ các kênh bán và theo dõi trạng thái xử lý.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            setError('');
          }}
        >
          {showForm ? 'Đóng biểu mẫu' : '+ Tạo đơn mới'}
        </button>
      </div>

      {showForm && (
        <div className="panel">
          <h2 className="panel-title">Tạo đơn giao hàng mới</h2>
          {error && <div className="notice notice-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Kênh bán</label>
                <select
                  value={form.channel}
                  onChange={(e) => setForm({ ...form, channel: e.target.value })}
                >
                  <option value="Zalo">Zalo</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Shopee">Shopee</option>
                  <option value="Website">Website</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tên khách hàng *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Văn A"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Số điện thoại *</label>
                <input
                  type="text"
                  placeholder="VD: 0912345678"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Địa chỉ giao hàng *</label>
                <input
                  type="text"
                  placeholder="Số nhà, đường, quận/huyện..."
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Hàng hóa *</label>
                <input
                  type="text"
                  placeholder="VD: Áo khoác gió (x1)"
                  value={form.items}
                  onChange={(e) => setForm({ ...form, items: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Tổng tiền (VNĐ) *</label>
                <input
                  type="number"
                  placeholder="VD: 350000"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phương thức thanh toán</label>
                <select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                >
                  <option value="COD">COD (Thu tiền khi giao)</option>
                  <option value="VNPay">VNPay (Online)</option>
                  <option value="Momo">Momo (Online)</option>
                  <option value="Chuyển khoản">Chuyển khoản</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Lưu đơn hàng
              </button>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Tìm theo mã đơn, tên khách, SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">Tất cả trạng thái</option>
            {Object.values(ORDER_STATUS).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <div className="spacer" />
          <span className="text-muted">Hiển thị {filtered.length} / {orders.length} đơn</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Hàng hóa</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Không có đơn hàng phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div className="mono"><strong>{order.id}</strong></div>
                      <div className="text-muted">{order.channel} · {order.createdAt}</div>
                    </td>
                    <td>
                      <div>{order.customerName}</div>
                      <div className="text-muted">{order.phone}</div>
                      <div className="text-muted">{order.address}</div>
                    </td>
                    <td>
                      <div>{order.items}</div>
                      <div><strong>{formatMoney(order.amount)}</strong></div>
                    </td>
                    <td>
                      <div>{order.paymentMethod}</div>
                      <div className="text-muted">{order.paymentStatus}</div>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(order.status)}>{order.status}</span>
                      {order.carrier && (
                        <div className="text-muted" style={{ marginTop: 4 }}>
                          {order.carrier} ({order.trackingCode})
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="actions-cell">
                        {order.status === ORDER_STATUS.CREATED && order.paymentMethod === 'COD' && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onConfirmOrder(order.id)}
                          >
                            Xác nhận đơn
                          </button>
                        )}
                        {order.status === ORDER_STATUS.CREATED && order.paymentMethod !== 'COD' && (
                          <>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => onProcessOnlinePayment(order.id, true)}
                            >
                              Thanh toán OK
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => onProcessOnlinePayment(order.id, false)}
                            >
                              Mô phỏng lỗi TT
                            </button>
                          </>
                        )}
                        {order.status === ORDER_STATUS.PAY_FAILED && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onProcessOnlinePayment(order.id, true)}
                          >
                            Thử thanh toán lại
                          </button>
                        )}
                        {order.status === ORDER_STATUS.PAID && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onConfirmOrder(order.id)}
                          >
                            Xác nhận đơn
                          </button>
                        )}
                        {order.status === ORDER_STATUS.DELIVERING && (
                          <>
                            <button
                              className="btn btn-sm"
                              onClick={() => onMarkDeliveryResult(order.id, true)}
                            >
                              Báo giao thành công
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => onMarkDeliveryResult(order.id, false)}
                            >
                              Báo giao thất bại
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
