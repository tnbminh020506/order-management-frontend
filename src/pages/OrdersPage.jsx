import React, { useState } from 'react';
import { ORDER_STATUS, formatMoney, getStatusBadgeClass } from '../data/initialData';

function buildNextCustomerId(customers) {
  const nums = customers
    .map((c) => {
      const m = /^KH-(\d+)$/i.exec(c.maKhachHang || '');
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : customers.length + 1;
  return `KH-${String(next).padStart(3, '0')}`;
}

function FlowStepsBar({ currentView }) {
  const steps = [
    { id: 'home', label: '1. Màn hình chính' },
    { id: 'intake', label: '2. Tiếp nhận khách hàng' },
    { id: 'create-order', label: '3. Xử lý đơn hàng' },
    { id: 'order-result', label: '4. Kết quả đơn hàng' },
  ];

  return (
    <div className="flow-steps">
      {steps.map((step, idx) => (
        <React.Fragment key={step.id}>
          <span
            className={`flow-step ${currentView === step.id ? 'active' : ''}`}
          >
            {step.label}
          </span>
          {idx < steps.length - 1 && <span className="flow-arrow">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ProductPickerModal({
  isOpen,
  products,
  selectedItems,
  onClose,
  onConfirmSelect,
}) {
  const [productSearch, setProductSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [modalError, setModalError] = useState('');

  if (!isOpen) return null;

  const q = productSearch.trim().toLowerCase();
  const filteredProducts = products.filter(
    (p) =>
      !q ||
      p.id.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );

  const alreadyPickedQty = selectedProduct
    ? selectedItems.find((it) => it.productId === selectedProduct.id)?.quantity || 0
    : 0;
  const availableToAdd = selectedProduct
    ? Math.max(0, selectedProduct.stock - alreadyPickedQty)
    : 0;

  function handleSelectRow(product) {
    setSelectedProduct(product);
    setQuantity(1);
    setModalError('');
  }

  function handleConfirm(e) {
    e.preventDefault();
    if (!selectedProduct) {
      setModalError('Vui lòng chọn một sản phẩm từ danh sách.');
      return;
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setModalError('Số lượng phải là số nguyên lớn hơn 0.');
      return;
    }
    if (qty > availableToAdd) {
      setModalError(
        `Số lượng vượt quá tồn kho khả dụng (còn có thể thêm ${availableToAdd} ${selectedProduct.unit}).`
      );
      return;
    }
    onConfirmSelect(selectedProduct, qty);
    setSelectedProduct(null);
    setQuantity(1);
    setProductSearch('');
    setModalError('');
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Chọn sản phẩm">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 className="panel-title" style={{ marginBottom: 2 }}>
              Chọn sản phẩm trong cửa hàng
            </h2>
            <div className="text-muted">
              Danh sách tất cả sản phẩm hiện có trong cơ sở dữ liệu cửa hàng ({products.length} sản phẩm)
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="modal-body">
          {modalError && <div className="notice notice-error">{modalError}</div>}

          <div className="toolbar">
            <input
              type="text"
              placeholder="Tìm theo mã SP, tên sản phẩm, danh mục..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          <div className="table-wrap modal-list-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã SP</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Đơn giá</th>
                  <th>Tồn kho</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Không tìm thấy sản phẩm phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const inOrder =
                      selectedItems.find((it) => it.productId === product.id)
                        ?.quantity || 0;
                    const remaining = Math.max(0, product.stock - inOrder);
                    const isSelected = selectedProduct?.id === product.id;
                    return (
                      <tr
                        key={product.id}
                        className={`selectable-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => remaining > 0 && handleSelectRow(product)}
                      >
                        <td className="mono">{product.id}</td>
                        <td>
                          <strong>{product.name}</strong>
                          {inOrder > 0 && (
                            <div className="text-muted">Đã chọn trong đơn: {inOrder}</div>
                          )}
                        </td>
                        <td>{product.category}</td>
                        <td>{formatMoney(product.price)}</td>
                        <td>
                          {remaining > 0 ? (
                            <span>
                              {remaining} {product.unit}
                            </span>
                          ) : (
                            <span className="badge badge-danger">Hết hàng</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${isSelected ? 'btn-primary' : ''}`}
                            disabled={remaining <= 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(product);
                            }}
                          >
                            {isSelected ? 'Đang chọn' : 'Chọn'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleConfirm} className="modal-qty-panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Nhập số lượng
            </h3>
            {selectedProduct ? (
              <div className="form-grid" style={{ alignItems: 'end' }}>
                <div className="form-group">
                  <label>Sản phẩm đã chọn (sanPham)</label>
                  <input
                    type="text"
                    readOnly
                    value={`${selectedProduct.id} - ${selectedProduct.name} (${formatMoney(selectedProduct.price)})`}
                  />
                </div>
                <div className="form-group" style={{ maxWidth: 180 }}>
                  <label>Số lượng (soLuong) *</label>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, availableToAdd)}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Tạm tính</label>
                  <div style={{ padding: '6px 0', fontWeight: 600 }}>
                    {formatMoney(selectedProduct.price * Math.max(0, Number(quantity) || 0))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-muted">
                Vui lòng chọn một sản phẩm trong danh sách phía trên để nhập số lượng.
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!selectedProduct || availableToAdd <= 0}
              >
                Xác nhận chọn sản phẩm
              </button>
              <button type="button" className="btn" onClick={onClose}>
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage({
  orders,
  customers,
  products,
  onCreateCustomer,
  onCreateOrder,
  onConfirmOrder,
  onProcessOnlinePayment,
  onMarkDeliveryResult,
}) {
  // IFML page state: 'home' | 'intake' | 'create-order' | 'order-result'
  const [view, setView] = useState('home');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Page 2: Tiếp nhận khách hàng
  const [customerForm, setCustomerForm] = useState({
    maKhachHang: buildNextCustomerId(customers),
    hoTen: '',
    soDienThoai: '',
    diaChi: '',
  });
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [intakeError, setIntakeError] = useState('');

  // Page 3: Xử lý đơn hàng + Modal Chọn sản phẩm
  const [orderMeta, setOrderMeta] = useState({
    channel: 'Zalo',
    paymentMethod: 'COD',
  });
  const [selectedItems, setSelectedItems] = useState([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Page 4: Kết quả đơn hàng (self.maDonHang = maDonHang)
  const [resultOrderId, setResultOrderId] = useState(null);

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      (o.maKhachHang && o.maKhachHang.toLowerCase().includes(q));
    const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchText && matchStatus;
  });

  function goToHome() {
    setView('home');
    setIntakeError('');
    setOrderError('');
    setIsProductModalOpen(false);
  }

  function handleStartIntake() {
    setCustomerForm({
      maKhachHang: buildNextCustomerId(customers),
      hoTen: '',
      soDienThoai: '',
      diaChi: '',
    });
    setActiveCustomer(null);
    setSelectedItems([]);
    setOrderMeta({ channel: 'Zalo', paymentMethod: 'COD' });
    setIntakeError('');
    setOrderError('');
    setView('intake');
  }

  function handleSaveCustomerProfile(e) {
    e.preventDefault();
    if (
      !customerForm.maKhachHang.trim() ||
      !customerForm.hoTen.trim() ||
      !customerForm.soDienThoai.trim() ||
      !customerForm.diaChi.trim()
    ) {
      setIntakeError('Vui lòng nhập đầy đủ mã khách hàng, họ tên, số điện thoại và địa chỉ.');
      return;
    }
    const savedProfile = onCreateCustomer(customerForm);
    setActiveCustomer(savedProfile);
    setIntakeError('');
  }

  function handleSelectExistingCustomer(cust) {
    setCustomerForm({ ...cust });
    setActiveCustomer(cust);
    setIntakeError('');
  }

  function handleGoToCreateOrder() {
    if (!activeCustomer) {
      setIntakeError('Vui lòng tạo hoặc chọn hồ sơ khách hàng trước khi tạo đơn hàng.');
      return;
    }
    setOrderError('');
    setView('create-order');
  }

  function handleConfirmProductFromModal(product, qty) {
    setSelectedItems((prev) => {
      const existing = prev.find((it) => it.productId === product.id);
      if (existing) {
        return prev.map((it) =>
          it.productId === product.id
            ? { ...it, quantity: Math.min(product.stock, it.quantity + qty) }
            : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          stock: product.stock,
          quantity: qty,
        },
      ];
    });
    setIsProductModalOpen(false);
    setOrderError('');
  }

  function handleChangeItemQty(productId, nextQty) {
    const qty = Number(nextQty);
    if (!Number.isInteger(qty) || qty <= 0) return;
    setSelectedItems((prev) =>
      prev.map((it) => {
        if (it.productId !== productId) return it;
        const maxStock = products.find((p) => p.id === productId)?.stock ?? it.stock;
        return { ...it, quantity: Math.min(maxStock, qty) };
      })
    );
  }

  function handleRemoveItem(productId) {
    setSelectedItems((prev) => prev.filter((it) => it.productId !== productId));
  }

  function handleSubmitOrder(e) {
    e.preventDefault();
    if (!activeCustomer) {
      setOrderError('Thiếu thông tin khách hàng.');
      return;
    }
    if (selectedItems.length === 0) {
      setOrderError('Vui lòng chọn ít nhất một sản phẩm cho đơn hàng.');
      return;
    }

    const totalAmount = selectedItems.reduce(
      (sum, it) => sum + it.price * it.quantity,
      0
    );

    const created = onCreateOrder({
      maKhachHang: activeCustomer.maKhachHang,
      customerName: activeCustomer.hoTen,
      phone: activeCustomer.soDienThoai,
      address: activeCustomer.diaChi,
      channel: orderMeta.channel,
      paymentMethod: orderMeta.paymentMethod,
      orderItems: selectedItems,
      amount: totalAmount,
    });

    setResultOrderId(created.id);
    setSelectedItems([]);
    setOrderError('');
    setView('order-result');
  }

  function handleCustomerRefusedDelivery(orderId) {
    onMarkDeliveryResult(orderId, false, 'Khách không nhận hàng');
    setResultOrderId(orderId);
    setView('order-result');
  }

  function handleViewOrderResult(orderId) {
    setResultOrderId(orderId);
    setView('order-result');
  }

  // Page 2: <<Page>> Tiếp nhận khách hàng
  if (view === 'intake') {
    return (
      <div>
        <FlowStepsBar currentView={view} />
        <div className="page-header">
          <div>
            <h1 className="page-title">Tiếp nhận khách hàng</h1>
            <p className="page-desc">
              CSKH tạo hồ sơ khách hàng mới hoặc chọn hồ sơ đã lưu để chuyển sang tạo đơn hàng.
            </p>
          </div>
          <button type="button" className="btn" onClick={goToHome}>
            ← Quay lại màn hình chính
          </button>
        </div>

        <div className="panel">
          <h2 className="panel-title">Nhập thông tin khách hàng</h2>
          {intakeError && <div className="notice notice-error">{intakeError}</div>}

          <form onSubmit={handleSaveCustomerProfile}>
            <div className="form-grid">
              <div className="form-group">
                <label>Mã khách hàng (maKhachHang) *</label>
                <input
                  type="text"
                  placeholder="VD: KH-007"
                  value={customerForm.maKhachHang}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, maKhachHang: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Họ tên (hoTen) *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Văn A"
                  value={customerForm.hoTen}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, hoTen: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Số điện thoại (soDienThoai) *</label>
                <input
                  type="text"
                  placeholder="VD: 0912345678"
                  value={customerForm.soDienThoai}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, soDienThoai: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Địa chỉ (diaChi) *</label>
                <input
                  type="text"
                  placeholder="Số nhà, đường, quận/huyện..."
                  value={customerForm.diaChi}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, diaChi: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Tạo hồ sơ khách hàng
              </button>
              <button
                type="button"
                className={`btn ${activeCustomer ? 'btn-primary' : ''}`}
                disabled={!activeCustomer}
                onClick={handleGoToCreateOrder}
              >
                Tạo đơn hàng →
              </button>
            </div>
          </form>
        </div>

        {activeCustomer && (
          <div className="panel customer-ready-panel">
            <div className="page-header" style={{ marginBottom: 10, paddingBottom: 8 }}>
              <div>
                <h2 className="panel-title" style={{ marginBottom: 2 }}>
                  Hồ sơ khách hàng hiện tại
                </h2>
                <div className="text-muted">
                  Hồ sơ đã sẵn sàng để chuyển thông tin sang trang xử lý đơn hàng.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGoToCreateOrder}
              >
                Tạo đơn hàng →
              </button>
            </div>
            <div className="detail-grid">
              <div>
                <span className="text-muted">Mã khách hàng:</span>{' '}
                <strong className="mono">{activeCustomer.maKhachHang}</strong>
              </div>
              <div>
                <span className="text-muted">Họ tên:</span>{' '}
                <strong>{activeCustomer.hoTen}</strong>
              </div>
              <div>
                <span className="text-muted">Số điện thoại:</span>{' '}
                <strong>{activeCustomer.soDienThoai}</strong>
              </div>
              <div>
                <span className="text-muted">Địa chỉ:</span>{' '}
                <strong>{activeCustomer.diaChi}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="panel">
          <h2 className="panel-title">Hồ sơ khách hàng đã lưu ({customers.length})</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã KH</th>
                  <th>Họ tên</th>
                  <th>Số điện thoại</th>
                  <th>Địa chỉ</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((cust) => {
                  const isCurrent = activeCustomer?.maKhachHang === cust.maKhachHang;
                  return (
                    <tr key={cust.maKhachHang}>
                      <td className="mono"><strong>{cust.maKhachHang}</strong></td>
                      <td>{cust.hoTen}</td>
                      <td>{cust.soDienThoai}</td>
                      <td>{cust.diaChi}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className={`btn btn-sm ${isCurrent ? 'btn-primary' : ''}`}
                            onClick={() => handleSelectExistingCustomer(cust)}
                          >
                            {isCurrent ? 'Đang chọn' : 'Chọn hồ sơ'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => {
                              handleSelectExistingCustomer(cust);
                              setView('create-order');
                            }}
                          >
                            Tạo đơn hàng
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Page 3: <<Page>> Xử lý đơn hàng (+ <<Modal>> Chọn sản phẩm)
  if (view === 'create-order') {
    const orderTotal = selectedItems.reduce(
      (sum, it) => sum + it.price * it.quantity,
      0
    );

    return (
      <div>
        <FlowStepsBar currentView={view} />
        <div className="page-header">
          <div>
            <h1 className="page-title">Xử lý đơn hàng</h1>
            <p className="page-desc">
              Chọn sản phẩm từ cửa hàng, nhập số lượng và xác nhận tạo đơn hàng.
            </p>
          </div>
          <div className="actions-cell">
            <button
              type="button"
              className="btn"
              onClick={() => setView('intake')}
            >
              ← Quay lại thông tin KH
            </button>
            <button type="button" className="btn" onClick={goToHome}>
              Về màn hình chính
            </button>
          </div>
        </div>

        <div className="panel">
          <h2 className="panel-title">Thông tin đơn hàng (Form Tạo đơn hàng)</h2>
          {orderError && <div className="notice notice-error">{orderError}</div>}

          {activeCustomer && (
            <div className="notice" style={{ marginBottom: 14 }}>
              <div>
                Khách hàng: <strong className="mono">{activeCustomer.maKhachHang}</strong> —{' '}
                <strong>{activeCustomer.hoTen}</strong> ({activeCustomer.soDienThoai}) ·{' '}
                {activeCustomer.diaChi}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitOrder}>
            <div className="form-grid">
              <div className="form-group">
                <label>Mã khách hàng (maKhachHang)</label>
                <input
                  type="text"
                  readOnly
                  value={activeCustomer?.maKhachHang || ''}
                />
              </div>

              <div className="form-group">
                <label>Chọn sản phẩm (chonSanPham)</label>
                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsProductModalOpen(true)}
                  >
                    + Chọn sản phẩm từ cửa hàng
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Kênh bán</label>
                <select
                  value={orderMeta.channel}
                  onChange={(e) =>
                    setOrderMeta({ ...orderMeta, channel: e.target.value })
                  }
                >
                  <option value="Zalo">Zalo</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Shopee">Shopee</option>
                  <option value="Website">Website</option>
                </select>
              </div>

              <div className="form-group">
                <label>Phương thức thanh toán</label>
                <select
                  value={orderMeta.paymentMethod}
                  onChange={(e) =>
                    setOrderMeta({ ...orderMeta, paymentMethod: e.target.value })
                  }
                >
                  <option value="COD">COD (Thu tiền khi giao)</option>
                  <option value="VNPay">VNPay (Online)</option>
                  <option value="Momo">Momo (Online)</option>
                  <option value="Chuyển khoản">Chuyển khoản</option>
                </select>
              </div>
            </div>

            <div className="panel" style={{ marginTop: 16, marginBottom: 0, background: '#fafafa' }}>
              <div className="page-header" style={{ marginBottom: 10, paddingBottom: 8 }}>
                <h3 className="panel-title" style={{ margin: 0 }}>
                  Sản phẩm đã chọn ({selectedItems.length})
                </h3>
                <div>
                  Tổng cộng: <strong>{formatMoney(orderTotal)}</strong>
                </div>
              </div>

              {selectedItems.length === 0 ? (
                <div className="empty-state">
                  Chưa có sản phẩm nào được chọn. Nhấn{' '}
                  <strong>+ Chọn sản phẩm từ cửa hàng</strong> để thêm sản phẩm và số lượng.
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Mã SP</th>
                        <th>Tên sản phẩm</th>
                        <th>Đơn giá</th>
                        <th>Số lượng</th>
                        <th>Thành tiền</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedItems.map((item) => (
                        <tr key={item.productId}>
                          <td className="mono">{item.productId}</td>
                          <td><strong>{item.name}</strong></td>
                          <td>{formatMoney(item.price)}</td>
                          <td style={{ width: 120 }}>
                            <input
                              type="number"
                              min="1"
                              max={products.find((p) => p.id === item.productId)?.stock ?? item.stock}
                              value={item.quantity}
                              onChange={(e) =>
                                handleChangeItemQty(item.productId, e.target.value)
                              }
                              style={{ width: 80 }}
                            />
                          </td>
                          <td>
                            <strong>{formatMoney(item.price * item.quantity)}</strong>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={() => handleRemoveItem(item.productId)}
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={selectedItems.length === 0}
              >
                Tạo đơn hàng
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setIsProductModalOpen(true)}
              >
                + Thêm sản phẩm khác
              </button>
              <button type="button" className="btn" onClick={goToHome}>
                Hủy
              </button>
            </div>
          </form>
        </div>

        <ProductPickerModal
          isOpen={isProductModalOpen}
          products={products}
          selectedItems={selectedItems}
          onClose={() => setIsProductModalOpen(false)}
          onConfirmSelect={handleConfirmProductFromModal}
        />
      </div>
    );
  }

  // Page 4: <<Page>> Kết quả đơn hàng (self.maDonHang = maDonHang)
  if (view === 'order-result') {
    const resultOrder = orders.find((o) => o.id === resultOrderId);

    return (
      <div>
        <FlowStepsBar currentView={view} />
        <div className="page-header">
          <div>
            <h1 className="page-title">Kết quả đơn hàng</h1>
            <p className="page-desc">
              Thông tin chi tiết đơn hàng đã đặt (mã đơn: {resultOrderId}).
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={goToHome}>
            Hoàn thành
          </button>
        </div>

        {!resultOrder ? (
          <div className="panel">
            <div className="empty-state">
              Không tìm thấy thông tin đơn hàng ({resultOrderId}).
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={goToHome}>
                Hoàn thành (Quay về trang chủ)
              </button>
            </div>
          </div>
        ) : (
          <div className="panel">
            <div className="page-header" style={{ marginBottom: 12, paddingBottom: 10 }}>
              <div>
                <h2 className="panel-title" style={{ marginBottom: 4 }}>
                  Đơn hàng <span className="mono">{resultOrder.id}</span>
                </h2>
                <div className="text-muted">
                  Tạo lúc: {resultOrder.createdAt} · Kênh: {resultOrder.channel}
                </div>
              </div>
              <span className={getStatusBadgeClass(resultOrder.status)}>
                {resultOrder.status}
              </span>
            </div>

            <div className="detail-grid" style={{ marginBottom: 16 }}>
              <div>
                <span className="text-muted">Mã khách hàng:</span>{' '}
                <strong className="mono">{resultOrder.maKhachHang || '—'}</strong>
              </div>
              <div>
                <span className="text-muted">Khách hàng:</span>{' '}
                <strong>{resultOrder.customerName}</strong>
              </div>
              <div>
                <span className="text-muted">Số điện thoại:</span>{' '}
                <strong>{resultOrder.phone}</strong>
              </div>
              <div>
                <span className="text-muted">Địa chỉ giao hàng:</span>{' '}
                <strong>{resultOrder.address}</strong>
              </div>
              <div>
                <span className="text-muted">Phương thức thanh toán:</span>{' '}
                <strong>{resultOrder.paymentMethod}</strong> ({resultOrder.paymentStatus})
              </div>
              <div>
                <span className="text-muted">Tổng tiền:</span>{' '}
                <strong>{formatMoney(resultOrder.amount)}</strong>
              </div>
            </div>

            <h3 className="panel-title">Chi tiết sản phẩm đã đặt</h3>
            {Array.isArray(resultOrder.orderItems) && resultOrder.orderItems.length > 0 ? (
              <div className="table-wrap" style={{ marginBottom: 16 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Mã SP</th>
                      <th>Tên sản phẩm</th>
                      <th>Đơn giá</th>
                      <th>Số lượng</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultOrder.orderItems.map((it) => (
                      <tr key={it.productId}>
                        <td className="mono">{it.productId}</td>
                        <td>{it.name}</td>
                        <td>{formatMoney(it.price)}</td>
                        <td>{it.quantity}</td>
                        <td>
                          <strong>{formatMoney(it.price * it.quantity)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="notice" style={{ marginBottom: 16 }}>
                <span>{resultOrder.items}</span>
                <strong>{formatMoney(resultOrder.amount)}</strong>
              </div>
            )}

            <h3 className="panel-title">Lịch sử xử lý</h3>
            <ul className="timeline">
              {resultOrder.history.map((h, i) => (
                <li key={i} className="timeline-item">
                  <span className="timeline-dot" />
                  <div className="timeline-time">{h.time}</div>
                  <div className="timeline-text">{h.text}</div>
                </li>
              ))}
            </ul>

            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={goToHome}>
                Hoàn thành (Quay về trang chủ)
              </button>
              <button
                type="button"
                className="btn"
                onClick={handleStartIntake}
              >
                + Tiếp nhận đơn mới
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Page 1: [L] <<Home>> <<Page>> Màn hình chính
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Màn hình chính — Quản lý đơn giao hàng (ORD01)</h1>
          <p className="page-desc">
            Tiếp nhận đơn mới từ CSKH, kiểm tra xác nhận đơn hàng và theo dõi trạng thái xử lý.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleStartIntake}>
          + Tiếp nhận đơn
        </button>
      </div>

      <div className="summary-strip">
        <span>
          Tổng đơn hàng: <strong>{orders.length}</strong>
        </span>
        <span>
          Hồ sơ khách hàng: <strong>{customers.length}</strong>
        </span>
        <span>
          Sản phẩm cửa hàng: <strong>{products.length}</strong>
        </span>
      </div>

      <div className="panel">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Tìm theo mã đơn, mã KH, tên khách, SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280 }}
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
                      <div>
                        {order.maKhachHang && (
                          <span className="mono text-muted">[{order.maKhachHang}] </span>
                        )}
                        {order.customerName}
                      </div>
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
                        <button
                          className="btn btn-sm"
                          onClick={() => handleViewOrderResult(order.id)}
                        >
                          Xem kết quả
                        </button>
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
                              onClick={() => handleCustomerRefusedDelivery(order.id)}
                            >
                              Khách không nhận hàng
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
