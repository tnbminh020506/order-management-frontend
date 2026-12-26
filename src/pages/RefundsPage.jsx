import React, { useState } from 'react';
import { formatMoney, getStatusBadgeClass } from '../data/initialData';

export default function RefundsPage({
  orders,
  refunds,
  onCreateManualRefund,
  onProcessRefund,
  onRejectRefund,
}) {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    orderId: '',
    method: 'Chuyển khoản ngân hàng',
  });

  function handleSubmit(e) {
    e.preventDefault();
    const order = orders.find(
      (o) => o.id.toLowerCase() === form.orderId.trim().toLowerCase()
    );
    if (!order) {
      setError('Không tìm thấy mã đơn hàng.');
      return;
    }
    if (order.paymentStatus !== 'Đã thanh toán') {
      setError('Đơn hàng chưa thanh toán trước — không phát sinh hoàn tiền (Ngoại lệ 2.1).');
      return;
    }
    const existing = refunds.find(
      (r) => r.orderId === order.id && r.status !== 'Từ chối'
    );
    if (existing) {
      setError('Yêu cầu hoàn tiền cho đơn này đã tồn tại — tránh hoàn 2 lần (Ngoại lệ 1.1).');
      return;
    }
    onCreateManualRefund(order, form.method);
    setForm({ orderId: '', method: 'Chuyển khoản ngân hàng' });
    setError('');
    setShowForm(false);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hoàn tiền (PAY02)</h1>
          <p className="page-desc">
            Đối chiếu số tiền đã thu thực tế và thực hiện hoàn tiền cho đơn hoàn (ORD02) hoặc khiếu nại (CMP01).
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setError(''); }}>
          {showForm ? 'Đóng biểu mẫu' : '+ Tạo lệnh hoàn tiền'}
        </button>
      </div>

      {showForm && (
        <div className="panel">
          <h2 className="panel-title">Tạo yêu cầu hoàn tiền thủ công</h2>
          {error && <div className="notice notice-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Mã đơn hàng *</label>
                <input
                  type="text"
                  placeholder="VD: DH-2602"
                  value={form.orderId}
                  onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phương thức hoàn tiền</label>
                <select
                  value={form.method}
                  onChange={(e) => setForm({ ...form, method: e.target.value })}
                >
                  <option value="Chuyển khoản ngân hàng">Chuyển khoản ngân hàng</option>
                  <option value="Ví Momo">Ví Momo</option>
                  <option value="Cổng VNPay">Cổng VNPay</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Tạo yêu cầu</button>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>Hủy</button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã hoàn tiền</th>
                <th>Mã đơn / Nguồn</th>
                <th>Khách hàng</th>
                <th>Đã thu / Cần hoàn</th>
                <th>Phương thức</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {refunds.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">Chưa có yêu cầu hoàn tiền nào.</td>
                </tr>
              ) : (
                refunds.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">
                      <strong>{r.id}</strong>
                      <div className="text-muted">{r.createdAt}</div>
                    </td>
                    <td>
                      <div className="mono"><strong>{r.orderId}</strong></div>
                      <div className="text-muted">{r.source}</div>
                    </td>
                    <td>{r.customerName}</td>
                    <td>
                      <div>Đã thu: {formatMoney(r.paidAmount)}</div>
                      <div><strong>Hoàn: {formatMoney(r.refundAmount)}</strong></div>
                    </td>
                    <td>{r.method}</td>
                    <td>
                      <span className={getStatusBadgeClass(r.status)}>{r.status}</span>
                    </td>
                    <td>
                      {r.status === 'Chờ hoàn tiền' && (
                        <div className="actions-cell">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onProcessRefund(r.id)}
                          >
                            Xác nhận hoàn tiền
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => onRejectRefund(r.id)}
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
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
