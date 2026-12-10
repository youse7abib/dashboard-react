import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field, Input, Select } from '../ui/Field';
import { useAppData } from '../../state/app-data';
import { useToast } from '../../state/feedback';
import type { Category, Product } from '../../lib/types';
import { moneyExact } from '../../lib/format';

const CATEGORIES: Category[] = ['Hardware', 'Software', 'Accessories', 'Services'];

interface FormState {
  title: string;
  category: Category;
  price: string;
  taxes: string;
  ads: string;
  discount: string;
  stock: string;
}

const emptyForm: FormState = {
  title: '',
  category: 'Hardware',
  price: '',
  taxes: '0',
  ads: '0',
  discount: '0',
  stock: '0',
};

const toForm = (product: Product): FormState => ({
  title: product.title,
  category: product.category,
  price: String(product.price),
  taxes: String(product.taxes),
  ads: String(product.ads),
  discount: String(product.discount),
  stock: String(product.stock),
});

export const ProductFormModal = ({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}) => {
  const { addProduct, updateProduct } = useAppData();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setForm(product ? toForm(product) : emptyForm);
    setErrors({});
  }, [open, product]);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const numeric = (value: string) => (value.trim() === '' ? 0 : Number(value));
  const total = numeric(form.price) + numeric(form.taxes) + numeric(form.ads) - numeric(form.discount);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (form.title.trim().length < 2) nextErrors.title = 'Give the product a name of at least 2 characters.';
    if (form.price.trim() === '' || numeric(form.price) <= 0) nextErrors.price = 'Price must be greater than zero.';
    (['taxes', 'ads', 'discount'] as const).forEach((key) => {
      if (numeric(form[key]) < 0) nextErrors[key] = 'Cannot be negative.';
    });
    if (numeric(form.discount) > numeric(form.price) + numeric(form.taxes) + numeric(form.ads)) {
      nextErrors.discount = 'The discount is larger than the price.';
    }
    if (!Number.isInteger(numeric(form.stock)) || numeric(form.stock) < 0) {
      nextErrors.stock = 'Stock must be a whole number.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: form.title.trim(),
      category: form.category,
      price: numeric(form.price),
      taxes: numeric(form.taxes),
      ads: numeric(form.ads),
      discount: numeric(form.discount),
      stock: numeric(form.stock),
    };

    if (product) {
      updateProduct(product.id, payload);
      toast({ title: 'Product updated', description: payload.title, variant: 'success' });
    } else {
      addProduct(payload);
      toast({ title: 'Product created', description: payload.title, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'New product'}
      description="Totals are price plus taxes and ads, minus the discount."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Name" htmlFor="product-title" error={errors.title} className="span-2">
          <Input
            id="product-title"
            value={form.title}
            onChange={(event) => set('title')(event.target.value)}
            placeholder="Aurora Desk Lamp"
            invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Category" htmlFor="product-category">
          <Select
            id="product-category"
            value={form.category}
            onChange={(event) => set('category')(event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Stock" htmlFor="product-stock" error={errors.stock}>
          <Input
            id="product-stock"
            type="number"
            min={0}
            step={1}
            value={form.stock}
            onChange={(event) => set('stock')(event.target.value)}
            invalid={Boolean(errors.stock)}
          />
        </Field>
        <Field label="Price" htmlFor="product-price" error={errors.price}>
          <Input
            id="product-price"
            type="number"
            min={0}
            step="0.01"
            value={form.price}
            onChange={(event) => set('price')(event.target.value)}
            placeholder="0.00"
            invalid={Boolean(errors.price)}
          />
        </Field>
        <Field label="Taxes" htmlFor="product-taxes" error={errors.taxes}>
          <Input
            id="product-taxes"
            type="number"
            min={0}
            step="0.01"
            value={form.taxes}
            onChange={(event) => set('taxes')(event.target.value)}
            invalid={Boolean(errors.taxes)}
          />
        </Field>
        <Field label="Ads" htmlFor="product-ads" error={errors.ads}>
          <Input
            id="product-ads"
            type="number"
            min={0}
            step="0.01"
            value={form.ads}
            onChange={(event) => set('ads')(event.target.value)}
            invalid={Boolean(errors.ads)}
          />
        </Field>
        <Field label="Discount" htmlFor="product-discount" error={errors.discount}>
          <Input
            id="product-discount"
            type="number"
            min={0}
            step="0.01"
            value={form.discount}
            onChange={(event) => set('discount')(event.target.value)}
            invalid={Boolean(errors.discount)}
          />
        </Field>
        <div className="total-preview span-2">
          <span>Total per unit</span>
          <strong>{moneyExact(total)}</strong>
        </div>
      </div>
    </Modal>
  );
};
