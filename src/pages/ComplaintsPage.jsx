import React, { useState } from 'react';
import { getStatusBadgeClass } from '../data/initialData';

export default function ComplaintsPage({
  orders,
  complaints,
  onCreateComplaint,
  onResolveComplaint,
}) {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    orderId: '',
    phone: '',
    description: '',
    evidence: '',
  });

  function handleSubmit(e) {
    e.preventDefault();
    const order = orders.find(
      (o) => o.id.toLowerCase() === form.orderId.trim().toLowerCase()
    );
    if (!order) {
      setError('Không tìm thấy đơn hàng tương ứng — vui lòng bổ sung thông tin (Ngoại lệ 2.1).');
      return;
    }
    if (!form.description.trim()) {
      setError('Vui lòng nhập nội dung khiếu nại.');
      return;
    }
    onCreateComplaint({
      orderId: order.id,
      customerName: order.customerName,
      phone: form.phone.trim() || order.phone,
      description: form.description.trim(),
      evidence: form.evidence.trim() || 'Chưa đính kèm',
    });
    setForm({ orderId: '', phone: '', description: '', evidence: '' });
    setError('');
    setShowForm(false);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý khiếu nại (CMP01)</h1>
          <p className="page-desc">
            Tiếp nhận khiếu nại của khách hàng, ghi nhận bằng chứng và cập nhật kết quả xử lý / bồi thường.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setError(''); }}>
          {showForm ? 'Đóng biểu mẫu' : '+ Tiếp nhận khiếu nại'}
        </button>
      </div>

      {showForm && (
        <div className="panel">
          <h2 className="panel-title">Ghi nhận khiếu nại mới</h2>
          {error && <div className="notice notice-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Mã đơn hàng *</label>
                <input
                  type="text"
                  placeholder="VD: DH-2605"
                  value={form.orderId}
                  onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>SĐT liên hệ</label>
                <input
                  type="text"
                  placeholder="Để trống sẽ lấy theo đơn hàng"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Video / Ảnh bằng chứng</label>
                <input
                  type="text"
                  placeholder="VD: video_khui_hang.mp4"
                  value={form.evidence}
                  onChange={(e) => setForm({ ...form, evidence: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label>Nội dung khiếu nại *</label>
              <textarea
                rows="2"
                placeholder="Mô tả chi tiết vấn đề đơn hàng..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Lưu khiếu nại</button>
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
                <th>Mã KN</th>
                <th>Đơn hàng / Khách</th>
                <th>Nội dung & Bằng chứng</th>
                <th>Trạng thái</th>
                <th>Thao tác CSKH</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">Chưa có khiếu nại nào.</td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id}>
                    <td className="mono">
                      <strong>{c.id}</strong>
                      <div className="text-muted">{c.createdAt}</div>
                    </td>
                    <td>
                      <div className="mono"><strong>{c.orderId}</strong></div>
                      <div>{c.customerName} ({c.phone})</div>
                    </td>
                    <td>
                      <div>{c.description}</div>
                      <div className="text-muted">Bằng chứng: {c.evidence}</div>
                      {c.resolution && (
                        <div className="text-muted" style={{ marginTop: 4 }}>
                          Kết quả: {c.resolution}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(c.status)}>{c.status}</span>
                    </td>
                    <td>
                      {c.status === 'Đang xử lý' && (
                        <div className="actions-cell">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onResolveComplaint(c.id, 'refund')}
                          >
                            Duyệt hoàn tiền (PAY02)
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => onResolveComplaint(c.id, 'resolved')}
                          >
                            Đã giải quyết
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => onResolveComplaint(c.id, 'rejected')}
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
