import React, { useState } from 'react';
import { CARRIERS, getStatusBadgeClass } from '../data/initialData';

export default function ReturnsPage({
  orders,
  returns,
  onCreateReturn,
  onApproveReturn,
  onRejectReturn,
  onConfirmReturnReceived,
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedReturnId, setSelectedReturnId] = useState(null);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    orderId: '',
    phone: '',
    reason: '',
    evidenceUrl: '',
    carrier: CARRIERS[0],
  });

  function handleSubmit(e) {
    e.preventDefault();
    const order = orders.find(
      (o) => o.id.toLowerCase() === form.orderId.trim().toLowerCase()
    );
    if (!order) {
      setError('Không tìm thấy mã đơn hàng tương ứng trong hệ thống.');
      return;
    }
    if (!form.reason.trim()) {
      setError('Vui lòng nhập lý do trả hàng.');
      return;
    }
    onCreateReturn({
      orderId: order.id,
      customerName: order.customerName,
      phone: form.phone.trim() || order.phone,
      reason: form.reason.trim(),
      evidenceUrl: form.evidenceUrl.trim() || 'Không đính kèm',
      carrier: form.carrier,
    });
    setForm({ orderId: '', phone: '', reason: '', evidenceUrl: '', carrier: CARRIERS[0] });
    setError('');
    setShowForm(false);
    setPendingOrderId(order.id);
  }

  const activeReturn =
    returns.find((r) => r.id === selectedReturnId) ||
    (pendingOrderId ? returns.find((r) => r.orderId === pendingOrderId) : null);

  if (activeReturn) {
    const relatedOrder = orders.find((o) => o.id === activeReturn.orderId);
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Chi tiết yêu cầu trả hàng</h1>
            <p className="page-desc">
              Xem thông tin đơn hàng gốc và chi tiết yêu cầu trả hàng ({activeReturn.id}).
            </p>
          </div>
          <button
            className="btn"
            onClick={() => {
              setSelectedReturnId(null);
              setPendingOrderId(null);
            }}
          >
            ← Quay lại danh sách
          </button>
        </div>

        <div className="panel">
          <h2 className="panel-title">Thông tin đơn hàng</h2>
          {relatedOrder ? (
            <div className="form-grid">
              <div>
                <div className="text-muted">Mã đơn hàng (maDonHang)</div>
                <div className="mono"><strong>{relatedOrder.id}</strong></div>
              </div>
              <div>
                <div className="text-muted">Khách hàng (maKhachHang)</div>
                <div><strong>{relatedOrder.customerName}</strong> ({relatedOrder.phone})</div>
              </div>
              <div>
                <div className="text-muted">Ngày đặt (ngayDat)</div>
                <div>{relatedOrder.createdAt}</div>
              </div>
              <div>
                <div className="text-muted">Tổng tiền (tongTien)</div>
                <div className="mono">
                  <strong>{Number(relatedOrder.amount || 0).toLocaleString('vi-VN')} đ</strong>
                </div>
              </div>
              <div>
                <div className="text-muted">Trạng thái (trangThai)</div>
                <div>
                  <span className={getStatusBadgeClass(relatedOrder.status)}>
                    {relatedOrder.status}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted">Không tìm thấy thông tin đơn hàng gốc.</p>
          )}
        </div>

        <div className="panel">
          <h2 className="panel-title">Thông tin yêu cầu trả hàng</h2>
          <div className="form-grid">
            <div>
              <div className="text-muted">Mã yêu cầu (maYeuCau)</div>
              <div className="mono"><strong>{activeReturn.id}</strong></div>
            </div>
            <div>
              <div className="text-muted">Mã đơn hàng (maDonHang)</div>
              <div className="mono"><strong>{activeReturn.orderId}</strong></div>
            </div>
            <div>
              <div className="text-muted">Số điện thoại (sdt)</div>
              <div>{activeReturn.phone}</div>
            </div>
            <div>
              <div className="text-muted">Ngày yêu cầu (ngayYeuCau)</div>
              <div>{activeReturn.createdAt}</div>
            </div>
            <div>
              <div className="text-muted">Video mở hàng (videoMoHang)</div>
              <div className="mono">{activeReturn.evidenceUrl}</div>
            </div>
            <div>
              <div className="text-muted">Trạng thái (trangThai)</div>
              <div>
                <span className={getStatusBadgeClass(activeReturn.status)}>
                  {activeReturn.status}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div className="text-muted">Lý do trả hàng (lyDo)</div>
            <div>{activeReturn.reason}</div>
          </div>

          <div className="form-actions" style={{ marginTop: 16 }}>
            {activeReturn.status === 'Chờ duyệt' && (
              <>
                <button
                  className="btn btn-primary"
                  onClick={() => onApproveReturn(activeReturn.id)}
                >
                  Duyệt &amp; tạo đơn thu hồi
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => onRejectReturn(activeReturn.id)}
                >
                  Từ chối
                </button>
              </>
            )}
            {activeReturn.status === 'Đang thu hồi' && (
              <button
                className="btn btn-primary"
                onClick={() => onConfirmReturnReceived(activeReturn.id)}
              >
                Xác nhận hàng về shop
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Xử lý trả hàng (ORD02)</h1>
          <p className="page-desc">
            Tiếp nhận yêu cầu trả hàng, tạo vận đơn thu hồi (Khách → Shop) và kích hoạt hoàn tiền khi hàng về kho.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Đóng biểu mẫu' : '+ Tạo yêu cầu trả hàng'}
        </button>
      </div>

      {showForm && (
        <div className="panel">
          <h2 className="panel-title">Tiếp nhận yêu cầu trả hàng</h2>
          {error && <div className="notice notice-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Mã đơn hàng gốc *</label>
                <input
                  type="text"
                  placeholder="VD: DH-2605"
                  value={form.orderId}
                  onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>SĐT khách hàng</label>
                <input
                  type="text"
                  placeholder="Để trống sẽ lấy theo đơn gốc"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>ĐVVC thu hồi</label>
                <select
                  value={form.carrier}
                  onChange={(e) => setForm({ ...form, carrier: e.target.value })}
                >
                  {CARRIERS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Bằng chứng (Video mở hàng)</label>
                <input
                  type="text"
                  placeholder="VD: video_mo_hop.mp4"
                  value={form.evidenceUrl}
                  onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label>Lý do trả hàng *</label>
              <input
                type="text"
                placeholder="VD: Sản phẩm lỗi / giao sai mẫu / khách không nhận"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Ghi nhận yêu cầu</button>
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
                <th>Mã yêu cầu</th>
                <th>Đơn gốc / Khách hàng</th>
                <th>Lý do & Bằng chứng</th>
                <th>Vận đơn thu hồi</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {returns.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">Chưa có yêu cầu trả hàng nào.</td>
                </tr>
              ) : (
                returns.map((item) => (
                  <tr key={item.id}>
                    <td className="mono">
                      <strong>{item.id}</strong>
                      <div className="text-muted">{item.createdAt}</div>
                    </td>
                    <td>
                      <div className="mono"><strong>{item.orderId}</strong></div>
                      <div>{item.customerName} ({item.phone})</div>
                    </td>
                    <td>
                      <div>{item.reason}</div>
                      <div className="text-muted">Bằng chứng: {item.evidenceUrl}</div>
                    </td>
                    <td>
                      {item.returnTrackingCode ? (
                        <div>
                          <div className="mono">{item.returnTrackingCode}</div>
                          <div className="text-muted">{item.carrier} (Khách → Shop)</div>
                        </div>
                      ) : (
                        <span className="text-muted">Chưa tạo</span>
                      )}
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(item.status)}>{item.status}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            setPendingOrderId(null);
                            setSelectedReturnId(item.id);
                          }}
                        >
                          Xem chi tiết
                        </button>
                        {item.status === 'Chờ duyệt' && (
                          <>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => onApproveReturn(item.id)}
                            >
                              Duyệt & tạo đơn thu hồi
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => onRejectReturn(item.id)}
                            >
                              Từ chối
                            </button>
                          </>
                        )}
                        {item.status === 'Đang thu hồi' && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onConfirmReturnReceived(item.id)}
                          >
                            Xác nhận hàng về shop
                          </button>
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
