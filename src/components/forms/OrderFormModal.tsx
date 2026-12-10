import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field, Input, Select } from '../ui/Field';
import { useAppData } from '../../state/app-data';
import { useToast } from '../../state/feedback';
import { moneyExact } from '../../lib/format';
import { productTotal } from '../../lib/metrics';
import type { OrderStatus } from '../../lib/types';

export const OrderFormModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { data, addOrder } = useAppData();
  const toast = useToast();
  const [clientId, setClientId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [status, setStatus] = useState<OrderStatus>('pending');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clients = data?.clients ?? [];
  const products = data?.products ?? [];

  useEffect(() => {
    if (!open) return;
    setClientId(clients[0]?.id ?? '');
    setProductId(products[0]?.id ?? '');
    setQuantity('1');
    setStatus('pending');
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const product = useMemo(() => products.find((item) => item.id === productId), [products, productId]);
  const unit = product ? productTotal(product) : 0;
  const quantityValue = Number(quantity) || 0;
  const total = unit * quantityValue;

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!clientId) nextErrors.clientId = 'Choose a client.';
    if (!productId) nextErrors.productId = 'Choose a product.';
    if (!Number.isInteger(quantityValue) || quantityValue < 1) nextErrors.quantity = 'Quantity must be at least 1.';
    if (product && quantityValue > product.stock) nextErrors.quantity = `Only ${product.stock} units in stock.`;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addOrder({ clientId, productId, quantity: quantityValue, status });
    toast({
      title: 'Order created',
      description: `${quantityValue} x ${product?.title ?? 'item'} for ${moneyExact(total)}`,
      variant: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New order"
      description="The unit price comes from the product total at the moment you create the order."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Create order
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Client" htmlFor="order-client" error={errors.clientId}>
          <Select
            id="order-client"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            invalid={Boolean(errors.clientId)}
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} - {client.company}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Product" htmlFor="order-product" error={errors.productId}>
          <Select
            id="order-product"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            invalid={Boolean(errors.productId)}
          >
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Quantity" htmlFor="order-quantity" error={errors.quantity} hint={product ? `${product.stock} in stock` : undefined}>
          <Input
            id="order-quantity"
            type="number"
            min={1}
            step={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            invalid={Boolean(errors.quantity)}
          />
        </Field>
        <Field label="Status" htmlFor="order-status">
          <Select
            id="order-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as OrderStatus)}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </Select>
        </Field>
        <div className="total-preview span-2">
          <span>
            Order total
            {product ? ` - ${moneyExact(unit)} per unit` : ''}
          </span>
          <strong>{moneyExact(total)}</strong>
        </div>
      </div>
    </Modal>
  );
};
