import React, { useState } from 'react';
import { CARRIERS, ORDER_STATUS, formatMoney, getStatusBadgeClass } from '../data/initialData';

export default function DispatchPage({
  orders,
  onAssignCarrier,
  onConfirmHandover,
  onCancelAssignment,
  onReportHandoverIssue,
}) {
  const [selectedCarriers, setSelectedCarriers] = useState({});

  const readyOrders = orders.filter((o) => o.status === ORDER_STATUS.READY);
  const assignedOrders = orders.filter((o) => o.status === ORDER_STATUS.ASSIGNED);
  const issueOrders = orders.filter((o) => o.status === ORDER_STATUS.ISSUE);

  function getCarrierFor(orderId) {
    return selectedCarriers[orderId] || CARRIERS[0];
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Điều phối & Bàn giao vận chuyển (DSP01)</h1>
          <p className="page-desc">
            Phân công đơn vị vận chuyển (3PL / Shipper nội bộ) và xác nhận bàn giao hàng tại kho.
          </p>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">1. Đơn sẵn sàng điều phối ({readyOrders.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Người nhận & Địa chỉ</th>
                <th>Hàng hóa / Giá trị</th>
                <th>Chọn ĐVVC</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {readyOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Không có đơn nào chờ điều phối. Hãy xác nhận đơn ở mục Đơn hàng (ORD01).
                  </td>
                </tr>
              ) : (
                readyOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="mono"><strong>{order.id}</strong></td>
                    <td>
                      <div>{order.customerName} ({order.phone})</div>
                      <div className="text-muted">{order.address}</div>
                    </td>
                    <td>
                      <div>{order.items}</div>
                      <div className="text-muted">{formatMoney(order.amount)} · {order.paymentMethod}</div>
                    </td>
                    <td>
                      <select
                        value={getCarrierFor(order.id)}
                        onChange={(e) =>
                          setSelectedCarriers({
                            ...selectedCarriers,
                            [order.id]: e.target.value,
                          })
                        }
                      >
                        {CARRIERS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => onAssignCarrier(order.id, getCarrierFor(order.id))}
                      >
                        Phân công
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">2. Chờ kho xác nhận bàn giao ({assignedOrders.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Đơn vị vận chuyển</th>
                <th>Hàng hóa</th>
                <th>Trạng thái</th>
                <th>Thao tác kho</th>
              </tr>
            </thead>
            <tbody>
              {assignedOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Không có đơn nào đang chờ bàn giao.
                  </td>
                </tr>
              ) : (
                assignedOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="mono"><strong>{order.id}</strong></td>
                    <td>
                      <div><strong>{order.carrier}</strong></div>
                      <div className="mono text-muted">{order.trackingCode}</div>
                    </td>
                    <td>
                      <div>{order.items}</div>
                      <div className="text-muted">{order.customerName}</div>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(order.status)}>{order.status}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => onConfirmHandover(order.id)}
                        >
                          Xác nhận bàn giao
                        </button>
                        <button
                          className="btn btn-sm"
                          onClick={() => onCancelAssignment(order.id)}
                          title="Ngoại lệ 5.1: Shipper từ chối / không đến lấy"
                        >
                          Hủy phân công
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => onReportHandoverIssue(order.id)}
                          title="Ngoại lệ 6.1: Thiếu hàng / hư hỏng khi bàn giao"
                        >
                          Báo sự cố hàng
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {issueOrders.length > 0 && (
        <div className="panel">
          <h2 className="panel-title">3. Đơn gặp sự cố khi bàn giao ({issueOrders.length})</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {issueOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="mono"><strong>{order.id}</strong></td>
                    <td>{order.customerName} — {order.items}</td>
                    <td>
                      <span className={getStatusBadgeClass(order.status)}>{order.status}</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm"
                        onClick={() => onCancelAssignment(order.id)}
                      >
                        Đưa lại danh sách điều phối
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
