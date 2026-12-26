import React, { useState } from 'react';
import { getStatusBadgeClass } from '../data/initialData';

export default function TrackingPage({ orders, onSimulate3PLUpdate }) {
  const [query, setQuery] = useState('DH-2604');
  const [searchedCode, setSearchedCode] = useState('DH-2604');
  const [apiWarning, setApiWarning] = useState('');

  const foundOrder = orders.find(
    (o) =>
      o.id.toLowerCase() === searchedCode.trim().toLowerCase() ||
      (o.trackingCode && o.trackingCode.toLowerCase() === searchedCode.trim().toLowerCase())
  );

  function handleSearch(e) {
    e.preventDefault();
    setSearchedCode(query);
    setApiWarning('');
  }

  function handleSelectQuick(code) {
    setQuery(code);
    setSearchedCode(code);
    setApiWarning('');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Theo dõi trạng thái giao hàng (TRK01)</h1>
          <p className="page-desc">
            Tra cứu tiến trình vận chuyển theo mã đơn hàng hoặc mã vận đơn 3PL.
          </p>
        </div>
      </div>

      <div className="panel">
        <form onSubmit={handleSearch} className="toolbar">
          <input
            type="text"
            placeholder="Nhập mã đơn (VD: DH-2604) hoặc mã vận đơn (VD: VTP-550129)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 380, maxWidth: '100%' }}
          />
          <button type="submit" className="btn btn-primary">
            Tra cứu
          </button>
        </form>

        <div className="toolbar" style={{ marginBottom: 0 }}>
          <span className="text-muted">Chọn nhanh:</span>
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              className="btn btn-sm"
              onClick={() => handleSelectQuick(o.trackingCode || o.id)}
            >
              {o.id}{o.trackingCode ? ` (${o.trackingCode})` : ''}
            </button>
          ))}
        </div>
      </div>

      {!foundOrder ? (
        <div className="notice notice-error">
          Không tìm thấy dữ liệu đơn hàng cho mã "{searchedCode}" (Ngoại lệ 2.1).
        </div>
      ) : (
        <div className="panel">
          <div className="toolbar">
            <div>
              <strong>Đơn hàng {foundOrder.id}</strong>
              {foundOrder.trackingCode && (
                <span className="mono text-muted"> · Vận đơn: {foundOrder.trackingCode}</span>
              )}
            </div>
            <span className={getStatusBadgeClass(foundOrder.status)}>{foundOrder.status}</span>
            <div className="spacer" />
            <button
              className="btn btn-sm"
              onClick={() => {
                setApiWarning('');
                onSimulate3PLUpdate(foundOrder.id);
              }}
            >
              Đồng bộ trạng thái từ 3PL
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() =>
                setApiWarning(
                  'Lỗi kết nối API đơn vị vận chuyển (Ngoại lệ 3.2). Đang hiển thị dữ liệu lưu trữ gần nhất.'
                )
              }
            >
              Mô phỏng lỗi API 3PL
            </button>
          </div>

          {apiWarning && <div className="notice notice-warning">{apiWarning}</div>}

          <div className="summary-strip">
            <span>Khách hàng: <strong>{foundOrder.customerName}</strong> ({foundOrder.phone})</span>
            <span>Đơn vị vận chuyển: <strong>{foundOrder.carrier || 'Chưa phân công'}</strong></span>
            <span>Địa chỉ: <strong>{foundOrder.address}</strong></span>
          </div>

          <h3 className="panel-title" style={{ marginTop: 12 }}>Lịch sử tiến trình giao hàng</h3>
          <ul className="timeline">
            {foundOrder.history.map((item, idx) => (
              <li key={idx} className="timeline-item">
                <span className="timeline-dot" />
                <div className="timeline-time">{item.time}</div>
                <div className="timeline-text">{item.text}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
