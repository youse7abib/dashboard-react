import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field, Input, Select } from '../ui/Field';
import { useAppData } from '../../state/app-data';
import { useToast } from '../../state/feedback';
import type { Client, ClientStatus } from '../../lib/types';

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  status: ClientStatus;
}

const emptyForm: FormState = {
  name: '',
  email: '',
  phone: '',
  company: '',
  city: '',
  status: 'active',
};

const toForm = (client: Client): FormState => ({
  name: client.name,
  email: client.email,
  phone: client.phone,
  company: client.company,
  city: client.city,
  status: client.status,
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ClientFormModal = ({
  open,
  onClose,
  client,
}: {
  open: boolean;
  onClose: () => void;
  client?: Client | null;
}) => {
  const { addClient, updateClient, data } = useAppData();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setForm(client ? toForm(client) : emptyForm);
    setErrors({});
  }, [open, client]);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter the client name.';
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    const duplicate = data?.clients.find(
      (item) => item.email.toLowerCase() === form.email.trim().toLowerCase() && item.id !== client?.id,
    );
    if (duplicate) nextErrors.email = 'Another client already uses that email.';
    if (form.phone.trim().length < 6) nextErrors.phone = 'Enter a phone number.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      city: form.city.trim(),
      status: form.status,
    };

    if (client) {
      updateClient(client.id, payload);
      toast({ title: 'Client updated', description: payload.name, variant: 'success' });
    } else {
      addClient(payload);
      toast({ title: 'Client added', description: payload.name, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={client ? 'Edit client' : 'New client'}
      description="Contact details stay in this browser with the rest of the workspace data."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            {client ? 'Save changes' : 'Add client'}
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Name" htmlFor="client-name" error={errors.name}>
          <Input
            id="client-name"
            value={form.name}
            onChange={(event) => set('name')(event.target.value)}
            placeholder="Layla Hassan"
            invalid={Boolean(errors.name)}
          />
        </Field>
        <Field label="Company" htmlFor="client-company">
          <Input
            id="client-company"
            value={form.company}
            onChange={(event) => set('company')(event.target.value)}
            placeholder="Northwind Studio"
          />
        </Field>
        <Field label="Email" htmlFor="client-email" error={errors.email}>
          <Input
            id="client-email"
            type="email"
            value={form.email}
            onChange={(event) => set('email')(event.target.value)}
            placeholder="name@company.com"
            invalid={Boolean(errors.email)}
          />
        </Field>
        <Field label="Phone" htmlFor="client-phone" error={errors.phone}>
          <Input
            id="client-phone"
            value={form.phone}
            onChange={(event) => set('phone')(event.target.value)}
            placeholder="+20 100 000 0000"
            invalid={Boolean(errors.phone)}
          />
        </Field>
        <Field label="City" htmlFor="client-city">
          <Input
            id="client-city"
            value={form.city}
            onChange={(event) => set('city')(event.target.value)}
            placeholder="Cairo"
          />
        </Field>
        <Field label="Status" htmlFor="client-status">
          <Select id="client-status" value={form.status} onChange={(event) => set('status')(event.target.value)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
      </div>
    </Modal>
  );
};
