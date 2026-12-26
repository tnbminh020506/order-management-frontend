import React, { useState } from 'react';
import { formatMoney, getStatusBadgeClass } from '../data/initialData';

export default function PaymentsPage({
  payments,
  onAutoReconcile,
  onManualReconcile,
}) {
  const [filter, setFilter] = useState('ALL');

  const filtered = payments.filter(
    (p) => filter === 'ALL' || p.reconcileStatus === filter
  );

  const totalExpected = payments.reduce((sum, p) => sum + p.expectedAmount, 0);
  const totalReceived = payments.reduce((sum, p) => sum + p.receivedAmount, 0);
  const mismatchCount = payments.filter((p) => p.reconcileStatus === 'Chênh lệch').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Thanh toán & Đối soát (PAY01)</h1>
          <p className="page-desc">
            Ghi nhận giao dịch thanh toán (Online / COD) và đối soát bảng kê với cổng thanh toán, ĐVVC.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onAutoReconcile}>
          Chạy đối soát tự động
        </button>
      </div>

      <div className="summary-strip">
        <span>Tổng phải thu: <strong>{formatMoney(totalExpected)}</strong></span>
        <span>Tổng thực nhận: <strong>{formatMoney(totalReceived)}</strong></span>
        <span>
          Số giao dịch chênh lệch:{' '}
          <strong style={{ color: mismatchCount > 0 ? 'var(--danger)' : 'inherit' }}>
            {mismatchCount}
          </strong>
        </span>
      </div>

      <div className="panel">
        <div className="toolbar">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">Tất cả trạng thái đối soát</option>
            <option value="Chưa đối soát">Chưa đối soát</option>
            <option value="Chênh lệch">Chênh lệch</option>
            <option value="Đã đối soát">Đã đối soát</option>
          </select>
          <div className="spacer" />
          <span className="text-muted">Tổng {filtered.length} giao dịch</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã GD</th>
                <th>Mã đơn</th>
                <th>Phương thức / Đối tác</th>
                <th>Phải thu</th>
                <th>Thực nhận</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">Không có giao dịch phù hợp.</td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const diff = p.receivedAmount - p.expectedAmount;
                  return (
                    <tr key={p.id}>
                      <td className="mono">
                        <strong>{p.id}</strong>
                        <div className="text-muted">{p.updatedAt}</div>
                      </td>
                      <td className="mono"><strong>{p.orderId}</strong></td>
                      <td>
                        <div>{p.method}</div>
                        <div className="text-muted">{p.partner}</div>
                      </td>
                      <td>{formatMoney(p.expectedAmount)}</td>
                      <td>
                        <div>{formatMoney(p.receivedAmount)}</div>
                        {diff !== 0 && (
                          <div style={{ color: 'var(--danger)', fontSize: 12 }}>
                            Lệch: {formatMoney(diff)}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(p.reconcileStatus)}>
                          {p.reconcileStatus}
                        </span>
                        {p.note && <div className="text-muted" style={{ marginTop: 4 }}>{p.note}</div>}
                      </td>
                      <td>
                        {p.reconcileStatus !== 'Đã đối soát' && (
                          <button
                            className="btn btn-sm"
                            onClick={() => onManualReconcile(p.id)}
                          >
                            Xác nhận đối soát
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
