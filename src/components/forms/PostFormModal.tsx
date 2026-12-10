import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field, Input, Select, Textarea } from '../ui/Field';
import { useAppData } from '../../state/app-data';
import { useToast } from '../../state/feedback';
import type { Post, PostStatus } from '../../lib/types';

interface FormState {
  title: string;
  body: string;
  status: PostStatus;
  tags: string;
}

const emptyForm: FormState = { title: '', body: '', status: 'draft', tags: '' };

const toForm = (post: Post): FormState => ({
  title: post.title,
  body: post.body,
  status: post.status,
  tags: post.tags.join(', '),
});

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const PostFormModal = ({
  open,
  onClose,
  post,
}: {
  open: boolean;
  onClose: () => void;
  post?: Post | null;
}) => {
  const { addPost, updatePost, data } = useAppData();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setForm(post ? toForm(post) : emptyForm);
    setErrors({});
  }, [open, post]);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (form.title.trim().length < 4) nextErrors.title = 'Write a title of at least 4 characters.';
    if (form.body.trim().length < 20) nextErrors.body = 'The body needs at least 20 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      status: form.status,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
      author: post?.author ?? data?.profile.name ?? 'Yousef Habib',
      views: post?.views ?? 0,
    };

    if (post) {
      updatePost(post.id, payload);
      toast({ title: 'Post updated', description: payload.title, variant: 'success' });
    } else {
      addPost(payload);
      toast({ title: 'Post created', description: payload.title, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={post ? 'Edit post' : 'New post'}
      description="Tags are separated by commas."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            {post ? 'Save changes' : 'Create post'}
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Title" htmlFor="post-title" error={errors.title} className="span-2">
          <Input
            id="post-title"
            value={form.title}
            onChange={(event) => set('title')(event.target.value)}
            placeholder="Release notes for 2.5"
            invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Status" htmlFor="post-status">
          <Select id="post-status" value={form.status} onChange={(event) => set('status')(event.target.value)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>
        <Field label="Tags" htmlFor="post-tags" hint="product, release">
          <Input
            id="post-tags"
            value={form.tags}
            onChange={(event) => set('tags')(event.target.value)}
            placeholder="product, release"
          />
        </Field>
        <Field label="Body" htmlFor="post-body" error={errors.body} className="span-2">
          <Textarea
            id="post-body"
            rows={7}
            value={form.body}
            onChange={(event) => set('body')(event.target.value)}
            placeholder="What changed, why it matters, and what to check."
            invalid={Boolean(errors.body)}
          />
        </Field>
        <p className="field-hint span-2">{countWords(form.body)} words</p>
      </div>
    </Modal>
  );
};
